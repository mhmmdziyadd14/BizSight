// Playbook App interactive modules (Part I–V). All maths comes from shared/engine/clarity-calc.mjs (the functions that produce the PDF numbers);
// this file only handles input, validation, display and device-local storage.
//   MOD-00A Path selector (CH00 p.3) · MOD-00B Business baseline (CH00 p.6)
//   MOD-01A Fashion Income Planner (CH01 p.13; capacity part CH02 p.25; target cost CH03 p.36; CH04 p.47; CH07 p.91 SIM17; CH09 p.120 discount; CH10 p.142 acquisition ceiling; CH11 p.156 scaling stress) · MOD-01B Income Opportunity Card (CH01 p.16)
//   MOD-12A 14-Day Tracker (CH12 p.159; summary p.170; each CH12-Dxx day record in the reading view binds to the same state)
//   MOD-11A Jalur Audit Profit 7 Hari (audit7.js; interactive twin of the 8-page A4 worksheet in downloads/, owner request 22 Dec 2026)
import * as C from './shared/engine/clarity-calc.mjs';
import { rp, pct, num } from './shared/engine/format.mjs';
import { audit7 } from './audit7.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const UNKNOWN = 'belum diketahui';
// In-page two-step confirmation (window.confirm is blocked in sandboxed viewers): first click arms, second click within 5 s acts.
export function armed(btn, label) { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; return true; } btn.dataset.orig = btn.textContent; btn.dataset.armed = '1'; btn.textContent = label; setTimeout(() => { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = btn.dataset.orig; } }, 5000); return false; }

export const MODULES = {
  'MOD-00A': { name: 'Path selector', home: 3, blurb: 'Pilih jalur A, B atau C. Bab yang jadi fokus ditandai; semua konten tetap terbuka.' },
  'MOD-00B': { name: 'Business baseline', home: 6, form: true, blurb: 'Tulis kondisi sekarang: target, kas, batas rugi, cadangan dan waktu. Kosong berarti belum diketahui, bukan nol.' },
  'MOD-01A': { name: 'Fashion Income Planner', home: 13, mountPages: [25, 36, 47, 91, 120, 142, 156], blurb: 'Balik target laba jadi kontribusi, break-even dan target unit, lalu cek terhadap modal dan waktu.' },
  'MOD-01B': { name: 'Income Opportunity Card', home: 16, form: true, blurb: 'Satu kartu per peluang. Bisa diisi dari Income Planner, disalin, atau diunduh.' },
  'MOD-11A': { name: 'Jalur Audit Profit 7 Hari', home: 145, blurb: 'Satu produk, angka lo sendiri, satu keputusan di hari ketujuh. Versi interaktif worksheet A4 8 halaman; BT bukan nol, ± untuk perkiraan.' },
  'MOD-12A': { name: '14-Day Tracker', home: 159, mountPages: [170], blurb: 'Status tiap hari program (planned, in progress, documented, blocked), bukti, blocker dan tindakan berikutnya. Tidak maju otomatis; selesai bukan GO.' },
};

export function mountModule(el, id, ctx) {
  const M = MODULES[id];
  if (!M) { el.innerHTML = '<p>Modul tidak ditemukan.</p>'; return; }
  el.classList.add('mod');
  ({ 'MOD-00A': pathSelector, 'MOD-00B': formModule, 'MOD-01A': incomePlanner, 'MOD-01B': formModule, 'MOD-12A': tracker14, 'MOD-11A': (e, i, m, c) => audit7(e, i, m, { ...c, armed }) })[id](el, id, M, ctx);
}
const head = (id, M, sub) => `<div class="mod-h"><div><span class="tag">INTERAKTIF · ${id}</span><h3>${esc(M.name)}</h3></div><span class="sim">${esc(sub)}</span></div>`;

/* ---------- MOD-00A ---------- */
function pathSelector(el, id, M, ctx) {
  const route = (() => { let r; const walk = (b) => { if (b.type === 'route') r = b; (b.blocks || []).forEach(walk); }; ctx.pages[3].rows.forEach((row) => row.blocks.forEach(walk)); return r; })();
  const draw = () => {
    const cur = ctx.state.path, p = route.paths.find((x) => x.code === cur);
    el.innerHTML = `${head(id, M, 'CH00 · P0 PATH FILTER')}<div class="mod-b">
      <p class="mod-ctx">Jalur hanya mengubah urutan dan bab yang ditandai fokus. Isi buku sama untuk semua jalur, dan jalur tidak memberi otorisasi pengeluaran. Bisa diganti kapan saja.</p>
      <div class="mod-cases" role="radiogroup" aria-label="Pilih jalur belajar">${route.paths.map((x) => `<button type="button" role="radio" data-pick="${x.code}" aria-checked="${x.code === cur}">${x.code} · ${esc(x.name)}</button>`).join('')}</div>
      <div class="mod-res" aria-live="polite">${p ? `<div class="mod-sub">Urutan jalur ${p.code}</div><ol class="numlist">${p.steps.map(([c, t]) => `<li><span><b>${esc(c)}</b>${esc(t)}</span></li>`).join('')}</ol>
        <p class="mod-interp">Di app ini, bab yang masuk urutan jalur ${p.code} ditandai <b>FOKUS</b> di navigasi dan di tiap halaman. Bab lain tetap bisa dibuka.</p>` : '<div class="mod-invalid">Belum ada jalur dipilih. Tidak apa-apa: semua halaman tetap terbuka.</div>'}</div>
      <div class="mod-next"><p><b>LANGKAH BERIKUTNYA</b>Tulis satu keputusan yang paling mendesak, lalu isi baseline lo.</p><a class="btn navy" href="#/baca/6">Isi baseline (hlm. 6)</a></div></div>
      <div class="mod-foot">Pilihan jalur tersimpan di perangkat ini saja.</div>`;
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) ctx.setPath(b.dataset.pick); });
  document.addEventListener('cl:path', () => { if (el.isConnected) draw(); });
  draw();
}

