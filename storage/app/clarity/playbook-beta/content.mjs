// BETA7-V01 content: 7-Day Founding Readers Edition (handoff V01, 27 Dec 2026).
// Condensed beta adaptation only. It contains no page of the 170-page paid book and no paid kit file.
// Copy in quotes is taken from the handoff manuscript; numbers come from Income Simulation Master Data V01 (CASE-A/B/C).

export const BUILD_ID = 'BETA7-V01';
export const TITLE = 'The Fashion Business Playbook — 7-Day Founding Readers Edition';

export const OPENING = 'Punya ide bisnis fashion tapi belum tahu harus mulai dari mana? Atau sudah jualan, tapi belum yakin berapa profit yang tersisa? Dalam tujuh hari, kita susun keputusan bisnis yang bisa lo uji, bukan mengejar janji penghasilan. Pilih satu produk, kerjakan langkah kecil setiap hari, dan pulang dengan rencana tindakan yang jelas.';
export const PROMISE = ['satu model/peluang', 'satu brief atau audit SKU', 'satu perhitungan ekonomi', 'satu keputusan berbasis bukti', 'satu eksperimen penjualan', 'satu action plan 30 hari'];

export const PATHS = {
  A: { code: 'A', name: 'START SMALL', who: 'Ingin menguji peluang penghasilan tambahan; belum harus punya desain sendiri.', case: 'CASE-A' },
  B: { code: 'B', name: 'BUILD YOUR BRAND', who: 'Punya ide produk, ingin mengubahnya menjadi brand dan produksi terencana.', case: 'CASE-B' },
  C: { code: 'C', name: 'GROW YOUR PROFIT', who: 'Punya produk dan transaksi; ingin memperbaiki margin, penjualan atau restock.', case: 'CASE-C' },
};

// Canonical fictional presets (handoff §03 = master data V01). One month, pre-tax, IDR, fictional.
export const CASES = {
  A: { id: 'CASE-A', label: 'aksesori · start small', cash: 3000000, stock: 20, stockPaid: false, price: 149000, product: 85000, selling: 24000, fixed: 500000, target: 3000000, setup: 0 },
  B: { id: 'CASE-B', label: 'tas · brand original', cash: 20000000, stock: 100, stockPaid: false, price: 255000, product: 159000, selling: 50600, fixed: 1000000, target: 5000000, setup: 1000000 },
  C: { id: 'CASE-C', label: 'apparel · sudah berjalan', cash: 20000000, stock: 200, stockPaid: true, price: 199000, product: 100000, selling: 30000, fixed: 5000000, target: 10000000, setup: 0 },
};
// Day 3 rough cost lines (illustration, not quotations)
export const BOM = {
  A: [['Barang dari supplier', 80000], ['Packaging', 3000], ['Ongkos masuk', 2000]],
  B: [['Outer', 40000], ['Lining', 15000], ['Hardware / zipper', 24000], ['Webbing', 10000], ['Ongkos jahit', 50000], ['Packaging', 8000], ['QC', 5000], ['Ongkir masuk', 7000]],
  C: [['Barang jadi', 95000], ['Packaging', 3000], ['Ongkos masuk', 2000]],
};

const F = (k, label, type = 'text', extra = {}) => ({ k, label, type, ...extra });

