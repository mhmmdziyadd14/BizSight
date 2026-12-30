// CH06 interactive modules (MOD-06A..D). All maths comes from shared/engine/clarity-calc.mjs
// (the same functions that produce the PDF numbers); this file only handles input, validation and display.
import * as C from './shared/engine/clarity-calc.mjs';
import * as G from './shared/engine/charts.mjs';
import { rp, pct, num, units } from './shared/engine/format.mjs';

const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const nf4 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const niceMax = (v) => { if (!(v > 0)) return 10; const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((x) => x >= v); };
const fmtField = (kind, v) => (v == null || v === '' ? '' : kind === 'pct' ? nf4.format(v * 100) : nf.format(v));

/* ---------- module definitions ---------- */
const CASE_IDS = ['CASE-A', 'CASE-B', 'CASE-C'];

function defs(sim) {
  const caseById = (id) => sim.cases.find((c) => c.id === id);
  const ci = (id) => C.caseInputs(caseById(id));
  return {
    'MOD-06A': {
      sim: 'SIM12', name: 'Overhead Calculator', page: 75,
      context: 'Biaya tetap (sewa, admin, tools, gaji tetap) tidak hilang hanya karena tidak terlihat di invoice. Kalkulator ini membagi biaya tetap ke volume rencana untuk pricing, lalu mengecek berapa yang benar-benar pulih dari penjualan aktual. Laba dihitung dua cara untuk memastikan tidak ada biaya yang terhitung dua kali.',
      fields: [
        { k: 'fixed', label: 'Biaya tetap per bulan', kind: 'rp', min: 0, max: 1e10 },
        { k: 'planned', label: 'Volume rencana (unit/bulan)', kind: 'int', min: 1, max: 1e6, hint: 'Dipakai untuk menghitung alokasi.' },
        { k: 'actual', label: 'Unit terjual aktual', kind: 'int', min: 0, max: 1e6 },
        { k: 'contribution', label: 'Kontribusi per unit', kind: 'rp', min: -1e9, max: 1e9, hint: 'Harga bersih − biaya produk − fee − iklan.' },
        { k: 'productCost', label: 'Biaya produk per unit', kind: 'rp', min: 0, max: 1e9 },
      ],
      defaults(id) { const c = caseById(id), i = ci(id), u = C.unitEconomics(i); return { fixed: c.fixed, planned: c.qty, actual: c.scenarios[1].sold, contribution: u.contribution, productCost: c.product }; },
      compute(v) {
        const o = C.overheadAllocation({ fixed: v.fixed, plannedUnits: v.planned, actualUnits: v.actual, contributionPerUnit: v.contribution, productCost: v.productCost });
        if (!o.ok) return { errors: o.errors };
        const under = o.unrecovered > 0, over = o.unrecovered < 0;
        const kpis = [
          { l: 'Alokasi / unit', v: rp(o.allocPerUnit), s: 'biaya tetap ÷ volume rencana' },
          { l: 'Pricing base', v: rp(o.pricingBase), s: 'biaya produk + alokasi' },
          { l: 'Terpulihkan', v: rp(o.recovered), s: `${num(v.actual)} unit × alokasi` },
          { l: over ? 'Lebih terpulihkan' : 'Belum terpulihkan', v: rp(Math.abs(o.unrecovered)), s: under ? 'tetap harus ditanggung' : 'penjualan ≥ rencana' },
          { l: 'Laba operasional', v: rp(o.profitMethodA), s: 'kontribusi total − biaya tetap', hi: true },
          { l: 'Break-even', v: units(o.breakEven), s: 'per bulan' },
        ];
        const risks = [];
        if (v.contribution <= 0) risks.push(['bad', 'REVISE', 'Kontribusi per unit ≤ 0: setiap penjualan menambah rugi. Perbaiki harga, biaya atau channel dulu; alokasi overhead tidak bisa menyelamatkan angka ini.']);
        else if (v.contribution < o.allocPerUnit) risks.push(['warn', 'CEK', `Kontribusi ${rp(v.contribution)} lebih kecil dari alokasi ${rp(o.allocPerUnit)}: bahkan di volume rencana, biaya tetap tidak tertutup.`]);
        if (o.breakEven != null && v.actual < o.breakEven) risks.push(['bad', 'RUGI', `${num(v.actual)} unit di bawah break-even ${num(o.breakEven)} unit: laba operasional negatif.`]);
        if (under) risks.push(['warn', 'GAP', `Penjualan di bawah rencana: ${rp(o.unrecovered)} biaya tetap belum terpulihkan lewat alokasi. Biaya ini tidak hilang dari pembukuan.`]);
        if (v.actual > 0 && v.planned > v.actual * 2) risks.push(['warn', 'RENCANA', 'Volume rencana lebih dari 2× penjualan aktual. Alokasi per unit jadi terlihat kecil dan harga terasa "aman" padahal belum.']);
        if (!risks.length) risks.push(['ok', 'OK', 'Penjualan ≥ rencana dan kontribusi menutup alokasi. Tetap cek ulang biaya tetap tiap bulan.']);
        const chart = v.fixed > 0 ? G.overheadRecovery({ fixed: v.fixed, planned: v.planned, sold: v.actual, maxUnits: niceMax(Math.max(v.planned, v.actual, o.breakEven || 0) * 1.35) }) : '<p class="cap">Biaya tetap Rp0: tidak ada overhead untuk dialokasikan.</p>';
        return {
          kpis, risks, chart,
          interp: `Dengan biaya tetap ${rp(v.fixed)} dan rencana ${num(v.planned)} unit, setiap unit membawa ${rp(o.allocPerUnit)} overhead, jadi pricing base menjadi ${rp(o.pricingBase)}. Penjualan ${num(v.actual)} unit memulihkan ${rp(o.recovered)}. Laba operasional ${rp(o.profitMethodA)}.`,
          extra: `<p class="cap">Cek rekonsiliasi: metode kontribusi ${rp(o.profitMethodA)} · metode alokasi ${rp(o.profitMethodB)} · ${o.reconciled ? '<b>cocok ✓</b>' : '<b>TIDAK COCOK</b>'}</p>`,
          next: { text: `Masukkan ${rp(o.allocPerUnit)} ke kolom "Alokasi overhead" di cost sheet. Ulangi tiap kali biaya tetap atau volume rencana berubah.`, page: 87, label: 'Buka cost sheet (hlm. 87)' },
        };
      },
    },

    'MOD-06B': {
      sim: 'SIM13', name: 'Markup vs Margin', page: 78,
      context: '"Untung 40%" bisa berarti dua harga berbeda. Markup dihitung dari biaya; margin dihitung dari harga. Masukkan biaya dan persentase target, lihat dua harga yang dihasilkan, lalu bandingkan dengan harga lo sekarang.',
      fields: [
        { k: 'cost', label: 'Biaya produk per unit', kind: 'rp', min: 1, max: 1e9 },
        { k: 'rate', label: 'Persentase target', kind: 'pct', min: 0, max: 10, hint: 'Dipakai sebagai markup dan sebagai margin.' },
        { k: 'price', label: 'Harga jual sekarang (opsional)', kind: 'rp', min: 0, max: 1e10, optional: true },
      ],
      presets: [{ label: 'Contoh SIM13 (Rp100.000 · 40%)', v: { cost: 100000, rate: 0.4, price: '' } }],
      defaults(id) { const c = caseById(id); return { cost: c.product, rate: 0.4, price: c.price }; },
      compute(v) {
        const r = v.rate, pMk = C.priceFromMarkup(v.cost, r), marginOk = r < 1;
        const pMg = marginOk ? C.priceFromMargin(v.cost, r) : null;
        const kpis = [
          { l: `Harga dari markup ${pct(r, r * 100 % 1 ? 1 : 0)}`, v: rp(pMk), s: `margin efektif ${pct(C.marginFromMarkup(r))}` },
          { l: `Harga dari margin ${pct(r, r * 100 % 1 ? 1 : 0)}`, v: marginOk ? rp(pMg) : 'tidak mungkin', s: marginOk ? `setara markup ${pct(C.markupFromMargin(r))}` : 'margin harus < 100%', hi: true },
          { l: 'Selisih dua tafsir', v: marginOk ? rp(pMg - pMk) : '—', s: 'per unit' },
        ];
        const risks = [];
        if (!marginOk) risks.push(['bad', 'MUSTAHIL', 'Margin ≥ 100% tidak mungkin: margin dihitung dari harga, jadi selisih tidak bisa melebihi harga. Markup boleh di atas 100%, margin tidak.']);
        if (v.price > 0) {
          kpis.push({ l: 'Harga sekarang', v: rp(v.price), s: `markup ${pct(C.markupOf(v.price, v.cost))} · margin ${pct(C.marginOf(v.price, v.cost))}` });
          if (v.price <= v.cost) risks.push(['bad', 'RUGI', `Harga ${rp(v.price)} tidak di atas biaya produk ${rp(v.cost)}: belum ada selisih untuk fee, iklan dan overhead.`]);
          else if (marginOk && v.price < pMg) risks.push(['warn', 'DI BAWAH TARGET', `Harga sekarang ${rp(pMg - v.price)} di bawah harga untuk margin ${pct(r, 0)}. Kalau target lo margin, harga ini belum mencapainya.`]);
          else if (marginOk) risks.push(['ok', 'TERCAPAI', `Harga sekarang memenuhi target margin ${pct(r, 0)} (sebelum fee & iklan).`]);
        }
        risks.push(['ok', 'INGAT', 'Ini margin produk, sebelum fee channel, iklan dan overhead. Sisa uang per penjualan dihitung di Cost Sensitivity Simulator (contribution margin).']);
        const pts = [{ markup: r, label: `markup ${pct(r, 0)} → margin ${pct(C.marginFromMarkup(r))}`, dy: 16 }];
        if (marginOk && C.markupFromMargin(r) <= 1.5) pts.push({ markup: C.markupFromMargin(r), label: `margin ${pct(r, 0)} ← markup ${pct(C.markupFromMargin(r))}`, hi: true, dy: -10 });
        const refPrice = v.price > v.cost ? v.price : marginOk ? pMg : pMk;
        const chart = (r <= 1.5 ? G.markupMarginCurve({ points: pts }) : '<p class="cap">Grafik kurva hanya menampilkan markup sampai 150%.</p>') + (refPrice > v.cost ? G.priceSplit({ cost: v.cost, price: refPrice }) : '');
        return {
          kpis, risks, chart,
          interp: marginOk ? `Kalau tim bilang "${pct(r, 0)}" tanpa basis, harga bisa ${rp(pMk)} (markup) atau ${rp(pMg)} (margin): beda ${rp(pMg - pMk)} per unit. Selalu tulis basisnya: "margin produk ${pct(r, 0)} dari harga" atau "markup ${pct(r, 0)} dari biaya".` : `Dengan markup ${pct(r, 0)}, harga menjadi ${rp(pMk)}. Sebagai margin, persentase ini tidak bisa dipakai.`,
          next: { text: 'Tulis target harga di pricing plan lengkap dengan basisnya (markup dari biaya atau margin dari harga), lalu uji dengan harga minimum di hlm. 79.', page: 79, label: 'Ke harga minimum (hlm. 79)' },
        };
      },
    },

    'MOD-06C': {
      sim: 'SIM14', name: 'Cost Sensitivity Simulator', page: 85,
      context: 'Kontribusi per unit adalah uang yang tersisa untuk membayar biaya tetap dan menghasilkan laba. Ubah satu atau beberapa variabel (harga, biaya, fee, iklan) dan lihat dampaknya ke kontribusi, break-even dan target unit. Simpan skenario untuk membandingkan.',
      fields: [
        { k: 'price', label: 'Harga jual', kind: 'rp', min: 1, max: 1e10 },
        { k: 'productCost', label: 'Biaya produk / unit', kind: 'rp', min: 0, max: 1e10 },
        { k: 'feeRate', label: 'Fee channel', kind: 'pct', min: 0, max: 0.99, hint: 'Asumsi simulasi, bukan tarif platform.' },
        { k: 'ads', label: 'Iklan / akuisisi per unit', kind: 'rp', min: 0, max: 1e9 },
        { k: 'other', label: 'Biaya jual lain / unit', kind: 'rp', min: 0, max: 1e9, hint: 'Handling, packing kirim, dll.' },
        { k: 'fixed', label: 'Biaya tetap / bulan', kind: 'rp', min: 0, max: 1e11 },
        { k: 'target', label: 'Target laba operasional / bulan', kind: 'rp', min: 0, max: 1e11 },
        { k: 'dPrice', label: 'Skenario: Δ harga', kind: 'rp', min: -1e10, max: 1e10, group: 'Skenario perubahan' },
        { k: 'dCost', label: 'Skenario: Δ biaya produk', kind: 'rp', min: -1e10, max: 1e10, group: 'Skenario perubahan' },
        { k: 'dFee', label: 'Skenario: Δ fee (poin %)', kind: 'pct', min: -0.99, max: 0.99, group: 'Skenario perubahan', hint: 'Contoh SIM14: +3 (12% → 15%).' },
        { k: 'dAds', label: 'Skenario: Δ iklan / unit', kind: 'rp', min: -1e9, max: 1e9, group: 'Skenario perubahan' },
        { k: 'band', label: 'Rentang tornado (±%)', kind: 'pct', min: 0.01, max: 0.5, group: 'Skenario perubahan' },
      ],
      presets: [{ label: 'Fixture SIM14 (fee 15%)', v: { dPrice: 0, dCost: 0, dFee: 0.03, dAds: 0 }, keep: true }, { label: 'SIM07 (material +Rp5.000)', v: { dPrice: 0, dCost: 5000, dFee: 0, dAds: 0 }, keep: true }],
      compare: true,
      defaults(id) { const i = ci(id); return { price: i.price, productCost: i.productCost, feeRate: i.feeRate, ads: i.adsPerUnit, other: i.otherSellingPerUnit, fixed: i.fixed, target: i.targetProfit, dPrice: 0, dCost: 0, dFee: 0, dAds: 0, band: 0.1 }; },
      compute(v, ctx) {
        const base = { price: v.price, productCost: v.productCost, feeRate: v.feeRate, adsPerUnit: v.ads, otherSellingPerUnit: v.other };
        const scen = { ...base, price: v.price + v.dPrice, productCost: v.productCost + v.dCost, feeRate: v.feeRate + v.dFee, adsPerUnit: v.ads + v.dAds };
        const fe = {};
        if (scen.price <= 0) fe.dPrice = 'Harga skenario harus > 0.';
        if (scen.productCost < 0) fe.dCost = 'Biaya skenario tidak boleh negatif.';
        if (scen.feeRate < 0 || scen.feeRate >= 1) fe.dFee = 'Fee skenario harus 0–99%.';
        if (scen.adsPerUnit < 0) fe.dAds = 'Iklan skenario tidak boleh negatif.';
        if (Object.keys(fe).length) return { fieldErrors: fe };
        const ub = C.unitEconomics(base), us = C.unitEconomics(scen), dC = us.contribution - ub.contribution;
        const beB = C.breakEvenUnits(v.fixed, ub.contribution), beS = C.breakEvenUnits(v.fixed, us.contribution);
        const tuB = C.targetUnits(v.fixed, v.target, ub.contribution), tuS = C.targetUnits(v.fixed, v.target, us.contribution);
        const changed = v.dPrice || v.dCost || v.dFee || v.dAds;
        const kpis = [
          { l: 'Kontribusi dasar', v: rp(ub.contribution), s: `CM ${pct(ub.contributionMargin)} · fee ${rp(ub.fee)}` },
          { l: 'Kontribusi skenario', v: rp(us.contribution), s: changed ? `${rp(dC, { sign: true })} per unit (${pct(ub.contribution ? dC / Math.abs(ub.contribution) : null)})` : 'belum ada perubahan', hi: true },
          { l: 'Break-even', v: changed ? `${num(beB)} → ${num(beS)}` : units(beB), s: 'unit / bulan' },
          { l: 'Target unit', v: changed ? `${num(tuB)} → ${num(tuS)}` : units(tuB), s: `laba ${rp(v.target)}` },
        ];
        const tor = C.tornado(base, v.band);
        const risks = [];
        if (us.contribution <= 0) risks.push(['bad', 'STOP / REVISE', 'Kontribusi skenario ≤ 0: tidak ada volume yang membuat bisnis ini untung. Ubah harga, biaya atau channel.']);
        else if (us.contributionMargin < 0.1) risks.push(['warn', 'TIPIS', `Contribution margin ${pct(us.contributionMargin)}: sedikit perubahan biaya bisa menghapus kontribusi.`]);
        if (ctx.batch && tuS != null && tuS > ctx.batch) risks.push(['warn', 'STOK', `Target ${num(tuS)} unit melebihi batch awal ${num(ctx.batch)} unit (${ctx.caseId}): butuh restock dan modal tambahan (CH07). Target bukan forecast.`]);
        if (tor.length && tor[0].swing > 0) risks.push(['ok', 'PALING SENSITIF', `${tor[0].label}: perubahan ±${pct(v.band, 0)} menggeser kontribusi ${rp(tor[0].swing / 2)} ke tiap arah.`]);
        const chart = ub.contribution !== 0 && tor.some((x) => x.swing > 0) ? G.tornadoChart(tor, ub.contribution, { pctLabel: `±${pct(v.band, 0)}` }) : '';
        return {
          kpis, risks, chart,
          interp: changed ? `Skenario ini mengubah kontribusi ${rp(dC, { sign: true })} per unit. Untuk laba ${rp(v.target)} per bulan lo butuh ${units(tuS)}, dibanding ${units(tuB)} di kondisi dasar.` : `Kontribusi dasar ${rp(ub.contribution)} per unit (${pct(ub.contributionMargin)} dari harga). Isi kolom skenario untuk melihat dampak perubahan.`,
          snapshot: { kontribusi: us.contribution, cm: us.contributionMargin, be: beS, tu: tuS, label: changed ? [v.dPrice && `harga ${rp(v.dPrice, { sign: true })}`, v.dCost && `biaya ${rp(v.dCost, { sign: true })}`, v.dFee && `fee ${v.dFee > 0 ? '+' : '−'}${nf4.format(Math.abs(v.dFee * 100))} poin`, v.dAds && `iklan ${rp(v.dAds, { sign: true })}`].filter(Boolean).join(', ') : 'dasar' },
          next: { text: 'Catat tiga skenario (dasar, buruk, sangat buruk) di cost sheet. Variabel paling sensitif adalah yang pertama lo kunci dengan quotation atau negosiasi.', page: 87, label: 'Buka cost sheet (hlm. 87)' },
        };
      },
    },

    'MOD-06D': {
      sim: 'SIM15', name: 'Discount Simulator', page: 84,
      context: 'Diskon memotong harga, tapi memotong kontribusi jauh lebih dalam karena biaya produk dan iklan tidak ikut turun. Simulator ini menghitung berapa unit tambahan yang dibutuhkan hanya untuk menyamai kontribusi tanpa diskon.',
      fields: [
        { k: 'price', label: 'Harga normal', kind: 'rp', min: 1, max: 1e10 },
        { k: 'disc', label: 'Diskon (ditanggung penjual)', kind: 'pct', min: 0, max: 1 },
        { k: 'productCost', label: 'Biaya produk / unit', kind: 'rp', min: 0, max: 1e10 },
        { k: 'feeRate', label: 'Fee channel', kind: 'pct', min: 0, max: 0.99, hint: 'Dihitung dari harga setelah diskon.' },
        { k: 'ads', label: 'Iklan / unit', kind: 'rp', min: 0, max: 1e9 },
        { k: 'other', label: 'Biaya jual lain / unit', kind: 'rp', min: 0, max: 1e9 },
        { k: 'baseline', label: 'Unit terjual tanpa diskon', kind: 'int', min: 1, max: 1e6 },
        { k: 'fixed', label: 'Biaya tetap / bulan', kind: 'rp', min: 0, max: 1e11 },
      ],
      defaults(id) { const c = caseById(id), i = ci(id); return { price: i.price, disc: 0.1, productCost: i.productCost, feeRate: i.feeRate, ads: i.adsPerUnit, other: i.otherSellingPerUnit, baseline: c.scenarios[1].sold, fixed: i.fixed }; },
      compute(v) {
        const d = C.discountImpact({ price: v.price, discountRate: v.disc, productCost: v.productCost, feeRate: v.feeRate, adsPerUnit: v.ads, otherSellingPerUnit: v.other, baselineUnits: v.baseline, fixed: v.fixed });
        const kpis = [
          { l: 'Harga setelah diskon', v: rp(d.promo.netPrice), s: `fee ${rp(d.promo.fee)}` },
          { l: 'Kontribusi promo', v: rp(d.promo.contribution), s: `dari ${rp(d.base.contribution)} · ${d.contributionDrop != null ? pct(d.contributionDrop) : '—'}`, hi: true },
          { l: 'Unit untuk menyamai', v: units(d.unitsToMatch), s: d.volumeUplift != null ? `${pct(d.volumeUplift)} volume vs ${num(v.baseline)} unit` : 'tidak tercapai' },
          { l: 'Break-even saat promo', v: units(d.breakEvenPromo), s: 'unit / bulan' },
          { l: 'Batas diskon', v: d.maxDiscountBeforeLoss != null ? pct(d.maxDiscountBeforeLoss) : '—', s: 'kontribusi per unit = 0' },
        ];
        const risks = [];
        if (d.base.contribution <= 0) risks.push(['bad', 'STOP', 'Tanpa diskon pun kontribusi ≤ 0. Diskon hanya memperdalam rugi.']);
        else if (d.promo.contribution <= 0) risks.push(['bad', 'RUGI / UNIT', `Diskon ${pct(v.disc)} melewati batas ${pct(d.maxDiscountBeforeLoss)}: setiap unit promo menambah rugi, berapa pun volumenya.`]);
        else if (d.volumeUplift > 0.5) risks.push(['warn', 'VOLUME', `Butuh +${pct(d.volumeUplift)} volume hanya untuk menyamai kontribusi. Cek stok, kapasitas dan apakah demand tambahan itu realistis.`]);
        risks.push(['ok', 'ASUMSI', 'Diskon ditanggung penjual; fee dihitung dari harga setelah diskon; biaya produk dan iklan per unit tidak berubah. Cek aturan voucher di channel lo.']);
        const maxD = Math.min(0.9, Math.max(0.2, Math.ceil(Math.max(v.disc, (d.maxDiscountBeforeLoss || 0) * 0.8) * 1.25 * 40) / 40));
        const chart = d.base.contribution > 0 ? G.discountCurve({ base: { price: v.price, productCost: v.productCost, feeRate: v.feeRate, adsPerUnit: v.ads, otherSellingPerUnit: v.other, fixed: v.fixed }, baselineUnits: v.baseline, current: v.disc, maxD }) : '';
        return {
          kpis, risks, chart,
          interp: d.promo.contribution > 0 ? `Diskon ${pct(v.disc, v.disc * 100 % 1 ? 1 : 0)} memotong harga ${rp(v.price - d.promo.netPrice)}, tapi kontribusi turun ${pct(Math.abs(d.contributionDrop))} (${rp(d.base.contribution)} → ${rp(d.promo.contribution)}). Untuk menyamai kontribusi ${num(v.baseline)} unit tanpa diskon, lo perlu ${units(d.unitsToMatch)}.` : `Pada diskon ini kontribusi per unit ${rp(d.promo.contribution)}. Promo seperti ini tidak bisa ditutup dengan volume.`,
          next: { text: 'Sebelum promo, tulis: diskon, unit tambahan yang dibutuhkan, stok yang tersedia, dan tanggal evaluasi. Kalau volume tambahan tidak realistis, pilih bundling atau hadiah yang biayanya lebih kecil.', page: 85, label: 'Uji sensitivitas (hlm. 85)' },
        };
      },
    },
  };
}

