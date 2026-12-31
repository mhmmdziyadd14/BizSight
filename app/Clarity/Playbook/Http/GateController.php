<?php

namespace App\Clarity\Playbook\Http;

use App\Clarity\Playbook\Services\AccessResolver;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response;

/*
 * Streams the static PWA files from storage (outside public_html) after checking login + entitlement on
 * EVERY request. Nothing of the paid app sits in a public folder, so it cannot be fetched by URL guessing.
 *
 *   GET /{prefix}                      → 302 /{prefix}/index.html (Laravel's .htaccess turns "/{prefix}/" into "/{prefix}")
 *   GET /{prefix}/manifest.webmanifest → public (needed to install the PWA)
 *   GET /{prefix}/icons/*              → public
 *   GET /{prefix}/access.json          → beta only: the server's view of the 7-day window
 *   GET /{prefix}/{path}               → login + entitlement
 */
class GateController extends Controller
{
    public const TYPES = [
        'html' => 'text/html; charset=utf-8', 'js' => 'text/javascript; charset=utf-8', 'mjs' => 'text/javascript; charset=utf-8',
        'css' => 'text/css; charset=utf-8', 'json' => 'application/json', 'webmanifest' => 'application/manifest+json',
        'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'webp' => 'image/webp',
        'woff2' => 'font/woff2', 'txt' => 'text/plain; charset=utf-8', 'pdf' => 'application/pdf',
    ];

    public function __construct(private AccessResolver $access) {}

    /** @return array<string,mixed> app config + key, resolved from the first URL segment */
    private function app(Request $request): array
    {
        $seg = $request->segment(1);
        foreach (config('clarity_playbook.apps', []) as $key => $cfg) {
            if ($cfg['enabled'] && $cfg['prefix'] === $seg) {
                return $cfg + ['key' => $key];
            }
        }
        abort(404);
    }

    public function entry(Request $request)
    {
        $app = $this->app($request);

        return redirect('/'.$app['prefix'].'/'.$app['entry'], 302)->withHeaders($this->baseHeaders(true));
    }

    public function publicFile(Request $request)
    {
        $app = $this->app($request);

        return $this->file($request, $app, substr($request->path(), strlen($app['prefix']) + 1), true);
    }

    public function serve(Request $request, string $path)
    {
        $app = $this->app($request);
        $st = $this->access->state($request->user(), $app['key']);
        if ($st['state'] === 'active') {
            return $this->file($request, $app, $path, false);
        }
        if ($app['key'] === 'beta' && $st['state'] === 'expired' && ($mapped = $this->expiredPath($app, $path))) {
            return $this->file($request, $app, $mapped, false, ['X-Clarity-Mode' => 'export-only']);
        }

        return $this->deny($request, $app, $st);
    }

    public function access(Request $request)
    {
        $app = $this->app($request);
        $st = $this->access->state($request->user(), $app['key']);
        $body = ['state' => $st['state'], 'server_time' => now()->utc()->toIso8601ZuluString()];
        foreach (['activation', 'last_day', 'deny_at'] as $k) {
            if (isset($st[$k])) {
                $body[$k] = $st[$k];
            }
        }
        if ($st['state'] === 'active') {
            $defaults = [
                'vcp' => route('clarity.visual'),
                'pcc' => route('hpp.index'),
                'de' => route('business.index'),
            ];
            $tools = [];
            foreach ($defaults as $k => $fallback) {
                $u = $app['tools'][$k] ?? null;
                $u = (is_string($u) && trim($u) !== '') ? trim($u) : $fallback;
                if (str_starts_with($u, 'https://') || (app()->environment('local') && str_starts_with($u, 'http://'))) {
                    $tools[$k] = $u;
                }
            }
            $body['tools'] = $tools;
        }
        $code = in_array($st['state'], ['active', 'scheduled', 'expired'], true) ? 200 : 403;

        return response()->json($body, $code, $this->baseHeaders(false) + ['Cache-Control' => 'private, no-store']);
    }

    /**
     * Serve all Playbook JSON data in ONE authenticated response so shared hosting
     * doesn't reject 18 simultaneous parallel PHP requests with 503/508.
     */
    public function bundle(Request $request)
    {
        $app = $this->app($request);
        $st = $this->access->state($request->user(), $app['key']);
        if ($st['state'] !== 'active') {
            return $this->deny($request, $app, $st);
        }

        $root = realpath($app['root']);
        abort_unless($root, 404);

        $readJson = function (string $rel) use ($root) {
            $full = realpath($root.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $rel));
            abort_unless($full && str_starts_with($full, $root.DIRECTORY_SEPARATOR) && is_file($full), 404);
            return json_decode(file_get_contents($full), true);
        };