export const DAYS = [
  { n: 1, id: 'D01', cf: 'CF01', ch: 'CH01', title: 'Making money in fashion', photo: 'PH14_coins.jpg',
    L: { title: 'Bisnis bukan cuma omzet.', body: 'Lo bisa mulai dari barang siap jual, pre-order, atau produk sendiri. Yang penting, lo paham siapa pembelinya dan berapa uang yang tersisa setelah biaya. Untuk pemilik brand, omzet yang naik tidak selalu meningkatkan laba. Mulai dengan satu produk dan satu target. Pisahkan uang bisnis, dana kebutuhan pribadi, dan cadangan yang tidak boleh dipakai.',
      flow: ['Penjualan', 'Biaya variabel', 'Kontribusi', 'Biaya tetap', 'Laba'], note: 'Saldo kas dicatat terpisah: laba di atas kertas belum tentu uang di rekening.' },
    S: { title: 'Ubah target menjadi jumlah unit.', sim: 'planner',
      body: 'Contoh A: harga Rp149.000, biaya produk Rp85.000, biaya jual Rp24.000, kontribusi Rp40.000/unit, biaya tetap Rp500.000. Target laba Rp3 juta butuh 88 unit/bulan. Membeli 88 unit sekaligus = Rp7,48 juta, melebihi kas Rp3 juta. Target bukan ramalan permintaan.' },
    I: { kit: 'BETA-K01', title: 'Baseline', out: 'Baseline dan satu prioritas',
      prompt: { A: 'Boleh pakai angka simulasi CASE-A kalau belum punya angka sendiri.', B: 'Pakai kondisi SKU atau ide produk lo yang sebenarnya.', C: 'Pakai kondisi SKU aktual lo.' },
      fields: [F('alias', 'Nama alias project', 'text', { req: 1, ph: 'contoh: PRJ-TOTE' }), F('product', 'Satu produk', 'text', { req: 1 }), F('target', 'Target laba per bulan', 'rp', { req: 1 }), F('cash', 'Kas bisnis', 'rp', { req: 1 }), F('reserve', 'Cadangan yang tidak boleh dipakai', 'rp'), F('risk', 'Batas risiko / rugi', 'rp'), F('hours', 'Jam per minggu', 'int'), F('obstacle', 'Satu hambatan terbesar', 'area', { req: 1 }), F('priority', 'Satu prioritas minggu ini', 'area', { req: 1 })] } },
  { n: 2, id: 'D02', cf: 'CF01/02', ch: 'CH02–03', title: 'Find your business opportunity', photo: 'PH08_clothes_rack.jpg',
    L: { title: 'Cari masalah yang layak dibayar.', body: 'Jangan memilih produk hanya karena ramai. Tentukan orang yang akan memakainya, situasi pemakaian, pilihan yang sudah mereka punya, dan alasan untuk memilih produk lo. Model usaha yang cocok tergantung waktu, modal, risiko dan kemampuan memenuhi permintaan.',
      models: [['Ready stock / resell', 'Komitmen awal lebih rendah', 1], ['Pre-order', 'Komitmen awal bervariasi', 2], ['Produk original', 'Komitmen awal lebih tinggi', 3]], note: 'Tidak ada peringkat margin yang berlaku untuk semua. Pemilik produk boleh memperbaiki SKU yang sudah ada, tidak harus membuat produk baru.' },
    S: { title: 'Mana yang masuk akal untuk diuji?', sim: 'commit',
      body: 'A: awal 20 unit × Rp85.000 = Rp1,7 juta, dibanding 88 unit = Rp7,48 juta. Sisa kas bukan profit. B: 100 tas × Rp159.000 + setup Rp1 juta = Rp16,9 juta; sisa Rp3,1 juta sebelum biaya jual dan biaya tetap. C: sisa 50 unit (150 terjual dari 200) = Rp5 juta stok di harga pokok; evaluasi perbaikan dulu. Pisahkan asumsi dari bukti.' },
    I: { kit: 'BETA-K01', title: 'Opportunity card', out: 'Opportunity card',
      prompt: { A: 'Pilih model usaha yang sesuai kas lo.', B: 'Pilih arah produk.', C: 'Pilih satu masalah SKU.' },
      fields: [F('product', 'Satu produk', 'text', { req: 1 }), F('user', 'Target pemakai', 'text', { req: 1 }), F('problem', 'Masalah yang diselesaikan', 'area', { req: 1 }), F('situation', 'Situasi penggunaan', 'text'), F('alt', 'Pilihan pembanding yang sudah mereka punya', 'text'), F('reason', 'Alasan membeli produk lo', 'text'), F('model', 'Model bisnis', 'select', { opts: ['Ready stock / resell', 'Pre-order', 'Produk original', 'Perbaiki SKU yang ada'], req: 1 }), F('evidence', 'Bukti yang sudah ada (jenis dan tanggal)', 'area'), F('weakest', 'Asumsi terlemah', 'text', { req: 1 }), F('test', 'Tindakan untuk menguji', 'area', { req: 1, ph: 'contoh: wawancara 3 calon pembeli atau bandingkan quotation; tidak wajib keluar uang' })] } },
  { n: 3, id: 'D03', cf: 'CF03', ch: 'CH04–05', title: 'Build your product', photo: 'PH03_needle_fabric.jpg',
    L: { title: 'Brief mengurangi tebak-tebakan.', body: 'Produk yang bagus bukan hanya bentuknya. Vendor perlu tahu apa yang dibuat, ukuran, bahan, fungsi, kualitas, jumlah, dan kapan dibutuhkan. Untuk barang siap jual, cek spesifikasi supplier daripada memaksakan desain baru. Untuk produk existing, catat perubahan yang memang ingin diuji.',
      flow: ['Kebutuhan', 'Spec', 'Quotation', 'Sample / QC', 'Revisi', 'Approval'], note: 'Tidak perlu komitmen ke vendor sungguhan untuk menyelesaikan hari ini.' },
    S: { title: 'Mini BOM dan dua pilihan pengadaan.', sim: 'bom',
      body: 'B: outer 40k, lining 15k, hardware/zipper 24k, webbing 10k, jahit 50k, packaging 8k, QC 5k, ongkir 7k = Rp159.000/unit. Kalau outer naik 5k, biaya jadi Rp164.000; dengan harga dan fee sama, kontribusi turun dari Rp45.400 ke Rp40.400. A: barang 80k + packaging 3k + ongkos masuk 2k = Rp85.000. C: 95k + 3k + 2k = Rp100.000. Ilustrasi kasar, bukan quotation.' },
    I: { kit: 'BETA-K02', title: 'Vendor & brief', out: 'Satu brief atau perbandingan supplier, plus satu risiko yang belum selesai', tool: 'VCP',
      prompt: { A: 'Checklist spesifikasi supplier.', B: 'Mini technical brief.', C: 'Revisi SKU atau audit spesifikasi yang sekarang.' },
      fields: [F('use', 'Fungsi / penggunaan', 'text', { req: 1 }), F('spec', 'Ukuran / spesifikasi', 'area', { req: 1 }), F('qc1', 'Cek kualitas wajib 1', 'text', { req: 1 }), F('qc2', 'Cek kualitas wajib 2', 'text', { req: 1 }), F('qc3', 'Cek kualitas wajib 3', 'text', { req: 1 }), F('cost', 'Biaya produk per unit', 'rp'), F('source', 'Sumber biaya (quotation / perkiraan)', 'text'), F('moq', 'MOQ', 'int'), F('lead', 'Lead time', 'text'), F('terms', 'Termin pembayaran', 'text'), F('unknown', 'Satu risiko yang belum selesai', 'area', { req: 1 })] } },
  { n: 4, id: 'D04', cf: 'CF04', ch: 'CH06–07', title: 'Calculate your profit', photo: 'PH15_clipboard.jpg',
    L: { title: 'Margin produk bukan laba bersih.', body: 'Harga jual dikurangi biaya barang belum berarti uang yang bisa lo bawa pulang. Masukkan diskon, fee marketplace, iklan, penanganan, biaya tetap, dan biaya lain yang berlaku. Overhead boleh dialokasikan untuk menentukan harga, tetapi jangan dihitung dua kali ketika menghitung laba periode.',
      waterfall: true, note: 'Kontribusi per unit dulu, baru biaya tetap per periode. Biaya tetap tidak ikut dikurangi per unit lagi.' },
    S: { title: 'What if biaya naik atau diskon?', sim: 'unit',
      body: 'B: Rp255.000 − Rp159.000 − Rp50.600 = kontribusi Rp45.400; margin produk 37,6%, contribution margin 17,8%; break-even 23 unit; target Rp5 juta + biaya tetap Rp1 juta = 133 unit. Diskon 10% ditanggung seller: harga bersih Rp229.500, fee 12% = Rp27.540, akuisisi Rp20.000 → kontribusi Rp22.960, break-even 44 unit (asumsi fee dan akuisisi diberi label). C: biaya jual 40k vs 30k pada 150 unit → laba Rp3,85 juta vs Rp5,35 juta. Ini simulasi, bukan perbaikan nyata.' },
    I: { kit: 'BETA-K03', title: 'Cost & profit', out: 'Kontribusi, laba operasional dan target unit dari angka lo', tool: 'PCC',
      prompt: { A: 'Pakai baseline Hari 1.', B: 'Pakai biaya dari brief Hari 3.', C: 'Pakai angka SKU periode terakhir.' },
      fields: [F('price', 'Harga jual bersih', 'rp', { req: 1 }), F('product', 'Biaya produk variabel / unit', 'rp', { req: 1 }), F('selling', 'Biaya jual / unit (fee, akuisisi, handling)', 'rp', { req: 1 }), F('fixed', 'Biaya tetap / bulan', 'rp', { req: 1 }), F('sold', 'Unit terjual (perkiraan atau aktual)', 'int'), F('target', 'Target laba / bulan', 'rp'), F('assume', 'Asumsi yang lo pakai', 'area', { req: 1 })], calc: 'k03' } },
  { n: 5, id: 'D05', cf: 'CF05', ch: 'CH07–08', title: 'Validate your business', photo: 'PH10_carton.jpg',
    L: { title: 'Untung di kertas belum tentu kasnya aman.', body: 'Produk bisa terlihat menguntungkan tetapi uangnya masih tertahan dalam stok, deposit, atau marketplace. Sebelum membayar vendor, cek bukti permintaan, jumlah uang yang keluar, waktu penerimaan uang, dan cadangan yang harus tetap tersedia.',
      timeline: true, note: 'Stok yang belum laku adalah uang yang belum kembali.' },
    S: { title: 'Bagaimana kalau hanya sebagian yang laku?', sim: 'partial',
      body: 'A: beli 20, laku 12 → omzet Rp1.788.000, laba −Rp20.000, stok tersisa Rp680.000, kas akhir Rp2,3 juta. B: beli 100, laku 60 → laba berulang Rp1.724.000, laba peluncuran Rp724.000 setelah setup; kas terendah Rp64.000 sebelum uang penjualan masuk; kas akhir Rp14.364.000. C: 200 stok awal sudah dibayar, laku 150 → laba Rp5,35 juta, stok tersisa Rp5 juta, kas akhir Rp40,35 juta.' },
    I: { kit: 'BETA-K03', title: 'Decision checklist', out: 'Decision memo, blocker, bukti berikutnya dan tanggal', tool: 'DE', decision: true,
      prompt: { A: 'Keputusan tentang batch pertama.', B: 'Keputusan tentang sample atau produksi pertama.', C: 'Keputusan tentang restock atau perbaikan SKU.' },
      checks: [['demand', 'Ada bukti permintaan?'], ['quote', 'Ada quotation / harga nyata?'], ['ready', 'Produk siap?'], ['cash', 'Kas dan waktu penerimaan aman?'], ['reserve', 'Cadangan tetap utuh?'], ['worst', 'Skenario terburuk sudah dihitung?']],
      fields: [F('about', 'Keputusan ini tentang apa?', 'text', { req: 1 }), F('why', 'Alasan', 'area', { req: 1 }), F('blocker', 'Blocker', 'text'), F('next', 'Bukti berikutnya yang dicari', 'text', { req: 1 }), F('date', 'Tanggal review', 'date', { req: 1 })] } },
  { n: 6, id: 'D06', cf: 'CF06', ch: 'CH09–10', title: 'Get your first sales', photo: 'PH07_card_checkout.jpg',
    L: { title: 'Jual satu manfaat ke satu orang dulu.', body: 'Produk tidak perlu berbicara kepada semua orang. Tentukan calon pembeli, manfaat utama, bukti, channel, dan langkah pembelian. Uji satu perubahan dalam satu waktu. Likes belum tentu transaksi.',
      flow: ['Customer', 'Offer', 'Proof', 'Channel', 'Checkout', 'Learning'], note: 'CTA dan harga harus jujur.' },
    S: { title: 'Target penjualan dan budget yang masuk akal.', sim: 'ads',
      body: 'Eksperimen hipotetis terpisah (bukan CASE-C): belanja iklan Rp500.000, 15 order pertama terverifikasi, harga bersih Rp199.000, kontribusi SEBELUM iklan ini Rp69.000. CPA ±Rp33.333; omzet bersih ÷ iklan 5,97×; kontribusi setelah iklan Rp535.000 sebelum biaya tetap. Kalau 0 order, CPA tidak terdefinisi dan kontribusi setelah iklan −Rp500.000. Tidak ada kewajiban belanja.' },
    I: { kit: 'BETA-K04', title: 'First sales experiment', out: 'Experiment card',
      prompt: { A: 'Wawancara atau penawaran pertama.', B: 'Uji konsep sebelum produksi.', C: 'Revisi penawaran SKU atau channel.' },
      fields: [F('customer', 'Target customer', 'text', { req: 1 }), F('problem', 'Masalah', 'text'), F('benefit', 'Manfaat produk', 'text', { req: 1 }), F('price', 'Harga', 'rp'), F('proof', 'Bukti', 'text'), F('channel', 'Satu channel', 'text', { req: 1 }), F('hook', 'Satu creative / hook', 'text'), F('cta', 'CTA', 'text'), F('cap', 'Batas budget uji (opsional)', 'rp'), F('signal', 'Sinyal berhasil', 'text', { req: 1 }), F('date', 'Tanggal review', 'date', { req: 1 })] } },
  { n: 7, id: 'D07', cf: 'CF07', ch: 'CH11–12', title: 'Your next move', photo: 'PH09_hangers.jpg',
    L: { title: 'Keputusan yang jelas lebih berharga daripada daftar tugas panjang.', body: 'Tujuan minggu ini bukan menyelesaikan produksi atau menjamin penjualan. Lo sekarang tahu apa yang sudah jelas, apa yang perlu diuji dan langkah mana yang layak diambil. Kalau data belum cukup, HOLD adalah keputusan yang valid.',
      flow: ['Baseline', 'Output', 'Keputusan', '30 hari ke depan'], note: 'Skor atau progres tidak pernah memberi GO otomatis.' },
    S: { title: 'Pilih langkah sesuai kondisi.', sim: 'restock',
      body: 'A: tahan pembelian 88 unit sekaligus; uji permintaan dan batch kecil hanya kalau bukti mendukung. B: cek cadangan dan waktu sebelum berkomitmen ke 100 unit; revisi sourcing atau jumlah kalau perlu. C: hipotesis permintaan 150 + stok cadangan 20 − tersedia 50 = 120 unit indikatif = Rp12 juta pada Rp100.000; verifikasi permintaan, lead time dan kas sebelum order.' },
    I: { kit: 'BETA-K05', title: 'Next 30 days', out: 'Action plan 30 hari', decision: true, final: true,
      prompt: { A: 'Rencana uji permintaan.', B: 'Rencana sample / sourcing.', C: 'Rencana perbaikan atau restock SKU.' },
      fields: [F('changed', 'Apa yang berubah sejak Hari 1?', 'area', { req: 1 }), F('a1', 'Tindakan 1 · tenggat · bukti', 'text', { req: 1 }), F('a2', 'Tindakan 2 · tenggat · bukti', 'text'), F('a3', 'Tindakan 3 · tenggat · bukti', 'text'), F('review', 'Review berikutnya', 'date', { req: 1 }), F('support', 'Satu kebutuhan support', 'text')] } },
];

