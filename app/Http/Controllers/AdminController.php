<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\BusinessCalculation;
use App\Models\UserAccess;
use App\Models\Order;
use App\Clarity\Playbook\Models\Grant as PlaybookGrant;
use App\Clarity\Playbook\Services\AccessResolver as PlaybookAccessResolver;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class AdminController extends Controller
{
    /**
     * Menampilkan Dashboard Utama Admin.
     */
    public function index()
    {
        $users = User::with('accesses')->orderBy('created_at', 'desc')->get();
        $allCalculations = BusinessCalculation::with('user')->orderBy('created_at', 'desc')->get();

        // Hitung statistik per fitur
        $featureStats = [
            'vcp' => UserAccess::where('feature_code', 'vcp')->count(),
            'pcc' => UserAccess::where('feature_code', 'pcc')->count(),
            'de' => UserAccess::where('feature_code', 'de')->count(),
        ];

        // Inisialisasi statistik produk detail
        $productStats = [
            'pcc' => ['name' => 'Profit Clarity Calculator', 'buyers' => 0, 'revenue' => 0],
            'de' => ['name' => 'Decision Engine', 'buyers' => 0, 'revenue' => 0],
            'vcp' => ['name' => 'Visual Clarity Pack', 'buyers' => 0, 'revenue' => 0],
        ];

        // Hitung secara dinamis
        foreach ($users as $user) {
            if ($user->isAdmin()) {
                continue;
            }

            $accesses = $user->accesses;
            if ($accesses->isEmpty()) {
                continue;
            }

            $midtransAccesses = $accesses->whereNotNull('order_id');
            $scalevAccesses = $accesses->whereNull('order_id')->where('is_trial', false);

            // 1. Process Midtrans orders
            if ($midtransAccesses->isNotEmpty()) {
                $orderIds = $midtransAccesses->pluck('order_id')->unique();
                foreach ($orderIds as $orderId) {
                    $order = Order::with('items.product')->find($orderId);
                    if ($order && $order->status === 'success') {
                        foreach ($order->items as $item) {
                            $prod = $item->product;
                            if ($prod) {
                                if ($prod->type === 'bundle') {
                                    $features = $prod->features;
                                    $numFeatures = count($features);
                                    if ($numFeatures > 0) {
                                        $share = $item->price / $numFeatures;
                                        foreach ($features as $f) {
                                            $fCode = strtolower($f);
                                            if (isset($productStats[$fCode])) {
                                                $productStats[$fCode]['revenue'] += $share;
                                            }
                                        }
                                    }
                                } else {
                                    $fCode = strtolower($prod->features[0] ?? '');
                                    if (isset($productStats[$fCode])) {
                                        $productStats[$fCode]['revenue'] += $item->price;
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 2. Process Scalev / manual accesses
            if ($scalevAccesses->isNotEmpty()) {
                $featureCodes = $scalevAccesses->pluck('feature_code')->map(fn($c) => strtolower($c))->toArray();
                
                $hasPcc = in_array('pcc', $featureCodes);
                $hasDe = in_array('de', $featureCodes);
                $hasVcp = in_array('vcp', $featureCodes);

                if ($hasPcc && $hasDe && $hasVcp) {
                    $share = 389000 / 3;
                    $productStats['pcc']['revenue'] += $share;
                    $productStats['de']['revenue'] += $share;
                    $productStats['vcp']['revenue'] += $share;
                } elseif ($hasPcc && $hasDe) {
                    $share = 279000 / 2;
                    $productStats['pcc']['revenue'] += $share;
                    $productStats['de']['revenue'] += $share;
                } else {
                    if ($hasPcc) {
                        $productStats['pcc']['revenue'] += 149000;
                    }
                    if ($hasDe) {
                        $productStats['de']['revenue'] += 249000;
                    }
                    if ($hasVcp) {
                        $productStats['vcp']['revenue'] += 149000;
                    }
                }
            }

            // 3. Count buyers
            $userFeatures = $accesses->pluck('feature_code')->map(fn($c) => strtolower($c))->unique();
            foreach ($userFeatures as $fCode) {
                if (isset($productStats[$fCode])) {
                    $productStats[$fCode]['buyers']++;
                }
            }
        }

        $playbookGrantsByUser = $this->loadPlaybookGrants();

        return view('admin.dashboard', compact('users', 'allCalculations', 'featureStats', 'productStats', 'playbookGrantsByUser'));
    }

    /**
     * Ambil map status Playbook PWA_2027 & BETA7 per user (aman jika tabel belum dimigrasi).
     */
    private function loadPlaybookGrants(): array
    {
        if (!Schema::hasTable('clarity_playbook_grants')) {
            return [];
        }

        $tz = config('clarity_playbook.timezone', 'Asia/Jakarta');
        $now = now();
        $today = $now->copy()->setTimezone($tz)->toDateString();
        $grouped = PlaybookGrant::orderByDesc('starts_at')->get()->groupBy('user_key');
        $map = [];

        foreach ($grouped as $userKey => $rows) {
            $pwaRows = $rows->where('product', 'PWA_2027');
            $pwaActive = $pwaRows->whereNull('revoked_at')->first(function ($g) use ($now) {
                return $g->starts_at->lte($now) && ($g->ends_before === null || $g->ends_before->gt($now));
            });

            $betaRows = $rows->where('product', 'BETA7');
            $betaLive = $betaRows->whereNull('revoked_at');
            $betaActive = $betaLive->first(fn ($g) => $g->starts_at->lte($now) && ($g->ends_before === null || $g->ends_before->gt($now)));
            $betaScheduled = $betaLive->first(fn ($g) => $g->starts_at->gt($now));
            $betaExpired = $betaLive->first();

            $betaState = 'none';
            $betaDate = $today;
            $betaLastDay = '';
            if ($betaActive) {
                $betaState = 'active';
                $betaDate = $betaActive->starts_at->setTimezone($tz)->toDateString();
                $betaLastDay = $betaActive->ends_before ? $betaActive->ends_before->subSecond()->setTimezone($tz)->toDateString() : '';
            } elseif ($betaScheduled) {
                $betaState = 'scheduled';
                $betaDate = $betaScheduled->starts_at->setTimezone($tz)->toDateString();
                $betaLastDay = $betaScheduled->ends_before ? $betaScheduled->ends_before->subSecond()->setTimezone($tz)->toDateString() : '';
            } elseif ($betaExpired) {
                $betaState = 'expired';
                $betaDate = $betaExpired->starts_at->setTimezone($tz)->toDateString();
                $betaLastDay = $betaExpired->ends_before ? $betaExpired->ends_before->subSecond()->setTimezone($tz)->toDateString() : '';
            } elseif ($betaRows->isNotEmpty()) {
                $betaState = 'revoked';
                $last = $betaRows->first();
                $betaDate = $last->starts_at->setTimezone($tz)->toDateString();
                $betaLastDay = $last->ends_before ? $last->ends_before->subSecond()->setTimezone($tz)->toDateString() : '';
            }

            $map[(string) $userKey] = [
                'pwa_active' => (bool) $pwaActive,
                'beta_state' => $betaState,
                'beta_exists' => $betaRows->isNotEmpty(),
                'beta_date' => $betaDate,
                'beta_last_day' => $betaLastDay,
            ];
        }

        return $map;
    }

    /**
     * Menyetujui akses pengguna (Otorisasi).
     */
    public function approve($id)
    {
        $user = User::findOrFail($id);
        $user->is_approved = true;
        $user->save();

        return redirect()->back()->with('success', 'User access granted successfully.');
    }

    /**
     * Mengupdate detail user (Email/Nama/Telepon) serta kontrol lisensi (Lifetime / Trial / Bundle).
     */
    public function updateUser(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,'.$id,
            'phone' => 'nullable|string|max:255',
            'features' => 'nullable|array',
            'features.*.access_type' => 'nullable|in:none,trial,lifetime',
            'features.*.expires_at' => 'nullable|date',
            'playbook' => 'nullable|array',
            'playbook.pwa_2027' => 'nullable|in:none,active',
            'playbook.beta7' => 'nullable|in:keep,none,active,revoked',
            'playbook.beta7_date' => 'nullable|date_format:Y-m-d',
        ]);

        $user = User::findOrFail($id);
        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
        ]);

        $features = ['pcc', 'de', 'vcp'];
        $submittedFeatures = $request->input('features', []);

        foreach ($features as $feature) {
            $access = UserAccess::where('user_id', $user->id)
                ->whereRaw('LOWER(feature_code) = ?', [$feature])
                ->first();

            $featureData = $submittedFeatures[$feature] ?? [];
            $accessType = $featureData['access_type'] ?? null;

            // Backward compatibility if only is_trial checkbox is submitted
            if (!$accessType) {
                $accessType = isset($featureData['is_trial']) ? 'trial' : ($access && !$access->is_trial ? 'lifetime' : 'none');
            }

            if ($accessType === 'lifetime') {
                if ($access) {
                    $access->update([
                        'feature_code' => $feature,
                        'is_trial' => false,
                        'expires_at' => null,
                    ]);
                } else {
                    UserAccess::create([
                        'user_id' => $user->id,
                        'feature_code' => $feature,
                        'is_trial' => false,
                        'expires_at' => null,
                        'granted_at' => now(),
                    ]);
                }
            } elseif ($accessType === 'trial') {
                $expiresAt = !empty($featureData['expires_at']) ? $featureData['expires_at'] : null;

                if ($access) {
                    $access->update([
                        'feature_code' => $feature,
                        'is_trial' => true,
                        'expires_at' => $expiresAt,
                    ]);
                } else {
                    UserAccess::create([
                        'user_id' => $user->id,
                        'feature_code' => $feature,
                        'is_trial' => true,
                        'expires_at' => $expiresAt,
                        'granted_at' => now(),
                    ]);
                }
            } else {
                // 'none' -> hapus akses fitur
                if ($access) {
                    $access->delete();
                }
            }
        }

        // Update akses Playbook Mobile App (PWA_2027 & BETA7) jika tabel tersedia
        $playbookWarnings = [];
        if ($request->has('playbook') && Schema::hasTable('clarity_playbook_grants')) {
            /** @var PlaybookAccessResolver $resolver */
            $resolver = app(PlaybookAccessResolver::class);
            $pb = $request->input('playbook', []);
            $userKey = PlaybookAccessResolver::userKey($user);

            // 1. Playbook Full App (PWA_2027 - permanen)
            if (($pb['pwa_2027'] ?? null) === 'active') {
                $resolver->grantPlaybook($user, 'Admin Panel', 'admin_panel');
            } elseif (($pb['pwa_2027'] ?? null) === 'none') {
                $resolver->revoke($user, 'PWA_2027');
            }

            // 2. Playbook 7-Day Beta (BETA7 - 7 hari kalender WIB, 1x per akun, tidak diperpanjang)
            $betaAction = $pb['beta7'] ?? 'keep';
            if ($betaAction === 'active') {
                $alreadyHasBeta = PlaybookGrant::where('user_key', $userKey)
                    ->where('product', 'BETA7')
                    ->exists();
                if (! $alreadyHasBeta) {
                    $startDate = !empty($pb['beta7_date'])
                        ? $pb['beta7_date']
                        : now()->setTimezone($resolver->tz())->toDateString();
                    $resolver->activateBeta($user, $startDate, 'admin_panel');
                }
            } elseif ($betaAction === 'revoked' || $betaAction === 'none') {
                $resolver->revoke($user, 'BETA7');
            }
        }

        return redirect()->back()->with('success', 'Data pengguna & akses lisensi berhasil diperbarui.');
    }

    /**
     * Menghapus akun user.
     */
    public function destroy($id)
    {
        $user = User::findOrFail($id);

        // Mencegah admin menghapus dirinya sendiri
        if ($user->id === auth()->id()) {
            if (request()->ajax()) {
                return response()->json(['message' => 'Anda tidak dapat menghapus akun Anda sendiri.'], 403);
            }
            return redirect()->back()->with('error', 'Anda tidak dapat menghapus akun Anda sendiri.');
        }

        $user->delete();

        if (request()->ajax()) {
            return response()->json(['status' => 'success', 'message' => 'User deleted successfully.']);
        }

        return redirect()->back()->with('success', 'User deleted successfully.');
    }

    /**
     * Halaman manajemen user.
     */
    public function users()
    {
        $users = User::with('accesses')->get();
        $playbookGrantsByUser = $this->loadPlaybookGrants();
        return view('admin.users', compact('users', 'playbookGrantsByUser'));
    }

    /**
     * Halaman monitoring produk.
     */
    public function product()
    {
        $allCalculations = BusinessCalculation::with('user')->get();
        return view('admin.product', compact('allCalculations'));
    }

    /**
     * Halaman daftar Product Notifications (Notify Me).
     */
    public function notifications()
    {
        $notifications = \App\Models\ProductNotification::latest()->get();
        return view('admin.notifications', compact('notifications'));
    }
}