// Original vector diagrams for Part II–V (CH04–CH05, CH07–CH12). Pure functions → SVG strings,
// shared by the PDF builder and the Playbook App. Numbers come from the canonical JSON
// through clarity-calc.mjs; nothing here is a production pattern or a measured product.
import * as C from './clarity-calc.mjs';

const NAVY = '#0B192C', OR = '#F05423', INK = '#111111', MUTE = '#5B6573', LINE = '#C9CED6', PAPER = '#F4F1EC';
const SANS = "Archivo, 'Helvetica Neue', Arial, sans-serif", MONO = "'JetBrains Mono', ui-monospace, monospace";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : SANS}" font-size="${o.size || 11}" font-weight="${o.w || 400}" fill="${o.fill || INK}" text-anchor="${o.a || 'start'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
const rpShort = (n) => { const neg = n < 0 ? '−' : ''; const a = Math.abs(n); return a >= 1e6 ? `${neg}${(a / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 3 })} jt` : `${neg}${Math.round(a / 1000).toLocaleString('id-ID')} rb`; };
const svg = (w, h, body, label) => `<svg class="dg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

/** VIS-CH04-06 · component map of a generic tote/daypack. Conceptual, not a pattern. */
export function bagMap() {
  const parts = [
    [1, 'Outer', 'Material luar: komposisi, konstruksi, finishing'],
    [2, 'Lining', 'Lapisan dalam dan kantong organisasi'],
    [3, 'Zipper & hardware', 'Fungsi buka-tutup, kompatibilitas, pemasangan'],
    [4, 'Webbing / strap', 'Jalur beban ke badan tas'],
    [5, 'Reinforcement', 'Penguatan di titik beban dan dasar'],
    [6, 'Label & packaging', 'Identifikasi, informasi, perlindungan'],
  ];
  const pin = (n, x, y, lx, ly) => `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${MUTE}" stroke-width="0.8"/><circle cx="${x}" cy="${y}" r="3" fill="${OR}"/><circle cx="${lx}" cy="${ly}" r="9" fill="${NAVY}"/>${t(lx, ly + 4, n, { a: 'middle', size: 10, w: 700, fill: '#fff', mono: true })}`;
  const body = `
  <rect x="0" y="0" width="760" height="300" fill="${PAPER}"/>
  <!-- strap -->
  <path d="M120 92 C120 20, 260 20, 260 92" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/>
  <!-- lining (exploded, offset back) -->
  <rect x="150" y="104" width="190" height="150" rx="10" fill="#fff" stroke="${LINE}" stroke-dasharray="4 3"/>
  <!-- outer body -->
  <rect x="92" y="88" width="196" height="178" rx="14" fill="#E3E6EB" stroke="${NAVY}" stroke-width="1.6"/>
  <line x1="104" y1="104" x2="276" y2="104" stroke="${NAVY}" stroke-width="2.4" stroke-dasharray="3 2"/>
  <rect x="270" y="99" width="12" height="10" rx="2" fill="${NAVY}"/>
  <!-- reinforcement patches -->
  <rect x="104" y="86" width="26" height="16" fill="${OR}" opacity=".35"/><rect x="250" y="86" width="26" height="16" fill="${OR}" opacity=".35"/>
  <rect x="92" y="246" width="196" height="20" rx="6" fill="${NAVY}" opacity=".18"/>
  <!-- label -->
  <rect x="190" y="200" width="40" height="16" rx="2" fill="#fff" stroke="${NAVY}"/>
  ${pin(1, 130, 170, 40, 150)}${pin(2, 330, 160, 380, 140)}${pin(3, 276, 104, 380, 92)}${pin(4, 255, 40, 380, 44)}${pin(5, 117, 94, 40, 80)}${pin(6, 210, 208, 40, 230)}
  ${t(10, 292, 'ILUSTRASI KONSEPTUAL · bukan pola produksi · perlu review teknis', { size: 9, fill: MUTE, mono: true, ls: '.04em' })}`;
  const legend = parts.map(([n, name, d], i) => `<g transform="translate(0 ${i * 34})"><circle cx="9" cy="9" r="9" fill="${NAVY}"/>${t(9, 13, n, { a: 'middle', size: 10, w: 700, fill: '#fff', mono: true })}${t(26, 9, name, { size: 11, w: 700 })}${t(26, 23, d, { size: 9.5, fill: MUTE })}</g>`).join('');
  return svg(760, 300, `${body}<g transform="translate(440 46)">${legend}</g>`, 'Peta komponen tas konseptual: outer, lining, zipper dan hardware, webbing, reinforcement, label dan packaging');
}

/** VIS-CH04-10 · point of measure + illustrative tolerance band (42 cm ±0,5). */
export function measure({ target = 42, tol = 0.5, samples = [[42.3, 'Sample A'], [42.8, 'Sample B']] } = {}) {
  const lo = target - tol, hi = target + tol;
  const x0 = 360, x1 = 740, vmin = target - 1.5, vmax = target + 1.5;
  const X = (v) => x0 + ((v - vmin) / (vmax - vmin)) * (x1 - x0);
  const fmt = (v) => v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const ticks = []; for (let v = vmin; v <= vmax + 1e-9; v += 0.5) ticks.push(v);
  const body = `
  <rect x="0" y="0" width="760" height="250" fill="${PAPER}"/>
  <rect x="70" y="50" width="170" height="160" rx="12" fill="#E3E6EB" stroke="${NAVY}" stroke-width="1.6"/>
  <line x1="82" y1="66" x2="228" y2="66" stroke="${NAVY}" stroke-width="2.2" stroke-dasharray="3 2"/>
  <line x1="40" y1="50" x2="40" y2="210" stroke="${OR}" stroke-width="2"/><line x1="32" y1="50" x2="48" y2="50" stroke="${OR}" stroke-width="2"/><line x1="32" y1="210" x2="48" y2="210" stroke="${OR}" stroke-width="2"/>
  ${t(28, 136, 'H', { a: 'end', w: 700, fill: OR, mono: true })}
  <line x1="70" y1="228" x2="240" y2="228" stroke="${MUTE}" stroke-width="1" stroke-dasharray="4 3"/>${t(155, 244, 'W · titik ukur ___', { a: 'middle', size: 10, fill: MUTE })}
  ${t(155, 34, 'Titik ukur H: tepi atas → dasar, tas kosong, di permukaan datar', { a: 'middle', size: 9.5, fill: MUTE })}
  <rect x="${X(lo)}" y="96" width="${X(hi) - X(lo)}" height="40" fill="${NAVY}" opacity=".10"/>
  <line x1="${x0}" y1="136" x2="${x1}" y2="136" stroke="${INK}"/>
  ${ticks.map((v) => `<line x1="${X(v)}" y1="136" x2="${X(v)}" y2="142" stroke="${INK}"/>${t(X(v), 156, fmt(v), { a: 'middle', size: 10, mono: true })}`).join('')}
  <line x1="${X(target)}" y1="90" x2="${X(target)}" y2="136" stroke="${NAVY}" stroke-width="2"/>${t(X(target), 82, `target ${fmt(target)} cm`, { a: 'middle', size: 10, w: 700, fill: NAVY })}
  ${t(X(lo) - 6, 112, `rentang ${fmt(lo)}–${fmt(hi)}`, { a: 'end', size: 10, fill: NAVY })}
  ${samples.map(([v, l], i) => { const ok = v >= lo - 1e-9 && v <= hi + 1e-9; return `<circle cx="${X(v)}" cy="136" r="7" fill="${ok ? NAVY : OR}" stroke="#fff" stroke-width="2"/>${t(X(v), 182 + i * 18, `${l} ${fmt(v)} cm · ${ok ? 'MEMENUHI' : 'TIDAK MEMENUHI'}`, { a: 'middle', size: 10, w: 700, fill: ok ? NAVY : OR })}`; }).join('')}
  ${t(x0, 236, 'Toleransi ±' + fmt(tol) + ' cm hanya ilustrasi. Tetapkan sesuai fungsi dan proses.', { size: 9.5, fill: MUTE, mono: true })}`;
  return svg(760, 250, body, `Diagram titik ukur tinggi tas dan rentang toleransi ilustratif ${fmt(lo)} sampai ${fmt(hi)} cm. ${samples.map(([v, l]) => `${l} ${fmt(v)} cm`).join(', ')}`);
}

