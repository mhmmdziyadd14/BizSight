{{-- File: admin/users.blade.php --}}
<x-app-layout>
    <style>
        :root {
            --ora: #F97316;
            --ora-dk: #EA580C;
            --navy: #0F172A;
        }
        
        * { font-family: 'Outfit', sans-serif; }
        
        .bg-gradient-orange { background: linear-gradient(135deg, var(--ora) 0%, var(--ora-dk) 100%); }
        .text-gradient-orange { background: linear-gradient(135deg, var(--ora) 0%, #F59E0B 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
        
        .card-hover { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 20px 25px -12px rgba(0, 0, 0, 0.1); }
        
        .status-approved { background: #10B98110; color: #059669; border: 1px solid #10B98130; }
        .status-pending { background: #F59E0B10; color: #F59E0B; border: 1px solid #F9731630; }
        
        .dark .status-approved { background: rgba(16, 185, 129, 0.1); color: #34d399; border-color: rgba(16, 185, 129, 0.2); }
        .dark .status-pending { background: rgba(245, 158, 11, 0.1); color: #fbbf24; border-color: rgba(245, 158, 11, 0.2); }

        .badge-feature { font-size: 9px; font-weight: 800; padding: 4px 10px; border-radius: 30px; text-transform: uppercase; letter-spacing: 0.05em; }
        .badge-vcp { background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; }
        .badge-pcc { background: #fdf2f8; color: #db2777; border: 1px solid #fbcfe8; }
        .badge-de { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
        .badge-pwa { background: #fff7ed; color: #ea580c; border: 1px solid #fed7aa; }
        .badge-beta { background: #f5f3ff; color: #7c3aed; border: 1px solid #ddd6fe; }
        
        .dark .badge-vcp { background: rgba(37, 99, 235, 0.1); color: #60a5fa; border-color: rgba(37, 99, 235, 0.2); }
        .dark .badge-pcc { background: rgba(219, 39, 119, 0.1); color: #f472b6; border-color: rgba(219, 39, 119, 0.2); }
        .dark .badge-de { background: rgba(22, 163, 74, 0.1); color: #4ade80; border-color: rgba(22, 163, 74, 0.2); }
        .dark .badge-pwa { background: rgba(249, 115, 22, 0.12); color: #fb923c; border-color: rgba(249, 115, 22, 0.25); }
        .dark .badge-beta { background: rgba(124, 58, 237, 0.12); color: #a78bfa; border-color: rgba(124, 58, 237, 0.25); }

        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in-up { animation: fadeInUp 0.5s ease-out; }
    </style>

    <div class="py-10 bg-gray-50 dark:bg-navy-950 min-h-screen transition-colors duration-500" x-data="{ editModal: false, selectedUser: {id: null, name: '', email: '', phone: '', created_at: '', products_html: '', accesses: {}, playbook: {pwa_2027: 'none', beta7: 'keep', beta7_state: 'none', beta7_exists: false, beta7_date: '', beta7_last_day: ''}} }">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <!-- Header -->
            <div class="mb-10 flex flex-col md:flex-row md:items-center justify-between border-b pb-6 border-gray-200 dark:border-white/5 fade-in-up">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-navy dark:bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg transition-colors">
                        <svg class="w-7 h-7 text-orange-500 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                    </div>
                    <div>
                        <h1 class="text-3xl font-black text-navy dark:text-white transition-colors"><span class="text-orange-500">User</span> Database</h1>
                        <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">Kelola akses, edit informasi, dan pantau pembelian pengguna.</p>
                    </div>
                </div>
            </div>
 
            <div class="flex flex-col lg:flex-row gap-8">
                <!-- Sidebar Admin -->
                <div class="w-full lg:w-64 shrink-0">
                    @include('layouts.admin-sidebar')
                </div>
 
                <div class="flex-1">
                    <!-- Table -->
                    <div class="bg-white dark:bg-navy-900 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/5 overflow-hidden fade-in-up transition-colors">
                        <div class="overflow-x-auto">
                            <table class="min-w-full divide-y divide-gray-100 dark:divide-white/5">
                                <thead class="bg-gray-50/50 dark:bg-navy-950/50 transition-colors">
                                    <tr>
                                        <th class="px-8 py-5 text-left text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">User Profile</th>
                                        <th class="px-8 py-5 text-left text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Purchased Tools</th>
                                        <th class="px-8 py-5 text-left text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Trial & Expiry</th>
                                        <th class="px-8 py-5 text-right text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Actions</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-50 dark:divide-white/5 bg-white dark:bg-navy-900 transition-colors">
                                    @foreach($users as $user)
                                    <tr class="hover:bg-orange-50/30 dark:hover:bg-white/5 transition-colors">
                                        <td class="px-8 py-6 whitespace-nowrap">
                                            <div class="flex items-center gap-4">
                                                <div class="w-10 h-10 bg-navy dark:bg-navy-800 rounded-xl flex items-center justify-center text-orange-500 font-black shadow-sm transition-colors">
                                                    {{ strtoupper(substr($user->name, 0, 1)) }}
                                                </div>
                                                <div>
                                                    <div class="text-base font-bold text-navy dark:text-white transition-colors">{{ $user->name }}</div>
                                                    <div class="text-xs text-gray-400 dark:text-gray-500 font-medium">{{ $user->email }}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="px-8 py-6">
                                            <div class="flex flex-wrap gap-2">
                                                @php
                                                    $userFeatures = $user->accesses->pluck('feature_code')->map(fn($f) => strtolower($f))->toArray();
                                                    $pbInfo = $playbookGrantsByUser[(string) $user->id] ?? [
                                                        'pwa_active' => false,
                                                        'beta_state' => 'none',
                                                        'beta_exists' => false,
                                                        'beta_date' => now()->setTimezone('Asia/Jakarta')->toDateString(),
                                                        'beta_last_day' => '',
                                                    ];
                                                    $productsHtml = '';
                                                    if (in_array('vcp', $userFeatures)) {
                                                        $productsHtml .= "<span class='badge-feature badge-vcp'>Visual Pack</span>";
                                                    }
                                                    if (in_array('pcc', $userFeatures)) {
                                                        $productsHtml .= "<span class='badge-feature badge-pcc'>Profit Calc</span>";
                                                    }
                                                    if (in_array('de', $userFeatures)) {
                                                        $productsHtml .= "<span class='badge-feature badge-de'>Decision Eng</span>";
                                                    }
                                                    if ($pbInfo['pwa_active']) {
                                                        $productsHtml .= "<span class='badge-feature badge-pwa'>Playbook App</span>";
                                                    }
                                                    if (in_array($pbInfo['beta_state'], ['active', 'scheduled'])) {
                                                        $productsHtml .= "<span class='badge-feature badge-beta'>Beta 7D</span>";
                                                    }
                                                @endphp
                                                @if(empty($userFeatures) && !$pbInfo['pwa_active'] && !in_array($pbInfo['beta_state'], ['active', 'scheduled']))
                                                    <span class="text-[10px] text-gray-300 dark:text-gray-600 italic font-bold">No Purchases</span>
                                                @else
                                                    {!! $productsHtml !!}
                                                @endif
                                            </div>
                                        </td>
                                        <td class="px-8 py-6">
                                            <div class="space-y-1.5">
                                                @php
                                                    $trials = $user->accesses->where('is_trial', true);
                                                    $lifetimes = $user->accesses->where('is_trial', false);
                                                @endphp
                                                @if($trials->isEmpty() && $lifetimes->isEmpty() && !$pbInfo['pwa_active'] && $pbInfo['beta_state'] === 'none')
                                                    <span class="text-xs text-gray-400 font-bold">-</span>
                                                @else
                                                    @if($lifetimes->isNotEmpty())
                                                        <div class="flex items-center gap-1.5 text-xs">
                                                            <span class="font-black uppercase tracking-wider text-[10px] text-green-600 dark:text-green-400">
                                                                LIFETIME:
                                                            </span>
                                                            <span class="text-navy dark:text-white font-bold">
                                                                {{ $lifetimes->count() >= 3 ? 'Full Bundle' : $lifetimes->pluck('feature_code')->map(fn($c) => strtoupper($c))->implode(', ') }}
                                                            </span>
                                                        </div>
                                                    @endif
                                                    @if($pbInfo['pwa_active'])
                                                        <div class="flex items-center gap-1.5 text-xs">
                                                            <span class="font-black uppercase tracking-wider text-[10px] text-orange-500">PWA:</span>
                                                            <span class="text-navy dark:text-white font-bold">Full App</span>
                                                        </div>
                                                    @endif
                                                    @if($pbInfo['beta_state'] !== 'none')
                                                        <div class="flex items-center gap-1.5 text-xs">
                                                            <span class="font-black uppercase tracking-wider text-[10px] {{ in_array($pbInfo['beta_state'], ['active','scheduled']) ? 'text-purple-500' : 'text-gray-400' }}">BETA7:</span>
                                                            @if($pbInfo['beta_state'] === 'expired')
                                                                <span class="text-red-500 font-bold">Expired</span>
                                                            @elseif($pbInfo['beta_state'] === 'revoked')
                                                                <span class="text-gray-400 font-bold">Revoked</span>
                                                            @elseif($pbInfo['beta_state'] === 'scheduled')
                                                                <span class="text-navy dark:text-white font-bold">Mulai {{ \Carbon\Carbon::parse($pbInfo['beta_date'])->format('d M Y') }}</span>
                                                            @else
                                                                <span class="text-navy dark:text-white font-bold">s/d {{ \Carbon\Carbon::parse($pbInfo['beta_last_day'])->format('d M Y') }}</span>
                                                            @endif
                                                        </div>
                                                    @endif
                                                    @foreach($trials as $trial)
                                                        @php
                                                            $isExpired = $trial->expires_at && now()->greaterThan($trial->expires_at);
                                                        @endphp
                                                        <div class="flex items-center gap-1.5 text-xs">
                                                            <span class="font-black uppercase tracking-wider text-[10px] {{ $isExpired ? 'text-gray-400' : 'text-orange-500' }}">
                                                                {{ strtoupper($trial->feature_code) }}:
                                                            </span>
                                                            @if($isExpired)
                                                                <span class="text-red-500 font-bold">Expired</span>
                                                            @else
                                                                <span class="text-navy dark:text-white font-bold">
                                                                    {{ $trial->expires_at ? $trial->expires_at->format('d M Y') : 'Active' }}
                                                                </span>
                                                            @endif
                                                        </div>
                                                    @endforeach
                                                @endif
                                            </div>
                                        </td>
                                        @php
                                            $featureMap = [];
                                            $coreFeatures = ['pcc', 'de', 'vcp'];
                                            foreach ($coreFeatures as $fc) {
                                                $access = $user->accesses->first(fn($a) => strtolower($a->feature_code) === $fc);
                                                if ($access) {
                                                    $featureMap[$fc] = [
                                                        'id' => $access->id,
                                                        'feature_code' => strtoupper($fc),
                                                        'access_type' => $access->is_trial ? 'trial' : 'lifetime',
                                                        'is_trial' => (bool)$access->is_trial,
                                                        'expires_at' => $access->expires_at ? $access->expires_at->format('Y-m-d') : '',
                                                        'is_lifetime' => !$access->is_trial,
                                                    ];
                                                } else {
                                                    $featureMap[$fc] = [
                                                        'id' => null,
                                                        'feature_code' => strtoupper($fc),
                                                        'access_type' => 'none',
                                                        'is_trial' => false,
                                                        'expires_at' => '',
                                                        'is_lifetime' => false,
                                                    ];
                                                }
                                            }
                                            $accessesJson = json_encode($featureMap);
                                            $playbookJson = json_encode([
                                                'pwa_2027' => $pbInfo['pwa_active'] ? 'active' : 'none',
                                                'beta7' => 'keep',
                                                'beta7_state' => $pbInfo['beta_state'],
                                                'beta7_exists' => $pbInfo['beta_exists'],
                                                'beta7_date' => $pbInfo['beta_date'],
                                                'beta7_last_day' => $pbInfo['beta_last_day'],
                                            ]);
                                        @endphp
                                        <td class="px-8 py-6 text-right">
                                            <button @click="selectedUser = {
                                                        id: {{ $user->id }}, 
                                                        name: {{ json_encode($user->name) }}, 
                                                        email: {{ json_encode($user->email) }}, 
                                                        phone: {{ json_encode($user->phone ?? '') }},
                                                        created_at: {{ json_encode($user->created_at->format('d M Y H:i')) }},
                                                        products_html: {{ json_encode($productsHtml) }},
                                                        accesses: {{ $accessesJson }},
                                                        playbook: {{ $playbookJson }}
                                                    }; editModal = true" 
                                                    class="bg-navy-900 dark:bg-navy-800 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl hover:bg-black transition-all">
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                    @endforeach
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
 
        @include('admin.partials.edit-user-modal')
    </div>
</x-app-layout>