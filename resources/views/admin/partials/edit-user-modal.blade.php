{{-- Shared Admin Edit User Modal (Profile + Lifetime / Trial / Bundle Access Controls) --}}
<style>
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
        padding: 0.65rem 0.75rem;
        border-radius: 0.85rem;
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
        transform: translateY(-1px);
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
        padding: 0.25rem;
        border-radius: 0.75rem;
        margin-top: 0.65rem;
    }
    .dark .access-mode-group {
        background: rgba(255, 255, 255, 0.05);
    }
    .access-mode-btn {
        padding: 0.4rem 0.5rem;
        border-radius: 0.55rem;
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
<div x-show="editModal" class="fixed inset-0 z-50 flex items-center justify-center p-4" x-cloak>
    <div class="absolute inset-0 bg-navy/80 backdrop-blur-sm" @click="editModal = false"></div>
    <div class="bg-white dark:bg-navy-900 w-full max-w-4xl rounded-[32px] overflow-hidden relative shadow-2xl scale-in transition-colors max-h-[90vh] flex flex-col"
         @click.away="editModal = false"
         x-transition:enter="transition ease-out duration-300"
         x-transition:enter-start="opacity-0 scale-95"
         x-transition:enter-end="opacity-100 scale-100">
        
        <!-- Modal Header -->
        <div class="bg-gray-50 dark:bg-navy-950 px-8 py-5 border-b border-gray-100 dark:border-white/5 flex justify-between items-center shrink-0">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-orange rounded-xl flex items-center justify-center shadow-md">
                    <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </div>
                <div>
                    <h2 class="text-xl font-black text-navy dark:text-white">Edit Data Pengguna</h2>
                    <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Perbarui profil dan kontrol lisensi Lifetime, Trial, atau Bundle</p>
                </div>
            </div>
            <button type="button" @click="editModal = false" class="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-all transform hover:rotate-90 duration-200">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>

        <!-- Modal Body (Scrollable form) -->
        <form :action="'/admin/users/' + selectedUser.id" method="POST" id="edit-user-form" class="flex-1 overflow-y-auto p-8">
            @csrf
            @method('PUT')

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                <!-- Left Column: Personal Info & Metadata -->
                <div class="space-y-5">
                    <h3 class="text-xs font-black text-orange-500 uppercase tracking-widest border-b border-gray-100 dark:border-white/5 pb-2">Informasi Profil</h3>
                    
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Nama Lengkap</label>
                        <input type="text" name="name" x-model="selectedUser.name" required
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-100 dark:border-white/5 rounded-2xl px-4 py-3 text-sm font-bold text-navy dark:text-white focus:bg-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>
 
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Alamat Email</label>
                        <input type="email" name="email" x-model="selectedUser.email" required
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-100 dark:border-white/5 rounded-2xl px-4 py-3 text-sm font-bold text-navy dark:text-white focus:bg-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>

                    <div>
                        <label class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">No Telepon</label>
                        <input type="text" name="phone" x-model="selectedUser.phone" placeholder="-"
                               class="w-full bg-gray-50 dark:bg-navy-950 border border-gray-100 dark:border-white/5 rounded-2xl px-4 py-3 text-sm font-bold text-navy dark:text-white focus:bg-white focus:border-orange-500 focus:ring-0 transition-all">
                    </div>

                    <div class="grid grid-cols-2 gap-4 pt-2">
                        <div>
                            <span class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Terdaftar Pada</span>
                            <div class="bg-gray-50 dark:bg-navy-950 rounded-2xl px-4 py-3 text-xs font-bold text-navy dark:text-slate-300 border border-gray-100 dark:border-white/5" x-text="selectedUser.created_at"></div>
                        </div>
                        <div>
                            <span class="block text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5 ml-1">Akses Saat Ini</span>
                            <div class="bg-gray-50 dark:bg-navy-950 rounded-2xl px-4 py-3 flex flex-wrap gap-1.5 text-navy dark:text-white border border-gray-100 dark:border-white/5" x-html="selectedUser.products_html || '<span class=\'text-gray-400 dark:text-gray-600 italic font-bold text-[10px]\'>Tidak Ada</span>'"></div>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Lifetime, Bundle & Trial Access Controls -->
                <div class="space-y-4">
                    <h3 class="text-xs font-black text-orange-500 uppercase tracking-widest border-b border-gray-100 dark:border-white/5 pb-2">Kontrol Akses Paket & Bundle</h3>

                    <!-- Quick Bundle Activation -->
                    <div class="bg-gray-50 dark:bg-navy-950 p-3.5 rounded-2xl border border-gray-100 dark:border-white/5">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Aktifkan Cepat Bundle (Lifetime)</span>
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
                    <div class="bg-gray-50 dark:bg-navy-950 p-4 rounded-2xl border border-gray-100 dark:border-white/5">
                        <input type="hidden"
                               name="features[{{ $pkgCode }}][access_type]"
                               :value="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} ? selectedUser.accesses.{{ $pkgCode }}.access_type : 'none'">

                        <div class="flex items-center justify-between gap-2">
                            <div>
                                <div class="text-xs font-extrabold text-navy dark:text-white tracking-wide">{{ $pkgMeta['title'] }}</div>
                                <div class="text-[10px] font-medium text-gray-400 dark:text-gray-500">{{ $pkgMeta['subtitle'] }}</div>
                            </div>

                            <!-- Live Status Pill -->
                            <template x-if="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'lifetime'">
                                <span class="text-[9px] font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-lg uppercase tracking-wider border border-green-500/20">LIFETIME</span>
                            </template>
                            <template x-if="selectedUser.accesses && selectedUser.accesses.{{ $pkgCode }} && selectedUser.accesses.{{ $pkgCode }}.access_type === 'trial'">
                                <span class="text-[9px] font-black text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-lg uppercase tracking-wider border border-orange-500/20">TRIAL</span>
                            </template>
                            <template x-if="!selectedUser.accesses || !selectedUser.accesses.{{ $pkgCode }} || selectedUser.accesses.{{ $pkgCode }}.access_type === 'none'">
                                <span class="text-[9px] font-black text-gray-400 dark:text-gray-500 bg-gray-200/60 dark:bg-white/5 px-2.5 py-1 rounded-lg uppercase tracking-wider">NONAKTIF</span>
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
                            <div class="mt-3" x-transition>
                                <label class="block text-[9px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1 ml-1">Batas Akhir Trial</label>
                                <input type="date" name="features[{{ $pkgCode }}][expires_at]" x-model="selectedUser.accesses.{{ $pkgCode }}.expires_at" 
                                       class="w-full bg-white dark:bg-navy-900 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs font-semibold text-navy dark:text-white focus:border-orange-500 focus:ring-0 transition-all">
                            </div>
                        </template>
                    </div>
                    @endforeach
                </div>
            </div>
        </form>

        <!-- Modal Footer Actions -->
        <div class="bg-gray-50 dark:bg-navy-950 px-8 py-5 border-t border-gray-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
            <!-- Delete Button (Left Aligned) -->
            <form :action="'/admin/users/' + selectedUser.id" method="POST" 
                  onsubmit="return confirm('Apakah Anda yakin ingin menghapus akun ini? Semua data terkait (HPP, brief, dll) akan terhapus permanen.')" 
                  class="w-full sm:w-auto">
                @csrf
                @method('DELETE')
                <button type="submit" class="w-full sm:w-auto px-6 py-2.5 bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-500 hover:text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all">
                    Hapus Akun
                </button>
            </form>

            <!-- Save / Cancel Buttons (Right Aligned) -->
            <div class="flex items-center gap-3 w-full sm:w-auto">
                <button type="button" @click="editModal = false" 
                        class="w-full sm:w-auto px-6 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-navy-800 dark:hover:bg-navy-700 text-gray-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all">
                    Cancel
                </button>
                <button type="submit" form="edit-user-form" 
                        class="w-full sm:w-auto px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-orange-500/20 transition-all">
                    Simpan Perubahan
                </button>
            </div>
        </div>
    </div>
</div>
