{{-- Shared Admin Edit User Modal (Profile + Lifetime / Trial / Bundle Access Controls) --}}
<style>
    [x-cloak] {
        display: none !important;
    }
    .admin-modal-overlay {
        position: fixed !important;
        inset: 0 !important;
        z-index: 9999 !important;
        display: flex;
        align-items: center !important;
        justify-content: center !important;
        padding: 1rem !important;
    }
    .admin-modal-backdrop {
        position: fixed !important;
        inset: 0 !important;
        background: rgba(15, 23, 42, 0.78) !important;
        backdrop-filter: blur(4px) !important;
    }
    .admin-modal-dialog {
        position: relative !important;
        z-index: 10 !important;
        width: 100% !important;
        max-width: 760px !important;
        max-height: 86vh !important;
        display: flex !important;
        flex-direction: column !important;
        border-radius: 1.5rem !important;
        overflow: hidden !important;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45) !important;
        background: #ffffff !important;
        border: 1px solid rgba(15, 23, 42, 0.08) !important;
    }
    .dark .admin-modal-dialog {
        background: #0f172a !important;
        border-color: rgba(255, 255, 255, 0.1) !important;
    }
    .admin-modal-header {
        flex-shrink: 0 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        padding: 1rem 1.5rem !important;
        border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
        background: #f8fafc !important;
    }
    .dark .admin-modal-header {
        background: #020617 !important;
        border-bottom-color: rgba(255, 255, 255, 0.08) !important;
    }
    .admin-modal-body {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        padding: 1.25rem 1.5rem !important;
    }
    .admin-modal-grid {
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 1.25rem !important;
    }
    @media (min-width: 768px) {
        .admin-modal-grid {
            grid-template-columns: 1fr 1.15fr !important;
            gap: 1.5rem !important;
        }
    }
    .admin-modal-footer {
        flex-shrink: 0 !important;
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 0.75rem !important;
        padding: 0.9rem 1.5rem !important;
        border-top: 1px solid rgba(15, 23, 42, 0.08) !important;
        background: #f8fafc !important;
    }
    .dark .admin-modal-footer {
        background: #020617 !important;
        border-top-color: rgba(255, 255, 255, 0.08) !important;
    }
    .admin-modal-close-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 2rem !important;
        height: 2rem !important;
        border-radius: 0.65rem !important;
        background: rgba(148, 163, 184, 0.14) !important;
        color: #64748b !important;
        cursor: pointer !important;
        transition: all 0.15s ease !important;
    }
    .admin-modal-close-btn:hover {
        background: rgba(239, 68, 68, 0.15) !important;
        color: #ef4444 !important;
    }

    .bundle-quick-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.5rem;
    }
    .bundle-quick-btn {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        text-align: left;
        padding: 0.55rem 0.7rem;
        border-radius: 0.75rem;
        border: 1px solid #e2e8f0;
        background: #ffffff;
        transition: all 0.15s ease;
        cursor: pointer;
    }
    .dark .bundle-quick-btn {
        background: #0f172a;
        border-color: rgba(255, 255, 255, 0.08);
    }
    .bundle-quick-btn:hover {
        border-color: #f97316;
    }
    .bundle-quick-btn.bundle-active {
        border-color: #10b981;
        background: rgba(16, 185, 129, 0.08);
    }
    .dark .bundle-quick-btn.bundle-active {
        border-color: rgba(16, 185, 129, 0.6);
        background: rgba(16, 185, 129, 0.14);
    }

    .access-mode-group {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.25rem;
        background: rgba(15, 23, 42, 0.05);
        padding: 0.2rem;
        border-radius: 0.65rem;
        margin-top: 0.5rem;
    }
    .dark .access-mode-group {
        background: rgba(255, 255, 255, 0.05);
    }
    .access-mode-btn {
        padding: 0.35rem 0.45rem;
        border-radius: 0.5rem;
        font-size: 10px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        transition: all 0.15s ease;
        cursor: pointer;
        border: 1px solid transparent;
        color: #64748b;
        background: transparent;
        text-align: center;
    }
    .dark .access-mode-btn {
        color: #94a3b8;
    }
    .access-mode-btn:hover {
        color: #0f172a;
    }
    .dark .access-mode-btn:hover {
        color: #ffffff;
    }
    .access-mode-btn.is-none {
        background: #ffffff;
        color: #334155;
        border-color: #e2e8f0;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
    .dark .access-mode-btn.is-none {
        background: #1e293b;
        color: #e2e8f0;
        border-color: rgba(255, 255, 255, 0.1);
    }
    .access-mode-btn.is-trial {
        background: #f97316;
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(249, 115, 22, 0.3);
    }
    .access-mode-btn.is-lifetime {
        background: #10b981;
        color: #ffffff;
        box-shadow: 0 2px 6px rgba(16, 185, 129, 0.3);
    }
</style>

<!-- Edit Modal -->
<div x-show="editModal"
     @keydown.escape.window="editModal = false"
     class="admin-modal-overlay"
     style="display: none;"
     x-cloak>
    <div class="admin-modal-backdrop" @click="editModal = false"></div>

    <div class="admin-modal-dialog"
         x-transition:enter="transition ease-out duration-200"
         x-transition:enter-start="opacity-0 scale-95"
         x-transition:enter-end="opacity-100 scale-100">
        
        <!-- Modal Header (Fixed Top) -->
        <div class="admin-modal-header">
            <div class="flex items-center gap-3">
                <div class="w-9 h-9 bg-gradient-orange rounded-xl flex items-center justify-center shadow-md shrink-0">
                    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </div>
                <div>
                    <h2 class="text-base font-black text-navy dark:text-white leading-tight">Edit Data Pengguna</h2>
                    <p class="text-[11px] text-gray-500 dark:text-gray-400 font-medium">Kelola profil & akses Lifetime / Trial / Bundle</p>
                </div>
            </div>
            <button type="button" @click="editModal = false" class="admin-modal-close-btn" title="Tutup" aria-label="Tutup">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <!-- Modal Body (Scrollable Middle) -->
        <form :action="'/admin/users/' + selectedUser.id" method="POST" id="edit-user-form" class="admin-modal-body">
            @csrf
            @method('PUT')

            <div class="admin-modal-grid">
                
                <!-- Left Column: Personal Info & Metadata -->
                <div class="space-y-3.5">
                    <h3 class="text-[11px] font-black text-orange-500 uppercase tracking-widest border-b border-gray-100 dark:border-white/5 pb-1.5">Informasi Profil</h3>
                    
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Nama Lengkap</label>
                        <input type="text" name="name" x-model="selectedUser.name" required
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-bold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>
 
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Alamat Email</label>
                        <input type="email" name="email" x-model="selectedUser.email" required
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-bold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>

                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">No Telepon</label>
                        <input type="text" name="phone" x-model="selectedUser.phone" placeholder="-"
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-200 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs font-bold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>

                    <div class="grid grid-cols-2 gap-3 pt-1">
                        <div>
                            <span class="block text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Terdaftar Pada</span>
                            <div class="bg-gray-50 dark:bg-navy-950 rounded-xl px-3 py-2 text-[11px] font-bold text-navy dark:text-slate-300 border border-gray-100 dark:border-white/5" x-text="selectedUser.created_at"></div>
                        </div>
                        <div>
                            <span class="block text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Akses Saat Ini</span>
                            <div class="bg-gray-50 dark:bg-navy-950 rounded-xl px-3 py-2 flex flex-wrap gap-1 text-navy dark:text-white border border-gray-100 dark:border-white/5" x-html="selectedUser.products_html || '<span class=\'text-gray-400 dark:text-gray-600 italic font-bold text-[10px]\'>Tidak Ada</span>'"></div>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Lifetime, Bundle & Trial Access Controls -->
                <div class="space-y-3">
                    <h3 class="text-[11px] font-black text-orange-500 uppercase tracking-widest border-b border-gray-100 dark:border-white/5 pb-1.5">Kontrol Akses Paket & Bundle</h3>

                    <!-- Quick Bundle Activation -->
                    <div class="bg-gray-50 dark:bg-navy-950 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Aktifkan Cepat Bundle (Lifetime)</span>
                            <button type="button"
                                    @click="if(selectedUser.accesses) { ['pcc','de','vcp'].forEach(f => { if(selectedUser.accesses[f]) { selectedUser.accesses[f].access_type = 'none'; selectedUser.accesses[f].expires_at = ''; } }); }"
                                    class="text-[9px] font-black text-red-500 hover:underline uppercase tracking-wider cursor-pointer">
                                Reset Semua
                            </button>
                        </div>
                        <div class="bundle-quick-grid">
                            <!-- Bundle Essentials: PCC + DE -->
                            <button type="button"
                                    @click="if(selectedUser.accesses) { selectedUser.accesses.pcc.access_type = 'lifetime'; selectedUser.accesses.pcc.expires_at = ''; selectedUser.accesses.de.access_type = 'lifetime'; selectedUser.accesses.de.expires_at = ''; }"
                                    :class="(selectedUser.accesses && selectedUser.accesses.pcc && selectedUser.accesses.de && selectedUser.accesses.pcc.access_type === 'lifetime' && selectedUser.accesses.de.access_type === 'lifetime' && selectedUser.accesses.vcp.access_type !== 'lifetime') ? 'bundle-active' : ''"
                                    class="bundle-quick-btn">
                                <span class="text-[11px] font-black text-navy dark:text-white">Bundle Essentials</span>
                                <span class="text-[9px] font-bold text-gray-400 dark:text-gray-500 mt-0.5">Clarity Profit + Decision Eng</span>
                            </button>

                            <!-- Bundle Clarity Full: PCC + DE + VCP -->
                            <button type="button"
                                    @click="if(selectedUser.accesses) { ['pcc','de','vcp'].forEach(f => { if(selectedUser.accesses[f]) { selectedUser.accesses[f].access_type = 'lifetime'; selectedUser.accesses[f].expires_at = ''; } }); }"
                                    :class="(selectedUser.accesses && selectedUser.accesses.pcc && selectedUser.accesses.de && selectedUser.accesses.vcp && selectedUser.accesses.pcc.access_type === 'lifetime' && selectedUser.accesses.de.access_type === 'lifetime' && selectedUser.accesses.vcp.access_type === 'lifetime') ? 'bundle-active' : ''"
                                    class="bundle-quick-btn">
                                <span class="text-[11px] font-black text-orange-500">Bundle Clarity Full</span>
                                <span class="text-[9px] font-bold text-gray-400 dark:text-gray-500 mt-0.5">Semua 3 Paket Lifetime</span>
                            </button>
                        </div>
                    </div>

                    @php
                        $adminPackageList = [
                            'pcc' => ['title' => 'Clarity Profit (PCC)', 'subtitle' => 'Profit Clarity Calculator'],
                            'de'  => ['title' => 'Decision Engine (DE)', 'subtitle' => 'Business Viability Engine'],
                            'vcp' => ['title' => 'Clarity Visual (VCP)', 'subtitle' => 'Visual Clarity Pack'],
                        ];
                    @endphp

                    @foreach($adminPackageList as $pkgCode => $pkgMeta)
                    <div class="bg-gray-50 dark:bg-navy-950 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                        <input type="hidden"
                               name="features[{{ $pkgCode }}][access_type]"
                               :value="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} ? selectedUser.accesses.{{ $pkgCode }}.access_type : 'none'">

                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <div class="text-xs font-extrabold text-navy dark:text-white leading-tight">{{ $pkgMeta['title'] }}</div>
                                <div class="text-[9px] font-medium text-gray-400 dark:text-gray-500">{{ $pkgMeta['subtitle'] }}</div>
                            </div>

                            <!-- Live Status Pill -->
                            <template x-if="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'lifetime'">
                                <span class="text-[9px] font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-green-500/20">LIFETIME</span>
                            </template>
                            <template x-if="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'trial'">
                                <span class="text-[9px] font-black text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-orange-500/20">TRIAL</span>
                            </template>
                            <template x-if="!selectedUser.accesses || !selectedUser.accesses.{{ $pkgCode }} || selectedUser.accesses.{{ $pkgCode }}.access_type === 'none'">
                                <span class="text-[9px] font-black text-gray-400 dark:text-gray-500 bg-gray-200/60 dark:bg-white/5 px-2 py-0.5 rounded-md uppercase tracking-wider">NONAKTIF</span>
                            </template>
                        </div>

                        <!-- 3-Way Segmented Access Selector -->
                        <div class="access-mode-group">
                            <button type="button"
                                    @click="if(selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }}) { selectedUser.accesses.{{ $pkgCode }}.access_type = 'none'; selectedUser.accesses.{{ $pkgCode }}.expires_at = ''; }"
                                    :class="(!selectedUser.accesses || !selectedUser.accesses.{{ $pkgCode }} || selectedUser.accesses.{{ $pkgCode }}.access_type === 'none') ? 'is-none' : ''"
                                    class="access-mode-btn">
                                Nonaktif
                            </button>
                            <button type="button"
                                    @click="if(selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }}) { selectedUser.accesses.{{ $pkgCode }}.access_type = 'trial'; }"
                                    :class="(selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'trial') ? 'is-trial' : ''"
                                    class="access-mode-btn">
                                Trial
                            </button>
                            <button type="button"
                                    @click="if(selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }}) { selectedUser.accesses.{{ $pkgCode }}.access_type = 'lifetime'; selectedUser.accesses.{{ $pkgCode }}.expires_at = ''; }"
                                    :class="(selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'lifetime') ? 'is-lifetime' : ''"
                                    class="access-mode-btn">
                                Lifetime
                            </button>
                        </div>

                        <!-- Trial Expiry Date Input -->
                        <template x-if="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'trial'">
                            <div class="mt-2.5" x-transition>
                                <label class="block text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Batas Akhir Trial</label>
                                <input type="date" name="features[{{ $pkgCode }}][expires_at]" x-model="selectedUser.accesses.{{ $pkgCode }}.expires_at" 
                                       class="w-full bg-white dark:bg-navy-900 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                            </div>
                        </template>
                    </div>
                    @endforeach

                    <!-- Playbook Mobile App (PWA) Section -->
                    <h3 class="text-[11px] font-black text-orange-500 uppercase tracking-widest border-b border-gray-100 dark:border-white/5 pb-1.5 pt-2">Playbook Mobile App (PWA)</h3>

                    <!-- PWA Full App (PWA_2027) -->
                    <div class="bg-gray-50 dark:bg-navy-950 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                        <input type="hidden" name="playbook[pwa_2027]" :value="selectedUser.playbook ? selectedUser.playbook.pwa_2027 : 'none'">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <div class="text-xs font-extrabold text-navy dark:text-white leading-tight">Interactive Playbook (Full App)</div>
                                <div class="text-[9px] font-medium text-gray-400 dark:text-gray-500">/playbook · 13 bab + PDF · Permanen</div>
                            </div>
                            <template x-if="selectedUser.playbook && selectedUser.playbook.pwa_2027 === 'active'">
                                <span class="text-[9px] font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-green-500/20">LIFETIME</span>
                            </template>
                            <template x-if="!selectedUser.playbook || selectedUser.playbook.pwa_2027 !== 'active'">
                                <span class="text-[9px] font-black text-gray-400 dark:text-gray-500 bg-gray-200/60 dark:bg-white/5 px-2 py-0.5 rounded-md uppercase tracking-wider">NONAKTIF</span>
                            </template>
                        </div>
                        <div class="access-mode-group" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
                            <button type="button"
                                    @click="if(selectedUser.playbook) selectedUser.playbook.pwa_2027 = 'none'"
                                    :class="(!selectedUser.playbook || selectedUser.playbook.pwa_2027 !== 'active') ? 'is-none' : ''"
                                    class="access-mode-btn">
                                Nonaktif
                            </button>
                            <button type="button"
                                    @click="if(selectedUser.playbook) selectedUser.playbook.pwa_2027 = 'active'"
                                    :class="(selectedUser.playbook && selectedUser.playbook.pwa_2027 === 'active') ? 'is-lifetime' : ''"
                                    class="access-mode-btn">
                                Aktif (Lifetime)
                            </button>
                        </div>
                    </div>

                    <!-- Playbook 7-Day Beta (BETA7) -->
                    <div class="bg-gray-50 dark:bg-navy-950 p-3 rounded-xl border border-gray-100 dark:border-white/5">
                        <input type="hidden" name="playbook[beta7]" :value="selectedUser.playbook ? selectedUser.playbook.beta7 : 'keep'">
                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <div class="text-xs font-extrabold text-navy dark:text-white leading-tight">Playbook 7-Day Beta (Trial)</div>
                                <div class="text-[9px] font-medium text-gray-400 dark:text-gray-500">/playbook-beta · 7 hari WIB · 1x/akun</div>
                            </div>
                            <template x-if="selectedUser.playbook && selectedUser.playbook.beta7_state === 'active'">
                                <span class="text-[9px] font-black text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-purple-500/20">AKTIF</span>
                            </template>
                            <template x-if="selectedUser.playbook && selectedUser.playbook.beta7_state === 'scheduled'">
                                <span class="text-[9px] font-black text-orange-500 bg-orange-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-orange-500/20">TERJADWAL</span>
                            </template>
                            <template x-if="selectedUser.playbook && selectedUser.playbook.beta7_state === 'expired'">
                                <span class="text-[9px] font-black text-red-500 bg-red-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider border border-red-500/20">EXPIRED</span>
                            </template>
                            <template x-if="selectedUser.playbook && selectedUser.playbook.beta7_state === 'revoked'">
                                <span class="text-[9px] font-black text-gray-400 bg-gray-200/60 dark:bg-white/5 px-2 py-0.5 rounded-md uppercase tracking-wider">DICABUT</span>
                            </template>
                            <template x-if="!selectedUser.playbook || selectedUser.playbook.beta7_state === 'none'">
                                <span class="text-[9px] font-black text-gray-400 dark:text-gray-500 bg-gray-200/60 dark:bg-white/5 px-2 py-0.5 rounded-md uppercase tracking-wider">NONAKTIF</span>
                            </template>
                        </div>

                        <!-- Never activated before: allow 1x activation -->
                        <template x-if="selectedUser.playbook && !selectedUser.playbook.beta7_exists">
                            <div>
                                <div class="access-mode-group" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
                                    <button type="button"
                                            @click="selectedUser.playbook.beta7 = 'keep'"
                                            :class="selectedUser.playbook.beta7 !== 'active' ? 'is-none' : ''"
                                            class="access-mode-btn">
                                        Nonaktif
                                    </button>
                                    <button type="button"
                                            @click="selectedUser.playbook.beta7 = 'active'"
                                            :class="selectedUser.playbook.beta7 === 'active' ? 'is-trial' : ''"
                                            class="access-mode-btn">
                                        Aktifkan 7 Hari
                                    </button>
                                </div>
                                <div x-show="selectedUser.playbook.beta7 === 'active'" class="mt-2.5" x-transition>
                                    <label class="block text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Tanggal Mulai Hari ke-1 (WIB)</label>
                                    <input type="date" name="playbook[beta7_date]" x-model="selectedUser.playbook.beta7_date"
                                           class="w-full bg-white dark:bg-navy-900 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                                    <p class="text-[9px] text-gray-400 mt-1 ml-1">Berakhir 23.59 WIB hari ke-7 (mode export-only sesudahnya).</p>
                                </div>
                            </div>
                        </template>

                        <!-- Currently active or scheduled: allow keep or revoke -->
                        <template x-if="selectedUser.playbook && (selectedUser.playbook.beta7_state === 'active' || selectedUser.playbook.beta7_state === 'scheduled')">
                            <div class="mt-2">
                                <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1.5">
                                    Periode: <span class="text-navy dark:text-white" x-text="selectedUser.playbook.beta7_date"></span> s/d <span class="text-navy dark:text-white" x-text="selectedUser.playbook.beta7_last_day"></span> (23.59 WIB)
                                </p>
                                <div class="access-mode-group" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
                                    <button type="button"
                                            @click="selectedUser.playbook.beta7 = 'keep'"
                                            :class="selectedUser.playbook.beta7 !== 'revoked' ? 'is-lifetime' : ''"
                                            class="access-mode-btn">
                                        Pertahankan
                                    </button>
                                    <button type="button"
                                            @click="selectedUser.playbook.beta7 = 'revoked'"
                                            :class="selectedUser.playbook.beta7 === 'revoked' ? 'is-none' : ''"
                                            class="access-mode-btn">
                                        Cabut Akses
                                    </button>
                                </div>
                            </div>
                        </template>

                        <!-- Expired or revoked: 1x per account rule -->
                        <template x-if="selectedUser.playbook && selectedUser.playbook.beta7_exists && selectedUser.playbook.beta7_state !== 'active' && selectedUser.playbook.beta7_state !== 'scheduled'">
                            <p class="text-[10px] font-medium text-gray-400 mt-2">
                                Riwayat beta: <span x-text="selectedUser.playbook.beta7_date"></span> s/d <span x-text="selectedUser.playbook.beta7_last_day"></span>. Tidak bisa diperpanjang (aturan 1x per akun).
                            </p>
                        </template>
                    </div>
                </div>
            </div>
        </form>

        <!-- Modal Footer Actions (Fixed Bottom) -->
        <div class="admin-modal-footer">
            <!-- Delete Button (Left Aligned) -->
            <form :action="'/admin/users/' + selectedUser.id" method="POST" 
                  onsubmit="return confirm('Apakah Anda yakin ingin menghapus akun ini? Semua data terkait (HPP, brief, dll) akan terhapus permanen.')">
                @csrf
                @method('DELETE')
                <button type="submit" class="px-4 py-2 bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-500 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer">
                    Hapus Akun
                </button>
            </form>

            <!-- Save / Cancel Buttons (Right Aligned) -->
            <div class="flex items-center gap-2.5">
                <button type="button" @click="editModal = false" 
                        class="px-5 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-navy-800 dark:hover:bg-navy-700 text-gray-500 dark:text-gray-300 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer">
                    Tutup
                </button>
                <button type="submit" form="edit-user-form" 
                        class="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-orange-500/20 transition-all cursor-pointer">
                    Simpan Perubahan
                </button>
            </div>
        </div>
    </div>
</div>