        $list = $readJson('shared/data/chapters.json') ?: [];
        $chapters = [];
        foreach ($list as $file) {
            if (is_string($file) && preg_match('/^[A-Za-z0-9._-]+\.json$/', $file)) {
                $chapters[] = $readJson('shared/data/'.$file);
            }
        }

        return response()->json([
            'sim' => $readJson('shared/data/sim.json'),
            'shared' => $readJson('shared/data/shared.json'),
            'list' => $list,
            'photos' => $readJson('shared/photos/meta.json'),
            'kits' => $readJson('shared/data/kits.json'),
            'chapters' => $chapters,
        ], 200, $this->baseHeaders(false) + ['Cache-Control' => 'private, no-cache']);
    }

    /**
     * Return the logged-in user's REAL account status, tool entitlements, and order history
     * from the web database so the Playbook PWA stays connected to claritylab.id.
     */
    public function account(Request $request)
    {
        $user = $request->user();
        $isAdmin = method_exists($user, 'isAdmin') && $user->isAdmin();

        $pbState = $this->access->state($user, 'playbook');
        $betaState = $this->access->state($user, 'beta');

        $toolDefs = [
            'VCP' => ['name' => 'Visual Clarity Pack', 'url' => route('clarity.visual')],
            'PCC' => ['name' => 'Profit Clarity Calculator', 'url' => route('hpp.index')],
            'DE' => ['name' => 'Decision Engine', 'url' => route('business.index')],
        ];

        $accesses = \App\Models\UserAccess::where('user_id', $user->id)
            ->get()
            ->keyBy(fn ($a) => strtoupper($a->feature_code));

        $tools = [];
        foreach ($toolDefs as $code => $meta) {
            if ($isAdmin) {
                $tools[$code] = [
                    'code' => $code,
                    'name' => $meta['name'],
                    'status' => 'admin',
                    'label' => 'ADMIN AKTIF',
                    'expires_at' => null,
                    'url' => $meta['url'],
                ];
                continue;
            }

            $row = $accesses->get($code);
            if (! $row) {
                $tools[$code] = [
                    'code' => $code,
                    'name' => $meta['name'],
                    'status' => 'none',
                    'label' => 'BELUM AKTIF',
                    'expires_at' => null,
                    'url' => route('products.index'),
                ];
            } elseif (! $row->is_trial) {
                $tools[$code] = [
                    'code' => $code,
                    'name' => $meta['name'],
                    'status' => 'lifetime',
                    'label' => 'LIFETIME',
                    'expires_at' => null,
                    'url' => $meta['url'],
                ];
            } elseif ($row->expires_at && now()->greaterThan($row->expires_at)) {
                $tools[$code] = [
                    'code' => $code,
                    'name' => $meta['name'],
                    'status' => 'expired',
                    'label' => 'BERAKHIR',
                    'expires_at' => $row->expires_at->setTimezone('Asia/Jakarta')->toDateString(),
                    'url' => route('products.index'),
                ];
            } else {
                $tools[$code] = [
                    'code' => $code,
                    'name' => $meta['name'],
                    'status' => 'trial',
                    'label' => 'TRIAL AKTIF',
                    'expires_at' => $row->expires_at ? $row->expires_at->setTimezone('Asia/Jakarta')->toDateString() : null,
                    'url' => $meta['url'],
                ];
            }
        }

        $orders = \App\Models\Order::where('user_id', $user->id)
            ->with('items.product')
            ->orderByDesc('created_at')
            ->limit(20)
            ->get()
            ->map(function ($order) {
                return [
                    'id' => '#'.strtoupper(substr((string) $order->id, 0, 8)),
                    'date' => $order->created_at ? $order->created_at->setTimezone('Asia/Jakarta')->toDateString() : '',
                    'amount' => (int) $order->total_amount,
                    'status' => strtoupper((string) $order->status),
                    'items' => $order->items->map(fn ($it) => $it->product?->name ?? 'Produk')->values()->all(),
                ];
            })->values()->all();

        return response()->json([
            'server_time' => now()->utc()->toIso8601ZuluString(),
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'is_admin' => $isAdmin,
            ],
            'playbook' => $pbState,
            'beta' => $betaState,
            'tools' => $tools,
            'orders' => $orders,
            'urls' => [
                'dashboard' => route('dashboard'),
                'products' => route('products.index'),
            ],
        ], 200, $this->baseHeaders(false) + ['Cache-Control' => 'private, no-store']);
    }

    private function expiredPath(array $app, string $path): ?string
    {
        foreach ($app['expired_allow'] ?? [] as $pattern) {
            if (fnmatch($pattern, $path, FNM_PATHNAME) || (str_ends_with($pattern, '/*') && str_starts_with($path, substr($pattern, 0, -1)))) {
                return $app['expired_map'][$path] ?? $path;
            }
        }

        return null;
    }

    private function baseHeaders(bool $public): array
    {
        return [
            'X-Robots-Tag' => 'noindex, nofollow',
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'same-origin',
            // Hostinger LiteSpeed: never put gated responses in the server cache
            'X-LiteSpeed-Cache-Control' => $public ? 'public, max-age=3600' : 'no-cache',
        ];
    }

    private function file(Request $request, array $app, string $path, bool $public, array $extra = []): Response
    {
        if ($path === '' || str_ends_with($path, '/')) {
            $path .= $app['entry'];
        }
        // whitelist characters, no dot-files, no traversal, known types only
        if (! preg_match('#^[A-Za-z0-9._/-]+$#', $path) || preg_match('#(^|/)\.#', $path) || str_contains($path, '//')) {
            abort(404);
        }
        $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        abort_unless(isset(self::TYPES[$ext]), 404);
        $root = realpath($app['root']);
        $full = $root ? realpath($root.DIRECTORY_SEPARATOR.$path) : false;
        abort_unless($full && str_starts_with($full, $root.DIRECTORY_SEPARATOR) && is_file($full), 404);

        $headers = $this->baseHeaders($public) + $extra + [
            'Content-Type' => self::TYPES[$ext],
            // gated files are revalidated on every online request, so a revoked or expired account is seen at once
            'Cache-Control' => $public ? 'public, max-age=3600' : 'private, no-cache',
        ];
        $resp = new BinaryFileResponse($full, 200, $headers, $public, null, true, true);
        $resp->isNotModified($request);

        return $resp;
    }

    private function deny(Request $request, array $app, array $st)
    {
        $html = str_contains((string) $request->header('Accept'), 'text/html') || $request->header('Sec-Fetch-Mode') === 'navigate';
        $headers = $this->baseHeaders(false) + ['Cache-Control' => 'private, no-store'];
        if (! $html) {
            return response()->json(['state' => $st['state']], 403, $headers);
        }
        $beta = $app['key'] === 'beta';
        $date = fn ($d) => $d ? self::dateId($d) : '';
        [$title, $msg] = match ($st['state']) {
            'scheduled' => ['Beta belum dimulai', 'Akses beta lo mulai '.$date($st['activation'] ?? null).' pukul 00.00 WIB.'],
            'expired' => [$beta ? 'Beta sudah berakhir' : 'Akses berakhir', $beta ? 'Beta berakhir '.$date($st['last_day'] ?? null).' pukul 23.59 WIB.' : 'Masa akses untuk akun ini sudah berakhir.'],
            'revoked' => ['Akses tidak aktif', 'Akses untuk akun ini sedang tidak aktif. Hubungi tim Clarity Lab kalau menurut lo ini keliru.'],
            default => $beta
                ? ['Beta belum aktif untuk akun ini', 'Beta Founding Readers hanya untuk peserta yang diundang dan diaktifkan tim. Membuat akun saja tidak mengaktifkan beta.']
                : ['Akun ini belum punya akses Interactive Playbook', 'Interactive Playbook tersedia untuk pembeli yang memiliki akses PWA. Kalau lo sudah membeli tapi melihat halaman ini, hubungi tim Clarity Lab.'],
        };
        $e = fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
        $acct = $e(config('clarity_playbook.account_url', '/dashboard'));
        $wa = $e(config('clarity_playbook.support_wa'));
        $body = <<<HTML
<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{$e($title)} · Clarity Lab</title><style>body{margin:0;font:17px/1.55 system-ui,sans-serif;background:#0B192C;color:#fff;display:grid;min-height:100vh;place-items:center}main{max-width:560px;padding:32px 20px}b{font:900 15px system-ui;letter-spacing:.04em}b i{color:#F05423;font-style:normal}h1{font-size:30px;line-height:1.1;margin:18px 0 10px}a{display:inline-block;margin:14px 10px 0 0;padding:12px 18px;background:#F05423;color:#111;font-weight:800;text-decoration:none}a.g{background:transparent;color:#fff;border:2px solid #fff}p{color:#dfe3e8}</style></head>
<body><main><b>CLARITY LAB<i>.</i></b><h1>{$e($title)}</h1><p>{$e($msg)}</p><p>Bantuan: WhatsApp {$wa}</p><a href="{$acct}">Ke akun saya</a><a class="g" href="/">Beranda</a></main></body></html>
HTML;

        return response($body, 403, $headers + ['Content-Type' => 'text/html; charset=utf-8']);
    }

    /** Indonesian long date for the denial page, e.g. "Senin, 11 Januari 2027". */
    private static function dateId(string $ymd): string
    {
        $d = \Carbon\CarbonImmutable::createFromFormat('Y-m-d', $ymd, 'Asia/Jakarta');
        $days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        $months = [1 => 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        return $days[$d->dayOfWeek].', '.$d->day.' '.$months[$d->month].' '.$d->year;
    }
}
