<?php

namespace App\Clarity\Playbook\Services;

use App\Clarity\Playbook\Contracts\ExistingPurchaseSource;
use App\Clarity\Playbook\Models\Grant;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Contracts\Auth\Authenticatable;
use RuntimeException;

/*
 * Server-side access decision for one user and one app. The browser never decides access.
 *
 * States: active | scheduled | expired | revoked | none
 *  - Any active grant wins (lifetime or within its window). Rows are never stacked or extended.
 *  - BETA7 window (DL-010 calendar rule, handoff §07): day 1 = activation date in WIB,
 *    access ends 23.59.59 WIB on day 7, denied from 00:00 WIB on day 8. Not 168 hours.
 */
class AccessResolver
{
    public function __construct(private ExistingPurchaseSource $existing) {}

    public static function userKey(Authenticatable $user): string
    {
        return (string) $user->getAuthIdentifier();
    }

    public function tz(): string
    {
        return config('clarity_playbook.timezone', 'Asia/Jakarta');
    }

    /** Convert to the application timezone before storing (Eloquent writes wall-clock text). */
    private function forDb(CarbonInterface $t): CarbonImmutable
    {
        return CarbonImmutable::instance($t)->setTimezone(config('app.timezone', 'UTC'));
    }

    /** @return array{state:string, source?:string, activation?:string, last_day?:string, deny_at?:string} */
    public function state(Authenticatable $user, string $appKey, ?CarbonInterface $now = null): array
    {
        $cfg = config("clarity_playbook.apps.$appKey");
        if (! $cfg) {
            throw new RuntimeException("unknown app $appKey");
        }
        $now = CarbonImmutable::instance($now ?? now());

        // Admin dapat langsung membuka dan mem-preview kedua aplikasi Playbook
        if (method_exists($user, 'isAdmin') && $user->isAdmin()) {
            if ($appKey === 'beta') {
                $today = $now->setTimezone($this->tz())->startOfDay();

                return [
                    'state' => 'active',
                    'source' => 'admin',
                    'activation' => $today->toDateString(),
                    'last_day' => $today->addDays(6)->toDateString(),
                    'deny_at' => $today->addDays(7)->utc()->toIso8601ZuluString(),
                ];
            }

            return ['state' => 'active', 'source' => 'admin'];
        }

        $rows = Grant::query()->where('user_key', self::userKey($user))->where('product', $cfg['product'])
            ->orderByDesc('starts_at')->get();
        $live = $rows->whereNull('revoked_at');

        foreach ($live as $g) {
            if ($g->starts_at->lte($now) && ($g->ends_before === null || $g->ends_before->gt($now))) {
                return $this->pack('active', $g);
            }
        }
        if ($appKey === 'playbook' && $this->existing->grants($user, $cfg['product']) === true) {
            return ['state' => 'active', 'source' => 'existing_store'];
        }
        if ($g = $live->first(fn ($g) => $g->starts_at->gt($now))) {
            return $this->pack('scheduled', $g);
        }
        if ($g = $live->first()) {
            return $this->pack('expired', $g);
        }

        return ['state' => $rows->isNotEmpty() ? 'revoked' : 'none'];
    }

    private function pack(string $state, Grant $g): array
    {
        $out = ['state' => $state, 'source' => $g->source, 'activation' => $g->starts_at->setTimezone($this->tz())->toDateString()];
        if ($g->ends_before) {
            $out['last_day'] = $g->ends_before->subSecond()->setTimezone($this->tz())->toDateString();
            $out['deny_at'] = $g->ends_before->utc()->toIso8601ZuluString();
        }

        return $out;
    }

    /** First and exclusive-last instant of a beta window that starts on $date (Y-m-d, WIB). */
    public function betaWindow(string $date): array
    {
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            throw new RuntimeException('date must be YYYY-MM-DD');
        }
        $start = CarbonImmutable::createFromFormat('Y-m-d H:i:s', "$date 00:00:00", $this->tz());
        if (! $start || $start->toDateString() !== $date) {
            throw new RuntimeException('invalid date');
        }
        $days = (int) config('clarity_playbook.apps.beta.window_days', 7);

        return [$start, $start->addDays($days)];
    }

    /** Creates the one beta grant of an account. Refuses a second one (no stacking, never extended). */
    public function activateBeta(Authenticatable $user, string $date, ?string $cohort = null): Grant
    {
        $key = self::userKey($user);
        if (Grant::query()->where('user_key', $key)->where('product', 'BETA7')->exists()) {
            throw new RuntimeException('account already has a beta grant (beta is not stacked or extended)');
        }
        [$start, $end] = $this->betaWindow($date);

        return Grant::create(['user_key' => $key, 'product' => 'BETA7', 'starts_at' => $this->forDb($start),
            'ends_before' => $this->forDb($end), 'source' => 'beta_cohort', 'cohort' => $cohort]);
    }

    /** Adds a PWA_2027 grant (default: no end date). An existing active grant is never shortened. */
    public function grantPlaybook(Authenticatable $user, ?string $note = null, string $source = 'manual'): Grant
    {
        $key = self::userKey($user);
        $active = Grant::query()->where('user_key', $key)->where('product', 'PWA_2027')->whereNull('revoked_at')
            ->whereNull('ends_before')->first();
        if ($active) {
            return $active; // idempotent
        }

        return Grant::create(['user_key' => $key, 'product' => 'PWA_2027', 'starts_at' => $this->forDb(now()),
            'ends_before' => null, 'source' => $source, 'note' => $note]);
    }

    public function revoke(Authenticatable $user, string $product): int
    {
        return Grant::query()->where('user_key', self::userKey($user))->where('product', $product)
            ->whereNull('revoked_at')->update(['revoked_at' => $this->forDb(now()), 'updated_at' => $this->forDb(now())]);
    }
}
