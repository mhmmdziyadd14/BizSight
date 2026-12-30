// MOD-11A Jalur Audit Profit 7 Hari: the interactive version of the A4 worksheet "Jalur Audit Profit 7 Hari" (8 pages, downloads/).
// Same rows, same Contoh numbers (CASE-C, Playbook p.146), same rules: BT = belum tahu (never zero), ± = perkiraan.
// The app only sums and divides what the user typed; it never fills numbers in and never picks GO / REVISE / HOLD / STOP.
// Storage: this device only (ctx.store, key mod.MOD-11A).
import * as C from './shared/engine/clarity-calc.mjs';
import { rp, pct, num } from './shared/engine/format.mjs';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const A7KEY = 'mod.MOD-11A';
export const A7PDF = 'downloads/JALUR_AUDIT_PROFIT_7_HARI.pdf';
const LEDGER_ROWS = 5, LEDGER_MAX = 12;

/* ---------- values: empty | bt | err | ok (with est = ±) ---------- */
export function q(raw, { integer = false, min = 0 } = {}) {
  const s = String(raw ?? '').trim();
  if (!s) return { s: 'empty' };
  if (/^bt$/i.test(s)) return { s: 'bt' };
  const est = /^[±~]/.test(s);
  const r = C.readNumber(s.replace(/^[±~]\s*/, ''), { min, integer, label: 'Angka' });
  return r.ok ? { s: 'ok', v: r.value, est } : { s: 'err', msg: integer ? 'Tulis bilangan bulat, BT, atau ±angka.' : 'Tulis angka (contoh 199.000), BT, atau ±angka.' };
}
const ok = (v, est = false) => ({ s: 'ok', v, est });
// any err → err; any bt → bt; any empty → empty; else fn(values)
function calc(fn, ...xs) {
  for (const k of ['err', 'bt', 'empty']) if (xs.some((x) => x.s === k)) return { s: k };
  const v = fn(...xs.map((x) => x.v));
  return v == null || !Number.isFinite(v) ? { s: 'na' } : ok(v, xs.some((x) => x.est));
}
// sums: an empty row means "tidak dipakai" (the "–" of the Contoh column); all empty → empty
function sum(xs) {
  if (xs.some((x) => x.s === 'err')) return { s: 'err' };
  if (xs.some((x) => x.s === 'bt')) return { s: 'bt' };
  const f = xs.filter((x) => x.s === 'ok');
  return f.length ? ok(f.reduce((a, x) => a + x.v, 0), f.some((x) => x.est)) : { s: 'empty' };
}