/* ---------- generic module UI ---------- */
export function moduleList(sim) { const d = defs(sim); return Object.entries(d).map(([id, m]) => ({ id, ...m })); }

export function mountModule(el, id, ctx) {
  const all = defs(ctx.sim), M = all[id];
  if (!M) { el.innerHTML = '<p>Modul tidak ditemukan.</p>'; return; }
  const key = `mod.${id}.${ctx.instance || 'main'}`;
  const saved = ctx.store.get(key, null);
  let caseId = saved?.caseId || 'CASE-B';
  let raw = saved?.raw || toRaw(M.defaults(caseId));
  let compares = ctx.store.get(`mod.${id}.cmp`, []);
  const uidp = `${id}-${ctx.instance || 'main'}`;

  function toRaw(vals) { return Object.fromEntries(M.fields.map((f) => [f.k, fmtField(f.kind, vals[f.k])])); }
  const groups = [...new Set(M.fields.map((f) => f.group || ''))];

  el.classList.add('mod');
  el.innerHTML = `
    <div class="mod-h"><div><span class="tag">INTERAKTIF · ${id}</span><h3>${esc(M.name)}</h3></div><span class="sim">${M.sim} · BUSINESS SIMULATION · ${C.FORMULA_VERSION}</span></div>
    <div class="mod-b">
      <p class="mod-ctx">${esc(M.context)}</p>
      <div class="mod-cases" role="group" aria-label="Isi dengan data case"><span>ISI DENGAN</span>${CASE_IDS.map((c) => `<button type="button" data-case="${c}" aria-pressed="${c === caseId}">${c}</button>`).join('')}${(M.presets || []).map((p, i) => `<button type="button" data-preset="${i}" aria-pressed="false">${esc(p.label)}</button>`).join('')}</div>
      <form novalidate onsubmit="return false">${groups.map((g) => `${g ? `<div class="mod-sub">${esc(g)}</div>` : ''}<div class="mod-form">${M.fields.filter((f) => (f.group || '') === g).map((f) => `
        <div class="fld" data-f="${f.k}"><label for="${uidp}-${f.k}">${esc(f.label)}</label>
          <div class="in">${f.kind === 'rp' ? '<span aria-hidden="true">Rp</span>' : ''}<input id="${uidp}-${f.k}" name="${f.k}" inputmode="${f.kind === 'int' ? 'numeric' : 'decimal'}" autocomplete="off" value="${esc(raw[f.k] ?? '')}" aria-describedby="${uidp}-${f.k}-m">${f.kind === 'pct' ? '<span aria-hidden="true">%</span>' : f.kind === 'int' ? '<span aria-hidden="true">unit</span>' : ''}</div>
          <div class="msg" id="${uidp}-${f.k}-m" aria-live="polite"></div>${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}</div>`).join('')}</div>`).join('')}
      </form>
      <div class="mod-sub">Hasil</div>
      <div class="mod-res" aria-live="polite"></div>
      ${M.compare ? '<div class="cmp-wrap"></div>' : ''}
      <div class="mod-next"></div>
    </div>
    <div class="mod-foot"></div>`;

  el.querySelector('.mod-foot').textContent = `Angka contoh: ${caseId} fiktif untuk belajar. Hasil adalah simulasi, bukan prediksi penjualan atau pendapatan. Input tersimpan di perangkat ini saja.`;
  const form = el.querySelector('form'), res = el.querySelector('.mod-res'), nextEl = el.querySelector('.mod-next'), cmpEl = el.querySelector('.cmp-wrap');
  let last = null;

  function parse() {
    const vals = {}, errs = {};
    M.fields.forEach((f) => {
      const s = raw[f.k];
      if ((s === '' || s == null) && f.optional) { vals[f.k] = 0; return; }
      if ((s === '' || s == null) && f.group && f.k !== 'band') { vals[f.k] = 0; return; } // empty scenario delta = no change
      const label = f.label.replace(/^Skenario: /, '');
      const scale = f.kind === 'pct' ? 100 : 1;
      const r = C.readNumber(s, { min: f.min * scale, max: f.max * scale, integer: f.kind === 'int', label });
      if (!r.ok) { errs[f.k] = r.error.replace(/minimal (-?[\d.e+]+)/, (m, x) => 'minimal ' + nf4.format(+x)).replace(/maksimal ([\d.e+]+)/, (m, x) => 'maksimal ' + nf4.format(+x)); return; }
      vals[f.k] = f.kind === 'pct' ? r.value / 100 : r.value;
    });
    return { vals, errs };
  }
  function showErrs(errs) {
    M.fields.forEach((f) => {
      const box = el.querySelector(`.fld[data-f="${f.k}"]`), m = box.querySelector('.msg'), inp = box.querySelector('input');
      const e = errs[f.k]; box.classList.toggle('err', !!e); m.textContent = e || ''; inp.setAttribute('aria-invalid', e ? 'true' : 'false');
    });
  }
  function render() {
    const { vals, errs } = parse();
    if (Object.keys(errs).length) { showErrs(errs); return invalid(Object.values(errs)); }
    const out = M.compute(vals, { batch: ctx.sim.cases.find((c) => c.id === caseId)?.qty, caseId });
    if (out.errors) { showErrs({}); return invalid(out.errors); }
    if (out.fieldErrors) { showErrs(out.fieldErrors); return invalid(Object.values(out.fieldErrors)); }
    showErrs({}); last = out;
    res.innerHTML = `<div class="mod-out">${out.kpis.map((k) => `<div class="kpi ${k.hi ? 'hi' : ''}"><div class="l">${esc(k.l)}</div><div class="v">${esc(k.v)}</div><div class="s">${esc(k.s || '')}</div></div>`).join('')}</div>
      ${out.extra || ''}
      <div class="mod-interp"><b class="sr">Interpretasi: </b>${esc(out.interp)}</div>
      <ul class="mod-risks">${out.risks.map(([lv, tag, t]) => `<li class="${lv}"><b>${esc(tag)}</b>${esc(t)}</li>`).join('')}</ul>
      ${out.chart ? `<div class="mod-chart fig-scroll" tabindex="0" role="region" aria-label="Grafik ${esc(M.name)}">${out.chart}</div>` : ''}`;
    nextEl.innerHTML = `<p><b>LANGKAH BERIKUTNYA</b>${esc(out.next.text)}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${M.compare ? '<button type="button" class="btn ghost" data-act="save">Simpan skenario</button>' : ''}<button type="button" class="btn ghost" data-act="reset">Reset</button><a class="btn navy" href="#/baca/${out.next.page}">${esc(out.next.label)}</a></div>`;
    renderCompare();
  }
  function invalid(list) {
    last = null;
    res.innerHTML = `<div class="mod-invalid" role="alert"><b>Hasil belum dihitung.</b> Perbaiki input bertanda merah; kalkulator tidak menampilkan angka dari input yang tidak valid.<ul>${[...new Set(list)].map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`;
    nextEl.innerHTML = '<div><button type="button" class="btn ghost" data-act="reset">Reset ke contoh</button></div>';
  }
  function renderCompare() {
    if (!cmpEl) return;
    cmpEl.innerHTML = compares.length ? `<div class="mod-sub">Bandingkan skenario (${compares.length}/4)</div><div class="tbl cmp" tabindex="0" role="region" aria-label="Perbandingan skenario"><table class="cl-table"><thead><tr><th>Skenario</th><th class="n">Kontribusi</th><th class="n">CM</th><th class="n">BE</th><th class="n">Target</th><th class="n"></th></tr></thead><tbody>${compares.map((s, i) => `<tr><td>${esc(s.name)}</td><td class="n">${rp(s.kontribusi)}</td><td class="n">${pct(s.cm)}</td><td class="n">${num(s.be)}</td><td class="n">${num(s.tu)}</td><td class="n"><button type="button" class="linkbtn" data-del="${i}" aria-label="Hapus skenario ${esc(s.name)}">hapus</button></td></tr>`).join('')}</tbody></table></div>` : '';
  }
  function persist() { ctx.store.set(key, { caseId, raw }); }
  function setVals(vals) {
    raw = toRaw(vals);
    M.fields.forEach((f) => { el.querySelector(`#${CSS.escape(uidp + '-' + f.k)}`).value = raw[f.k] ?? ''; });
    persist(); render();
  }
  const footText = () => `Angka contoh: ${caseId} fiktif untuk belajar. Hasil adalah simulasi, bukan prediksi penjualan atau pendapatan. Input tersimpan di perangkat ini saja.`;
  const pressCase = (id) => { el.querySelectorAll('[data-case]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.case === id))); el.querySelector('.mod-foot').textContent = footText(); };
  const pressPreset = (b) => el.querySelectorAll('[data-preset]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));

  let tmr;
  form.addEventListener('input', (e) => { if (!e.target.name) return; raw[e.target.name] = e.target.value; persist(); clearTimeout(tmr); tmr = setTimeout(render, 140); });
  form.addEventListener('focusout', (e) => {
    const f = M.fields.find((x) => x.k === e.target.name); if (!f) return;
    const r = C.readNumber(e.target.value, { integer: f.kind === 'int' });
    if (r.ok && f.kind !== 'pct') { e.target.value = raw[f.k] = nf.format(r.value); persist(); }
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.case) { caseId = b.dataset.case; pressCase(caseId); pressPreset(null); setVals(M.defaults(caseId)); }
    else if (b.dataset.preset) {
      const p = M.presets[+b.dataset.preset]; pressPreset(b);
      if (p.keep) { // keep the case inputs the user has, replace only the scenario fields
        const cur = parse().vals, d = M.defaults(caseId);
        setVals({ ...d, ...Object.fromEntries(Object.entries(cur).filter(([, x]) => x != null)), ...p.v });
      } else { caseId = 'custom'; pressCase(null); el.querySelector('.mod-foot').textContent = footText().replace('custom fiktif', 'contoh modul fiktif'); setVals({ ...p.v }); }
    } else if (b.dataset.act === 'reset') { caseId = 'CASE-B'; pressCase(caseId); pressPreset(null); setVals(M.defaults(caseId)); ctx.toast?.('Input dikembalikan ke contoh CASE-B.'); }
    else if (b.dataset.act === 'save' && last?.snapshot) {
      if (compares.length >= 4) { ctx.toast?.('Maksimal 4 skenario. Hapus salah satu dulu.'); return; }
      compares.push({ name: `${caseId.replace('CASE-', '')} · ${last.snapshot.label}`, ...last.snapshot }); ctx.store.set(`mod.${id}.cmp`, compares); renderCompare(); ctx.toast?.('Skenario disimpan untuk dibandingkan.');
    } else if (b.dataset.del != null) { compares.splice(+b.dataset.del, 1); ctx.store.set(`mod.${id}.cmp`, compares); renderCompare(); }
  });
  render();
  return { render };
}
