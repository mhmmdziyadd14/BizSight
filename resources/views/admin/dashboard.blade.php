{{-- File: admin/dashboard.blade.php --}}
<x-app-layout>
    <style>
        * { font-family: 'Outfit', sans-serif; }
        
        .bg-gradient-orange { background: linear-gradient(135deg, #F97316 0%, #EA580C 100%); }
        .bg-gradient-navy { background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%); }
        .text-gradient-orange { background: linear-gradient(135deg, #F97316 0%, #F59E0B 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
        
        .stat-card { position: relative; overflow: hidden; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px; background: linear-gradient(90deg, #F97316, #F59E0B); }
        .stat-card:hover { transform: translateY(-4px); box-shadow: 0 20px 25px -12px rgba(0, 0, 0, 0.15); }
        
        .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 40px; font-size: 10px; font-weight: 800; letter-spacing: 0.05em; }
        .status-healthy { background: #10B98110; color: #10B981; border: 1px solid #10B98130; }
        .status-fragile { background: #F59E0B10; color: #F59E0B; border: 1px solid #F9731630; }
        .status-critical { background: #EF444410; color: #EF4444; border: 1px solid #EF444430; }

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
            
            <!-- Header Section -->
            <div class="mb-10 flex flex-col md:flex-row md:items-center justify-between border-b pb-6 border-gray-200 dark:border-white/5 fade-in-up">
                <div>
                    <div class="flex items-center gap-4 mb-2">
                        <div class="w-14 h-14 bg-navy dark:bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg transition-colors">
                            <svg class="w-7 h-7 text-orange-500 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                            </svg>
                        </div>
                        <div>
                            <h1 class="text-3xl font-black tracking-tight text-navy dark:text-white">
                                <span class="text-orange-500">Clarity</span> Labs Admin
                            </h1>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400 font-medium">Monitoring performa bisnis global secara real-time.</p>
                        </div>
                    </div>
                </div>
                <div class="mt-4 md:mt-0">
                    <span class="inline-flex items-center gap-2 bg-green-500/10 text-green-600 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-500/20">
                        <span class="relative flex h-2 w-2">
                            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                            <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        System Online
                    </span>
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
                <!-- Sidebar Admin -->
                <div class="w-full lg:w-64 shrink-0">
                    @include('layouts.admin-sidebar')
                </div>

                <!-- Main Content Panel -->
                <div class="flex-1">
                    <!-- Stats Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 fade-in-up">
                        <div class="stat-card bg-white dark:bg-navy-900 rounded-[24px] shadow-sm border border-gray-100 dark:border-white/5 p-6 relative overflow-hidden group">
                            <div class="absolute -right-4 -top-4 w-20 h-20 bg-orange-50 dark:bg-orange-500/5 rounded-full opacity-50 group-hover:scale-150 transition-all duration-700"></div>
                            <div class="relative z-10">
                                <div class="flex items-center gap-2 mb-3">
                                    <div class="w-8 h-8 bg-orange-50 dark:bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                                    </div>
                                    <div class="text-[10px] font-black text-orange-500 uppercase tracking-wider">Analyzed Products</div>
                                </div>
                                <div class="text-4xl font-black text-navy dark:text-white">{{ $allCalculations->count() }}</div>
                                <p class="mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global Viability Checks</p>
                            </div>
                        </div> 
                        
                        <div class="stat-card bg-white dark:bg-navy-900 rounded-[24px] shadow-sm border border-gray-100 dark:border-white/5 p-6 relative overflow-hidden group">
                            <div class="absolute -right-4 -top-4 w-20 h-20 bg-orange-50 dark:bg-orange-500/5 rounded-full opacity-50 group-hover:scale-150 transition-all duration-700"></div>
                            <div class="relative z-10">
                                <div class="flex items-center gap-2 mb-3">
                                    <div class="w-8 h-8 bg-orange-50 dark:bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-500">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                                    </div>
                                    <div class="text-[10px] font-black text-orange-500 uppercase tracking-wider">Total Registered</div>
                                </div>
                                <div class="text-4xl font-black text-navy dark:text-white">{{ $users->count() }}</div>
                                <p class="mt-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Global Clarity Users</p>
                            </div>
                        </div>
                    </div>

                    <!-- User Monitoring -->
                    <div class="mb-12 fade-in-up">
                        <div class="flex items-center justify-between mb-6">
                            <div class="flex items-center gap-3">
                                <div class="w-10 h-10 bg-navy dark:bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg transition-colors">
                                    <svg class="w-5 h-5 text-orange-500 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                                    </svg>
                                </div>
                                <h2 class="text-xl font-black text-navy dark:text-white uppercase tracking-tight">Recent User Activity</h2>
                            </div>
                            <a href="{{ route('admin.users') }}" class="text-[10px] font-black text-orange-500 uppercase tracking-widest hover:underline">View All Users &rarr;</a>
                        </div>
                        
                        <div class="bg-white dark:bg-navy-900 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/5 overflow-hidden transition-colors">
                            <div class="overflow-x-auto">
                                <table class="w-full text-left">
                                    <thead>
                                        <tr class="bg-gray-50 dark:bg-navy-950 border-b border-gray-100 dark:border-white/5 transition-colors">
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">User Profile</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Tanggal Terdaftar</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Purchased Tools</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Trial & Expiry</th>
                                            <th class="px-8 py-5 text-right text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-50 dark:divide-white/5">
                                        @foreach($users as $user)
                                        <tr class="hover:bg-orange-50/30 dark:hover:bg-white/5 transition-colors">
                                            <td class="px-8 py-6">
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
                                                <div class="text-sm font-bold text-navy dark:text-white">
                                                    <span class="local-time" data-utc="{{ $user->created_at->toIso8601String() }}" data-format="d M Y">{{ $user->created_at->format('d M Y') }}</span>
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

                    <!-- Ecosystem Product Performance & Revenue -->
                    <div class="mb-12 fade-in-up">
                        <div class="flex items-center gap-3 mb-6">
                            <div class="w-10 h-10 bg-navy dark:bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg transition-colors">
                                <svg class="w-5 h-5 text-orange-500 dark:text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16V5" />
                                </svg>
                            </div>
                            <h2 class="text-xl font-black text-navy dark:text-white uppercase tracking-tight">Kinerja Produk & Pemasukan</h2>
                        </div>
                        <div class="bg-white dark:bg-navy-900 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/5 overflow-hidden transition-colors">
                            <div class="overflow-x-auto">
                                <table class="w-full text-left">
                                    <thead>
                                        <tr class="bg-gray-50 dark:bg-navy-950 border-b border-gray-100 dark:border-white/5 transition-colors">
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Nama Produk</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-center">Kode Fitur</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">Harga Satuan</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-center">Jumlah Pembeli</th>
                                            <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">Total Pemasukan</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-50 dark:divide-white/5">
                                        @foreach($productStats as $code => $stat)
                                        <tr class="hover:bg-orange-50/30 dark:hover:bg-white/5 transition-colors">
                                            <td class="px-8 py-6">
                                                <div class="text-base font-bold text-navy dark:text-white transition-colors">{{ $stat['name'] }}</div>
                                            </td>
                                            <td class="px-8 py-6 text-center">
                                                <span class="badge-feature badge-{{ $code }}">{{ strtoupper($code) }}</span>
                                            </td>
                                            <td class="px-8 py-6 text-right font-semibold text-navy dark:text-white">
                                                Rp {{ number_format($code == 'de' ? 249000 : 149000, 0, ',', '.') }}
                                            </td>
                                            <td class="px-8 py-6 text-center text-base font-black text-navy dark:text-white">
                                                {{ $stat['buyers'] }}
                                            </td>
                                            <td class="px-8 py-6 text-right text-base font-black text-orange-500">
                                                Rp {{ number_format($stat['revenue'], 0, ',', '.') }}
                                            </td>
                                        </tr>
                                        @endforeach
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- Global Product Monitoring -->
                    <div class="bg-white dark:bg-navy-900 rounded-[32px] shadow-xl border border-gray-100 dark:border-white/5 overflow-hidden fade-in-up">
                        <div class="bg-navy dark:bg-navy-800 px-8 py-6 flex justify-between items-center transition-colors">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                                    <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                                </div>
                                <h3 class="font-black text-white text-lg tracking-tight uppercase">Global Product Monitoring</h3>
                            </div>
                        </div>
                        
                        <div class="overflow-x-auto">
                            <table class="w-full text-left">
                                <thead>
                                    <tr class="bg-gray-50 dark:bg-navy-950 border-b border-gray-100 dark:border-white/5 transition-colors">
                                        <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Product Instance</th>
                                        <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Ownership</th>
                                        <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Performance</th>
                                        <th class="px-8 py-5 text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right">System Result</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-50 dark:divide-white/5">
                                    @forelse($allCalculations as $calc)
                                    <tr class="hover:bg-orange-50/30 dark:hover:bg-white/5 transition-colors">
                                        <td class="px-8 py-6">
                                            <div class="font-black text-navy dark:text-white text-base">{{ $calc->product_name }}</div>
                                            <div class="text-[9px] font-bold text-orange-500 uppercase mt-1 tracking-widest">ID: #BZS-{{ $calc->id }}</div>
                                        </td>
                                        <td class="px-8 py-6">
                                            <div class="text-sm font-bold text-navy dark:text-gray-300">{{ $calc->user->name }}</div>
                                            <div class="text-xs text-gray-400 dark:text-gray-500">{{ $calc->user->email }}</div>
                                        </td>
                                        <td class="px-8 py-6">
                                            <div class="flex items-center gap-6">
                                                <div>
                                                    <div class="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">Margin</div>
                                                    <div class="text-base font-black text-navy dark:text-white">{{ number_format($calc->net_margin_percent, 1) }}%</div>
                                                </div>
                                                <div>
                                                    <div class="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">BEP</div>
                                                    <div class="text-base font-black text-orange-500">{{ $calc->bep_unit }} <span class="text-[9px] text-gray-400">PCS</span></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="px-8 py-6 text-right">
                                            @php
                                                $label = strtoupper($calc->status_label);
                                                $color = ($label === 'HEALTHY') ? 'status-healthy' : (($label === 'FRAGILE') ? 'status-fragile' : 'status-critical');
                                                $dot = ($label === 'HEALTHY') ? 'bg-green-500' : (($label === 'FRAGILE') ? 'bg-orange-500' : 'bg-red-500');
                                            @endphp
                                            <span class="status-badge {{ $color }}">
                                                <span class="w-1.5 h-1.5 rounded-full {{ $dot }}"></span>
                                                {{ $label }}
                                            </span>
                                        </td>
                                    </tr>
                                    @empty
                                    <tr>
                                        <td colspan="4" class="px-8 py-20 text-center">
                                            <p class="text-gray-400 font-bold italic text-sm">No global product data detected.</p>
                                        </td>
                                    </tr>
                                    @endforelse
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

        @include('admin.partials.edit-user-modal')
        </div>
    </div>
</x-app-layout>