/* ---------- the worksheet, row by row (labels and Contoh from the PDF) ---------- */
export const DAYS = [
  { d: 1, title: 'Pilih satu produk', done: 'Selesai kalau lo punya satu produk, satu periode, dan harga jual rata-rata yang benar-benar diterima.', pages: '145',
    steps: ['Pilih produk yang paling sering lo restock, paling sering didiskon, atau paling bikin lo ragu.', 'Pilih satu periode yang sudah selesai. Pakai periode yang sama sampai hari ketujuh.', 'Ambil angka setelah diskon dan refund, bukan harga di etalase.'],
    rows: [['product', 'Nama produk', 'text'], ['period', 'Periode', 'text', 'contoh: 1–30 November'], ['units', 'Unit terjual bersih', 'int', 'Unit terjual dikurangi unit yang diretur', '150'], ['revenue', 'Omzet bersih', 'rp', 'Setelah diskon yang lo tanggung dan refund', '29.850.000'], ['=price', 'Harga jual bersih per unit', 'rp', 'Omzet bersih ÷ unit terjual bersih', '199.000']],
    note: ['Kenapa harga bersih?', 'Diskon sudah masuk di angka ini. Jadi jangan kurangi diskon lagi di hari ketiga.'], after: [['why', 'Kenapa lo pilih produk ini?', 'area']] },
  { d: 2, title: 'Susun biaya produk', done: 'Selesai kalau lo punya satu angka biaya per unit, dan tahu mana yang pasti dan mana yang masih perkiraan.', pages: '72–76, 87',
    steps: ['Beli barang jadi? Mulai dari harga supplier. Produksi sendiri? Isi bahan dan ongkos jahit.', 'Ubah semua biaya jadi per unit. Contoh: ongkir masuk Rp400.000 untuk 200 unit = Rp2.000.', 'Jumlahkan. Jangan masukkan iklan, fee marketplace, atau gaji bulanan di sini.'],
    rows: [['supplier', 'Barang jadi dari supplier', 'rp', 'Kosongkan kalau produksi sendiri', '95.000'], ['material', 'Bahan dan komponen', 'rp', 'Kain, lining, zipper, aksesori', '–'], ['cmt', 'Ongkos jahit dan branding', 'rp', 'CMT, sablon, bordir', '–'], ['pack', 'Packaging', 'rp', 'Polymailer, hangtag, label', '3.000'], ['inbound', 'Ongkos masuk dan QC', 'rp', 'Ongkir dari vendor, pengecekan', '2.000'], ['=cost', 'Biaya produk per unit', 'rp', 'Jumlah semua baris di atas', '100.000']],
    note: ['Cek dobel.', 'Kalau quotation vendor sudah termasuk packaging atau QC, jangan tulis lagi di barisnya sendiri.'], after: [['costEst', 'Angka yang masih perkiraan', 'area', 'Tulis juga harus tanya ke siapa']] },
  { d: 3, title: 'Masukkan biaya jual', done: 'Selesai kalau lo tahu berapa uang yang keluar untuk mendapatkan dan mengirim satu penjualan.', pages: '80–82, 84',
    steps: ['Ambil total biaya di periode yang sama dengan hari pertama.', 'Bagi dengan unit terjual bersih. Contoh: iklan Rp1.500.000 ÷ 150 unit = Rp10.000.', 'Kalau iklan dipakai banyak produk, ambil bagian produk ini saja dan catat cara membaginya.'],
    rows: [['fee', 'Fee channel', 'rp', 'Komisi, biaya layanan, biaya pembayaran', '18.000'], ['ads', 'Iklan dan komisi affiliate', 'rp', 'Total belanja ÷ unit terjual bersih', '10.000'], ['handling', 'Handling', 'rp', 'Packing dan biaya kirim yang lo tanggung', '2.000'], ['returns', 'Kerugian retur', 'rp', 'Ongkir retur dan barang rusak ÷ unit terjual', '–'], ['=selling', 'Biaya jual per unit', 'rp', 'Jumlah semua baris di atas', '30.000']],
    note: ['Jualan di beberapa channel?', 'Mulai dari channel terbesar. Fee yang berbeda bisa bikin produk yang sama menyisakan uang yang berbeda.'], after: [['adSplit', 'Cara lo membagi biaya iklan', 'text'], ['bigCost', 'Biaya jual terbesar', 'text']] },
  { d: 4, title: 'Hitung sisa per penjualan', done: 'Selesai kalau lo bisa jawab: dari satu unit yang terjual, berapa yang tersisa?', pages: '83, 90',
    rows: [['=price', 'Harga jual bersih', 'rp', 'Dari hari 1', '199.000'], ['=cost', 'Biaya produk', 'rp', 'Dari hari 2', '100.000'], ['=selling', 'Biaya jual', 'rp', 'Dari hari 3', '30.000'], ['=contrib', 'Kontribusi per unit', 'rp', 'Harga jual bersih − biaya produk − biaya jual', '69.000'], ['=totalContrib', 'Total kontribusi', 'rp', 'Kontribusi per unit × unit terjual', '10.350.000'], ['fixed', 'Biaya bulanan', 'rp', 'Sewa, gaji, software. Bagian produk ini saja', '5.000.000'], ['=profit', 'Laba operasional', 'rp', 'Total kontribusi − biaya bulanan', '5.350.000'], ['=bep', 'Titik impas', 'unit', 'Biaya bulanan ÷ kontribusi per unit, bulatkan ke atas', '73 unit']],
    note: ['Punya banyak produk?', 'Bagi biaya bulanan dengan satu dasar, misalnya porsi omzet. Pakai dasar yang sama setiap kali menghitung.'], after: [['fixedBasis', 'Dasar pembagian biaya bulanan', 'text']] },
  { d: 5, title: 'Cek stok dan kas', done: 'Selesai kalau lo tahu berapa uang yang masih jadi barang, dan kapan saldo lo paling tipis.', pages: '95–98, 149–154',
    rows: [['stockIn', 'Stok awal + barang masuk', 'int', 'Unit yang layak jual', '200'], ['stockLeft', 'Sisa stok', 'int', 'Setelah penjualan periode ini', '50'], ['=stockValue', 'Uang di stok', 'rp', 'Sisa stok × biaya produk', '5.000.000'], ['=sellThrough', 'Sell-through', 'pct', 'Unit terjual ÷ (stok awal + barang masuk)', '75%']],
    ledger: true, after: [['reserve', 'Saldo minimum yang harus aman', 'rp', 'Untuk tagihan, refund, dan operasional']] },
  { d: 6, title: 'Pilih satu perbaikan', done: 'Selesai kalau lo punya satu perubahan yang bisa diuji, lengkap dengan batas berhentinya.', pages: '85, 111, 146',
    symptoms: true,
    rows: [['newContrib', 'Kontribusi per unit yang baru', 'rp', 'Setelah perubahan. Hitung ulang fee kalau harga berubah', '69.000'], ['=uplift', 'Kenaikan kontribusi per unit', 'rp', 'Kontribusi baru − kontribusi sekarang', '10.000'], ['=impact', 'Dampak kalau penjualan tetap', 'rp', 'Kenaikan per unit × unit terjual', '1.500.000'], ['=minUnits', 'Unit minimum setelah perubahan', 'unit', 'Total kontribusi sekarang ÷ kontribusi per unit yang baru, bulatkan ke atas', '129 unit']],
    note: ['Contoh dari buku hlm. 146:', 'biaya jual turun dari 40.000 ke 30.000, jadi kontribusi naik dari 59.000 ke 69.000. Total kontribusi awal 8.850.000 ÷ 69.000 = 129 unit. Kalau penjualan turun di bawah 129 dari 150 unit, perubahannya malah merugikan.'],
    after: [['change', 'Satu perubahan yang mau diuji', 'text'], ['testCap', 'Batas uang untuk uji ini', 'text'], ['stopIf', 'Berhenti kalau…', 'text', 'contoh: penjualan di bawah unit minimum'], ['testDates', 'Tanggal mulai dan selesai', 'text']] },
  { d: 7, title: 'Putuskan', done: 'Selesai kalau orang lain bisa membaca halaman ini dan paham apa yang lo putuskan, serta alasannya.', pages: '114–116',
    decision: true, after: [['reason', 'Alasan utama', 'area', 'Sebut angka yang paling menentukan'], ['fix', 'Yang perlu diubah atau dicek', 'area', 'Temuan paling penting dari audit ini'], ['cap', 'Batas uang dan jumlah', 'text'], ['next', 'Langkah berikutnya, dan siapa', 'text'], ['evalDate', 'Tanggal evaluasi', 'text']] },
];
// Day 6 in the PDF uses the current contribution as the baseline; the app asks for the new contribution and derives the rest.
const SYMPTOMS = [
  ['contribNeg', 'Kontribusi nol atau minus', 'Harga, biaya produk, atau biaya jual', '78, 85'],
  ['adsHeavy', 'Iklan memakan sebagian besar kontribusi', 'Batas biaya iklan per order', '141–142'],
  ['discountOnly', 'Laris cuma saat diskon', 'Sisa untung setelah diskon', '84'],
  ['channelFee', 'Fee satu channel jauh lebih besar', 'Bandingkan kontribusi per channel', '82, 131'],
  ['belowBep', 'Unit terjual di bawah titik impas', 'Biaya bulanan dan jumlah penjualan', '90'],
  ['stockStuck', 'Uang lama tertahan di stok', 'Umur stok dan rencana restock', '150–153'],
];
const DEC = [['GO', 'Angka lengkap, kontribusi positif, dan saldo terendah tetap aman. Tulis batas uang dan jumlahnya.'], ['REVISE', 'Masalahnya jelas dan bisa diperbaiki. Ubah dulu, lalu hitung ulang.'], ['HOLD', 'Masih ada angka penting yang BT. Lengkapi sebelum keluar uang.'], ['STOP', 'Tetap rugi setelah perbaikan yang masuk akal, atau risikonya melewati batas lo.']];