/* ---------- MOD-00B / MOD-01B: forms built from the worksheet rows of their page (one source with the PDF) ---------- */
function formModule(el, id, M, ctx) {
  const pg = ctx.pages[M.home];
  let ws; const walk = (b) => { if (b.type === 'worksheet') ws = b; (b.blocks || []).forEach(walk); }; pg.rows.forEach((r) => r.blocks.forEach(walk));
  const rows = ws.rows.map((label, i) => {
    const t = label.replace(/\s{2,}/g, ' ').trim();
    if (/^Jalur belajar/.test(t)) return { i, label: 'Jalur belajar', kind: 'path' };
    if (/^GO \/ REVISE/.test(t)) return { i, label: 'Keputusan · alasan', kind: 'decision' };
    if (/ Rp$/.test(t)) return { i, label: t.replace(/ Rp$/, ''), kind: 'rp' };
    if (/ jam$/.test(t)) return { i, label: t.replace(/ jam$/, '') + ' (jam)', kind: 'hours' };
    return { i, label: t, kind: 'text' };
  });
  const key = `form.${id}`;
  let v = ctx.store.get(key, {});
  const DEC = ['GO', 'REVISE', 'HOLD', 'STOP'];
  const uid = (i) => `${id}-${ctx.instance || 'r'}-${i}`;
  const field = (r) => {
    if (r.kind === 'path') return `<div class="fld"><label for="${uid(r.i)}">${esc(r.label)}</label><div class="in"><select id="${uid(r.i)}" name="${r.i}" class="field-sel"><option value="">${UNKNOWN}</option>${['A', 'B', 'C'].map((c) => `<option ${((v[r.i] ?? ctx.state.path) === c) ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="hint">Mengikuti pilihan jalur di app kalau belum diisi.</div></div>`;
    if (r.kind === 'decision') return `<div class="fld wide"><span class="lab" id="${uid('dec')}">${esc(r.label)}</span><div class="dec" role="group" aria-labelledby="${uid('dec')}">${DEC.map((d) => `<button type="button" data-dec="${d}" aria-pressed="${v.dec === d}">${d}</button>`).join('')}</div><div class="in" style="margin-top:6px"><input id="${uid(r.i)}" name="${r.i}" value="${esc(v[r.i] || '')}" placeholder="alasan dan tanggal" aria-label="Alasan keputusan"></div></div>`;
    const money = r.kind === 'rp';
    return `<div class="fld ${r.kind === 'text' ? 'wide' : ''}" data-f="${r.i}"><label for="${uid(r.i)}">${esc(r.label)}</label><div class="in">${money ? '<span>Rp</span>' : ''}<input id="${uid(r.i)}" name="${r.i}" value="${esc(v[r.i] || '')}" ${money || r.kind === 'hours' ? 'inputmode="decimal"' : ''} placeholder="${UNKNOWN}" autocomplete="off"></div><div class="msg" aria-live="polite"></div></div>`;
  };
  el.innerHTML = `${head(id, M, id === 'MOD-00B' ? 'CH00 · KIT-01 · P0 FORM' : 'CH01 · KIT-01 · P0 FORM')}<div class="mod-b">
    <p class="mod-ctx">${id === 'MOD-00B' ? 'Tulis kondisi sekarang, bukan kondisi yang lo harapkan. Kolom kosong tetap dicatat sebagai “belum diketahui”, tidak dianggap nol. Pisahkan kas bisnis dari kebutuhan pribadi.' : 'Satu kartu per peluang. Angka yang belum diketahui jangan diisi nol; tulis sumber, tanggal dan asumsinya. Angka bisa diambil dari Income Planner lalu disunting.'}</p>
    ${id === 'MOD-01B' ? '<div class="mod-cases"><span>ISI DARI</span><button type="button" data-act="planner">Income Planner (MOD-01A)</button></div>' : ''}
    <form novalidate onsubmit="return false"><div class="mod-form">${rows.map(field).join('')}</div></form>
    <div class="mod-sub">Ringkasan</div><div class="mod-res" aria-live="polite"></div>
    <div class="mod-next"><p><b>SIMPAN DI KIT-01</b>Salin atau unduh, lalu tempel di KIT-01 (di sebagian viewer unduhan diblokir; pakai Salin teks). Catat versi dan alasan setiap kali rencana berubah.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-act="copy">Salin teks</button><button type="button" class="btn ghost" data-act="dl">Unduh .txt</button><button type="button" class="btn ghost" data-act="reset">Kosongkan</button></div></div></div>
    <div class="mod-foot">Isian tersimpan di perangkat ini saja. Tidak dikirim ke server mana pun.</div>`;
  const res = el.querySelector('.mod-res');
  const money = (i) => { const s = v[i]; if (s == null || String(s).trim() === '') return null; const r = C.readNumber(s, { min: 0, label: rows[i].label }); return r.ok ? r.value : NaN; };
  const text = () => [`${M.name.toUpperCase()} · ${new Date().toLocaleDateString('id-ID')}`, ...rows.map((r) => {
    if (r.kind === 'decision') return `${r.label}: ${v.dec || UNKNOWN}${v[r.i] ? ' · ' + v[r.i] : ''}`;
    if (r.kind === 'path') return `${r.label}: ${v[r.i] || ctx.state.path || UNKNOWN}`;
    if (r.kind === 'rp') { const n = money(r.i); return `${r.label}: ${n == null ? UNKNOWN : Number.isNaN(n) ? v[r.i] : rp(n)}`; }
    return `${r.label}: ${String(v[r.i] || '').trim() || UNKNOWN}`;
  }), 'Dibuat di Playbook App · simulasi pembelajaran, bukan janji pendapatan.'].join('\n');
  function summary() {
    const empty = rows.filter((r) => (r.kind === 'decision' ? !v.dec : r.kind === 'path' ? !(v[r.i] || ctx.state.path) : !String(v[r.i] || '').trim()));
    const risks = [];
    rows.filter((r) => r.kind === 'rp').forEach((r) => { const n = money(r.i), box = el.querySelector(`.fld[data-f="${r.i}"]`); const bad = Number.isNaN(n); box.classList.toggle('err', bad); box.querySelector('.msg').textContent = bad ? 'Tulis angka rupiah (contoh 3.000.000) atau kosongkan.' : ''; });
    if (id === 'MOD-00B') {
      const find = (re) => rows.find((r) => re.test(r.label))?.i;
      const cash = money(find(/^Kas bisnis/)), loss = money(find(/^Batas kerugian/)), reserve = money(find(/^Cadangan kas/));
      if (cash != null && reserve != null && !Number.isNaN(cash) && !Number.isNaN(reserve)) {
        const free = cash - reserve;
        risks.push(free < 0 ? ['bad', 'CEK', `Cadangan ${rp(reserve)} lebih besar dari kas ${rp(cash)}. Belum ada kas di luar cadangan.`] : ['ok', 'INFO', `Kas di luar cadangan: ${rp(free)}. Ini bukan anggaran belanja; batas pengeluaran eksperimen lo tentukan sendiri.`]);
        if (loss != null && !Number.isNaN(loss) && loss > free) risks.push(['warn', 'BATAS RUGI', `Batas kerugian ${rp(loss)} lebih besar dari kas di luar cadangan ${rp(Math.max(0, free))}. Turunkan batas rugi atau tinjau cadangan.`]);
      } else risks.push(['warn', 'BELUM LENGKAP', 'Kas, cadangan atau batas kerugian belum diisi. Tidak ada angka yang diasumsikan nol.']);
    }
    res.innerHTML = `<p class="mod-interp">${rows.length - empty.length} dari ${rows.length} isian terisi.${empty.length ? ` Belum diketahui: ${empty.map((r) => esc(r.label)).join(' · ')}.` : ''}</p>${risks.length ? `<ul class="mod-risks">${risks.map(([lv, tag, t]) => `<li class="${lv}"><b>${tag}</b>${esc(t)}</li>`).join('')}</ul>` : ''}`;
  }
  const save = () => { ctx.store.set(key, v); summary(); };
  el.querySelector('form').addEventListener('input', (e) => { if (e.target.name == null) return; v[e.target.name] = e.target.value; save(); });
  el.querySelector('form').addEventListener('change', (e) => { if (e.target.name == null) return; v[e.target.name] = e.target.value; save(); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.dec) { v.dec = v.dec === b.dataset.dec ? null : b.dataset.dec; el.querySelectorAll('[data-dec]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.dec === v.dec))); save(); }
    else if (b.dataset.act === 'copy') (navigator.clipboard?.writeText(text()) || Promise.reject()).then(() => ctx.toast('Teks disalin. Tempel di KIT-01.'), () => ctx.toast('Tidak bisa menyalin otomatis. Gunakan Unduh .txt.'));
    else if (b.dataset.act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text()], { type: 'text/plain;charset=utf-8' })); a.download = `${id}-${M.name.replace(/\s+/g, '-').toLowerCase()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    else if (b.dataset.act === 'reset') { if (!armed(b, 'Yakin? Klik lagi')) return; v = {}; ctx.store.set(key, v); mountModule(el, id, ctx); ctx.toast('Isian dikosongkan.'); }
    else if (b.dataset.act === 'planner') {
      const p = plannerSnapshot(ctx);
      if (!p) { ctx.toast('Income Planner belum punya hasil yang valid. Isi di hlm. 13 dulu.'); return; }
      const set = (re, val) => { const r = rows.find((x) => re.test(x.label)); if (r) { v[r.i] = val; el.querySelector(`#${CSS.escape(uid(r.i))}`).value = val; } };
      set(/^Target laba/, rp(p.target));
      set(/^Harga bersih/, `${rp(p.price)} · ${rp(p.productCost)} · ${rp(p.selling)}`);
      set(/^Kontribusi/, `${rp(p.contribution)} · ${rp(p.fixed)} · ${p.targetUnits == null ? 'tidak terhitung (kontribusi ≤ 0)' : num(p.targetUnits) + ' unit'}`);
      set(/^Modal/, `${p.capital == null ? UNKNOWN : rp(p.capital)} · ${p.reserve == null ? UNKNOWN : rp(p.reserve)} · ${UNKNOWN}`);
      set(/^Waktu tersedia/, p.capacity == null ? `${UNKNOWN} · ${UNKNOWN}` : `${num(p.minutes)} menit/bulan · ±${num(p.capacity)} order`);
      save(); ctx.toast('Angka dari Income Planner dimasukkan. Periksa dan sunting bila perlu.');
    }
  });
  summary();
}

/* ---------- MOD-01A Fashion Income Planner ---------- */
const PFIELDS = [
  { k: 'price', label: 'Harga jual bersih / unit', kind: 'rp', min: 1 },
  { k: 'productCost', label: 'Biaya produk / unit', kind: 'rp', min: 0, hint: 'Barang, kemasan, ongkir masuk.' },
  { k: 'selling', label: 'Biaya jual variabel / unit', kind: 'rp', min: 0, hint: 'Fee, iklan/akuisisi, handling. Asumsi, bukan tarif platform.' },
  { k: 'fixed', label: 'Biaya tetap / bulan', kind: 'rp', min: 0 },
  { k: 'target', label: 'Target laba operasional / bulan', kind: 'rp', min: 0, hint: 'Sebelum pajak. Bukan omzet, bukan uang yang langsung bisa diambil.' },
  { k: 'targetContribution', label: 'Kontribusi target / unit', kind: 'rp', min: -1e12, optional: true, group: 'cost', hint: 'Untuk batas biaya produk (CH03 hlm. 36).' },
  { k: 'capital', label: 'Modal / kas bisnis tersedia', kind: 'rp', min: 0, optional: true, group: 'cap' },
  { k: 'reserve', label: 'Cadangan kas yang tidak dipakai', kind: 'rp', min: 0, optional: true, group: 'cap' },
  { k: 'minPerDay', label: 'Menit tersedia / hari', kind: 'int', min: 0, max: 1440, optional: true, group: 'time' },
  { k: 'days', label: 'Hari kerja / bulan', kind: 'int', min: 1, max: 31, optional: true, group: 'time' },
  { k: 'nonFul', label: 'Menit non-fulfillment / hari', kind: 'int', min: 0, max: 1440, optional: true, group: 'time', hint: 'Konten, admin, sourcing, komplain.' },
  { k: 'perOrder', label: 'Menit per order', kind: 'int', min: 1, max: 1440, optional: true, group: 'time' },
];
const GROUPS = { '': 'Dasar · SIM02', cost: 'Batas biaya produk · CH03 (opsional)', cap: 'Modal & kas · opsional', time: 'Kapasitas waktu · SIM04 · CH02 (opsional)' };
const PKEY = 'mod.MOD-01A';
function plannerDefaults(sim, caseId) {
  const c = sim.cases.find((x) => x.id === caseId), s4 = sim.module_fixtures.SIM04;
  return { price: c.price, productCost: c.product, selling: c.selling, fixed: c.fixed, target: c.target, targetContribution: c.price - c.product - c.selling, capital: c.capital, reserve: '', minPerDay: s4.minutes_per_day, days: s4.working_days, nonFul: 60, perOrder: s4.minutes_per_order };
}
function parsePlanner(raw) {
  const vals = {}, errs = {};
  for (const f of PFIELDS) {
    const s = raw[f.k];
    if ((s === '' || s == null) && f.optional) { vals[f.k] = null; continue; }
    const r = C.readNumber(s, { min: f.min, max: f.max ?? 1e13, integer: f.kind === 'int', label: f.label.replace(/ \/.*$/, '') });
    if (!r.ok) errs[f.k] = r.error.replace(/minimal (-?[\d.e+]+)/, (m, x) => 'minimal ' + nf.format(+x)).replace(/maksimal ([\d.e+]+)/, (m, x) => 'maksimal ' + nf.format(+x)); else vals[f.k] = r.value;
  }
  return { vals, errs };
}
function computePlanner(v) {
  const u = C.unitEconomics({ price: v.price, productCost: v.productCost, otherSellingPerUnit: v.selling });
  const out = { ...v, contribution: u.contribution, cm: u.contributionMargin, be: C.breakEvenUnits(v.fixed, u.contribution), targetUnits: C.targetUnits(v.fixed, v.target, u.contribution) };
  if (out.targetUnits != null) { out.revenue = out.targetUnits * v.price; out.profit = C.operatingProfit(out.targetUnits, u.contribution, v.fixed); out.goods = out.targetUnits * v.productCost; out.perDay = out.targetUnits / 30; out.perWeek = (out.targetUnits / 30) * 7; }
  if (v.targetContribution != null) out.costLimit = v.price - v.selling - v.targetContribution;
  if (v.capital != null) out.cap = C.batchCap({ cash: v.capital, fixed: v.fixed, reserve: v.reserve ?? 0, costPerUnit: v.productCost + v.selling });
  const t = ['minPerDay', 'days', 'nonFul', 'perOrder'];
  if (t.every((k) => v[k] != null)) { out.minutes = v.minPerDay * v.days; out.time = C.timeCapacity({ minutesAvailable: out.minutes, fixedMinutes: [v.nonFul * v.days], minutesPerOrder: v.perOrder, requiredOrders: out.targetUnits }); out.capacity = out.time?.capacity ?? null; }
  else out.timePartial = t.some((k) => v[k] != null);
  return out;
}
function plannerSnapshot(ctx) { const s = ctx.store.get(PKEY, null); if (!s) { const d = plannerDefaults(ctx.sim, 'CASE-A'); return computePlanner(d); } const { vals, errs } = parsePlanner(s.raw); return Object.keys(errs).length ? null : computePlanner(vals); }

function incomePlanner(el, id, M, ctx) {
  const saved = ctx.store.get(PKEY, null);
  let caseId = saved?.caseId || 'CASE-A';
  const toRaw = (o) => Object.fromEntries(PFIELDS.map((f) => [f.k, o[f.k] === '' || o[f.k] == null ? '' : nf.format(o[f.k])]));
  let raw = saved?.raw || toRaw(plannerDefaults(ctx.sim, caseId));
  const uidp = `p1a-${ctx.instance || 'r'}-${ctx.page}`;
  const focus = ctx.page === 25 ? 'time' : ctx.page === 36 ? 'cost' : '';
  const groupHtml = (g) => `<div class="mod-sub ${g === focus ? 'focus' : ''}">${GROUPS[g]}</div><div class="mod-form">${PFIELDS.filter((f) => (f.group || '') === g).map((f) => `<div class="fld" data-f="${f.k}"><label for="${uidp}-${f.k}">${esc(f.label)}</label><div class="in">${f.kind === 'rp' ? '<span>Rp</span>' : ''}<input id="${uidp}-${f.k}" name="${f.k}" inputmode="${f.kind === 'int' ? 'numeric' : 'decimal'}" value="${esc(raw[f.k])}" autocomplete="off" ${f.optional ? `placeholder="${UNKNOWN}"` : ''} aria-describedby="${uidp}-${f.k}-m"></div>${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}<div class="msg" id="${uidp}-${f.k}-m" aria-live="polite"></div></div>`).join('')}</div>`;
  const order = focus === 'time' ? ['time', '', 'cap', 'cost'] : focus === 'cost' ? ['', 'cost', 'cap', 'time'] : ['', 'cap', 'time', 'cost'];
  el.innerHTML = `${head(id, M, `SIM02 · SIM04 · BUSINESS SIMULATION · ${C.FORMULA_VERSION}`)}<div class="mod-b">
    <p class="mod-ctx">Pakai target laba operasional bulanan, bukan omzet. Planner menghitung kontribusi per unit, break-even dan unit yang dibutuhkan (dibulatkan ke atas), lalu membandingkannya dengan modal dan waktu lo. Kontribusi ≤ 0 tidak menghasilkan target. Hasilnya simulasi, bukan prediksi penjualan.</p>
    <div class="mod-cases" role="group" aria-label="Isi dengan data case"><span>ISI DENGAN</span>${['CASE-A', 'CASE-B', 'CASE-C'].map((c) => `<button type="button" data-case="${c}" aria-pressed="${c === caseId}">${c}</button>`).join('')}<button type="button" data-case="blank" aria-pressed="${caseId === 'blank'}">Kosong</button></div>
    <form novalidate onsubmit="return false">${order.map(groupHtml).join('')}</form>
    <div class="mod-sub">Hasil</div><div class="mod-res" aria-live="polite"></div><div class="mod-next"></div></div><div class="mod-foot"></div>`;
  const form = el.querySelector('form'), res = el.querySelector('.mod-res'), nextEl = el.querySelector('.mod-next'), foot = el.querySelector('.mod-foot');
  const footText = () => (caseId === 'blank' ? 'Angka lo sendiri.' : `Angka contoh: ${caseId} fiktif untuk belajar (Income Simulation Master Data V01); kapasitas waktu memakai fixture SIM04.`) + ' Hasil adalah simulasi, bukan janji penjualan atau pendapatan. Input tersimpan di perangkat ini saja.';
  const persist = () => ctx.store.set(PKEY, { caseId, raw });
  function showErrs(errs) { PFIELDS.forEach((f) => { const box = el.querySelector(`.fld[data-f="${f.k}"]`), e = errs[f.k]; box.classList.toggle('err', !!e); box.querySelector('.msg').textContent = e || ''; box.querySelector('input').setAttribute('aria-invalid', e ? 'true' : 'false'); }); }
  function render() {
    foot.textContent = footText();
    const { vals, errs } = parsePlanner(raw);
    showErrs(errs);
    if (Object.keys(errs).length) { res.innerHTML = `<div class="mod-invalid" role="alert"><b>Hasil belum dihitung.</b> Perbaiki input bertanda merah; planner tidak menampilkan angka dari input yang tidak valid.<ul>${[...new Set(Object.values(errs))].map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>`; nextEl.innerHTML = '<div><button type="button" class="btn ghost" data-act="reset">Reset ke CASE-A</button></div>'; return; }
    const o = computePlanner(vals), ok = o.contribution > 0;
    const kpis = [
      ['Kontribusi / unit', rp(o.contribution), `CM ${pct(o.cm)} · harga − biaya produk − biaya jual`, false],
      ['Break-even', ok ? `${num(o.be)} unit` : 'tidak tercapai', 'per bulan, ⌈biaya tetap ÷ kontribusi⌉', false],
      ['Target unit', ok ? `${num(o.targetUnits)} unit` : 'tidak terhitung', `per bulan untuk laba ${rp(vals.target)}`, true],
      ['Rata-rata', ok ? `±${num(o.perWeek, 1)} / minggu` : '—', ok ? `±${num(o.perDay, 1)} per hari · bukan kewajiban harian` : 'perbaiki kontribusi dulu', false],
    ];
    if (ok) kpis.push(['Omzet pada target', rp(o.revenue), `laba ${rp(o.profit)} (pembulatan ke atas)`, false], ['Biaya barang target', rp(o.goods), `${num(o.targetUnits)} × ${rp(vals.productCost)}`, false]);
    if (o.costLimit != null) kpis.push(['Batas biaya produk', rp(o.costLimit), `harga − biaya jual − kontribusi target ${rp(vals.targetContribution)}`, focus === 'cost']);
    if (o.cap) kpis.push(['Batch yang muat di kas', `${num(o.cap.units)} unit`, `(kas − biaya tetap 1 bulan − cadangan) ÷ (biaya produk + biaya jual)`, false]);
    if (o.time) kpis.push(['Kapasitas order', `${num(o.capacity)} / bulan`, `${num(o.time.free)} menit bebas ÷ ${num(vals.perOrder)} menit/order`, focus === 'time']);
    const risks = [];
    if (!ok) risks.push(['bad', 'REVISE', 'Kontribusi per unit ≤ 0: setiap penjualan menambah rugi, jadi tidak ada volume yang mencapai target. Perbaiki harga, biaya produk atau biaya jual dulu.']);
    if (o.costLimit != null && o.costLimit <= 0) risks.push(['bad', 'REVISE', `Batas biaya produk ${rp(o.costLimit)}: dengan harga dan kontribusi target ini, tidak ada ruang untuk biaya produk.`]);
    else if (o.costLimit != null && vals.productCost > o.costLimit) risks.push(['warn', 'DI ATAS BATAS', `Biaya produk ${rp(vals.productCost)} di atas batas ${rp(o.costLimit)}. Kontribusi turun dan target unit naik; evaluasi harga, scope, supplier atau target. Jangan kurangi kualitas yang kritis.`]);
    if (ok && vals.capital != null && o.goods > vals.capital) risks.push(['warn', 'MODAL', `Biaya barang untuk ${num(o.targetUnits)} unit (${rp(o.goods)}) lebih besar dari modal ${rp(vals.capital)}. Selisih ${rp(o.goods - vals.capital)} bukan otomatis jumlah pinjaman: jadwal beli, jual, settlement dan cadangan yang menentukan. Uji dengan batch kecil dulu.`]);
    if (vals.capital != null && vals.reserve == null) risks.push(['warn', 'CADANGAN', 'Cadangan kas belum diisi: batch dihitung tanpa cadangan. Kosong bukan nol; isi kalau sudah ditentukan.']);
    if (o.cap && o.cap.units === 0) risks.push(['bad', 'KAS', 'Setelah biaya tetap satu bulan dan cadangan, tidak ada kas untuk membeli barang.']);
    if (o.time && o.time.free <= 0) risks.push(['bad', 'WAKTU', 'Pekerjaan non-fulfillment memakan semua waktu tersedia: kapasitas order = 0.']);
    else if (o.time && ok && o.time.shortfall > 0) risks.push(['warn', 'WAKTU', `Kapasitas ±${num(o.capacity)} order/bulan, target ${num(o.targetUnits)} unit: kurang ${num(o.time.shortfall)}. Kecilkan target, perpanjang waktu, ubah proses atau cari bantuan. Jangan ambil order di luar kemampuan fulfillment.`]);
    if (o.timePartial) risks.push(['warn', 'WAKTU', 'Isi keempat kolom kapasitas waktu untuk menghitung kapasitas. Kolom kosong tidak dianggap nol.']);
    if (ok && !risks.length) risks.push(['ok', 'CEK', 'Angka konsisten. Target tetap bukan bukti demand: bandingkan dengan bukti (E01–E06), stok, kas dan kemampuan lo.']);
    const bars = [];
    if (ok && vals.capital != null) bars.push(['Modal tersedia', vals.capital, rp(vals.capital)], ['Biaya barang target', o.goods, rp(o.goods)]);
    const tbars = ok && o.time ? [['Target unit', o.targetUnits, `${num(o.targetUnits)} unit`], ['Kapasitas order', o.capacity, `${num(o.capacity)} order`]] : [];
    const barHtml = (list, label) => { if (!list.length) return ''; const max = Math.max(...list.map((x) => x[1]), 1); return `<div class="bars" role="img" aria-label="${esc(label + ': ' + list.map((x) => x[0] + ' ' + x[2]).join('; '))}">${list.map(([l, val, t], i) => `<div class="br ${i ? 'hi' : ''}"><span class="l">${esc(l)}</span><span class="track"><span style="width:${(100 * Math.max(0, val) / max).toFixed(1)}%"></span></span><span class="v">${esc(t)}</span></div>`).join('')}</div>`; };
    res.innerHTML = `<div class="mod-out">${kpis.map(([l, v, s, hi]) => `<div class="kpi ${hi ? 'hi' : ''}"><div class="l">${esc(l)}</div><div class="v">${esc(v)}</div><div class="s">${esc(s)}</div></div>`).join('')}</div>
      ${ok ? `<div class="mod-interp"><b class="sr">Interpretasi: </b>Untuk laba operasional ${rp(vals.target)} per bulan dengan biaya tetap ${rp(vals.fixed)}, lo butuh sekitar ${num(o.targetUnits)} unit per bulan dengan kontribusi ${rp(o.contribution)} per unit. Break-even di ${num(o.be)} unit. Angka ini target perencanaan, bukan ramalan demand.</div>` : ''}
      <ul class="mod-risks">${risks.map(([lv, tag, t]) => `<li class="${lv}"><b>${esc(tag)}</b>${esc(t)}</li>`).join('')}</ul>
      <div class="mod-chart">${barHtml(bars, 'Modal vs biaya barang')}${barHtml(tbars, 'Target vs kapasitas')}</div>`;
    nextEl.innerHTML = `<p><b>LANGKAH BERIKUTNYA</b>${ctx.page === 36 ? 'Pakai batas biaya produk sebagai syarat di brief dan quotation (CH04).' : ctx.page === 47 ? 'Kalau perubahan material disetujui, revisi brief dan BOM (hlm. 49), lalu cek ulang kontribusi di sini.' : ctx.page === 91 ? 'Uji target ini dengan kapasitas, stok dan kas: isi cash forecast (hlm. 103), lalu catat di Decision Card (hlm. 104).' : ctx.page === 120 ? 'Kalau target unit naik karena diskon, uji dulu apakah volumenya realistis. Catat hasilnya di rencana tes penjualan (hlm. 125).' : ctx.page === 142 ? 'Bandingkan target unit ini dengan batas akuisisi lo, lalu tetapkan budget cap (hlm. 139) sebelum tes iklan.' : ctx.page === 156 ? 'Kalau target unit versi stress melewati stok atau kapasitas, isi restock record (hlm. 154) dan cek gate sebelum scale.' : 'Pindahkan angka ini ke Income Opportunity Card, lalu tentukan batas rugi dan bukti yang dibutuhkan.'}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-act="reset">Reset ke CASE-A</button><a class="btn navy" href="#/baca/16">Opportunity Card (hlm. 16)</a></div>`;
  }
  let tmr;
  form.addEventListener('input', (e) => { if (!e.target.name) return; raw[e.target.name] = e.target.value; persist(); clearTimeout(tmr); tmr = setTimeout(render, 140); });
  form.addEventListener('focusout', (e) => { const f = PFIELDS.find((x) => x.k === e.target.name); if (!f || e.target.value === '') return; const r = C.readNumber(e.target.value, { integer: f.kind === 'int' }); if (r.ok) { e.target.value = raw[f.k] = nf.format(r.value); persist(); } });
  const setVals = (o) => { raw = toRaw(o); PFIELDS.forEach((f) => { el.querySelector(`#${CSS.escape(uidp + '-' + f.k)}`).value = raw[f.k]; }); persist(); render(); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.case) { caseId = b.dataset.case; el.querySelectorAll('[data-case]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); setVals(caseId === 'blank' ? {} : plannerDefaults(ctx.sim, caseId)); }
    else if (b.dataset.act === 'reset') { caseId = 'CASE-A'; el.querySelectorAll('[data-case]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.case === caseId))); setVals(plannerDefaults(ctx.sim, caseId)); ctx.toast('Input dikembalikan ke contoh CASE-A.'); }
  });
  render();
}

/* ---------- MOD-12A 14-Day Tracker (CH12; brief §17 P0 · §21) ----------
   One record per action ID CH12-D01…D14: status, evidence refs, output, blocker, next action, reviewed date; plus one project ID.
   Status is set by the user only: no automatic progression, no automatic GO. Reading progress is stored separately ('read'). */
export const TRACK_DAYS = [
  [1, 159, 'Baseline & income goal', 'Business baseline & income goal'], [2, 160, 'Model bisnis', 'Model terpilih & batas eksperimen'], [3, 160, 'Opportunity', 'Opportunity card & pertanyaan riset'],
  [4, 161, 'Product direction', 'Daftar persyaratan produk'], [5, 161, 'Product brief', 'Brief versi awal & pertanyaan teknis'], [6, 162, 'Sourcing plan', 'Shortlist & quotation'],
  [7, 163, 'Cost sheet', 'Cost sheet berversi'], [8, 163, 'Pricing', 'Pricing scenario & batas kontribusi'], [9, 164, 'Income plan', 'Target unit, break-even, capacity gap'],
  [10, 165, 'Cash plan', 'Cash timeline, reserve, funding gap'], [11, 166, 'Risk register', 'Risk register & batas kerugian'], [12, 167, 'Sales plan', 'Sales experiment plan (belum eksekusi)'],
  [13, 168, 'Decision memo', 'Decision memo GO / REVISE / HOLD / STOP'], [14, 169, '90-day roadmap', 'Roadmap 90 hari'],
].map(([d, page, task, out]) => ({ d, id: `CH12-D${String(d).padStart(2, '0')}`, page, task, out }));
const TSTAT = [['planned', 'PLANNED'], ['progress', 'IN PROGRESS'], ['documented', 'DOCUMENTED'], ['blocked', 'BLOCKED']];
const TFIELDS = [['evidence', 'Bukti (evidence ID / sumber)'], ['output', 'Output'], ['blocker', 'Blocker'], ['next', 'Tindakan berikutnya'], ['reviewed', 'Tanggal review']];
const TKEY = 'mod.MOD-12A';
export function trackerSnapshot(ctx) {
  const v = ctx.store.get(TKEY, { project: '', days: {} }); const cnt = Object.fromEntries(TSTAT.map(([k]) => [k, 0]));
  for (const x of TRACK_DAYS) { const st = v.days[x.id]?.status; if (st) cnt[st]++; }
  return { v, cnt, unset: TRACK_DAYS.length - Object.values(cnt).reduce((a, b) => a + b, 0) };
}
function tracker14(el, id, M, ctx) {
  const only = ctx.days ? TRACK_DAYS.filter((x) => ctx.days.includes(x.d)) : TRACK_DAYS;
  const compact = !!ctx.days;
  const uid = (k) => `${id}-${ctx.instance || 'r'}-${ctx.page}-${k}`;
  const load = () => ctx.store.get(TKEY, { project: '', days: {} });
  let v = load();
  const day = (x) => (v.days[x.id] ||= {});
  const text = () => [`14-DAY TRACKER · ${v.project || 'project ID belum diisi'} · ${new Date().toLocaleDateString('id-ID')}`, ...TRACK_DAYS.map((x) => { const r = v.days[x.id] || {}; const st = TSTAT.find(([k]) => k === r.status)?.[1] || 'BELUM DIISI';
    return `${x.id} · ${x.task} · ${st}${TFIELDS.map(([k, l]) => (r[k] ? `\n   ${l}: ${r[k]}` : '')).join('')}`; }), 'Status diisi manual. Documented bukan GO; keputusan ada di decision memo (hari 13).'].join('\n');
  const row = (x) => { const r = v.days[x.id] || {}; const st = TSTAT.find(([k]) => k === r.status);
    return `<details class="trk-d" data-day="${x.id}" ${compact ? 'open' : ''}><summary><span class="trk-id">${x.id}</span><span class="trk-t">${esc(x.task)}</span><span class="trk-s ${r.status || 'unset'}">${st ? st[1] : 'BELUM DIISI'}</span></summary>
      <div class="trk-b"><p class="mod-interp">Output: ${esc(x.out)} · <a href="#/baca/${x.page}">hlm. ${x.page}</a></p>
      <div class="fld wide"><span class="lab" id="${uid(x.id + '-st')}">Status ${x.id}</span><div class="dec" role="group" aria-labelledby="${uid(x.id + '-st')}">${TSTAT.map(([k, l]) => `<button type="button" data-st="${k}" data-day="${x.id}" aria-pressed="${r.status === k}">${l}</button>`).join('')}</div></div>
      <div class="mod-form">${TFIELDS.map(([k, l]) => `<div class="fld ${k === 'reviewed' ? '' : 'wide'}"><label for="${uid(x.id + k)}">${l}</label><div class="in"><input id="${uid(x.id + k)}" data-day="${x.id}" data-k="${k}" ${k === 'reviewed' ? 'type="date"' : 'autocomplete="off" placeholder="belum diisi"'} value="${esc(r[k] || '')}"></div></div>`).join('')}</div></div></details>`; };
  const sum = () => { const { cnt, unset } = trackerSnapshot(ctx);
    return `<p class="mod-interp" aria-live="polite">${TSTAT.map(([k, l]) => `${l} ${cnt[k]}`).join(' · ')} · BELUM DIISI ${unset}.${cnt.blocked ? ' Hari yang blocked boleh dilewati: lanjutkan pekerjaan yang tidak bergantung padanya.' : ''}</p>`; };
  const draw = () => {
    v = load();
    el.innerHTML = `${head(id, M, compact ? `CH12 · ${only.map((x) => x.id).join(' · ')}` : 'CH12 · KIT-01–05 · P0 TRACKER')}<div class="mod-b">
      ${compact ? '' : `<p class="mod-ctx">Satu project, empat belas hari. Lo yang mengubah status; aplikasi tidak memajukan status sendiri dan tidak memberi GO. Hari yang menunggu data boleh BLOCKED, lalu lanjut ke hari yang tidak bergantung padanya. Progres membaca dihitung terpisah.</p>
      <div class="mod-form"><div class="fld wide"><label for="${uid('proj')}">Project ID · SKU ID</label><div class="in"><input id="${uid('proj')}" data-k="project" value="${esc(v.project || '')}" placeholder="contoh: PRJ-01 · SKU-TOTE-01" autocomplete="off"></div></div></div>`}
      <div class="mod-res">${sum()}</div>
      <div class="trk">${only.map(row).join('')}</div>
      ${compact ? '' : `<div class="mod-next"><p><b>DOSSIER</b>Salin ringkasan sebagai teks lalu simpan bersama worksheet manual dan dokumen pendukung. Ekspor aplikasi lain belum tersedia.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-act="copy">Salin teks</button><button type="button" class="btn ghost" data-act="dl">Unduh .txt</button><button type="button" class="btn ghost" data-act="reset">Kosongkan tracker</button></div></div>`}</div>
      <div class="mod-foot">Tersimpan di perangkat ini saja. Tetap bisa dipakai setelah akses tools 14 hari berakhir.</div>`;
  };
  const save = () => { ctx.store.set(TKEY, v); document.dispatchEvent(new CustomEvent('cl:trk', { detail: el })); ctx.onSave?.(); };
  el.addEventListener('input', (e) => { const t = e.target; if (!t.dataset.k) return; v = load(); if (t.dataset.k === 'project') v.project = t.value; else day({ id: t.dataset.day })[t.dataset.k] = t.value; save(); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.st) { v = load(); const r = day({ id: b.dataset.day }); r.status = r.status === b.dataset.st ? null : b.dataset.st; save(); const open = [...el.querySelectorAll('details[open]')].map((d) => d.dataset.day); draw(); open.forEach((d) => el.querySelector(`details[data-day="${d}"]`)?.setAttribute('open', '')); ctx.toast(r.status ? `${b.dataset.day}: ${b.textContent}` : `${b.dataset.day}: status dikosongkan`); }
    else if (b.dataset.act === 'copy') (navigator.clipboard?.writeText(text()) || Promise.reject()).then(() => ctx.toast('Ringkasan tracker disalin.'), () => ctx.toast('Tidak bisa menyalin otomatis. Gunakan Unduh .txt.'));
    else if (b.dataset.act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text()], { type: 'text/plain;charset=utf-8' })); a.download = 'MOD-12A-14-day-tracker.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
    else if (b.dataset.act === 'reset') { if (!armed(b, 'Yakin? Klik lagi')) return; v = { project: '', days: {} }; save(); draw(); ctx.toast('Tracker dikosongkan.'); }
  });
  document.addEventListener('cl:trk', (e) => { if (e.detail !== el && el.isConnected) { const open = [...el.querySelectorAll('details[open]')].map((d) => d.dataset.day); draw(); open.forEach((d) => el.querySelector(`details[data-day="${d}"]`)?.setAttribute('open', '')); } });
  draw();
}