/** VIS-CH05-07 / VIS-CH04-13 · CASE-B cash balance over 30 days (step line), optional variant. */
export function caseBEvents(B, sold, { extraSetup = 0, fixedEarly = false } = {}) {
  const ev = [
    { day: 0, amount: -(B.setup + extraSetup) }, { day: 1, amount: -(B.qty * B.product) / 2 }, { day: 15, amount: -(B.qty * B.product) / 2 },
    { day: 20, amount: -sold * B.selling }];
  const rec = { day: 27, amount: sold * B.price }, fx = { day: 30, amount: -B.fixed };
  return fixedEarly ? [...ev, { ...fx, day: 25 }, rec] : [...ev, rec, fx];
}
export function cashTimeline(sim, { variant = null, reserve = 0 } = {}) {
  const B = sim.cases.find((c) => c.id === 'CASE-B');
  const ev = (sold, extraSetup = 0) => caseBEvents(B, sold, { extraSetup });
  const base = C.cashLedger(B.capital, ev(60), { reserve });
  const alt = variant === 'revision' ? C.cashLedger(B.capital, ev(60, sim.module_fixtures.SIM08.revision_extra))
    : variant === 'fixedEarly' ? C.cashLedger(B.capital, caseBEvents(B, 60, { fixedEarly: true }), { reserve }) : null;
  const W = 760, H = 300, L = 64, R = 30, T = 24, Bm = 48;
  const vmax = 21e6, vmin = -3e6;
  const X = (d) => L + (d / 30) * (W - L - R), Y = (v) => T + ((vmax - v) / (vmax - vmin)) * (H - T - Bm);
  const path = (lg) => { let d = `M${X(0)} ${Y(lg.opening)}`; lg.rows.forEach((r) => { d += ` H${X(r.day)} V${Y(r.balance)}`; }); return d + ` H${X(30)}`; };
  const grid = [-2e6, 0, 5e6, 10e6, 15e6, 20e6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? INK : LINE}" stroke-width="${v === 0 ? 1.2 : 0.7}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const days = [0, 1, 15, 20, ...(variant === 'fixedEarly' ? [25] : []), 27, 30].map((d) => `<line x1="${X(d)}" x2="${X(d)}" y1="${H - Bm}" y2="${H - Bm + 5}" stroke="${INK}"/>${t(X(d), H - Bm + 18, 'H' + d, { a: 'middle', size: 9.5, mono: true })}`).join('');
  const lbl = ['Setup', 'DP 50%', 'Pelunasan', 'Biaya jual', 'Settlement', 'Biaya tetap'];
  const minI = base.minAt;
  const body = `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${days}
  <path d="${path(base)}" fill="none" stroke="${NAVY}" stroke-width="2.4"/>
  ${alt ? `<path d="${path(alt)}" fill="none" stroke="${OR}" stroke-width="2" stroke-dasharray="5 3"/>` : ''}
  ${base.rows.map((r, i) => { const up = r.amount > 0, last = i === base.rows.length - 1; return t(X(ev(60)[i].day) + (last ? -4 : 4), Y(r.balance) + (up || i === 0 || i === 2 || i === 3 ? -6 : 14), lbl[i], { size: 9, fill: MUTE, a: last ? 'end' : 'start' }); }).join('')}
  <circle cx="${X(20)}" cy="${Y(base.min)}" r="5" fill="${NAVY}"/>${t(X(20) - 8, Y(base.min) - 8, `terendah ${rpShort(base.min)}`, { a: 'end', size: 10, w: 700, fill: NAVY })}
  ${alt ? `<circle cx="${X(alt.rows[alt.minAt].day)}" cy="${Y(alt.min)}" r="5" fill="${OR}"/>${variant === 'revision' ? t(X(alt.rows[alt.minAt].day) + 8, Y(alt.min) + 16, `+ revisi: ${rpShort(alt.min)}`, { size: 10, w: 700, fill: OR }) : t(X(alt.rows[alt.minAt].day) - 10, Y(alt.min) + 16, `biaya tetap duluan: ${rpShort(alt.min)}`, { a: 'end', size: 10, w: 700, fill: OR })}` : ''}
  ${reserve ? `<line x1="${L}" x2="${W - R}" y1="${Y(reserve)}" y2="${Y(reserve)}" stroke="${OR}" stroke-width="1.2" stroke-dasharray="6 4"/>${t(W - R - 4, Y(reserve) - 5, `reserve contoh ${rpShort(reserve)} · gap ${rpShort(base.gapToReserve)}`, { a: 'end', size: 9.5, w: 700, fill: OR, mono: true })}` : ''}
  ${t(L, H - 8, 'Saldo kas CASE-B, 60 unit terjual · jadwal ilustratif · BUSINESS SIMULATION', { size: 9, mono: true, fill: MUTE })}`;
  void minI;
  return svg(W, H, body, `Saldo kas CASE-B selama 30 hari. Saldo terendah ${rpShort(base.min)} di hari 20 sebelum settlement${alt ? `; ${variant === 'revision' ? 'dengan tambahan revisi' : 'kalau biaya tetap dibayar sebelum settlement'} ${rpShort(alt.min)}` : ''}${reserve ? `; reserve contoh ${rpShort(reserve)}, gap terhadap reserve ${rpShort(base.gapToReserve)}` : ''}. Saldo akhir ${rpShort(base.end)}.`);
}