export const SCREENS = DAYS.flatMap((d) => ['L', 'S', 'I'].map((t) => `${d.id}-${t}`)); // 21 core screens
export const TYPE_LABEL = { L: 'LEARN', S: 'SIMULATE', I: 'IMPLEMENT' };

export const ONBOARD_Q = [
  F('category', 'Kategori produk', 'select', { opts: ['Apparel', 'Tas', 'Aksesori', 'Sepatu', 'Hijab / modest', 'Lainnya'] }),
  F('alias', 'Nama alias project', 'text', { ph: 'contoh: PRJ-TOTE (jangan nama lengkap atau data pribadi)' }),
  F('urgent', 'Keputusan paling mendesak', 'text'),
  F('time', 'Waktu per hari (opsional)', 'select', { opts: ['15 menit', '20 menit', '30 menit', 'Lebih dari 30 menit'] }),
  F('tools', 'Seberapa familiar dengan tools bisnis?', 'select', { opts: ['Belum pernah', 'Pernah coba', 'Rutin pakai'] }),
];

export const FEEDBACK = {
  day0: { title: 'Hari 0 · sebelum mulai', q: [F('issue', 'Masalah terbesar lo sekarang', 'area'), F('confidence', 'Seberapa yakin lo dengan keputusan bisnis lo? (1–5)', 'scale'), F('why', 'Kenapa ikut beta ini?', 'area'), F('expect', 'Hasil yang lo harapkan', 'area')] },
  day3: { title: 'Hari 3 · tengah jalan', q: [F('used', 'Apa saja yang sudah lo pakai?', 'area'), F('useful', 'Yang berguna / yang sulit', 'area'), F('instance', 'Satu contoh konkret', 'area'), F('blocker', 'Blocker (termasuk aktivasi tools)', 'area'), F('shorten', 'Apa yang sebaiknya dipersingkat?', 'area')] },
  day7: { title: 'Hari 7 · penutup', q: [F('saved', 'Lo menyimpan output nyata?', 'select', { opts: ['Ya', 'Sebagian', 'Belum'] }), F('most', 'Bagian paling berguna', 'area'), F('least', 'Bagian paling kurang berguna', 'area'), F('clarity', 'Kejelasan (1–5)', 'scale'), F('effort', 'Usaha yang dibutuhkan', 'select', { opts: ['Ringan', 'Pas', 'Berat'] }), F('missing', 'Apa yang masih kurang?', 'area'), F('format', 'Format yang lo suka', 'text'), F('buy', 'Kalau versi lengkap tersedia di Rp149.000, apakah lo akan membeli?', 'select', { opts: ['Ya', 'Mungkin', 'Tidak'] }), F('buyWhy', 'Alasan', 'area')],
    note: 'Jawaban harga adalah niat hipotetis, bukan pembelian. Pertanyaan harga sengaja diletakkan setelah pertanyaan terbuka.' },
};