/* ---------- pure computation (also used by the tests) ---------- */
export function computeAudit(v = {}) {
  const f = (k, o) => q(v[k], o);
  const units = f('units', { integer: true }), revenue = f('revenue');
  const o = { units, revenue };
  o.price = calc((r, u) => (u > 0 ? Math.round(r / u) : null), revenue, units);
  o.cost = sum(['supplier', 'material', 'cmt', 'pack', 'inbound'].map((k) => f(k)));
  o.selling = sum(['fee', 'ads', 'handling', 'returns'].map((k) => f(k)));
  o.contrib = calc((p, c, s) => p - c - s, o.price, o.cost, o.selling);
  o.totalContrib = calc((c, u) => c * u, o.contrib, units);
  o.fixed = f('fixed');
  o.profit = calc((t, x) => t - x, o.totalContrib, o.fixed);
  o.bep = o.contrib.s === 'ok' && o.contrib.v <= 0 ? { s: 'stop' } : calc((x, c) => C.ceilUnits(x, c), o.fixed, o.contrib);
  o.stockIn = f('stockIn', { integer: true }); o.stockLeft = f('stockLeft', { integer: true });
  o.stockValue = calc((l, c) => l * c, o.stockLeft, o.cost);
  o.sellThrough = calc((u, s) => (s > 0 ? u / s : null), units, o.stockIn);
  // ledger: opening balance, then rows in order; a row with BT stops the running balance
  const open = f('open'), rows = (v.led || []).filter((r) => r && ['date', 'ev', 'in', 'out'].some((k) => String(r[k] ?? '').trim()));
  let bal = open, min = open;
  o.ledger = rows.map((r) => { const i = q(r.in), x = q(r.out); bal = calc((b, a, c) => b + a - c, bal, i.s === 'empty' ? ok(0) : i, x.s === 'empty' ? ok(0) : x); if (bal.s === 'ok' && min.s === 'ok') min = bal.v < min.v ? bal : { ...min, est: min.est || bal.est }; else if (bal.s !== 'ok') min = bal; return { ...r, bal }; });
  o.open = open; o.minBal = min; o.reserve = f('reserve');
  o.restock = (() => { const d = f('rsDemand', { integer: true }), s = f('rsSafety', { integer: true }), i = f('rsInbound', { integer: true }); if ([d, s, i].every((x) => x.s === 'empty')) return null; const n = calc((a, b, l, c) => C.restockNeed({ demand: a, safetyStock: b, remaining: l, inbound: c }).units, d, s.s === 'empty' ? ok(0) : s, o.stockLeft, i.s === 'empty' ? ok(0) : i); return { units: n, money: calc((u, c) => u * c, n, o.cost) }; })();
  o.newContrib = f('newContrib', { min: -1e13 });
  o.uplift = calc((n, c) => n - c, o.newContrib, o.contrib);
  o.impact = calc((d, u) => d * u, o.uplift, units);
  o.minUnits = o.newContrib.s === 'ok' && o.newContrib.v <= 0 ? { s: 'stop' } : calc((t, n) => C.ceilUnits(t, n), o.totalContrib, o.newContrib);
  // facts the sheet asks about; the user still decides
  o.flags = {
    contribNeg: o.contrib.s === 'ok' && o.contrib.v <= 0,
    belowBep: o.bep.s === 'ok' && units.s === 'ok' && units.v < o.bep.v,
    belowReserve: o.minBal.s === 'ok' && o.reserve.s === 'ok' && o.minBal.v < o.reserve.v,
    bt: ['price', 'cost', 'selling', 'fixed', 'minBal'].filter((k) => o[k].s === 'bt'),
    missing: [['price', 'harga jual bersih'], ['cost', 'biaya produk'], ['selling', 'biaya jual'], ['fixed', 'biaya bulanan'], ['minBal', 'saldo terendah']].filter(([k]) => o[k].s === 'empty').map(([, l]) => l),
  };
  return o;
}
export function show(x, kind = 'rp') {
  if (!x) return '—';
  if (x.s === 'bt') return 'BT';
  if (x.s === 'empty') return 'belum diisi';
  if (x.s === 'err') return 'cek input';
  if (x.s === 'stop') return 'tidak dihitung';
  if (x.s === 'na') return '—';
  const t = kind === 'pct' ? pct(x.v, 0) : kind === 'unit' ? `${num(x.v)} unit` : kind === 'int' ? num(x.v) : rp(x.v);
  return (x.est ? '±' : '') + t;
}

