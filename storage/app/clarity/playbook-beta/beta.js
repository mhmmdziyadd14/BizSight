// BETA7-V01 · 7-Day Founding Readers Edition — app shell, routing, screens, simulations, worksheets, progress, access, feedback.
// Storage: this browser only (localStorage key beta7.v1). Rights never come from localStorage: access state comes from the
// server file access.json (absent in the local prototype → "menunggu aktivasi"). ?sim-aktivasi=YYYY-MM-DD shows a labelled SIMULASI.
import { DAYS, PATHS, CASES, BOM, OPENING, PROMISE, TITLE, BUILD_ID, TYPE_LABEL, ONBOARD_Q, FEEDBACK, SCREENS } from './content.mjs';
import * as B from './calc-beta.mjs';
import { readNumber } from './vendor/clarity-calc.mjs';
import { rp, pct, num } from './vendor/format.mjs';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const KEY = 'beta7.v1', UNKNOWN = 'belum diketahui';
const blank = () => ({ v: 1, path: null, onboard: {}, consent: {}, read: {}, ws: {}, sim: {}, fb: {} });
let S = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const toast = (t) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); };
const money = (raw, { min = 0, int = false } = {}) => { if (raw === '' || raw == null) return { empty: true }; const r = readNumber(raw, { min, integer: int, label: 'Angka' }); return r.ok ? { v: r.value } : { err: int ? 'Tulis bilangan bulat.' : 'Tulis angka, contoh 149.000.' }; };
const nf = new Intl.NumberFormat('id-ID');
const fmtIn = (v) => (v === '' || v == null ? '' : typeof v === 'number' ? nf.format(v) : v);
const dateID = (ymd) => (ymd ? new Date(ymd + 'T12:00:00+07:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }) : '');
const path = () => S.path || 'A';
const day = (n) => DAYS[n - 1];

/* ---------------- access (server-provided) ---------------- */
let ACCESS = { state: 'pending', source: 'none' };
const DENY_KEY = 'beta7.deny'; // last server-given end of the window; only ever used to DENY offline, never to grant
async function loadAccess() {
  const sim = new URLSearchParams(location.search).get('sim-aktivasi');
  if (sim) { ACCESS = { ...B.betaState(sim), source: 'simulasi', tools: {} }; return; }
  try {
    const r = await fetch('access.json', { cache: 'no-store', credentials: 'same-origin' });
    if (r.status === 401 || r.status === 403) { ACCESS = { state: 'denied', source: 'server' }; }
    else if (!r.ok) { ACCESS = { state: 'pending', source: 'none' }; }
    else {
      const j = await r.json();
      const st = j.activation ? B.betaState(j.activation, j.server_time ? new Date(j.server_time) : new Date()) : { state: 'pending' };
      ACCESS = { ...st, source: 'server', tools: j.tools || {} };
      try { if (st.denyAt) localStorage.setItem(DENY_KEY, st.denyAt); } catch {}
    }
  } catch {
    ACCESS = { state: 'pending', source: 'offline' };
    try { const d = localStorage.getItem(DENY_KEY); if (d && Date.now() >= Date.parse(d)) ACCESS = { state: 'expired', source: 'offline', lastDay: new Date(Date.parse(d) - 1 + 7 * 3600e3).toISOString().slice(0, 10) }; } catch {}
  }
  if (ACCESS.state === 'expired' || ACCESS.state === 'denied') { // drop cached lesson content of THIS app only; the participant keeps own outputs
    try {
      (await caches.keys()).filter((k) => k.startsWith('beta7-')).forEach((k) => caches.delete(k));
      const mine = new URL('./', location.href).href; // e.g. https://claritylab.id/playbook-beta/ — never the /playbook/ app
      (await navigator.serviceWorker?.getRegistrations?.())?.filter((r) => r.scope === mine).forEach((r) => r.unregister());
    } catch {}
  }
}
const locked = () => ACCESS.state === 'expired' || ACCESS.state === 'denied';
function accessCard(compact = false) {
  const a = ACCESS, simTag = a.source === 'simulasi' ? '<span class="tag sim">SIMULASI · bukan aktivasi nyata</span>' : '';
  const body = {
    pending: ['MENUNGGU AKTIVASI', 'Tim mengaktifkan beta lo secara manual setelah kelayakan dicek. Membuat akun saja tidak mengaktifkan beta. Worksheet di app ini tetap bisa dikerjakan.'],
    scheduled: ['TERJADWAL', `Mulai ${dateID(a.day1)} · berakhir ${dateID(a.lastDay)} pukul 23.59 WIB.`],
    active: ['AKTIF', `Hari ke-${a.day} dari 7 · ${dateID(a.day1)} – ${dateID(a.lastDay)}, berakhir 23.59 WIB.`],
    expired: ['BERAKHIR', `Beta berakhir ${dateID(a.lastDay)} 23.59 WIB. Output lo sendiri tetap bisa diekspor.`],
    denied: ['TIDAK ADA AKSES', 'Server menolak akses untuk akun ini. Output lo sendiri yang tersimpan di perangkat ini tetap bisa diekspor.'],
  }[a.state] || ['MENUNGGU AKTIVASI', ''];
  return `<div class="access ${a.state}" data-access="${a.state}"><div class="ac-h"><b>AKSES BETA · ${body[0]}</b>${simTag}</div>${compact ? '' : `<p>${esc(body[1])}</p>`}</div>`;
}

/* ---------------- progress ---------------- */
const isDone = (id) => S.ws[id]?.status === 'done';
function progress() {
  const readN = DAYS.reduce((a, d) => a + (S.read[d.id + '-L'] ? 1 : 0) + (S.read[d.id + '-S'] ? 1 : 0), 0);
  const doneN = DAYS.filter((d) => isDone(d.id)).length, blockedN = DAYS.filter((d) => S.ws[d.id]?.status === 'blocked').length;
  return { readN, readT: 14, doneN, doneT: 7, blockedN };
}
const nextStep = () => { for (const d of DAYS) for (const t of ['L', 'S', 'I']) { if (t === 'I' ? !isDone(d.id) && S.ws[d.id]?.status !== 'blocked' : !S.read[`${d.id}-${t}`]) return [d.n, t]; } return null; };
const bar = (n, t, label) => `<div class="meter"><div class="m-h"><span>${label}</span><b>${n}/${t}</b></div><div class="m-b" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><i style="width:${Math.round((n / t) * 100)}%"></i></div></div>`;

/* ---------------- visuals ---------------- */
const flow = (items) => `<ol class="flow" aria-label="Alur">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
function waterfall() {
  const c = CASES[path()], contrib = c.price - c.product - c.selling, max = c.price;
  const rows = [['Harga jual bersih', c.price, 'pos'], ['Biaya produk', -c.product, 'neg'], ['Biaya jual', -c.selling, 'neg'], ['Kontribusi / unit', contrib, 'res']];
  return `<figure class="wf"><figcaption class="cap">${c.id} SIMULASI · per unit</figcaption>${rows.map(([l, v, k]) => `<div class="wf-r ${k}"><span>${l}</span><div class="wf-b"><i style="width:${Math.max(2, Math.round((Math.abs(v) / max) * 100))}%"></i></div><b>${rp(v)}</b></div>`).join('')}<p class="cap">Biaya tetap ${rp(c.fixed)}/bulan dikurangi sekali dari total kontribusi, bukan per unit.</p></figure>`;
}
function timeline() {
  const c = CASES[path()], sold = { A: 12, B: 60, C: 150 }[path()];
  const r = B.partialSell({ bought: c.stock, sold, price: c.price, product: c.product, selling: c.selling, fixed: c.fixed, setup: c.setup, cash: c.cash, prepaid: c.stockPaid });
  const max = Math.max(c.cash, ...r.rows.map((x) => x.balance));
  return `<figure class="tl"><figcaption class="cap">${c.id} SIMULASI · saldo kas setelah tiap kejadian</figcaption>${[{ label: 'Kas awal', balance: c.cash }, ...r.rows].map((x) => `<div class="tl-r"><span>${esc(x.label)}</span><div class="wf-b"><i style="width:${Math.max(1, Math.round((Math.max(0, x.balance) / max) * 100))}%"></i></div><b>${rp(x.balance)}</b></div>`).join('')}<p class="cap">Kas terendah ${rp(r.minCash)} · stok belum laku ${rp(r.endingInventory)} di harga pokok.</p></figure>`;
}
const models = (m) => `<div class="models">${m.map(([n, d, lv]) => `<div class="mdl"><b>${esc(n)}</b><span>${esc(d)}</span><i aria-label="komitmen ${lv} dari 3">${'●'.repeat(lv)}${'○'.repeat(3 - lv)}</i></div>`).join('')}</div>`;

/* ---------------- simulations ---------------- */
const P = (k, label, kind = 'rp', o = {}) => ({ k, label, kind, ...o });
const SIMS = {
  planner: { fields: [P('price', 'Harga jual bersih'), P('product', 'Biaya produk / unit'), P('selling', 'Biaya jual / unit'), P('fixed', 'Biaya tetap / bulan'), P('target', 'Target laba / bulan'), P('cash', 'Kas bisnis')],
    preset: (p) => { const c = CASES[p]; return { price: c.price, product: c.product, selling: c.selling, fixed: c.fixed, target: c.target, cash: c.cash }; },
    run: (v) => { const r = B.planner(v); if (!r) return null; const pos = r.contribution > 0;
      return { kpi: [['Kontribusi / unit', rp(r.contribution), `CM ${pct(r.cm)}`], ['Break-even', pos ? `${num(r.be)} unit` : 'tidak tercapai', 'per bulan'], ['Target unit', pos ? `${num(r.targetUnits)} unit` : 'tidak terhitung', `untuk laba ${rp(v.target)}`, 1], ['Beli sekaligus', pos ? rp(r.upfront) : '—', `${pos ? num(r.targetUnits) : '—'} × ${rp(v.product)}`]],
        warn: [!pos && ['bad', 'Kontribusi nol atau minus: menambah penjualan menambah rugi. Ubah harga atau biaya dulu.'], r.overCash && ['warn', `Membeli ${num(r.targetUnits)} unit sekaligus (${rp(r.upfront)}) melebihi kas ${rp(v.cash)}. Target bukan ramalan permintaan.`]].filter(Boolean) }; } },
  commit: { fields: [P('units', 'Jumlah unit', 'int'), P('unitCost', 'Biaya per unit'), P('setup', 'Setup / sampling'), P('cash', 'Kas bisnis'), P('reserve', 'Cadangan'), P('prepaid', 'Stok sudah dibayar sebelumnya', 'check')],
    preset: (p) => ({ A: { units: 20, unitCost: 85000, setup: 0, cash: 3000000, reserve: 0, prepaid: false }, B: { units: 100, unitCost: 159000, setup: 1000000, cash: 20000000, reserve: 0, prepaid: false }, C: { units: 50, unitCost: 100000, setup: 0, cash: 20000000, reserve: 0, prepaid: true } })[p],
    run: (v) => { const r = B.commitment(v); if (!r) return null; const max = Math.max(v.cash, r.spend, 1);
      return { kpi: [['Uang keluar di awal', rp(r.spend), v.prepaid ? 'stok sudah dibayar' : 'stok + setup'], ['Nilai stok di harga pokok', rp(r.stockAtCost), `${num(v.units)} × ${rp(v.unitCost)}`], ['Sisa kas', rp(r.left), 'sebelum biaya jual & biaya tetap · bukan profit', 1]],
        bars: [['Kas', v.cash], ['Keluar di awal', r.spend], ['Sisa', Math.max(0, r.left)]].map(([l, x]) => [l, x, max]),
        warn: [r.belowZero && ['bad', 'Kas tidak cukup untuk komitmen ini.'], !r.belowZero && r.belowReserve && ['warn', 'Sisa kas di bawah cadangan.']].filter(Boolean) }; } },
  bom: { fields: [P('price', 'Harga jual bersih'), P('selling', 'Biaya jual / unit'), P('delta', 'Kenaikan komponen utama (+/−)', 'rp', { min: -1e9 })], lines: true,
    preset: (p) => ({ price: CASES[p].price, selling: CASES[p].selling, delta: 0, lines: BOM[p].map(([l, v]) => [l, v]) }),
    run: (v) => { const r = B.bom(v.lines, { price: v.price, selling: v.selling, delta: v.delta || 0 }); if (!r) return null; const base = B.bom(v.lines, { price: v.price, selling: v.selling });
      return { kpi: [['Biaya produk / unit', rp(r.cost), v.delta ? `termasuk ${rp(v.delta, { sign: true })}` : 'jumlah baris'], ['Kontribusi / unit', r.contribution == null ? '—' : rp(r.contribution), v.delta ? `sebelumnya ${rp(base.contribution)}` : 'harga − biaya produk − biaya jual', 1]],
        stack: v.lines.filter(([, x]) => x > 0), warn: [r.contribution != null && r.contribution <= 0 && ['bad', 'Kontribusi nol atau minus.']].filter(Boolean) }; } },
  unit: { fields: [P('price', 'Harga jual'), P('discountPct', 'Diskon ditanggung seller (%)', 'pct'), P('product', 'Biaya produk / unit'), P('feePct', 'Fee channel (% dari harga bersih)', 'pct'), P('feeFlat', 'Fee tetap / order'), P('acq', 'Akuisisi / iklan per unit'), P('other', 'Biaya jual lain / unit'), P('fixed', 'Biaya tetap / bulan'), P('target', 'Target laba / bulan'), P('sold', 'Unit terjual (opsional)', 'int', { opt: 1 })],
    preset: (p) => { const c = CASES[p]; return { price: c.price, discountPct: 0, product: c.product, feePct: 0, feeFlat: 0, acq: 0, other: c.selling, fixed: c.fixed, target: c.target, sold: p === 'C' ? 150 : '' }; },
    extra: [['B diskon 10%', { price: 255000, discountPct: 10, product: 159000, feePct: 12, feeFlat: 0, acq: 20000, other: 0, fixed: 1000000, target: 5000000, sold: '' }], ['C biaya jual 40k', { price: 199000, discountPct: 0, product: 100000, feePct: 0, feeFlat: 0, acq: 0, other: 40000, fixed: 5000000, target: 10000000, sold: 150 }]],
    run: (v) => { const r = B.unitScenario({ ...v, sold: v.sold === '' || v.sold == null ? null : v.sold }); if (!r) return null; const pos = r.contribution > 0;
      return { kpi: [['Harga bersih', rp(r.netPrice), v.discountPct ? `setelah diskon ${num(v.discountPct, 1)}%` : 'tanpa diskon'], ['Biaya jual / unit', rp(r.sellingCost), `fee ${rp(r.fee)} + akuisisi + lain`], ['Kontribusi / unit', rp(r.contribution), `CM ${pct(r.contributionMargin)} · margin produk ${pct(r.productMargin)} · markup ${pct(r.markup)}`, 1], ['Break-even', pos ? `${num(r.be)} unit` : 'tidak tercapai', 'per bulan'], ['Target unit', pos ? `${num(r.targetUnits)} unit` : 'tidak terhitung', `laba ${rp(v.target)}`], ...(r.profit != null ? [['Laba operasional', rp(r.profit), `${num(v.sold)} unit, sebelum pajak`]] : [])],
        warn: [!pos && ['bad', 'Kontribusi nol atau minus: break-even dan target tidak dihitung.'], v.discountPct > 0 && ['ok', 'Diskon sudah masuk di harga bersih. Jangan dikurangi lagi di biaya jual.']].filter(Boolean) }; } },
  partial: { fields: [P('bought', 'Unit tersedia / dibeli', 'int'), P('sold', 'Unit terjual', 'int'), P('price', 'Harga jual bersih'), P('product', 'Biaya produk / unit'), P('selling', 'Biaya jual / unit'), P('fixed', 'Biaya tetap / bulan'), P('setup', 'Setup (sekali)'), P('cash', 'Kas awal'), P('reserve', 'Cadangan minimum'), P('prepaid', 'Stok awal sudah dibayar sebelumnya', 'check')],
    preset: (p) => { const c = CASES[p]; return { bought: c.stock, sold: { A: 12, B: 60, C: 150 }[p], price: c.price, product: c.product, selling: c.selling, fixed: c.fixed, setup: c.setup, cash: c.cash, reserve: 0, prepaid: c.stockPaid }; },
    run: (v) => { const r = B.partialSell(v); if (!r) return null; if (r.error) return { warn: [['bad', 'Unit terjual lebih banyak dari stok. Periksa angkanya.']], kpi: [] };
      return { kpi: [['Omzet', rp(r.revenue), `${num(v.sold)} × ${rp(v.price)}`], ['Laba berulang', rp(r.profit), 'kontribusi × terjual − biaya tetap', 1], ...(v.setup ? [['Laba peluncuran', rp(r.launchProfit), 'setelah setup sekali']] : []), ['Stok tersisa', rp(r.endingInventory), 'di harga pokok'], ['Kas terendah', rp(r.minCash), r.minAt ? `setelah: ${r.minAt}` : 'kas awal'], ['Kas akhir', rp(r.closingCash), 'semua uang masuk & keluar sudah selesai']],
        ledger: r.rows, warn: [r.belowZero && ['bad', 'Kas sempat minus: perlu dana tambahan atau urutan pembayaran lain.'], !r.belowZero && r.belowReserve && ['warn', 'Kas terendah di bawah cadangan minimum.'], v.sold === 0 && ['warn', 'Tidak ada penjualan: semua biaya tetap jadi rugi.']].filter(Boolean),
        note: 'Urutan diasumsikan: beli stok → setup → biaya jual → uang penjualan masuk → biaya tetap. Kalau waktunya berbeda, kas terendah bisa berbeda.' }; } },
  ads: { fields: [P('spend', 'Belanja iklan'), P('orders', 'Order pertama terverifikasi', 'int'), P('price', 'Harga jual bersih'), P('contributionBeforeAds', 'Kontribusi / unit SEBELUM iklan ini', 'rp', { min: -1e9 })],
    preset: () => ({ spend: 500000, orders: 15, price: 199000, contributionBeforeAds: 69000 }), extra: [['0 order', { spend: 500000, orders: 0, price: 199000, contributionBeforeAds: 69000 }]], noPath: true,
    run: (v) => { const r = B.adsTest(v); if (!r) return null;
      return { kpi: [['CPA', r.cpa == null ? 'tidak terdefinisi' : rp(r.cpa), r.cpa == null ? '0 order' : `±${nf.format(Math.round(r.cpa * 100) / 100)}`], ['Omzet bersih ÷ iklan', r.ratio == null ? '—' : `${num(r.ratio, 2)}×`, `omzet ${rp(r.revenue)}`], ['Kontribusi setelah iklan', rp(r.afterAds), 'sebelum biaya tetap · iklan dikurangi sekali', 1]],
        warn: [r.afterAds < 0 && ['bad', 'Kontribusi setelah iklan minus.'], ['ok', 'Eksperimen hipotetis. Tidak ada kewajiban belanja dan bukan proyeksi hasil.']].filter(Boolean) }; } },
  restock: { fields: [P('demand', 'Hipotesis permintaan berikutnya', 'int'), P('safety', 'Stok cadangan', 'int'), P('available', 'Stok tersedia', 'int'), P('inbound', 'Barang sedang datang', 'int'), P('unitCost', 'Biaya produk / unit')],
    preset: () => ({ demand: 150, safety: 20, available: 50, inbound: 0, unitCost: 100000 }), noPath: true,
    run: (v) => { const r = B.restock(v); if (!r) return null;
      return { kpi: [['Restock indikatif', `${num(r.units)} unit`, 'permintaan + cadangan − tersedia − datang', 1], ['Uang untuk stok', r.goodsCost == null ? '—' : rp(r.goodsCost), `${num(r.units)} × ${rp(v.unitCost)}`]], warn: [['warn', 'Verifikasi permintaan, lead time dan kas sebelum order. Angka ini bukan perintah membeli.']] }; } },
};
function simView(name, d) {
  const spec = SIMS[name], st = (S.sim[name] ||= { preset: spec.noPath ? 'X' : path(), vals: spec.preset(path()) });
  const presets = spec.noPath ? [['X', 'Contoh']] : [['A', 'CASE-A'], ['B', 'CASE-B'], ['C', 'CASE-C']];
  const fld = (f) => { const v = st.vals[f.k];
    if (f.kind === 'check') return `<label class="chk"><input type="checkbox" data-sim="${name}" data-k="${f.k}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    return `<div class="fld" data-f="${f.k}"><label for="s-${name}-${f.k}">${esc(f.label)}</label><div class="in">${f.kind === 'rp' ? '<span>Rp</span>' : ''}<input id="s-${name}-${f.k}" data-sim="${name}" data-k="${f.k}" inputmode="decimal" value="${esc(fmtIn(v))}" placeholder="${UNKNOWN}" autocomplete="off">${f.kind === 'pct' ? '<span>%</span>' : ''}</div><div class="msg" aria-live="polite"></div></div>`; };
  const lines = spec.lines ? `<div class="lines" role="group" aria-label="Baris biaya">${st.vals.lines.map(([l, x], i) => `<div class="fld line"><label for="s-l-${i}">${esc(l)}</label><div class="in"><span>Rp</span><input id="s-l-${i}" data-sim="${name}" data-line="${i}" inputmode="decimal" value="${esc(fmtIn(x))}"></div></div>`).join('')}</div>` : '';
  return `<section class="sim" data-simview="${name}"><div class="presets" role="group" aria-label="Isi dengan contoh"><span>ISI DENGAN</span>${presets.map(([k, l]) => `<button type="button" data-preset="${k}" aria-pressed="${st.preset === k}">${l}</button>`).join('')}${(spec.extra || []).map(([l], i) => `<button type="button" data-extra="${i}" aria-pressed="${st.preset === 'x' + i}">${esc(l)}</button>`).join('')}<button type="button" data-preset="own" aria-pressed="${st.preset === 'own'}">Angka lo</button></div>
    <p class="cap simlabel">${st.preset === 'own' ? 'Angka lo sendiri. Tidak disinkronkan ke VCP/PCC/DE.' : `${st.preset === 'X' || st.preset.startsWith('x') ? 'CONTOH HIPOTETIS' : CASES[st.preset].id + ' SIMULASI'} · fiktif, sebelum pajak, bukan ramalan pendapatan.`}</p>
    <form class="sform" novalidate onsubmit="return false">${spec.fields.map(fld).join('')}${lines}</form><div class="res" aria-live="polite"></div></section>`;
}
function simRender(name) {
  const box = $(`[data-simview="${name}"]`); if (!box) return;
  const spec = SIMS[name], st = S.sim[name], v = {}; let bad = false;
  for (const f of spec.fields) {
    const raw = st.vals[f.k], el = box.querySelector(`.fld[data-f="${f.k}"]`);
    if (f.kind === 'check') { v[f.k] = !!raw; continue; }
    const m = money(raw, { min: f.min ?? 0, int: f.kind === 'int' });
    if (m.err || (m.empty && !f.opt)) { bad = bad || !!m.err || m.empty; }
    if (el) { el.classList.toggle('err', !!m.err); el.querySelector('.msg').textContent = m.err || ''; el.querySelector('input').setAttribute('aria-invalid', String(!!m.err)); }
    v[f.k] = m.empty ? (f.opt ? '' : null) : m.v;
  }
  if (spec.lines) v.lines = st.vals.lines.map(([l, x]) => { const m = money(x); if (m.err || m.empty) bad = true; return [l, m.v]; });
  const res = box.querySelector('.res');
  if (bad) { res.innerHTML = '<p class="invalid">Hasil belum dihitung: ada angka yang kosong atau tidak valid. Kosong berarti belum diketahui, bukan nol.</p>'; return; }
  const o = spec.run(v);
  if (!o) { res.innerHTML = '<p class="invalid">Hasil tidak bisa dihitung dari angka ini (cek harga > 0 dan persentase 0–99).</p>'; return; }
  res.innerHTML = `<div class="kpis">${o.kpi.map(([l, x, s, hi]) => `<div class="kpi ${hi ? 'hi' : ''}"><div class="l">${esc(l)}</div><div class="v">${esc(x)}</div><div class="s">${esc(s || '')}</div></div>`).join('')}</div>
    ${o.bars ? `<div class="bars">${o.bars.map(([l, x, m]) => `<div class="wf-r"><span>${l}</span><div class="wf-b"><i style="width:${Math.max(1, Math.round((x / m) * 100))}%"></i></div><b>${rp(x)}</b></div>`).join('')}</div>` : ''}
    ${o.stack ? `<div class="stack" aria-label="Komposisi biaya">${o.stack.map(([l, x], i) => `<i style="flex:${x}" class="s${i % 4}" title="${esc(l)} ${rp(x)}"></i>`).join('')}</div><p class="cap">${o.stack.map(([l, x]) => `${esc(l)} ${rp(x)}`).join(' · ')}</p>` : ''}
    ${o.ledger ? `<div class="tbl" tabindex="0" role="region" aria-label="Timeline kas"><table><thead><tr><th>Kejadian</th><th>Jumlah</th><th>Saldo</th></tr></thead><tbody>${o.ledger.map((r) => `<tr class="${r.belowZero ? 'neg' : ''}"><td>${esc(r.label)}</td><td>${rp(r.amount, { sign: true })}</td><td>${rp(r.balance)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${o.warn.length ? `<ul class="warns">${o.warn.map(([lv, t]) => `<li class="${lv}">${esc(t)}</li>`).join('')}</ul>` : ''}${o.note ? `<p class="cap">${esc(o.note)}</p>` : ''}`;
}

/* ---------------- worksheets ---------------- */
const DEC = [['GO', 'Langkah kecil yang jelas batasnya'], ['REVISE', 'Perbaiki dulu, lalu hitung ulang'], ['HOLD', 'Bukti belum cukup'], ['STOP', 'Proposal ini tidak dilanjutkan']];
const wsOf = (d) => (S.ws[d.id] ||= { status: 'empty', v: {} });
function missing(d) {
  const w = wsOf(d), I = d.I;
  const m = I.fields.filter((f) => f.req && !String(w.v[f.k] ?? '').trim()).map((f) => f.label);
  if (I.decision && !w.v.dec) m.push('Keputusan');
  if (I.decision && w.v.dec === 'GO' && !String(w.v.scope || '').trim()) m.push('Batas langkah GO');
  if (I.checks) I.checks.forEach(([k, l]) => { if (!w.v['c_' + k]) m.push(l); });
  return m;
}
function wsView(d) {
  const I = d.I, w = wsOf(d), ro = locked();
  const field = (f) => { const v = w.v[f.k] ?? '', id = `w-${d.id}-${f.k}`, dis = ro ? 'disabled' : '';
    const lab = `<label for="${id}">${esc(f.label)}${f.req ? ' <abbr title="wajib">*</abbr>' : ''}</label>`;
    if (f.type === 'area') return `<div class="fld wide">${lab}<div class="in"><textarea id="${id}" data-ws="${d.id}" data-k="${f.k}" rows="3" placeholder="${esc(f.ph || 'belum diisi')}" ${dis}>${esc(v)}</textarea></div></div>`;
    if (f.type === 'select') return `<div class="fld">${lab}<div class="in"><select id="${id}" data-ws="${d.id}" data-k="${f.k}" ${dis}><option value="">${UNKNOWN}</option>${f.opts.map((o) => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div></div>`;
    return `<div class="fld ${f.type === 'text' ? 'wide' : ''}" data-f="${f.k}">${lab}<div class="in">${f.type === 'rp' ? '<span>Rp</span>' : ''}<input id="${id}" data-ws="${d.id}" data-k="${f.k}" ${f.type === 'date' ? 'type="date"' : `inputmode="${f.type === 'rp' || f.type === 'int' ? 'decimal' : 'text'}"`} value="${esc(v)}" placeholder="${esc(f.ph || (f.type === 'rp' || f.type === 'int' ? UNKNOWN : 'belum diisi'))}" autocomplete="off" ${dis}></div><div class="msg" aria-live="polite"></div></div>`; };
  const checks = I.checks ? `<fieldset class="checks"><legend>Checklist bukti</legend>${I.checks.map(([k, l]) => `<div class="ck"><span>${esc(l)}</span><div class="seg" role="group" aria-label="${esc(l)}">${['Ya', 'Belum', 'Tidak'].map((o) => `<button type="button" data-ws="${d.id}" data-check="${k}" data-val="${o}" aria-pressed="${w.v['c_' + k] === o}" ${ro ? 'disabled' : ''}>${o}</button>`).join('')}</div></div>`).join('')}</fieldset>` : '';
  const dec = I.decision ? `<fieldset class="decs"><legend>Keputusan lo</legend><div class="seg dec" role="group" aria-label="Keputusan">${DEC.map(([k]) => `<button type="button" data-ws="${d.id}" data-dec="${k}" aria-pressed="${w.v.dec === k}" ${ro ? 'disabled' : ''}>${k}</button>`).join('')}</div><ul class="declist">${DEC.map(([k, t]) => `<li><b>${k}</b> ${t}</li>`).join('')}</ul>
    <div class="fld wide"><label for="w-${d.id}-scope">Batas langkah kalau GO (uang, jumlah, tanggal)</label><div class="in"><input id="w-${d.id}-scope" data-ws="${d.id}" data-k="scope" value="${esc(w.v.scope || '')}" placeholder="wajib kalau memilih GO" autocomplete="off" ${ro ? 'disabled' : ''}></div></div><div class="dec-check" aria-live="polite"></div></fieldset>` : '';
  const tool = I.tool ? `<div class="toolcta">${toolButton(I.tool)}<p class="cap">Tidak ada sinkronisasi otomatis: salin ringkasan output dari tool ke worksheet ini secara manual. Kalau tool belum aktif, kerjakan versi mini di bawah.</p></div>` : '';
  return `<section class="ws" data-wsview="${d.id}"><div class="ws-h"><span class="tag">${I.kit} · MINI WORKSHEET</span><span class="st st-${w.status}" data-status>${statusLabel(w.status)}</span></div>
    <p class="prompt"><b>Jalur ${path()}:</b> ${esc(I.prompt[path()])}</p>${tool}
    <form novalidate onsubmit="return false"><div class="form">${I.fields.map(field).join('')}</div>${checks}${dec}</form>
    ${I.calc === 'k03' ? '<div class="res k03" aria-live="polite"></div>' : ''}
    ${I.final ? finalSummary() : ''}
    <div class="ws-act">${ro ? '<p class="cap">Beta sudah berakhir: worksheet hanya bisa dibaca dan diekspor.</p>' : `<button type="button" class="btn" data-act="done" data-ws="${d.id}">Simpan output</button><button type="button" class="btn ghost" data-act="block" data-ws="${d.id}">Tandai blocked</button>`}</div>
    <div class="fld wide blk-f" ${w.status === 'blocked' ? '' : 'hidden'}><label for="w-${d.id}-blocker">Apa yang menghalangi?</label><div class="in"><input id="w-${d.id}-blocker" data-ws="${d.id}" data-k="blocker_note" value="${esc(w.v.blocker_note || '')}" autocomplete="off" ${ro ? 'disabled' : ''}></div></div>
    <p class="miss" aria-live="polite"></p><p class="cap">Output: ${esc(I.out)}. Angka yang belum diketahui jangan diisi nol. Tersimpan di perangkat ini.</p></section>`;
}
const statusLabel = (s) => ({ empty: 'BELUM MULAI', draft: 'PROSES', done: 'SELESAI', blocked: 'BLOCKED' })[s] || 'BELUM MULAI';
function wsRefresh(d) {
  const box = $(`[data-wsview="${d.id}"]`); if (!box) return; const w = wsOf(d);
  box.querySelectorAll('.fld[data-f]').forEach((el) => { const f = d.I.fields.find((x) => x.k === el.dataset.f); if (!f || !['rp', 'int'].includes(f.type)) return; const m = money(w.v[f.k], { int: f.type === 'int' }); el.classList.toggle('err', !!m.err); el.querySelector('.msg').textContent = m.err || ''; });
  const st = box.querySelector('[data-status]'); st.textContent = statusLabel(w.status); st.className = `st st-${w.status}`;
  box.querySelector('.blk-f').hidden = w.status !== 'blocked';
  const dc = box.querySelector('.dec-check');
  if (dc) { const gaps = (d.I.checks || []).filter(([k]) => w.v['c_' + k] && w.v['c_' + k] !== 'Ya').map(([, l]) => l), unanswered = (d.I.checks || []).filter(([k]) => !w.v['c_' + k]).length;
    dc.innerHTML = w.v.dec === 'GO' && (gaps.length || unanswered) ? `<p class="warn">Bukti belum lengkap (${esc([...gaps, ...(unanswered ? [`${unanswered} belum dijawab`] : [])].join(' · '))}). Menurut aturan beta, bukti yang kurang = HOLD. Pilihan tetap di tangan lo; tulis alasannya.</p>` : w.v.dec ? `<p class="cap">Keputusan lo: <b>${esc(w.v.dec)}</b>. App tidak pernah memberi GO otomatis.</p>` : ''; }
  const k = box.querySelector('.k03');
  if (k) { const g = (x, int) => money(w.v[x], { int }); const vals = { price: g('price'), product: g('product'), selling: g('selling'), fixed: g('fixed'), sold: g('sold', 1), target: g('target') };
    if (['price', 'product', 'selling', 'fixed'].some((x) => vals[x].v == null)) k.innerHTML = '<p class="cap">Isi harga, biaya produk, biaya jual dan biaya tetap untuk melihat hasil.</p>';
    else { const r = B.unitScenario({ price: vals.price.v, product: vals.product.v, other: vals.selling.v, fixed: vals.fixed.v, target: vals.target.v ?? 0, sold: vals.sold.v ?? null }); const pos = r && r.contribution > 0;
      k.innerHTML = !r ? '<p class="invalid">Cek angka (harga harus lebih dari 0).</p>' : `<div class="kpis"><div class="kpi hi"><div class="l">Kontribusi / unit</div><div class="v">${rp(r.contribution)}</div><div class="s">CM ${pct(r.contributionMargin)}</div></div><div class="kpi"><div class="l">Break-even</div><div class="v">${pos ? num(r.be) + ' unit' : 'tidak tercapai'}</div></div>${vals.target.v != null ? `<div class="kpi"><div class="l">Target unit</div><div class="v">${pos ? num(r.targetUnits) + ' unit' : 'tidak terhitung'}</div></div>` : ''}${r.profit != null ? `<div class="kpi"><div class="l">Laba operasional</div><div class="v">${rp(r.profit)}</div><div class="s">sebelum pajak, bukan laba bersih</div></div>` : ''}</div>`; } }
  box.querySelector('.miss').textContent = '';
}
function finalSummary() {
  const b = S.ws.D01?.v || {}, rows = DAYS.map((d) => `<li><span>${d.I.kit} · Hari ${d.n} ${esc(d.I.title)}</span><b class="st st-${S.ws[d.id]?.status || 'empty'}">${statusLabel(S.ws[d.id]?.status)}</b></li>`).join('');
  return `<div class="final"><h4>Ringkasan output lo</h4><ul class="sumlist">${rows}</ul><p class="cap">Hari 1: target ${b.target ? 'Rp' + esc(b.target) : UNKNOWN} · prioritas: ${esc(b.priority || UNKNOWN)}. Keputusan Hari 5: ${esc(S.ws.D05?.v?.dec || 'belum dipilih')}.</p><p><a class="btn ghost" href="#/output">Ekspor semua output</a> <a class="btn ghost" href="#/feedback/day7">Survei Hari 7</a></p></div>`;
}

/* ---------------- tools ---------------- */
const TOOLS = { VCP: ['Visual Clarity Pack', 'Brief, spec dan rencana vendor', 3], PCC: ['Profit Clarity Calculator', 'Biaya, harga dan target', 4], DE: ['Decision Engine', 'Kesiapan dan keputusan', 5] };
function toolButton(id) {
  const url = ACCESS.state === 'active' && ACCESS.source === 'server' ? ACCESS.tools?.[id.toLowerCase()] : null;
  return url && /^https:\/\//.test(url) ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Buka ${TOOLS[id][0]}</a>` : `<button type="button" class="btn ghost" disabled aria-disabled="true">${TOOLS[id][0]} · aktif setelah verifikasi</button>`;
}

/* ---------------- views ---------------- */
const main = () => $('#main');
function setTitle(t) { document.title = `${t} · Founding Readers Beta`; }
const V = {
  mulai() {
    setTitle('Mulai');
    main().innerHTML = `<section class="hero"><img src="vendor/photos/PH05_swatches.jpg" alt="" width="960" height="640"><div class="hero-t"><span class="kick">CLARITY LAB · FOUNDING READERS BETA</span><h1>7 hari, satu keputusan bisnis yang bisa lo uji.</h1><p>${esc(OPENING)}</p></div></section>
      <section class="wrap"><h2 class="h2">Yang lo bawa pulang</h2><ol class="promise">${PROMISE.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
      <h2 class="h2">Pilih jalur</h2><p class="dek">Pilih kondisi yang paling dekat dengan lo hari ini. Jalur ini mengubah contoh dan tugas, bukan harga atau kesempatan lo.</p>
      <div class="paths" role="radiogroup" aria-label="Jalur belajar">${Object.values(PATHS).map((p) => `<button type="button" role="radio" class="pathcard" data-path="${p.code}" aria-checked="${S.path === p.code}"><span class="code">${p.code}</span><b>${p.name}</b><span>${esc(p.who)}</span></button>`).join('')}</div>
      <h2 class="h2">Tentang project lo</h2><form class="form" novalidate onsubmit="return false">${ONBOARD_Q.map((f) => f.type === 'select' ? `<div class="fld"><label for="o-${f.k}">${esc(f.label)}</label><div class="in"><select id="o-${f.k}" data-ob="${f.k}"><option value="">${UNKNOWN}</option>${f.opts.map((o) => `<option ${S.onboard[f.k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div></div>` : `<div class="fld wide"><label for="o-${f.k}">${esc(f.label)}</label><div class="in"><input id="o-${f.k}" data-ob="${f.k}" value="${esc(S.onboard[f.k] || '')}" placeholder="${esc(f.ph || 'belum diisi')}" autocomplete="off"></div></div>`).join('')}</form>
      <p class="cap">Boleh pakai contoh fiktif kalau tidak mau memasukkan angka asli. Jangan tulis kontak supplier, nomor rekening, password atau dokumen rahasia.</p>
      <h2 class="h2">Persetujuan</h2><div class="consent">
        <label class="chk"><input type="checkbox" data-consent="beta" ${S.consent.beta ? 'checked' : ''}> <span><b>Wajib.</b> Gue ikut beta 7 hari ini: versi ringkas, bukan buku lengkap atau program 14 hari. Feedback jujur, tidak wajib positif, dan boleh berhenti kapan saja.</span></label>
        <label class="chk"><input type="checkbox" data-consent="completion" ${S.consent.completion ? 'checked' : ''}> <span>Opsional. Tim boleh mencatat progres (hari selesai ya/tidak, bukan isi output).</span></label>
        <label class="chk"><input type="checkbox" data-consent="feedback" ${S.consent.feedback ? 'checked' : ''}> <span>Opsional. Gue mau mengisi feedback anonim (Hari 0, 3 dan 7).</span></label>
        <label class="chk"><input type="checkbox" data-consent="quote" ${S.consent.quote ? 'checked' : ''}> <span>Opsional. Kutipan feedback gue boleh dipakai secara anonim.</span></label>
        <label class="chk"><input type="checkbox" data-consent="marketing" ${S.consent.marketing ? 'checked' : ''}> <span>Opsional. Gue mau menerima info penawaran Clarity Lab.</span></label>
        <p class="cap"><a href="#/privasi">Apa yang disimpan, siapa yang bisa melihat, dan berapa lama</a>. Di versi ini semua isian hanya tersimpan di browser perangkat ini.</p></div>
      <p class="cta"><button type="button" class="btn big" data-act="start">Mulai Hari 1</button></p><p class="miss" aria-live="polite"></p>
      <p class="cap">Sudah punya akun? Akun Clarity Lab dibuat di <a href="https://claritylab.id/register" target="_blank" rel="noopener">claritylab.id/register</a>. Membuat akun saja tidak mengaktifkan beta; tim mengonfirmasi aktivasi.</p></section>`;
  },
  'hari-ini'() {
    setTitle('Hari ini'); const p = progress(), nx = nextStep(), pd = PATHS[path()];
    main().innerHTML = `<section class="wrap"><span class="kick">JALUR ${pd.code} · ${pd.name}${S.onboard.alias ? ' · ' + esc(S.onboard.alias) : ''}</span><h1 class="title">${nx ? `Lanjut: Hari ${nx[0]} · ${TYPE_LABEL[nx[1]]}` : 'Tujuh hari selesai.'}</h1>
      ${nx ? `<p class="dek">${esc(day(nx[0]).title)} · ${esc(nx[1] === 'I' ? day(nx[0]).I.kit + ' ' + day(nx[0]).I.title : day(nx[0])[nx[1]].title)}</p><p class="cta"><a class="btn big" href="#/d/${nx[0]}/${nx[1]}">Lanjutkan</a></p>` : '<p class="dek">Kerjakan action plan 30 hari lo dan isi survei Hari 7.</p><p class="cta"><a class="btn big" href="#/output">Lihat output</a></p>'}
      ${accessCard()}
      <div class="meters">${bar(p.readN, p.readT, 'Membaca (Learn + Simulate)')}${bar(p.doneN, p.doneT, 'Output tersimpan')}</div><p class="cap">Membaca ≠ mengerjakan. Hari dihitung selesai hanya setelah worksheet disimpan dengan isian wajib.${p.blockedN ? ` ${p.blockedN} hari blocked.` : ''}</p>
      <h2 class="h2">Tujuh hari</h2><div class="days">${DAYS.map(dayCard).join('')}</div>
      <div class="install" hidden><h2 class="h2">Pasang di Home Screen</h2><p class="cap">Gratis, lewat browser. Bukan aplikasi toko dan bukan versi interaktif berbayar.</p><button type="button" class="btn ghost" data-act="install">Pasang app beta</button></div>
      <details class="ios"><summary>Pakai iPhone?</summary><p class="cap">Buka di Safari → tombol Share → <b>Add to Home Screen</b>.</p></details>
      <p class="cap support">Butuh bantuan? WhatsApp tim Clarity Lab <b>0857-9724-5448</b> · <a href="#/feedback">Kirim feedback</a></p></section>`;
    if (deferredInstall) $('.install').hidden = false;
  },
  perjalanan() {
    setTitle('Perjalanan');
    main().innerHTML = `<section class="wrap"><span class="kick">PERJALANAN · 21 LAYAR</span><h1 class="title">Semua hari terbuka. Urutan disarankan.</h1><p class="dek">15–20 menit per hari, bukan timer wajib. Tiga layar per hari: LEARN, SIMULATE, IMPLEMENT.</p>
      <div class="journey">${DAYS.map((d) => `<div class="jd"><div class="jd-h"><span class="code">HARI ${d.n}</span><b>${esc(d.title)}</b><span class="cap">${d.cf} · ${d.ch}</span></div><ol>${['L', 'S', 'I'].map((t) => `<li><a href="#/d/${d.n}/${t}" class="${t === 'I' ? (isDone(d.id) ? 'done' : '') : S.read[`${d.id}-${t}`] ? 'done' : ''}"><span>${TYPE_LABEL[t]}</span>${esc(t === 'I' ? d.I.kit + ' · ' + d.I.title : d[t].title)}</a></li>`).join('')}</ol></div>`).join('')}</div></section>`;
  },
  d(n, t) {
    n = +n; const d = day(n); if (!d || !['L', 'S', 'I'].includes(t)) return V['hari-ini']();
    if (locked()) return V.locked();
    const idx = SCREENS.indexOf(`${d.id}-${t}`), prev = SCREENS[idx - 1], next = SCREENS[idx + 1];
    const href = (sid) => { const [dd, tt] = sid.split('-'); return `#/d/${+dd.slice(1)}/${tt}`; };
    setTitle(`Hari ${n} ${TYPE_LABEL[t]}`);
    let body = '';
    if (t === 'L') body = `<figure class="ph"><img src="vendor/photos/${d.photo}" alt="" width="960" height="640" loading="lazy"><figcaption class="cap">Foto CC0 (stok berlisensi publik)</figcaption></figure><h1 class="title">${esc(d.L.title)}</h1><p class="lede">${esc(d.L.body)}</p>${d.L.flow ? flow(d.L.flow) : ''}${d.L.models ? models(d.L.models) : ''}${d.L.waterfall ? waterfall() : ''}${d.L.timeline ? timeline() : ''}<p class="note">${esc(d.L.note)}</p>`;
    if (t === 'S') body = `<h1 class="title">${esc(d.S.title)}</h1><p class="lede small">${esc(d.S.body)}</p>${simView(d.S.sim, d)}`;
    if (t === 'I') body = `<h1 class="title">${esc(d.I.kit)} · ${esc(d.I.title)}</h1>${wsView(d)}`;
    main().innerHTML = `<article class="wrap screen" data-screen="${d.id}-${t}"><nav class="crumbs" aria-label="Posisi"><a href="#/perjalanan">Hari ${n}</a> · ${esc(d.title)}<ol class="dots">${['L', 'S', 'I'].map((x) => `<li class="${x === t ? 'on' : ''}"><a href="#/d/${n}/${x}" aria-label="${TYPE_LABEL[x]}" ${x === t ? 'aria-current="step"' : ''}>${TYPE_LABEL[x]}</a></li>`).join('')}</ol></nav>
      <span class="kick">${d.id}-${t} · ${TYPE_LABEL[t]} · ${d.cf}</span>${body}
      <nav class="pager">${prev ? `<a class="btn ghost" href="${href(prev)}">← Sebelumnya</a>` : '<span></span>'}${t !== 'I' ? `<a class="btn" href="${next ? href(next) : '#/hari-ini'}" data-act="read" data-sid="${d.id}-${t}">Lanjut →</a>` : next ? `<a class="btn ghost" href="${href(next)}">Hari ${n + 1} →</a>` : '<a class="btn ghost" href="#/output">Output →</a>'}</nav></article>`;
    if (t === 'S') simRender(d.S.sim);
    if (t === 'I') wsRefresh(d);
  },
  output() {
    setTitle('Output'); const any = DAYS.some((d) => Object.values(S.ws[d.id]?.v || {}).some((x) => String(x).trim()));
    main().innerHTML = `<section class="wrap"><span class="kick">MY OUTPUTS</span><h1 class="title">Output lo sendiri.</h1><p class="dek">Hanya isian lo yang diekspor, bukan konten buku. Tetap bisa diekspor setelah beta berakhir.</p>${accessCard(true)}
      <div class="outs">${DAYS.map((d) => { const w = S.ws[d.id]; const filled = d.I.fields.filter((f) => String(w?.v?.[f.k] ?? '').trim());
        return `<div class="out"><div class="out-h"><b>Hari ${d.n} · ${d.I.kit} ${esc(d.I.title)}</b><span class="st st-${w?.status || 'empty'}">${statusLabel(w?.status)}</span></div>${filled.length || w?.v?.dec ? `<dl>${filled.map((f) => `<dt>${esc(f.label)}</dt><dd>${esc(w.v[f.k])}</dd>`).join('')}${w.v.dec ? `<dt>Keputusan</dt><dd>${esc(w.v.dec)}${w.v.scope ? ' · ' + esc(w.v.scope) : ''}</dd>` : ''}</dl>` : '<p class="cap">Belum ada isian.</p>'}<a href="#/d/${d.n}/I" class="cap">${locked() ? 'Lihat' : 'Sunting'}</a></div>`; }).join('')}</div>
      <div class="ws-act noprint"><button type="button" class="btn" data-act="copy" ${any ? '' : 'disabled'}>Salin teks</button><button type="button" class="btn ghost" data-act="dl" ${any ? '' : 'disabled'}>Unduh .txt</button><button type="button" class="btn ghost" data-act="print">Cetak / PDF</button></div>
      <details class="noprint danger"><summary>Hapus semua data di perangkat ini</summary><p class="cap">Menghapus jalur, worksheet, simulasi dan feedback yang tersimpan di browser ini. Ekspor dulu kalau masih perlu.</p><button type="button" class="btn ghost" data-act="wipe">Hapus data</button></details></section>`;
  },
  tools() {
    setTitle('Tools');
    main().innerHTML = `<section class="wrap"><span class="kick">TOOLS · AKSES 7 HARI</span><h1 class="title">Tiga tools, tujuh hari.</h1>${accessCard()}
      <p class="dek">Akses tools 7 hari berlaku sejak aktivasi terverifikasi: hari 1 = tanggal aktivasi (WIB), berakhir 23.59 WIB hari ke-7. Bukan 168 jam. Tanggal di perangkat lo tidak memperpanjang akses.</p>
      <div class="toolgrid">${Object.entries(TOOLS).map(([id, [n, r, dn]]) => `<div class="tool"><span class="code">${id}</span><h3>${n}</h3><p>${r}</p>${toolButton(id)}<p class="cap">Versi mini tanpa tools: <a href="#/d/${dn}/I">Hari ${dn} worksheet</a>.</p></div>`).join('')}</div>
      <p class="cap">Beta tidak mengubah hak pembelian lo yang sudah ada. Akses beta yang berakhir hanya mencabut akses beta.</p></section>`;
  },
  feedback(which) {
    setTitle('Feedback'); const ok = !!S.consent.feedback;
    if (!which) { main().innerHTML = `<section class="wrap"><span class="kick">FEEDBACK</span><h1 class="title">Ceritakan apa adanya.</h1><p class="dek">Tidak harus positif. Kritik dan berhenti di tengah jalan tidak ada konsekuensinya.</p>${ok ? '' : `<div class="note">Lo belum menyetujui pengisian feedback. <a href="#/mulai">Ubah persetujuan</a>.</div>`}<div class="toolgrid">${Object.entries(FEEDBACK).map(([k, f]) => `<a class="tool" href="#/feedback/${k}"><h3>${esc(f.title)}</h3><p>${f.q.length} pertanyaan · ${S.fb[k]?.saved ? 'tersimpan' : 'belum diisi'}</p></a>`).join('')}</div></section>`; return; }
    const F = FEEDBACK[which]; if (!F) return V.feedback();
    const v = (S.fb[which] ||= { v: {} }).v;
    main().innerHTML = `<section class="wrap"><span class="kick">FEEDBACK · ${esc(F.title.toUpperCase())}</span><h1 class="title">${esc(F.title)}</h1>${ok ? '' : `<div class="note">Feedback hanya bisa diisi setelah lo menyetujuinya. <a href="#/mulai">Ubah persetujuan</a>.</div>`}
      <form class="form" novalidate onsubmit="return false">${F.q.map((q) => { const id = `f-${which}-${q.k}`, dis = ok ? '' : 'disabled';
        if (q.type === 'scale') return `<fieldset class="fld wide"><legend>${esc(q.label)}</legend><div class="seg" role="group">${[1, 2, 3, 4, 5].map((x) => `<button type="button" data-fb="${which}" data-k="${q.k}" data-val="${x}" aria-pressed="${String(v[q.k]) === String(x)}" ${dis}>${x}</button>`).join('')}</div></fieldset>`;
        if (q.type === 'select') return `<div class="fld wide"><label for="${id}">${esc(q.label)}</label><div class="in"><select id="${id}" data-fb="${which}" data-k="${q.k}" ${dis}><option value="">belum dijawab</option>${q.opts.map((o) => `<option ${v[q.k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div></div>`;
        return `<div class="fld wide"><label for="${id}">${esc(q.label)}</label><div class="in"><textarea id="${id}" data-fb="${which}" data-k="${q.k}" rows="3" ${dis}>${esc(v[q.k] || '')}</textarea></div></div>`; }).join('')}</form>
      ${F.note ? `<p class="cap">${esc(F.note)}</p>` : ''}
      <div class="ws-act"><button type="button" class="btn" data-act="fbsave" data-fbk="${which}" ${ok ? '' : 'disabled'}>Simpan feedback</button><button type="button" class="btn ghost" data-act="fbcopy" data-fbk="${which}" ${ok ? '' : 'disabled'}>Salin untuk dikirim ke tim</button></div>
      <p class="cap">Versi prototype: feedback tersimpan di perangkat ini dan belum dikirim otomatis ke server. Pengiriman ke tim aktif setelah staging terlindungi disetujui.</p></section>`;
  },
  privasi() {
    setTitle('Privasi');
    main().innerHTML = `<section class="wrap"><span class="kick">DATA &amp; PRIVASI · DRAF</span><h1 class="title">Apa yang disimpan.</h1><ul class="plain">
      <li><b>Di prototype ini:</b> semua isian (jalur, worksheet, simulasi, feedback) hanya tersimpan di browser perangkat lo. Tidak ada yang dikirim.</li>
      <li><b>Saat beta berjalan (setelah disetujui):</b> tim hanya mencatat ID pseudonim, jalur, tanggal aktivasi dan berakhir, hari selesai ya/tidak (bukan isi output), penggunaan tools, feedback yang lo setujui, dan status order terverifikasi kalau lo setuju.</li>
      <li><b>Yang tidak diminta:</b> kontak supplier, nomor rekening, password, OTP, dokumen rahasia.</li>
      <li><b>Siapa yang bisa melihat:</b> tim Clarity Lab yang menjalankan beta.</li>
      <li><b>Berapa lama:</b> usulan, data mentah beta dihapus 90 hari setelah cohort selesai; ringkasan anonim disimpan. Menunggu persetujuan owner.</li>
      <li><b>Kutipan:</b> kutipan anonim hanya dengan persetujuan; kutipan dengan nama perlu izin terpisah.</li></ul><p class="cap">Draf ini perlu ditinjau sebelum beta dibuka.</p><p><a class="btn ghost" href="#/mulai">Kembali</a></p></section>`;
  },
  locked() {
    setTitle('Beta berakhir');
    main().innerHTML = `<section class="wrap"><span class="kick">AKSES BETA</span><h1 class="title">Beta lo sudah berakhir.</h1>${accessCard()}<p class="dek">Materi beta tidak lagi tersedia, tapi output lo sendiri tetap bisa diekspor.</p><p class="cta"><a class="btn big" href="#/output">Ekspor output lo</a></p></section>`;
  },
};
function dayCard(d) {
  const r = (S.read[d.id + '-L'] ? 1 : 0) + (S.read[d.id + '-S'] ? 1 : 0), w = S.ws[d.id]?.status || 'empty';
  return `<a class="daycard" href="#/d/${d.n}/L"><span class="code">HARI ${d.n}</span><b>${esc(d.title)}</b><span class="cap">${esc(d.L.title)}</span><span class="dc-f"><i>${r}/2 baca</i><em class="st st-${w}">${statusLabel(w)}</em></span></a>`;
}

/* ---------------- export ---------------- */
function exportText() {
  const L = [`${TITLE}`, `Build ${BUILD_ID} · ekspor ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`, `Jalur ${path()} · ${PATHS[path()].name}${S.onboard.alias ? ' · ' + S.onboard.alias : ''}`, ''];
  DAYS.forEach((d) => { const w = S.ws[d.id] || { v: {} }; L.push(`HARI ${d.n} · ${d.I.kit} ${d.I.title} · ${statusLabel(w.status)}`);
    d.I.fields.forEach((f) => L.push(`  ${f.label}: ${String(w.v[f.k] ?? '').trim() || UNKNOWN}`));
    (d.I.checks || []).forEach(([k, l]) => L.push(`  ${l} ${w.v['c_' + k] || 'belum dijawab'}`));
    if (d.I.decision) L.push(`  Keputusan: ${w.v.dec || 'belum dipilih'}${w.v.scope ? ' · batas: ' + w.v.scope : ''}`);
    if (w.status === 'blocked') L.push(`  Blocker: ${w.v.blocker_note || UNKNOWN}`); L.push(''); });
  L.push('Output milik peserta. Simulasi fiktif, sebelum pajak; bukan janji pendapatan.');
  return L.join('\n');
}

/* ---------------- events ---------------- */
let deferredInstall = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; const i = $('.install'); if (i) i.hidden = false; });
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.sim) { const st = S.sim[t.dataset.sim]; if (t.dataset.line != null) st.vals.lines[+t.dataset.line][1] = t.value; else st.vals[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; st.preset = 'own'; document.querySelectorAll(`[data-simview="${t.dataset.sim}"] [data-preset],[data-simview="${t.dataset.sim}"] [data-extra]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === 'own'))); const lab = $(`[data-simview="${t.dataset.sim}"] .simlabel`); if (lab) lab.textContent = 'Angka lo sendiri. Tidak disinkronkan ke VCP/PCC/DE.'; save(); simRender(t.dataset.sim); return; }
  if (t.dataset.ws) { const d = DAYS.find((x) => x.id === t.dataset.ws), w = wsOf(d); w.v[t.dataset.k] = t.value; if (w.status === 'empty') w.status = 'draft'; if (w.status === 'done' && missing(d).length) w.status = 'draft'; save(); wsRefresh(d); return; }
  if (t.dataset.ob) { S.onboard[t.dataset.ob] = t.value; save(); return; }
  if (t.dataset.consent) { S.consent[t.dataset.consent] = t.checked; save(); return; }
  if (t.dataset.fb) { (S.fb[t.dataset.fb] ||= { v: {} }).v[t.dataset.k] = t.value; S.fb[t.dataset.fb].saved = false; save(); }
});
document.addEventListener('change', (e) => { const t = e.target; if (t.tagName === 'SELECT' || t.type === 'checkbox' || t.type === 'date') t.dispatchEvent(new Event('input', { bubbles: true })); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button, a[data-act]'); if (!b) return;
  if (b.dataset.path) { S.path = b.dataset.path; save(); document.querySelectorAll('[data-path]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); return; }
  if (b.dataset.preset || b.dataset.extra) { const box = b.closest('[data-simview]'), name = box.dataset.simview, spec = SIMS[name], st = S.sim[name];
    if (b.dataset.preset === 'own') st.preset = 'own'; else if (b.dataset.extra) { st.preset = 'x' + b.dataset.extra; st.vals = structuredClone(spec.extra[+b.dataset.extra][1]); } else { st.preset = b.dataset.preset; st.vals = spec.preset(b.dataset.preset); }
    save(); const d = DAYS.find((x) => x.S.sim === name); box.outerHTML = simView(name, d); simRender(name); return; }
  if (b.dataset.check) { const d = DAYS.find((x) => x.id === b.dataset.ws), w = wsOf(d); w.v['c_' + b.dataset.check] = w.v['c_' + b.dataset.check] === b.dataset.val ? '' : b.dataset.val; if (w.status === 'empty') w.status = 'draft'; save(); b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.val === w.v['c_' + b.dataset.check]))); wsRefresh(d); return; }
  if (b.dataset.dec) { const d = DAYS.find((x) => x.id === b.dataset.ws), w = wsOf(d); w.v.dec = w.v.dec === b.dataset.dec ? '' : b.dataset.dec; if (w.status === 'empty') w.status = 'draft'; if (w.status === 'done' && missing(d).length) w.status = 'draft'; save(); b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.dec === w.v.dec))); wsRefresh(d); return; }
  if (b.dataset.fb && b.dataset.val) { (S.fb[b.dataset.fb] ||= { v: {} }).v[b.dataset.k] = b.dataset.val; save(); b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); return; }
  const act = b.dataset.act;
  if (act === 'start') { const m = [!S.path && 'pilih jalur', !S.consent.beta && 'centang persetujuan wajib'].filter(Boolean); if (m.length) { $('.miss').textContent = `Belum bisa mulai: ${m.join(' dan ')}.`; return; } location.hash = '#/d/1/L'; return; }
  if (act === 'read') { S.read[b.dataset.sid] = true; save(); return; }
  if (act === 'done') { const d = DAYS.find((x) => x.id === b.dataset.ws), m = missing(d), box = b.closest('[data-wsview]'); if (m.length) { box.querySelector('.miss').textContent = `Belum bisa disimpan sebagai selesai. Lengkapi: ${m.join(' · ')}.`; return; } wsOf(d).status = 'done'; save(); wsRefresh(d); toast(`Hari ${d.n} tersimpan sebagai selesai.`); return; }
  if (act === 'block') { const d = DAYS.find((x) => x.id === b.dataset.ws), w = wsOf(d); w.status = w.status === 'blocked' ? (missing(d).length ? 'draft' : 'done') : 'blocked'; save(); wsRefresh(d); if (w.status === 'blocked') $(`#w-${d.id}-blocker`)?.focus(); return; }
  if (act === 'copy') { (navigator.clipboard?.writeText(exportText()) || Promise.reject()).then(() => toast('Output disalin.'), () => toast('Tidak bisa menyalin otomatis. Pakai Unduh .txt.')); return; }
  if (act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + exportText()], { type: 'text/plain;charset=utf-8' })); a.download = `beta7-output-${(S.onboard.alias || 'project').replace(/[^\w-]+/g, '-').toLowerCase()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); return; }
  if (act === 'print') { print(); return; }
  if (act === 'wipe') { if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = 'Yakin? Klik lagi'; setTimeout(() => { delete b.dataset.armed; b.textContent = 'Hapus data'; }, 5000); return; } S = blank(); save(); toast('Data di perangkat ini dihapus.'); location.hash = '#/mulai'; return; }
  if (act === 'fbsave') { S.fb[b.dataset.fbk].saved = true; S.fb[b.dataset.fbk].at = new Date().toISOString(); save(); toast('Feedback tersimpan di perangkat ini.'); return; }
  if (act === 'fbcopy') { const F = FEEDBACK[b.dataset.fbk], v = S.fb[b.dataset.fbk]?.v || {}; const txt = [`Feedback ${F.title} · jalur ${path()} · ${S.onboard.alias || 'tanpa alias'}`, ...F.q.map((q) => `${q.label}: ${v[q.k] || 'belum dijawab'}`)].join('\n'); (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('Feedback disalin. Kirim ke tim lewat WhatsApp.'), () => toast('Tidak bisa menyalin otomatis.')); return; }
  if (act === 'install' && deferredInstall) { deferredInstall.prompt(); deferredInstall = null; $('.install').hidden = true; }
});

/* ---------------- router ---------------- */
function route() {
  const [, v = '', a, b2] = (location.hash || '').split('/');
  const open = ['mulai', 'privasi', 'output'];
  if (!S.path && !open.includes(v)) { if (location.hash !== '#/mulai') history.replaceState(null, '', '#/mulai'); V.mulai(); }
  else if (locked() && !['output', 'privasi', 'feedback', 'tools'].includes(v)) V.locked();
  else (V[v] || V['hari-ini'])(a, b2);
  document.querySelectorAll('.nav a').forEach((x) => x.toggleAttribute('aria-current', x.getAttribute('href').split('/')[1] === (v || 'hari-ini') || (v === 'd' && x.getAttribute('href') === '#/perjalanan')));
  $('#main').focus({ preventScroll: true }); scrollTo(0, 0);
}
addEventListener('hashchange', route);
await loadAccess();
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !locked()) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
window.__BETA_READY = true;