/** VIS-CH05-09 · conceptual 30-day dependency schedule (usulan, bukan benchmark). */
export function gantt() {
  const rows = [['Sourcing material', 1, 7], ['Review sample', 5, 9], ['Pilot (setelah approval)', 10, 12], ['Produksi (setelah CF05)', 13, 24], ['QC & rework', 23, 27], ['Packaging', 27, 29], ['Handoff', 30, 30]];
  const W = 760, L = 190, R = 20, rowH = 26, T = 30, H = T + rows.length * rowH + 30;
  const X = (d) => L + ((d - 1) / 30) * (W - L - R);
  const grid = [1, 5, 10, 15, 20, 25, 30].map((d) => `<line x1="${X(d)}" x2="${X(d)}" y1="${T - 6}" y2="${H - 26}" stroke="${LINE}" stroke-width=".7"/>${t(X(d), T - 10, 'H' + d, { a: 'middle', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const bars = rows.map(([n, a, b], i) => { const y = T + i * rowH; const hot = /Produksi/.test(n); return `${t(L - 10, y + 17, n, { a: 'end', size: 10.5, w: hot ? 700 : 400 })}<rect x="${X(a)}" y="${y + 5}" width="${Math.max(X(b + 1) - X(a), 8)}" height="16" rx="3" fill="${hot ? OR : NAVY}" opacity="${hot ? 1 : 0.85}"/>`; }).join('');
  const gate = `<line x1="${X(13)}" x2="${X(13)}" y1="${T - 2}" y2="${H - 26}" stroke="${OR}" stroke-width="1.6" stroke-dasharray="4 3"/>${t(X(13) + 4, H - 12, 'GATE CF05 · tidak ada bulk sebelum ini', { size: 9.5, w: 700, fill: OR, mono: true })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${bars}${gate}`, 'Jadwal konseptual 30 hari: sourcing hari 1–7, review sample 5–9, pilot 10–12, produksi 13–24 setelah gate CF05, QC 23–27, packaging 27–29, handoff hari 30. Usulan, bukan benchmark.');
}

/** VIS-CH05-12 · disposition of one received lot (independent example). */
export function disposition({ received = 100, accepted = 92, rework = 5, rejected = 3 } = {}) {
  const W = 760, H = 120, L = 20, R = 20, w = W - L - R;
  const segs = [['Accepted', accepted, NAVY], ['Quarantine / rework', rework, '#8A93A3'], ['Rejected', rejected, OR]];
  let x = L;
  const bars = segs.map(([n, v, c]) => { const ww = (v / received) * w; const s = `<rect x="${x}" y="28" width="${ww}" height="30" fill="${c}"/>`; x += ww; return s; }).join('');
  const legend = segs.map(([n, v, c], i) => `<g transform="translate(${L + i * 230} 74)"><rect width="12" height="12" fill="${c}"/>${t(18, 10.5, `${n} · ${v}`, { size: 11, w: 700, fill: i === 2 ? OR : INK })}</g>`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${t(L, 18, `${received} unit diterima`, { size: 10.5, w: 700 })}${bars}${legend}${t(L, 112, 'Hanya accepted yang siap jual. Unit rework dicatat ulang tanpa hitung ganda.', { size: 9.5, fill: MUTE, mono: true })}`, `Disposisi lot: ${received} diterima, ${accepted} accepted, ${rework} quarantine atau rework, ${rejected} rejected.`);
}

/** VIS-CH07-093 · CASE-A capital allocation (goods / fixed / selling budget / reserve). */
export function allocation(sim) {
  const A = sim.cases.find((c) => c.id === 'CASE-A');
  const goods = A.qty * A.product, sell = A.qty * A.selling, reserve = A.capital - goods - A.fixed - sell;
  const segs = [[`Barang ${A.qty} unit`, goods, NAVY], ['Biaya tetap', A.fixed, '#46546A'], ['Budget biaya jual (maks.)', sell, '#8A93A3'], ['Reserve', reserve, OR]];
  const W = 760, H = 128, L = 20, R = 20, w = W - L - R; let x = L;
  const bars = segs.map(([, v, c]) => { const ww = (v / A.capital) * w; const r = `<rect x="${x}" y="28" width="${ww}" height="34" fill="${c}"/>`; x += ww; return r; }).join('');
  const legend = segs.map(([n, v, c], i) => `<g transform="translate(${L + i * 182} 80)"><rect width="12" height="12" fill="${c}"/>${t(18, 10.5, n, { size: 10.5, w: 700 })}${t(18, 26, rpShort(v), { size: 10.5, mono: true, fill: i === 3 ? OR : INK })}</g>`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${t(L, 18, `Modal CASE-A ${rpShort(A.capital)}`, { size: 10.5, w: 700 })}${bars}${legend}`,
    `Alokasi modal CASE-A ${rpShort(A.capital)}: barang ${rpShort(goods)}, biaya tetap ${rpShort(A.fixed)}, budget biaya jual maksimum ${rpShort(sell)}, reserve ${rpShort(reserve)}.`);
}

/** VIS-CH07-099 · CASE-C owner draw waterfall (variation, illustrative reserve). */
export function ownerDraw(sim, { restock = sim.module_fixtures.SIM24.goods_cost, draw = 3000000, reserve = 5000000 } = {}) {
  const Cc = sim.cases.find((c) => c.id === 'CASE-C');
  const start = Cc.scenarios[1].closing_cash, end = start - restock - draw;
  const W = 760, H = 250, L = 70, R = 20, T = 20, Bm = 40, vmax = 45e6;
  const Y = (v) => T + ((vmax - v) / vmax) * (H - T - Bm), bw = 120, gap = (W - L - R - 4 * bw) / 3, X = (i) => L + i * (bw + gap);
  const cols = [['Kas akhir', 0, start, NAVY], ['Pengadaan', start - restock, start, '#8A93A3'], ['Penarikan owner', end, start - restock, OR], ['Sisa kas', 0, end, NAVY]];
  const grid = [0, 10e6, 20e6, 30e6, 40e6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? LINE : INK}" stroke-width="${v ? 0.7 : 1.2}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const bars = cols.map(([n, lo, hi, c], i) => `<rect x="${X(i)}" y="${Y(hi)}" width="${bw}" height="${Y(lo) - Y(hi)}" fill="${c}"/>${t(X(i) + bw / 2, Y(hi) - 6, (i === 1 || i === 2 ? '−' : '') + rpShort(hi - lo), { a: 'middle', size: 10.5, w: 700 })}${t(X(i) + bw / 2, H - Bm + 16, n, { a: 'middle', size: 10 })}`).join('');
  const res = `<line x1="${L}" x2="${W - R}" y1="${Y(reserve)}" y2="${Y(reserve)}" stroke="${OR}" stroke-width="1.2" stroke-dasharray="6 4"/>${t(W - R - 4, Y(reserve) - 5, `reserve ilustratif ${rpShort(reserve)}`, { a: 'end', size: 9.5, w: 700, fill: OR, mono: true })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${bars}${res}${t(L, H - 6, 'CASE-C variasi · sebelum kewajiban, pajak dan biaya operasi berikutnya', { size: 9, mono: true, fill: MUTE })}`,
    `Kas akhir CASE-C ${rpShort(start)}, dikurangi pengadaan ${rpShort(restock)} dan penarikan owner ${rpShort(draw)}, sisa ${rpShort(end)} sebelum kewajiban lain. Reserve ilustratif ${rpShort(reserve)}.`);
}

/** VIS-CH08-108 · CASE-B minimum cash before settlement for 30 / 60 / 90 sold, vs zero and an illustrative reserve. */
export function scenarioGap(sim, { reserve = 2000000 } = {}) {
  const B = sim.cases.find((c) => c.id === 'CASE-B');
  const rows = B.scenarios.map((s) => ({ sold: s.sold, lg: C.cashLedger(B.capital, caseBEvents(B, s.sold), { reserve }) }));
  const W = 760, H = 250, L = 70, R = 20, T = 24, Bm = 40, vmax = 2.5e6, vmin = -2e6;
  const Y = (v) => T + ((vmax - v) / (vmax - vmin)) * (H - T - Bm), bw = 130, gap = (W - L - R - 3 * bw) / 2, X = (i) => L + i * (bw + gap);
  const grid = [-2e6, -1e6, 0, 1e6, 2e6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? LINE : INK}" stroke-width="${v ? 0.7 : 1.2}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const nm = ['Konservatif', 'Base', 'Upside'];
  const bars = rows.map(({ sold, lg }, i) => { const v = lg.min, neg = v < 0; return `<rect x="${X(i)}" y="${Y(Math.max(v, 0))}" width="${bw}" height="${Math.abs(Y(v) - Y(0))}" fill="${neg ? OR : NAVY}"/>${t(X(i) + bw / 2, neg ? Y(v) + 16 : Y(v) - 6, rpShort(v), { a: 'middle', size: 11, w: 700, fill: neg ? OR : NAVY })}${t(X(i) + bw / 2, H - Bm + 16, `${nm[i]} · ${sold} terjual`, { a: 'middle', size: 10 })}`; }).join('');
  const res = `<line x1="${L}" x2="${W - R}" y1="${Y(reserve)}" y2="${Y(reserve)}" stroke="${OR}" stroke-width="1.2" stroke-dasharray="6 4"/>${t(W - R - 4, Y(reserve) - 5, `reserve ilustratif ${rpShort(reserve)}`, { a: 'end', size: 9.5, w: 700, fill: OR, mono: true })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${bars}${res}${t(L, H - 6, 'Saldo terendah sebelum settlement · CASE-B · timing sama untuk ketiga skenario', { size: 9, mono: true, fill: MUTE })}`,
    `Saldo kas terendah sebelum settlement CASE-B: ${rows.map(({ sold, lg }) => `${sold} terjual ${rpShort(lg.min)}`).join(', ')}. Reserve ilustratif ${rpShort(reserve)}.`);
}

/** VIS-CH09-10 · CASE-A test batch: sold vs unsold for 8 / 12 / 20, break-even marker. */
export function testBatch(sim) {
  const A = sim.cases.find((c) => c.id === 'CASE-A');
  const W = 760, H = 190, L = 150, R = 30, T = 30, rowH = 40, w = W - L - R;
  const X = (u) => L + (u / A.qty) * w;
  const ticks = [0, 5, 10, 15, 20].map((u) => `<line x1="${X(u)}" x2="${X(u)}" y1="${T - 4}" y2="${T + 3 * rowH}" stroke="${LINE}" stroke-width=".7"/>${t(X(u), T - 10, u + ' unit', { a: 'middle', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const rows = A.scenarios.map((s, i) => { const y = T + i * rowH + 6; const loss = s.operating_profit < 0;
    return `${t(L - 10, y + 13, `${s.sold} terjual`, { a: 'end', size: 11, w: 700 })}${t(L - 10, y + 26, `laba ${rpShort(s.operating_profit)}`, { a: 'end', size: 9.5, mono: true, fill: loss ? OR : NAVY })}
    <rect x="${X(0)}" y="${y}" width="${X(s.sold) - X(0)}" height="24" fill="${NAVY}"/>${s.unsold ? `<rect x="${X(s.sold)}" y="${y}" width="${X(A.qty) - X(s.sold)}" height="24" fill="#fff" stroke="${MUTE}" stroke-dasharray="3 2"/>${t(X(A.qty) - 8, y + 16, `sisa ${s.unsold} · ${rpShort(s.inventory_value)}`, { a: 'end', size: 9.5, mono: true, fill: MUTE })}` : ''}`; }).join('');
  const be = A.derived.break_even;
  const mark = `<line x1="${X(be)}" x2="${X(be)}" y1="${T - 2}" y2="${T + 3 * rowH + 4}" stroke="${OR}" stroke-width="1.6" stroke-dasharray="5 3"/>${t(X(be) + 5, T + 3 * rowH + 16, `break-even ${be} unit`, { size: 10, w: 700, fill: OR, mono: true })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${ticks}${rows}${mark}${t(L, H - 6, 'CASE-A · batch uji 20 unit · stok tersisa dinilai biaya, bukan laba', { size: 9, mono: true, fill: MUTE })}`,
    `Batch uji CASE-A ${A.qty} unit: ${A.scenarios.map((s) => `${s.sold} terjual, sisa ${s.unsold} unit senilai ${rpShort(s.inventory_value)}, laba ${rpShort(s.operating_profit)}`).join('; ')}. Break-even ${be} unit.`);
}

/** VIS-CH10-04 · six-stage sales system, non-linear (conceptual). */
export function salesSystem() {
  const st = [['ATTENTION', 'reach, impressions'], ['INTEREST', 'klik, visit'], ['OFFER', 'pertanyaan, respons'], ['CONVERSION', 'order dibayar'], ['FULFILLMENT', 'terkirim, retur'], ['RETENTION', 'repeat, feedback']];
  const W = 760, H = 210, L = 14, bw = 110, gap = (W - 2 * L - 6 * bw) / 5, y = 64, X = (i) => L + i * (bw + gap);
  const boxes = st.map(([n, m], i) => `<rect x="${X(i)}" y="${y}" width="${bw}" height="54" rx="6" fill="${i === 3 ? NAVY : '#fff'}" stroke="${NAVY}" stroke-width="1.4"/>${t(X(i) + bw / 2, y + 23, n, { a: 'middle', size: 10.5, w: 700, fill: i === 3 ? '#fff' : NAVY, ls: '.04em' })}${t(X(i) + bw / 2, y + 40, m, { a: 'middle', size: 9, fill: i === 3 ? '#E3E6EB' : MUTE })}${t(X(i) + bw / 2, y - 10, String(i + 1).padStart(2, '0'), { a: 'middle', size: 10, w: 700, fill: OR, mono: true })}`).join('');
  const arr = st.slice(0, 5).map((_, i) => `<line x1="${X(i) + bw + 3}" y1="${y + 27}" x2="${X(i + 1) - 5}" y2="${y + 27}" stroke="${INK}" stroke-width="1.2" marker-end="url(#ah)"/>`).join('');
  const loop = (a, b, dy, label) => { const xa = X(a) + bw / 2, xb = X(b) + bw / 2, yy = y + 54 + dy; return `<path d="M${xa} ${y + 56} V${yy} H${xb} V${y + 60}" fill="none" stroke="${OR}" stroke-width="1.3" stroke-dasharray="5 3" marker-end="url(#ao)"/>${t((xa + xb) / 2, yy - 5, label, { a: 'middle', size: 9.5, w: 700, fill: OR })}`; };
  const defs = `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${INK}"/></marker><marker id="ao" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${OR}"/></marker></defs>`;
  return svg(W, H, `${defs}<rect width="${W}" height="${H}" fill="#fff"/>${boxes}${arr}${loop(5, 3, 34, 'beli ulang tanpa iklan')}${loop(2, 1, 22, 'kembali menimbang')}${loop(5, 0, 62, 'rekomendasi membawa customer baru')}${t(L, 20, 'PETA KERJA, BUKAN JALUR LURUS · satu indikator dan satu tindakan per tahap', { size: 9.5, mono: true, fill: MUTE, ls: '.04em' })}`,
    'Enam tahap sistem penjualan: attention, interest, offer, conversion, fulfillment, retention. Tidak selalu linear: customer bisa beli ulang tanpa iklan, kembali menimbang, atau datang lewat rekomendasi.');
}

const adFix = (sim) => { const f = sim.module_fixtures.SIM23; return { f, prod: 100000, non: f.price - 100000 - f.contribution_before_ads_per_unit }; };

/** VIS-CH10-13a · SIM23 waterfall: revenue → product → non-ad selling → ads → contribution after ads → fixed (variation). */
export function adWaterfall(sim, { fixed = 600000 } = {}) {
  const { f, prod, non } = adFix(sim); const n = f.units;
  const rev = n * f.price, steps = [['Pendapatan', 0, rev, NAVY], ['Biaya produk', rev - n * prod, rev, '#8A93A3'], ['Biaya jual non-ads', rev - n * prod - n * non, rev - n * prod, '#8A93A3'], ['Belanja iklan', rev - n * prod - n * non - f.ad_spend, rev - n * prod - n * non, OR]];
  const after = rev - n * prod - n * non - f.ad_spend; steps.push(['Kontribusi setelah ads', 0, after, NAVY], ['Biaya tetap (variasi)', after - fixed, after, '#46546A'], ['Hasil operasional', Math.min(0, after - fixed), Math.max(0, after - fixed), after - fixed < 0 ? OR : NAVY]);
  const W = 760, H = 250, L = 64, R = 14, T = 22, Bm = 46, vmax = 3.2e6, vmin = -0.4e6;
  const Y = (v) => T + ((vmax - v) / (vmax - vmin)) * (H - T - Bm), bw = 76, gap = (W - L - R - steps.length * bw) / (steps.length - 1), X = (i) => L + i * (bw + gap);
  const grid = [0, 1e6, 2e6, 3e6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? LINE : INK}" stroke-width="${v ? 0.7 : 1.2}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const bars = steps.map(([nm, lo, hi, c], i) => { const val = i === 6 ? after - fixed : (i === 0 || i === 4 ? hi : -(hi - lo)); const words = nm.split(' '); const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    return `<rect x="${X(i)}" y="${Y(hi)}" width="${bw}" height="${Math.max(Y(lo) - Y(hi), 1.5)}" fill="${c}"/>${t(X(i) + bw / 2, (val < 0 && i === 6) ? Y(lo) + 14 : Y(hi) - 6, rpShort(val), { a: 'middle', size: 10, w: 700, fill: val < 0 && (i === 6 || i === 3) ? OR : INK })}${t(X(i) + bw / 2, H - Bm + 15, l1, { a: 'middle', size: 9.5 })}${t(X(i) + bw / 2, H - Bm + 27, l2, { a: 'middle', size: 9.5 })}`; }).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${bars}${t(L, H - 4, `SIM23 · contoh independen · ${n} order × 1 unit · sebelum pajak`, { size: 9, mono: true, fill: MUTE })}`,
    `SIM23: pendapatan ${rpShort(rev)}, dikurangi biaya produk ${rpShort(n * prod)}, biaya jual non-ads ${rpShort(n * non)} dan iklan ${rpShort(f.ad_spend)}, kontribusi setelah ads ${rpShort(after)}. Dengan biaya tetap variasi ${rpShort(fixed)}, hasil operasional ${rpShort(after - fixed)}.`);
}

/** VIS-CH10-13b · SIM23 contribution after ads at 0 / 5 / 15 / 25 orders, with break-even orders. */
export function adScenarios(sim, { orders = [0, 5, 15, 25] } = {}) {
  const { f } = adFix(sim);
  const rows = orders.map((o) => ({ o, r: C.adEconomics({ adSpend: f.ad_spend, orders: o, units: o, price: f.price, contributionPerUnit: f.contribution_before_ads_per_unit }) }));
  const be = rows[0].r.breakEvenOrders;
  const W = 760, H = 210, L = 64, R = 20, T = 22, Bm = 40, vmax = 1.4e6, vmin = -0.8e6;
  const Y = (v) => T + ((vmax - v) / (vmax - vmin)) * (H - T - Bm), bw = 110, gap = (W - L - R - rows.length * bw) / (rows.length - 1), X = (i) => L + i * (bw + gap);
  const grid = [-0.5e6, 0, 0.5e6, 1e6].map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? LINE : INK}" stroke-width="${v ? 0.7 : 1.2}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const bars = rows.map(({ o, r }, i) => { const v = r.contributionAfterAds, neg = v < 0; return `<rect x="${X(i)}" y="${Y(Math.max(v, 0))}" width="${bw}" height="${Math.abs(Y(v) - Y(0))}" fill="${neg ? OR : NAVY}"/>${t(X(i) + bw / 2, neg ? Y(v) + 14 : Y(v) - 6, rpShort(v), { a: 'middle', size: 10.5, w: 700, fill: neg ? OR : NAVY })}${t(X(i) + bw / 2, H - Bm + 16, `${o} order · ROAS ${r.roas == null ? 'N/A' : r.roas.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + 'x'}`, { a: 'middle', size: 10 })}`; }).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid}${bars}${t(L, H - 6, `Kontribusi setelah ads · belanja iklan ${rpShort(f.ad_spend)} tetap terjadi · ${be} order baru menutup iklan`, { size: 9, mono: true, fill: MUTE })}`,
    `Kontribusi setelah ads SIM23: ${rows.map(({ o, r }) => `${o} order ${rpShort(r.contributionAfterAds)}`).join(', ')}. Minimal ${be} order untuk menutup belanja iklan, belum termasuk biaya tetap.`);
}

/** VIS-CH10-14 · CASE-A acquisition ceiling at target 88 units. */
export function acqCeiling(sim, { compare = [10000, 30000] } = {}) {
  const A = sim.cases.find((c) => c.id === 'CASE-A');
  const before = A.price - A.product - (A.selling - A.selling_breakdown.acquisition), need = (A.target + A.fixed) / A.derived.target_units, ceil = before - need;
  const W = 760, H = 200, L = 210, R = 24, w = W - L - R, X = (v) => L + (v / before) * w;
  const f2 = (v) => 'Rp' + v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const top = `${t(L - 10, 46, 'Kontribusi sebelum akuisisi', { a: 'end', size: 10.5, w: 700 })}${t(L - 10, 60, f2(before) + ' per order', { a: 'end', size: 9.5, mono: true, fill: MUTE })}
  <rect x="${X(0)}" y="34" width="${X(need) - X(0)}" height="28" fill="${NAVY}"/>${t((X(0) + X(need)) / 2, 52, `untuk biaya tetap + target laba: ${f2(Math.round(need * 100) / 100)}`, { a: 'middle', size: 10, w: 700, fill: '#fff' })}
  <rect x="${X(need)}" y="34" width="${X(before) - X(need)}" height="28" fill="${OR}"/>${t(X(before) - 4, 26, `ceiling ${f2(Math.round(ceil * 100) / 100)}`, { a: 'end', size: 10, w: 700, fill: OR })}`;
  const cmp = compare.map((v, i) => { const y = 96 + i * 40, ok = v <= ceil + 1e-9; return `${t(L - 10, y + 15, `Akuisisi ${f2(v)}/order`, { a: 'end', size: 10.5, w: 700 })}<rect x="${X(before - v)}" y="${y}" width="${X(before) - X(before - v)}" height="22" fill="${ok ? NAVY : OR}" opacity="${ok ? 0.85 : 1}"/>${t(Math.min(X(before - v), X(need)) - 8, y + 15, ok ? 'di bawah ceiling · target masih bisa' : 'melewati ceiling · target tidak tercapai', { a: 'end', size: 10, w: 700, fill: ok ? NAVY : OR })}`; }).join('');
  const line = `<line x1="${X(need)}" x2="${X(need)}" y1="30" y2="180" stroke="${OR}" stroke-width="1.2" stroke-dasharray="5 3"/>`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${line}${top}${cmp}${t(L, H - 6, `CASE-A · ${A.derived.target_units} order × 1 unit · biaya tetap ${rpShort(A.fixed)} · target laba ${rpShort(A.target)}`, { size: 9, mono: true, fill: MUTE })}`,
    `CASE-A: kontribusi sebelum akuisisi ${f2(before)} per order. ${f2(Math.round(need * 100) / 100)} dibutuhkan untuk biaya tetap dan target laba pada ${A.derived.target_units} order, jadi batas akuisisi ${f2(Math.round(ceil * 100) / 100)}. ${compare.map((v) => `Akuisisi ${f2(v)} ${v <= ceil ? 'di bawah' : 'melewati'} batas`).join('; ')}.`);
}

/** VIS-CH10-15 · funnel observation (independent example, not a benchmark). */
export function funnel({ imp = 10000, clicks = 100, visits = 80, orders = 4 } = {}) {
  const st = [['Impressions', imp], ['Clicks', clicks], ['Visits', visits], ['Paid orders', orders]];
  const rates = [['CTR', clicks / imp], ['visit/click', visits / clicks], ['order/visit', orders / visits]];
  const W = 760, H = 140, L = 14, bw = 128, gap = (W - 2 * L - 4 * bw) / 3, X = (i) => L + i * (bw + gap), y = 40;
  const pc = (v) => (v * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';
  const boxes = st.map(([n, v], i) => `<rect x="${X(i)}" y="${y}" width="${bw}" height="58" rx="6" fill="${i === 3 ? NAVY : '#fff'}" stroke="${NAVY}" stroke-width="1.4"/>${t(X(i) + bw / 2, y + 26, v.toLocaleString('id-ID'), { a: 'middle', size: 18, w: 700, mono: true, fill: i === 3 ? '#fff' : NAVY })}${t(X(i) + bw / 2, y + 45, n, { a: 'middle', size: 10, fill: i === 3 ? '#E3E6EB' : MUTE })}`).join('');
  const rr = rates.map(([n, v], i) => { const xm = X(i) + bw + gap / 2; return `<line x1="${X(i) + bw + 4}" x2="${X(i + 1) - 6}" y1="${y + 29}" y2="${y + 29}" stroke="${INK}" stroke-width="1.2" marker-end="url(#fh)"/>${t(xm, y + 20, pc(v), { a: 'middle', size: 11, w: 700, fill: OR, mono: true })}${t(xm, y + 46, n, { a: 'middle', size: 9, fill: MUTE })}`; }).join('');
  const defs = `<defs><marker id="fh" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="${INK}"/></marker></defs>`;
  return svg(W, H, `${defs}<rect width="${W}" height="${H}" fill="#fff"/>${t(L, 20, 'CONTOH INDEPENDEN · definisi dan periode sama · bukan benchmark', { size: 9.5, mono: true, fill: MUTE, ls: '.04em' })}${boxes}${rr}${t(L, H - 12, 'Setiap rasio hanya berlaku untuk definisi event dan periode yang sama.', { size: 9.5, fill: MUTE })}`,
    `Funnel contoh: ${imp} impressions, ${clicks} clicks (CTR ${pc(clicks / imp)}), ${visits} visits (${pc(visits / clicks)} dari klik), ${orders} order dibayar (${pc(orders / visits)} dari visit). Bukan benchmark.`);
}


/* ---------- Part V (CH11–CH12) ---------- */
const caseC = (sim) => sim.cases.find((c) => c.id === 'CASE-C');
const grid0 = (L, R, W, Y, vals) => vals.map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? LINE : INK}" stroke-width="${v ? 0.7 : 1.2}"/>${t(L - 6, Y(v) + 4, rpShort(v), { a: 'end', size: 9.5, mono: true, fill: MUTE })}`).join('');

/** VIS-CH11-02 · CASE-C selling cost 40k → 30k at 150 units: profit bridge. */
export function leverBridge(sim) {
  const Cc = caseC(sim), o = sim.standalone_examples.C_optimization;
  const before = o.baseline_profit, delta = o.improvement, after = o.current_profit;
  const W = 760, H = 200, L = 64, R = 20, T = 22, Bm = 40, vmax = 6e6;
  const Y = (v) => T + ((vmax - v) / vmax) * (H - T - Bm), bw = 150, gap = (W - L - R - 3 * bw) / 2, X = (i) => L + i * (bw + gap);
  const cols = [['Laba · biaya jual ' + rpShort(o.baseline_selling), 0, before, '#8A93A3', rpShort(before)], [`Biaya jual −${rpShort(o.baseline_selling - o.current_selling)} × ${o.units}`, before, after, OR, '+' + rpShort(delta)], ['Laba · biaya jual ' + rpShort(o.current_selling), 0, after, NAVY, rpShort(after)]];
  const bars = cols.map(([n, lo, hi, c, lab], i) => `<rect x="${X(i)}" y="${Y(hi)}" width="${bw}" height="${Y(lo) - Y(hi)}" fill="${c}"/>${t(X(i) + bw / 2, Y(hi) - 6, lab, { a: 'middle', size: 11, w: 700, fill: i === 1 ? OR : INK })}${t(X(i) + bw / 2, H - Bm + 16, n, { a: 'middle', size: 9.5 })}`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid0(L, R, W, Y, [0, 2e6, 4e6, 6e6])}${bars}${t(L, H - 6, `CASE-C · ${o.units} unit · harga dan biaya lain tetap · omzet tidak berubah`, { size: 9, mono: true, fill: MUTE })}`,
    `CASE-C pada ${o.units} unit: laba ${rpShort(before)} dengan biaya jual ${rpShort(o.baseline_selling)}, naik ${rpShort(delta)} menjadi ${rpShort(after)} saat biaya jual ${rpShort(o.current_selling)}. Omzet tidak berubah.`);
}

/** VIS-CH11-04 · bundle economics (independent example): price split into variable cost and contribution. */
export function bundle({ mP = 149000, mV = 109000, aP = 49000, aV = 25000, bP = 189000 } = {}) {
  const rows = [['Produk utama saja', mP, mV], ['Dua produk terpisah', mP + aP, mV + aV], ['Bundle', bP, mV + aV]];
  const W = 760, H = 190, L = 170, R = 110, T = 26, rowH = 46, w = W - L - R, max = 200000, X = (v) => L + (v / max) * w;
  const bars = rows.map(([n, p, v], i) => { const y = T + i * rowH; const c = p - v, hi = i === 2;
    return `${t(L - 10, y + 18, n, { a: 'end', size: 11, w: 700 })}${t(L - 10, y + 31, 'harga ' + rpShort(p), { a: 'end', size: 9.5, mono: true, fill: MUTE })}<rect x="${X(0)}" y="${y + 4}" width="${X(v) - X(0)}" height="26" fill="#C9CED6"/>${t(X(0) + 8, y + 21, 'biaya variabel ' + rpShort(v), { size: 9.5, mono: true })}<rect x="${X(v)}" y="${y + 4}" width="${X(p) - X(v)}" height="26" fill="${hi ? OR : NAVY}"/>${t(X(p) + 8, y + 21, 'kontribusi ' + rpShort(c), { size: 10.5, w: 700, fill: hi ? OR : NAVY })}`; }).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${bars}${t(L, H - 6, 'CONTOH INDEPENDEN · tanpa perubahan fee, pengiriman atau akuisisi', { size: 9, mono: true, fill: MUTE })}`,
    `Kontribusi per order: produk utama saja ${rpShort(mP - mV)}, dua produk terpisah ${rpShort(mP + aP - mV - aV)}, bundle ${rpShort(bP - mV - aV)}. Bundle menambah ${rpShort(bP - mV - aV - (mP - mV))} dibanding produk utama saja dan berkurang ${rpShort(mP + aP - bP)} dibanding dua produk terpisah.`);
}

/** VIS-CH11-05 · CASE-C inventory grid: 200 units, sold vs remaining. */
export function inventoryGrid(sim) {
  const Cc = caseC(sim), s = Cc.scenarios[1];
  const W = 760, H = 136, cols = 40, sz = 12, g = 3, L = 14, T = 30;
  let cells = '';
  for (let i = 0; i < Cc.qty; i++) { const x = L + (i % cols) * (sz + g), y = T + Math.floor(i / cols) * (sz + g); cells += i < s.sold ? `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${NAVY}"/>` : `<rect x="${x + .5}" y="${y + .5}" width="${sz - 1}" height="${sz - 1}" fill="#fff" stroke="${OR}"/>`; }
  const gx = L + cols * (sz + g) + 10;
  const leg = `${t(gx, T + 14, `${s.sold} terjual`, { size: 12, w: 700, fill: NAVY })}${t(gx, T + 30, `sell-through ${Math.round(s.sold / Cc.qty * 100)}%`, { size: 10, mono: true, fill: MUTE })}${t(gx, T + 56, `${s.unsold} tersisa`, { size: 12, w: 700, fill: OR })}${t(gx, T + 72, rpShort(s.inventory_value) + ' pada biaya', { size: 10, mono: true, fill: MUTE })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${t(L, 20, `CASE-C · STOK AWAL ${Cc.qty} UNIT, SUDAH DIBAYAR SEBELUM PERIODE`, { size: 9.5, mono: true, fill: MUTE, ls: '.04em' })}${cells}${leg}${t(L, H - 8, 'Nilai stok pada biaya bukan jaminan nilai jual atau kas yang kembali.', { size: 9.5, fill: MUTE })}`,
    `CASE-C: ${s.sold} dari ${Cc.qty} unit terjual (sell-through ${Math.round(s.sold / Cc.qty * 100)}%), ${s.unsold} unit tersisa senilai ${rpShort(s.inventory_value)} pada biaya.`);
}

/** VIS-CH11-09 · SIM24 restock scenarios: existing stock + indicative restock = demand + buffer; MOQ marker. */
export function restockScenarios(sim, { demands = [100, 150, 200], moq = 150 } = {}) {
  const f = sim.module_fixtures.SIM24, Cc = caseC(sim);
  const W = 760, H = 200, L = 150, R = 150, T = 28, rowH = 42, w = W - L - R, max = 240, X = (u) => L + (u / max) * w;
  const rows = demands.map((d, i) => { const r = C.restockNeed({ demand: d, safetyStock: f.safety_stock, remaining: f.remaining, inbound: f.inbound, unitCost: Cc.product }); const y = T + i * rowH, hi = d === f.demand;
    return `${t(L - 10, y + 15, `Forecast ${d}`, { a: 'end', size: 11, w: 700 })}${t(L - 10, y + 28, `+ buffer ${f.safety_stock}`, { a: 'end', size: 9.5, mono: true, fill: MUTE })}<rect x="${X(0)}" y="${y}" width="${X(f.remaining) - X(0)}" height="26" fill="#C9CED6"/>${t(X(0) + 6, y + 17, `stok ${f.remaining}`, { size: 9.5, mono: true })}<rect x="${X(f.remaining)}" y="${y}" width="${X(f.remaining + r.units) - X(f.remaining)}" height="26" fill="${hi ? NAVY : '#46546A'}"/>${t(X(f.remaining) + 8, y + 17, `restock ${r.units}`, { size: 10, w: 700, fill: '#fff' })}${t(W - R + 10, y + 17, rpShort(r.goodsCost), { size: 10.5, w: 700, mono: true, fill: hi ? NAVY : INK })}`; }).join('');
  const xm = X(f.remaining + moq), mline = `<line x1="${xm}" x2="${xm}" y1="${T - 8}" y2="${T + demands.length * rowH}" stroke="${OR}" stroke-width="1.4" stroke-dasharray="5 3"/>${t(xm, T - 12, `jika MOQ ${moq}`, { a: 'middle', size: 9.5, w: 700, fill: OR, mono: true })}`;
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${t(W - R + 10, T - 12, 'komitmen barang', { size: 9.5, mono: true, fill: MUTE })}${rows}${mline}${t(L, H - 6, `SIM24 · CASE-C · biaya ${rpShort(Cc.product)}/unit · inbound ${f.inbound} · indikatif, bukan persetujuan pembelian`, { size: 9, mono: true, fill: MUTE })}`,
    `Restock indikatif CASE-C dengan stok ${f.remaining} dan buffer ${f.safety_stock}: ${demands.map((d) => { const r = C.restockNeed({ demand: d, safetyStock: f.safety_stock, remaining: f.remaining, inbound: f.inbound, unitCost: Cc.product }); return `forecast ${d} → ${r.units} unit, ${rpShort(r.goodsCost)}`; }).join('; ')}. MOQ ${moq} melebihi kebutuhan ${f.suggested_units_before_validation} unit sebanyak ${moq - f.suggested_units_before_validation}.`);
}

/** VIS-CH11-12 · SIM25 scaling stress: profit vs units for base and stressed cost structures. */
export function scalingStress(sim, { sellUp = 10000, fixedUp = 1000000 } = {}) {
  const Cc = caseC(sim), c0 = Cc.price - Cc.product - Cc.selling, c1 = c0 - sellUp, f0 = Cc.fixed, f1 = f0 + fixedUp;
  const u0 = C.targetUnits(f0, Cc.target, c0), u1 = C.targetUnits(f1, Cc.target, c1);
  const W = 760, H = 250, L = 64, R = 24, T = 22, Bm = 42, umax = 300, vmax = 14e6, vmin = -6e6;
  const X = (u) => L + (u / umax) * (W - L - R), Y = (v) => T + ((vmax - v) / (vmax - vmin)) * (H - T - Bm);
  const line = (c, f, col, dash) => `<line x1="${X(0)}" y1="${Y(-f)}" x2="${X(umax)}" y2="${Y(umax * c - f)}" stroke="${col}" stroke-width="2.2"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
  const xt = [0, 50, 100, 150, 200, 250, 300].map((u) => `${t(X(u), H - Bm + 15, String(u), { a: 'middle', size: 9.5, mono: true, fill: MUTE })}`).join('');
  const tg = `<line x1="${L}" x2="${W - R}" y1="${Y(Cc.target)}" y2="${Y(Cc.target)}" stroke="${OR}" stroke-width="1" stroke-dasharray="4 3"/>${t(L + 6, Y(Cc.target) - 5, `target laba ${rpShort(Cc.target)}`, { size: 9.5, w: 700, fill: OR, mono: true })}`;
  const stock = `<line x1="${X(Cc.qty)}" x2="${X(Cc.qty)}" y1="${T}" y2="${H - Bm}" stroke="${MUTE}" stroke-width="1" stroke-dasharray="2 3"/>${t(X(Cc.qty) - 4, T + 10, `stok awal ${Cc.qty}`, { a: 'end', size: 9.5, mono: true, fill: MUTE })}`;
  const pt = (u, c, f, col, lab, dy) => `<circle cx="${X(u)}" cy="${Y(u * c - f)}" r="4" fill="${col}"/>${t(X(u) + 7, Y(u * c - f) + dy, lab, { size: 10, w: 700, fill: col })}`;
  const leg = `${t(W - R - 4, H - Bm - 30, `base: kontribusi ${rpShort(c0)}, tetap ${rpShort(f0)}`, { a: 'end', size: 9.5, w: 700, fill: NAVY })}${t(W - R - 4, H - Bm - 16, `stress: kontribusi ${rpShort(c1)}, tetap ${rpShort(f1)}`, { a: 'end', size: 9.5, w: 700, fill: '#46546A' })}`;
  const sc = Cc.scenarios.map((s) => `<circle cx="${X(s.sold)}" cy="${Y(s.operating_profit)}" r="3" fill="#fff" stroke="${NAVY}" stroke-width="1.4"/>`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${grid0(L, R, W, Y, [-5e6, 0, 5e6, 10e6])}${xt}${stock}${tg}${line(c0, f0, NAVY)}${line(c1, f1, '#46546A', true)}${sc}${pt(u0, c0, f0, NAVY, `${u0} unit`, 16)}${pt(u0, c1, f1, '#46546A', `${u0} unit: ${rpShort(u0 * c1 - f1)}`, 14)}${pt(u1, c1, f1, '#46546A', `${u1} unit`, 16)}${leg}${t(L, H - 6, 'SIM25 · CASE-C · unit terjual (sumbu bawah) · bukan prediksi efek scaling', { size: 9, mono: true, fill: MUTE })}`,
    `Laba CASE-C terhadap unit terjual. Struktur base (kontribusi ${rpShort(c0)}, tetap ${rpShort(f0)}) mencapai target ${rpShort(Cc.target)} di ${u0} unit. Stress (kontribusi ${rpShort(c1)}, tetap ${rpShort(f1)}) menghasilkan ${rpShort(u0 * c1 - f1)} di ${u0} unit dan butuh ${u1} unit. Stok awal ${Cc.qty} unit.`);
}

/** VIS-CH11-14 / VIS-CH12-11 · 90-day roadmap: 3 phases over 12 weeks + 6 review days, reviews on day 30/60/90. */
export function roadmap90() {
  const ph = [['DAYS 01–30', 'Establish & validate', 'audit baseline · uji asumsi · perbaiki costing & cash', 0, 30], ['DAYS 31–60', 'Optimize & improve', 'satu growth lever · bottleneck · ukur kontribusi', 30, 60], ['DAYS 61–90', 'Consolidate or scale', 'pertahankan yang terbukti · scale bila gate lolos', 60, 90]];
  const W = 760, H = 190, L = 14, R = 14, w = W - L - R, X = (d) => L + (d / 90) * w, y = 50;
  const bars = ph.map(([k, n, m, a, b], i) => `<rect x="${X(a) + 2}" y="${y}" width="${X(b) - X(a) - 4}" height="70" rx="6" fill="${i === 0 ? NAVY : '#fff'}" stroke="${NAVY}" stroke-width="1.4"/>${t(X(a) + 14, y + 20, k, { size: 10, w: 700, mono: true, fill: i === 0 ? OR : OR, ls: '.04em' })}${t(X(a) + 14, y + 40, n, { size: 13, w: 700, fill: i === 0 ? '#fff' : NAVY })}${t(X(a) + 14, y + 58, m, { size: 8.6, fill: i === 0 ? '#E3E6EB' : MUTE })}`).join('');
  let wk = '';
  for (let k = 0; k <= 12; k++) { const d = k * 7; wk += `<line x1="${X(d)}" x2="${X(d)}" y1="${y + 80}" y2="${y + 88}" stroke="${MUTE}" stroke-width=".8"/>${k < 12 ? t(X(d + 3.5), y + 100, 'W' + (k + 1), { a: 'middle', size: 8.5, mono: true, fill: MUTE }) : ''}`; }
  const rv = [30, 60, 90].map((d) => `<path d="M${X(d)} ${y - 4} l-6 -10 h12 z" fill="${OR}"/>${t(X(d), y - 18, `review hari ${d}`, { a: d === 90 ? 'end' : 'middle', size: 9.5, w: 700, fill: OR, mono: true })}`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${bars}${rv}<line x1="${X(0)}" x2="${X(90)}" y1="${y + 84}" y2="${y + 84}" stroke="${MUTE}" stroke-width=".8"/>${wk}${t(X(86), y + 100, '+6 hari', { a: 'middle', size: 8.5, mono: true, fill: MUTE })}${t(L, H - 6, '12 minggu penuh + 6 hari review akhir · minggu bisa melintasi batas fase', { size: 9, mono: true, fill: MUTE })}`,
    'Roadmap 90 hari: hari 1–30 establish & validate, 31–60 optimize & improve, 61–90 consolidate or scale. Review di hari 30, 60 dan 90. Dua belas minggu penuh ditambah enam hari review akhir.');
}

/** VIS-CH12-01 / VIS-CH12-12 · 14-day program map grouped by section; optional highlight of the current day(s). */
export function program14({ hi = [] } = {}) {
  const days = [['01', 'Baseline & goal'], ['02', 'Model bisnis'], ['03', 'Opportunity card'], ['04', 'Product direction'], ['05', 'Product brief'], ['06', 'Sourcing plan'], ['07', 'Cost sheet'], ['08', 'Pricing'], ['09', 'Income plan'], ['10', 'Cash plan'], ['11', 'Risk register'], ['12', 'Sales plan'], ['13', 'Decision memo'], ['14', '90-day roadmap']];
  const grp = [['KNOW', 0, 3], ['PRODUCT', 3, 6], ['NUMBERS', 6, 9], ['CASH & RISK', 9, 11], ['SALES & GATE', 11, 13], ['NEXT 90', 13, 14]];
  const W = 760, H = 170, L = 10, cw = (W - 2 * L) / 14, y = 48;
  const cells = days.map(([n, lab], i) => { const on = hi.includes(i + 1), gate = i === 12; const x = L + i * cw; const words = lab.split(' '); const a = words.slice(0, Math.ceil(words.length / 2)).join(' '), b = words.slice(Math.ceil(words.length / 2)).join(' ');
    return `<rect x="${x + 2}" y="${y}" width="${cw - 4}" height="78" rx="5" fill="${on ? NAVY : '#fff'}" stroke="${gate ? OR : NAVY}" stroke-width="${gate ? 2 : 1.2}"/>${t(x + cw / 2, y + 26, n, { a: 'middle', size: 17, w: 700, mono: true, fill: on ? '#fff' : (gate ? OR : NAVY) })}${t(x + cw / 2, y + 50, a, { a: 'middle', size: 8.4, fill: on ? '#fff' : INK })}${t(x + cw / 2, y + 62, b, { a: 'middle', size: 8.4, fill: on ? '#fff' : INK })}`; }).join('');
  const gl = grp.map(([n, a, b]) => `<line x1="${L + a * cw + 4}" x2="${L + b * cw - 4}" y1="${y - 10}" y2="${y - 10}" stroke="${OR}" stroke-width="2"/>${t(L + a * cw + 4, y - 16, n, { size: 9, w: 700, mono: true, fill: OR, ls: '.04em' })}`).join('');
  return svg(W, H, `<rect width="${W}" height="${H}" fill="#fff"/>${gl}${cells}${t(L + 2, H - 22, 'Hari 13 (garis oranye) adalah decision gate sebelum komitmen. Hari 12 adalah perencanaan penjualan, bukan kewajiban launching.', { size: 9.5, fill: MUTE })}${t(L + 2, H - 6, 'Status per hari: planned · in progress · documented · blocked. Selesai ≠ GO.', { size: 9, mono: true, fill: MUTE })}`,
    'Program 14 hari: hari 1 baseline, 2 model bisnis, 3 opportunity card, 4 product direction, 5 product brief, 6 sourcing, 7 cost sheet, 8 pricing, 9 income plan, 10 cash plan, 11 risk register, 12 rencana penjualan, 13 decision memo, 14 roadmap 90 hari.');
}

/** Uniform entry point for content blocks: { kind, opts }. */
export function diagram(sim, kind, opts = {}) {
  const f = { bagMap, measure, gantt, disposition }[kind];
  if (kind === 'cashTimeline') return cashTimeline(sim, opts);
  if (kind === 'allocation') return allocation(sim, opts);
  if (kind === 'ownerDraw') return ownerDraw(sim, opts);
  if (kind === 'scenarioGap') return scenarioGap(sim, opts);
  if (kind === 'testBatch') return testBatch(sim, opts);
  if (kind === 'salesSystem') return salesSystem(opts);
  if (kind === 'adWaterfall') return adWaterfall(sim, opts);
  if (kind === 'adScenarios') return adScenarios(sim, opts);
  if (kind === 'acqCeiling') return acqCeiling(sim, opts);
  if (kind === 'funnel') return funnel(opts);
  if (kind === 'leverBridge') return leverBridge(sim, opts);
  if (kind === 'bundle') return bundle(opts);
  if (kind === 'inventoryGrid') return inventoryGrid(sim, opts);
  if (kind === 'restockScenarios') return restockScenarios(sim, opts);
  if (kind === 'scalingStress') return scalingStress(sim, opts);
  if (kind === 'roadmap90') return roadmap90(opts);
  if (kind === 'program14') return program14(opts);
  if (!f) throw new Error(`unknown diagram ${kind}`);
  return f(opts);
}