/* ---------- UI ---------- */
export function audit7(el, id, M, ctx) {
  const uid = (k) => `${id}-${ctx.instance || 'r'}-${k}`;
  let v = ctx.store.get(A7KEY, {});
  if (!Array.isArray(v.led)) v.led = [];
  // page labels exactly as printed in the PDF ("72–76, 87"); each segment links to its first page
  const pg = (label) => label.split(', ').map((seg) => `<a href="#/baca/${parseInt(seg, 10)}">${seg}</a>`).join(', ');
  const kindOf = (k) => DAYS.flatMap((d) => d.rows || []).find((r) => r[0] === '=' + k)?.[2] || 'rp';
  const input = (k, label, kind, hint, contoh) => {
    if (k.startsWith('=')) return `<div class="a7-r a7-c"><div><b>${esc(label)}</b>${hint ? `<span>${esc(hint)}</span>` : ''}</div><div class="a7-ex">${contoh ? esc(contoh) : ''}</div><output class="a7-out" data-out="${k.slice(1)}">—</output></div>`;
    if (kind === 'text' || kind === 'area') return `<div class="fld wide"><label for="${uid(k)}">${esc(label)}${hint ? ` <span class="muted">· ${esc(hint)}</span>` : ''}</label><div class="in">${kind === 'area' ? `<textarea id="${uid(k)}" name="${k}" rows="2" placeholder="belum diisi">${esc(v[k] || '')}</textarea>` : `<input id="${uid(k)}" name="${k}" value="${esc(v[k] || '')}" placeholder="belum diisi" autocomplete="off">`}</div></div>`;
    return `<div class="a7-r"><div><label for="${uid(k)}"><b>${esc(label)}</b></label>${hint ? `<span>${esc(hint)}</span>` : ''}</div><div class="a7-ex">${contoh ? esc(contoh) : ''}</div><div class="fld" data-f="${k}"><div class="in">${kind === 'rp' ? '<span>Rp</span>' : ''}<input id="${uid(k)}" name="${k}" value="${esc(v[k] || '')}" inputmode="${kind === 'int' ? 'numeric' : 'decimal'}" placeholder="angka/BT" autocomplete="off"></div><div class="msg" aria-live="polite"></div></div></div>`;
  };
  const table = (rows) => `<div class="a7-t"><div class="a7-r hd"><div></div><div class="a7-ex">Contoh</div><div>Punya lo</div></div>${rows.map((r) => input(...r)).join('')}</div>`;
  const ledgerHtml = () => {
    const n = Math.min(LEDGER_MAX, Math.max(LEDGER_ROWS, v.led.length));
    return `<div class="mod-sub">Saldo bisnis menurut tanggal</div><p class="mod-interp">Contoh: saldo 20.000.000. Tanggal 7 bayar biaya jual, sisa 15.500.000. Tanggal 14 uang penjualan masuk. Saldo terendahnya <b>15.500.000</b>, bukan saldo akhir bulan.</p>
      <div class="mod-form"><div class="fld" data-f="open"><label for="${uid('open')}">Saldo awal periode</label><div class="in"><span>Rp</span><input id="${uid('open')}" name="open" value="${esc(v.open || '')}" inputmode="decimal" placeholder="angka/BT" autocomplete="off"></div><div class="msg" aria-live="polite"></div></div></div>
      <div class="tbl a7-led" tabindex="0" role="region" aria-label="Saldo bisnis menurut tanggal"><table class="cl-table"><thead><tr><th>Tanggal</th><th>Kejadian</th><th>Masuk (Rp)</th><th>Keluar (Rp)</th><th>Saldo</th></tr></thead><tbody>
      ${Array.from({ length: n }, (_, i) => { const r = v.led[i] || {}; return `<tr>${[['date', 'Tanggal'], ['ev', 'Kejadian'], ['in', 'Masuk'], ['out', 'Keluar']].map(([k, l]) => `<td><input aria-label="${l} baris ${i + 1}" data-led="${i}" data-k="${k}" value="${esc(r[k] || '')}" ${k === 'in' || k === 'out' ? 'inputmode="decimal"' : ''} autocomplete="off"></td>`).join('')}<td class="mono" data-bal="${i}">—</td></tr>`; }).join('')}
      </tbody></table></div>${n < LEDGER_MAX ? '<p><button type="button" class="btn ghost" data-act="addrow">Tambah baris</button></p>' : ''}
      <div class="a7-t">${input('=minBal', 'Saldo terendah', 'rp', 'Dihitung dari saldo awal dan tabel di atas')}</div>`;
  };
  const restockHtml = () => `<div class="mod-sub">Mau restock?</div><p class="mod-interp">Perkiraan penjualan berikutnya + stok cadangan − sisa stok − barang yang sedang datang. Contoh: 150 + 20 − 50 − 0 = 120 unit, atau Rp12.000.000. Cek dulu ke saldo terendah.</p>
    <div class="a7-t">${[['rsDemand', 'Perkiraan penjualan berikutnya', 'int', 'unit', '150'], ['rsSafety', 'Stok cadangan', 'int', 'unit', '20'], ['rsInbound', 'Barang yang sedang datang', 'int', 'unit', '0']].map((r) => input(...r)).join('')}
    <div class="a7-r a7-c"><div><b>Restock</b><span>Sisa stok dari atas · × biaya produk</span></div><div class="a7-ex">120 unit · 12.000.000</div><output class="a7-out" data-out="restock">—</output></div></div>`;
  const symptomsHtml = () => `<div class="tbl" tabindex="0" role="region" aria-label="Kejadian di produk lo"><table class="cl-table"><thead><tr><th>Kejadian di produk lo?</th><th>Yang diperiksa</th><th>Hlm.</th></tr></thead><tbody>
    ${SYMPTOMS.map(([k, l, w, ps]) => `<tr><td><label class="a7-chk"><input type="checkbox" name="sym_${k}" ${v['sym_' + k] ? 'checked' : ''}> ${esc(l)}</label><span class="a7-flag" data-flag="${k}"></span></td><td>${esc(w)}</td><td class="mono">${pg(ps)}</td></tr>`).join('')}</tbody></table></div>
    <div class="mod-sub">Hitung dampaknya sebelum mencoba</div>`;
  const decisionHtml = () => `<div class="mod-form">${input('topic', 'Keputusan ini tentang apa?', 'text', 'contoh: restock 120 unit bulan depan')}</div>
    <div class="fld wide"><span class="lab" id="${uid('dec')}">Keputusan lo</span><div class="dec" role="group" aria-labelledby="${uid('dec')}">${DEC.map(([d]) => `<button type="button" data-dec="${d}" aria-pressed="${v.dec === d}">${d}</button>`).join('')}</div>
    <ul class="a7-dec">${DEC.map(([d, t]) => `<li><b>${d}</b> ${esc(t)}</li>`).join('')}</ul></div>
    <div class="mod-res" data-check="dec" aria-live="polite"></div>
    <div class="mod-sub">Ringkasan angka</div><div class="a7-sum">${[['contrib', 'Kontribusi per unit'], ['profit', 'Laba operasional'], ['bep', 'Titik impas'], ['minBal', 'Saldo terendah']].map(([k, l]) => `<div class="kpi"><div class="l">${l}</div><div class="v sm" data-out="${k}">—</div></div>`).join('')}</div>`;
  const dayHtml = (D) => `<details class="trk-d a7-d" data-day="${D.d}" ${v.open7 === D.d ? 'open' : ''}><summary><span class="trk-id">HARI ${D.d}</span><span class="trk-t">${esc(D.title)}</span><span class="trk-s unset" data-prog="${D.d}">—</span></summary>
    <div class="trk-b"><p class="mod-interp"><b>${esc(D.done)}</b> Butuh penjelasan? Buka Playbook hlm. ${pg(D.pages)}.</p>
    ${D.steps ? `<ol class="numlist">${D.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
    ${D.d === 1 ? `<div class="mod-form">${D.rows.slice(0, 2).map((r) => input(...r)).join('')}</div>${table(D.rows.slice(2))}` : ''}
    ${D.symptoms ? symptomsHtml() : ''}
    ${D.d > 1 && D.rows ? table(D.rows) : ''}
    ${D.d === 4 ? '<div class="mod-res" data-check="d4" aria-live="polite"></div>' : ''}
    ${D.note ? `<p class="a7-note"><b>${esc(D.note[0])}</b> ${esc(D.note[1])}</p>` : ''}
    ${D.ledger ? ledgerHtml() : ''}
    ${D.decision ? decisionHtml() : ''}
    ${D.after ? `<div class="mod-form">${D.after.map((r) => (r[2] === 'rp' ? `</div>${`<div class="a7-t">${input(...r)}</div>`}<div class="mod-form">` : input(...r))).join('')}</div>` : ''}
    ${D.ledger ? restockHtml() : ''}
    ${D.d === 7 ? '<p class="a7-note"><b>GO hanya berlaku untuk hal yang lo tulis di atas.</b> Kalau harga, biaya, atau kondisi kas berubah, hitung ulang. Setelah selesai, ulangi untuk produk berikutnya atau lanjut ke <a href="#/kit/KIT-05">KIT-05</a> untuk rencana 90 hari.</p>' : ''}</div></details>`;

  function draw() {
    el.innerHTML = `<div class="mod-h"><div><span class="tag">INTERAKTIF · ${id}</span><h3>${esc(M.name)}</h3></div><span class="sim">CH06–CH08 · CH11 · WORKSHEET 8 HLM.</span></div><div class="mod-b">
      <p class="mod-ctx">Satu produk. Angka lo sendiri. Satu keputusan di hari ketujuh. Kerjakan berurutan: hasil satu hari dipakai di hari berikutnya. Kolom <b>Contoh</b> memakai brand apparel fiktif dari buku (CASE-C, hlm. 146). Belum tahu angkanya? Tulis <b>BT</b>, jangan nol dan jangan ditebak. Angka perkiraan diberi tanda <b>±</b> di depannya.</p>
      <div class="mod-next"><p><b>SIAPKAN DULU</b>Laporan penjualan satu periode yang sudah selesai (misalnya bulan lalu) · nota atau quotation produk yang terakhir · laporan fee marketplace dan belanja iklan · catatan stok, saldo bisnis, dan tagihan bulanan.</p><a class="btn ghost" href="${A7PDF}" target="_blank" rel="noopener" data-act="pdf">Buka PDF A4 (8 hlm.)</a></div>
      <div class="mod-res" data-check="all" aria-live="polite"></div>
      <form novalidate onsubmit="return false"><div class="trk">${DAYS.map(dayHtml).join('')}</div></form>
      <div class="mod-next"><p><b>SIMPAN</b>Salin atau unduh ringkasan audit. Isian tetap tersimpan di perangkat ini.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-act="copy">Salin teks</button><button type="button" class="btn ghost" data-act="dl">Unduh .txt</button><button type="button" class="btn ghost" data-act="reset">Kosongkan</button></div></div></div>
      <div class="mod-foot">Semua contoh adalah simulasi fiktif dalam rupiah, sebelum pajak. Panduan ini membantu lo mengambil keputusan, bukan menjanjikan hasil. App hanya menjumlah dan membagi angka yang lo tulis; keputusan tetap lo yang pilih. Tersimpan di perangkat ini saja.</div>`;
    update();
  }
  const filled = (k) => String(v[k] ?? '').trim() !== '';
  const PROG = { 1: ['product', 'period', 'units', 'revenue', 'why'], 2: ['supplier|material|cmt|pack|inbound', 'costEst'], 3: ['fee|ads|handling|returns', 'adSplit', 'bigCost'], 4: ['fixed', 'fixedBasis'], 5: ['stockIn', 'stockLeft', 'open', 'reserve'], 6: ['newContrib', 'change', 'testCap', 'stopIf', 'testDates'], 7: ['topic', 'dec', 'reason', 'fix', 'cap', 'next', 'evalDate'] };
  function update() {
    const o = computeAudit(v);
    el.querySelectorAll('[data-out]').forEach((n) => { const k = n.dataset.out; if (k === 'restock') { n.textContent = o.restock ? `${show(o.restock.units, 'unit')} · ${show(o.restock.money)}` : 'belum diisi'; return; } n.textContent = show(o[k], kindOf(k) === 'pct' ? 'pct' : kindOf(k) === 'unit' || k === 'bep' ? 'unit' : 'rp'); n.dataset.s = o[k]?.s || ''; });
    el.querySelectorAll('.fld[data-f]').forEach((box) => { const k = box.dataset.f, kind = DAYS.flatMap((d) => [...(d.rows || []), ...(d.after || [])]).find((r) => r[0] === k)?.[2] || (k.startsWith('rs') ? 'int' : 'rp'); const x = q(v[k], { integer: kind === 'int', min: k === 'newContrib' ? -1e13 : 0 }); box.classList.toggle('err', x.s === 'err'); box.querySelector('.msg').textContent = x.s === 'err' ? x.msg : ''; box.querySelector('input')?.setAttribute('aria-invalid', String(x.s === 'err')); });
    o.ledger.forEach((r, i) => { const c = el.querySelector(`[data-bal="${i}"]`); if (c) c.textContent = show(r.bal); });
    el.querySelectorAll('[data-bal]').forEach((c) => { if (+c.dataset.bal >= o.ledger.length) c.textContent = '—'; });
    // per-day progress (filled fields, not "done": the user decides when a day is finished)
    Object.entries(PROG).forEach(([d, ks]) => { const n = ks.filter((k) => (k === 'dec' ? !!v.dec : k.split('|').some(filled))).length; const s = el.querySelector(`[data-prog="${d}"]`); s.textContent = `${n}/${ks.length} ISIAN`; s.className = `trk-s ${n === ks.length ? 'documented' : n ? 'progress' : 'unset'}`; });
    const fl = o.flags;
    const d4 = el.querySelector('[data-check="d4"]');
    d4.innerHTML = fl.contribNeg ? '<ul class="mod-risks"><li class="bad"><b>KONTRIBUSI NOL ATAU MINUS</b>Berhenti di sini dan jangan hitung titik impas. Nambah penjualan malah nambah rugi. Langsung ke hari 6, dan jangan restock dulu.</li></ul>' : fl.belowBep ? `<ul class="mod-risks"><li class="warn"><b>DI BAWAH TITIK IMPAS</b>Unit terjual ${show(o.units, 'int')} lebih kecil dari titik impas ${show(o.bep, 'unit')}.</li></ul>` : '';
    el.querySelectorAll('[data-flag]').forEach((n) => { const hit = { contribNeg: fl.contribNeg, belowBep: fl.belowBep }[n.dataset.flag]; n.textContent = hit ? ' · terlihat dari angka lo' : ''; });
    const all = el.querySelector('[data-check="all"]');
    const issues = [];
    if (fl.bt.length || fl.missing.length) issues.push(['warn', 'BELUM LENGKAP', [fl.bt.length ? `BT: ${fl.bt.map((k) => ({ price: 'harga jual bersih', cost: 'biaya produk', selling: 'biaya jual', fixed: 'biaya bulanan', minBal: 'saldo terendah' })[k]).join(', ')}` : '', fl.missing.length ? `belum diisi: ${fl.missing.join(', ')}` : ''].filter(Boolean).join(' · ') + '.']);
    if (fl.belowReserve) issues.push(['bad', 'SALDO TERENDAH', `Saldo terendah ${show(o.minBal)} di bawah saldo minimum yang harus aman ${show(o.reserve)}.`]);
    all.innerHTML = issues.length ? `<ul class="mod-risks">${issues.map(([lv, t, x]) => `<li class="${lv}"><b>${t}</b>${esc(x)}</li>`).join('')}</ul>` : '';
    // day 7: compare the user's choice with the sheet's own conditions; never choose for them
    const dc = el.querySelector('[data-check="dec"]');
    const ready = !fl.bt.length && !fl.missing.length;
    const goBlock = [!ready && 'masih ada angka penting yang BT atau belum diisi', fl.contribNeg && 'kontribusi nol atau minus', fl.belowReserve && 'saldo terendah di bawah saldo minimum', !String(v.cap || '').trim() && 'batas uang dan jumlah belum ditulis'].filter(Boolean);
    dc.innerHTML = !v.dec ? '<p class="mod-interp">Belum ada keputusan. Pilih sendiri setelah membaca ringkasan angka.</p>'
      : v.dec === 'GO' && goBlock.length ? `<ul class="mod-risks"><li class="bad"><b>GO BELUM MEMENUHI SYARAT LEMBAR</b>${esc(goBlock.join(' · '))}.</li></ul>`
      : v.dec === 'HOLD' && ready ? '<p class="mod-interp">HOLD dipilih walau angka penting sudah lengkap. Tulis alasannya.</p>'
      : `<p class="mod-interp">Keputusan lo: <b>${esc(v.dec)}</b>. ${v.dec === 'GO' ? 'GO hanya berlaku untuk hal yang lo tulis.' : ''}</p>`;
  }
  const text = () => {
    const o = computeAudit(v), L = (l, x) => `${l}: ${x}`;
    return [`JALUR AUDIT PROFIT 7 HARI · ${v.product || 'produk belum diisi'} · ${v.period || 'periode belum diisi'} · ${new Date().toLocaleDateString('id-ID')}`,
      'HARI 1', L('Unit terjual bersih', show(o.units, 'int')), L('Omzet bersih', show(o.revenue)), L('Harga jual bersih per unit', show(o.price)), L('Kenapa produk ini', v.why || 'belum diisi'),
      'HARI 2', L('Biaya produk per unit', show(o.cost)), L('Angka yang masih perkiraan', v.costEst || 'belum diisi'),
      'HARI 3', L('Biaya jual per unit', show(o.selling)), L('Cara membagi biaya iklan', v.adSplit || 'belum diisi'), L('Biaya jual terbesar', v.bigCost || 'belum diisi'),
      'HARI 4', L('Kontribusi per unit', show(o.contrib)), L('Total kontribusi', show(o.totalContrib)), L('Biaya bulanan', show(o.fixed)), L('Laba operasional', show(o.profit)), L('Titik impas', show(o.bep, 'unit')), L('Dasar pembagian biaya bulanan', v.fixedBasis || 'belum diisi'),
      'HARI 5', L('Uang di stok', show(o.stockValue)), L('Sell-through', show(o.sellThrough, 'pct')), L('Saldo terendah', show(o.minBal)), L('Saldo minimum yang harus aman', show(o.reserve)), ...(o.restock ? [L('Restock', `${show(o.restock.units, 'unit')} · ${show(o.restock.money)}`)] : []),
      'HARI 6', L('Kejadian', SYMPTOMS.filter(([k]) => v['sym_' + k]).map(([, l]) => l).join('; ') || 'belum dipilih'), L('Kenaikan kontribusi per unit', show(o.uplift)), L('Dampak kalau penjualan tetap', show(o.impact)), L('Unit minimum setelah perubahan', show(o.minUnits, 'unit')), L('Perubahan', v.change || 'belum diisi'), L('Batas uang uji', v.testCap || 'belum diisi'), L('Berhenti kalau', v.stopIf || 'belum diisi'), L('Tanggal', v.testDates || 'belum diisi'),
      'HARI 7', L('Keputusan tentang', v.topic || 'belum diisi'), L('Keputusan', v.dec || 'belum dipilih'), L('Alasan utama', v.reason || 'belum diisi'), L('Yang perlu diubah atau dicek', v.fix || 'belum diisi'), L('Batas uang dan jumlah', v.cap || 'belum diisi'), L('Langkah berikutnya, dan siapa', v.next || 'belum diisi'), L('Tanggal evaluasi', v.evalDate || 'belum diisi'),
      'BT = belum tahu. ± = perkiraan. Dibuat di Playbook App · bukan janji hasil.'].join('\n');
  };
  const save = () => { ctx.store.set(A7KEY, v); update(); };
  el.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.led != null) { const i = +t.dataset.led; v.led[i] = { ...(v.led[i] || {}), [t.dataset.k]: t.value }; save(); return; }
    if (!t.name) return;
    v[t.name] = t.type === 'checkbox' ? t.checked : t.value; save();
  });
  el.addEventListener('change', (e) => { if (e.target.type === 'checkbox' && e.target.name) { v[e.target.name] = e.target.checked; save(); } });
  el.addEventListener('toggle', (e) => { const d = e.target.closest?.('details[data-day]'); if (d && d.open) { v.open7 = +d.dataset.day; ctx.store.set(A7KEY, v); } }, true);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.dec) { v.dec = v.dec === b.dataset.dec ? null : b.dataset.dec; el.querySelectorAll('[data-dec]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.dec === v.dec))); save(); }
    else if (b.dataset.act === 'addrow') { v.led.length = Math.min(LEDGER_MAX, Math.max(LEDGER_ROWS, v.led.length) + 1); v.led = Array.from(v.led, (r) => r || {}); ctx.store.set(A7KEY, v); v.open7 = 5; draw(); }
    else if (b.dataset.act === 'copy') (navigator.clipboard?.writeText(text()) || Promise.reject()).then(() => ctx.toast('Ringkasan audit disalin.'), () => ctx.toast('Tidak bisa menyalin otomatis. Gunakan Unduh .txt.'));
    else if (b.dataset.act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text()], { type: 'text/plain;charset=utf-8' })); a.download = 'MOD-11A-jalur-audit-profit-7-hari.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    else if (b.dataset.act === 'reset') { if (!(ctx.armed ? ctx.armed(b, 'Yakin? Klik lagi') : true)) return; v = { led: [] }; ctx.store.set(A7KEY, v); draw(); ctx.toast('Audit dikosongkan.'); }
  });
  draw();
}
