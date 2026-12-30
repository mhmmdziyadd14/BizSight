<?php

namespace App\Clarity\Playbook\Console;

use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Schema;

/* Finds EXISTING accounts by login email or by phone number (Indonesian formats). Never creates accounts. */
trait Users
{
    protected ?string $lookupError = null;

    /** "nama@domain.com", or a phone number: 0857-9724-5448 · 085797245448 · +62 857 9724 5448 · 6285797245448 */
    protected function findUser(string $id): ?Authenticatable
    {
        $id = trim($id);
        $this->lookupError = null;

        return str_contains($id, '@') ? $this->userByEmail($id) : $this->userByPhone($id);
    }

    protected function userByEmail(string $email): ?Authenticatable
    {
        $model = config('auth.providers.users.model');
        $user = $model::query()->where('email', trim($email))->first();
        if (! $user) {
            $this->lookupError = 'no account with this email';
        }

        return $user;
    }

    protected function userByPhone(string $phone): ?Authenticatable
    {
        $national = static::nationalPhone($phone);
        if ($national === null) {
            $this->lookupError = 'not a valid Indonesian mobile number';

            return null;
        }
        $col = $this->phoneColumn();
        if ($col === null) {
            $this->lookupError = 'the users table has no phone column; set CLARITY_USER_PHONE_COLUMN in .env';

            return null;
        }
        $model = config('auth.providers.users.model');
        $strip = "REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE($col, ' ', ''), '-', ''), '+', ''), '.', ''), '(', ''), ')', '')";
        $hits = $model::query()->whereNotNull($col)->whereRaw("$strip LIKE ?", ['%'.$national])->limit(20)->get()
            ->filter(fn ($u) => static::nationalPhone((string) $u->getAttribute($col)) === $national)->values();
        if ($hits->count() > 1) {
            $this->lookupError = 'more than one account has this phone number; use the email instead';

            return null;
        }
        if ($hits->isEmpty()) {
            $this->lookupError = 'no account with this phone number';
        }

        return $hits->first();
    }

    /** Digits after the country code / leading 0, e.g. 85797245448. Null if it is not an Indonesian mobile number. */
    public static function nationalPhone(string $raw): ?string
    {
        $d = preg_replace('/\D+/', '', $raw);
        if (str_starts_with($d, '62')) {
            $d = substr($d, 2);
        } elseif (str_starts_with($d, '0')) {
            $d = substr($d, 1);
        }

        return preg_match('/^8\d{7,12}$/', $d) ? $d : null;
    }

    protected function phoneColumn(): ?string
    {
        $model = config('auth.providers.users.model');
        $table = (new $model)->getTable();
        $configured = config('clarity_playbook.phone_column');
        $candidates = $configured ? [$configured] : config('clarity_playbook.phone_column_guesses', []);
        foreach ($candidates as $c) {
            if (preg_match('/^[A-Za-z_][A-Za-z0-9_]{0,63}$/', $c) && Schema::hasColumn($table, $c)) {
                return $c;
            }
        }

        return null;
    }

    /** a***@domain.com / 0857****48 — keeps console output free of full addresses and numbers. */
    protected function mask(string $id): string
    {
        $id = trim($id);
        if (! str_contains($id, '@')) {
            $n = static::nationalPhone($id);

            return $n ? '0'.substr($n, 0, 3).'****'.substr($n, -2) : '***';
        }
        [$u, $d] = array_pad(explode('@', $id, 2), 2, '');

        return mb_substr($u, 0, 1).'***@'.$d;
    }
}
