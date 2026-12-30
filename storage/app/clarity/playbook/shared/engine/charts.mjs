// CLARITY LAB — shared SVG chart generators (PDF + PWA).
// Rules (07 §9): axes + units, zero baseline for magnitude bars, direct labels,
// accessible <title>/<desc>, meaning never encoded in colour alone.
import * as C from './clarity-calc.mjs';
import { rp, rpShort, pct, num } from './format.mjs';

export const COLORS = {
  navy: '#0B192C', orange: '#F05423', black: '#111111', white: '#FFFFFF',
  orangeDeep: '#B83A12', navy70: '#3C4756', navy50: '#6B7480', navy30: '#A9AFB7', navy15: '#D5D8DC', navy08: '#E8EAEC', paper: '#F3F0E9',
};
const K = COLORS;
const FONT = "'JetBrains Mono', ui-monospace, monospace";
const FONT_D = "'Archivo', 'Inter', sans-serif";
let uid = 0;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function svg(w, h, title, desc, body, cls = 'cl-chart') {
  const id = 'c' + (++uid);
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="${id}t ${id}d" xmlns="http://www.w3.org/2000/svg" font-family="${FONT}">` +
    `<title id="${id}t">${esc(title)}</title><desc id="${id}d">${esc(desc)}</desc>${body}</svg>`;
}
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 11}" fill="${o.fill || K.navy}" text-anchor="${o.anchor || 'start'}" font-weight="${o.weight || 400}"${o.family ? ` font-family="${o.family}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
const r = (x, y, w, h, fill, o = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" ${o}/>`;
const l = (x1, y1, x2, y2, stroke = K.navy, sw = 1, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${o}/>`;
function niceTicks(max, n = 5) {
  const raw = max / n; const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw);
  const out = []; for (let v = 0; v <= max + 1e-9; v += step) out.push(v); return out;
}
const hatch = (id, color) => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${K.white}"/><line x1="0" y1="0" x2="0" y2="6" stroke="${color}" stroke-width="2"/></pattern>`;

/* 1 — Stacked unit cost: ready goods vs own development (SIM11) */
export function stackedCost(cases, { w = 640 } = {}) {
  const rows = cases.map((c) => ({ label: c.label, parts: Object.entries(c.parts), total: c.total }));
  const max = 180000, x0 = 104, x1 = w - 70, sx = (v) => x0 + (v / max) * (x1 - x0);
  const rowH = 40, legendRow = 15, colW = (w - x0) / 3;
  const pal = [K.navy, K.navy70, K.navy50, K.navy30, K.orange, '#F38B66', K.navy15, '#C9CDD2'];
  let y = 10, b = '', gridTop = 4;
  const blocks = rows.map((row) => { const lines = Math.ceil(row.parts.length / 3); const blk = { row, y, lines }; y += rowH + 10 + lines * legendRow + 16; return blk; });
  const axisY = y;
  niceTicks(max, 6).forEach((v) => { b += l(sx(v), gridTop, sx(v), axisY - 6, K.navy08, 0.8) + t(sx(v), axisY + 6, rpShort(v), { size: 9.5, anchor: 'middle', fill: K.navy50 }); });
  blocks.forEach(({ row, y: yy }, i) => {
    b += t(0, yy + 17, row.label.split('|')[0], { size: 12, weight: 700, family: FONT_D }) + t(0, yy + 32, row.label.split('|')[1] || '', { size: 9.5, fill: K.navy50 });
    let acc = 0;
    row.parts.forEach(([name, v], j) => {
      const fill = i === 0 ? [K.navy, K.navy50, K.navy30][j] : pal[j];
      const dark = [K.navy, K.navy70, K.navy50, K.orange].includes(fill);
      b += r(sx(acc), yy, sx(acc + v) - sx(acc), rowH, fill, `stroke="${K.white}" stroke-width="1.2"`);
      if (sx(acc + v) - sx(acc) > 14) b += t(sx(acc) + (sx(acc + v) - sx(acc)) / 2, yy + rowH / 2 + 4, j + 1, { size: 11, anchor: 'middle', weight: 700, fill: dark ? K.white : K.navy });
      const lx = x0 + (j % 3) * colW, ly = yy + rowH + 16 + Math.floor(j / 3) * legendRow;
      b += r(lx, ly - 9, 10, 10, fill) + t(lx + 15, ly, `${j + 1} ${name} ${rpShort(v)}`, { size: 9.5, fill: K.navy70 });
      acc += v;
    });
    b += t(sx(acc) + 7, yy + rowH / 2 + 5, rp(row.total), { size: 13, weight: 800, family: FONT_D });
  });
  b += l(x0, gridTop, x0, axisY - 6, K.navy, 1.2);
  const h = axisY + 14;
  return svg(w, h, 'Struktur biaya produk per unit, CASE-A vs CASE-B', rows.map((r0) => `${r0.label.replace('|', ' ')}: ${r0.parts.map(([n, v]) => `${n} ${rp(v)}`).join(', ')}; total ${rp(r0.total)}`).join('. '), b);
}

/* 2 — Overhead recovery (SIM12) */
export function overheadRecovery({ fixed, planned, sold, maxUnits = 140, w = 640, h = 300 }) {
  const alloc = fixed / planned; const x0 = 64, x1 = w - 24, y0 = h - 44, y1 = 22;
  const ymax = Math.max(fixed * 1.4, alloc * maxUnits);
  const sx = (u) => x0 + (u / maxUnits) * (x1 - x0), sy = (v) => y0 - (v / ymax) * (y0 - y1);
  let b = `<defs>${hatch('hz' + uid, K.orange)}</defs>`; const hz = 'hz' + uid;
  niceTicks(ymax, 5).forEach((v) => { b += l(x0, sy(v), x1, sy(v), K.navy08, 1) + t(x0 - 8, sy(v) + 3, rpShort(v), { size: 9, anchor: 'end', fill: K.navy50 }); });
  niceTicks(maxUnits, 7).forEach((u) => { b += t(sx(u), y0 + 16, num(u), { size: 9, anchor: 'middle', fill: K.navy50 }); });
  // gap area at "sold"
  b += `<polygon points="${sx(0)},${sy(0)} ${sx(sold)},${sy(alloc * sold)} ${sx(sold)},${sy(fixed)} ${sx(0)},${sy(fixed)}" fill="url(#${hz})" opacity=".35"/>`;
  b += l(x0, sy(fixed), x1, sy(fixed), K.navy, 2, 'stroke-dasharray="6 4"') + t(x0 + 6, sy(fixed) - 7, `Biaya tetap ${rp(fixed)}/bulan`, { size: 10.5, weight: 700 });
  b += l(sx(0), sy(0), sx(maxUnits), sy(alloc * maxUnits), K.orange, 3);
  b += t(sx(maxUnits) - 4, sy(alloc * maxUnits) + 16, `Overhead terpulihkan (${rp(alloc)} × unit)`, { size: 10, anchor: 'end', fill: K.orangeDeep, weight: 700 });
  b += l(sx(sold), sy(0), sx(sold), sy(fixed), K.navy, 1) + `<circle cx="${sx(sold)}" cy="${sy(alloc * sold)}" r="5" fill="${K.orange}" stroke="${K.white}" stroke-width="2"/>`;
  b += t(sx(sold) + 8, sy(alloc * sold) + 14, `${num(sold)} unit: ${rp(alloc * sold)}`, { size: 10, weight: 700 });
  if (sold < planned) b += t(sx(sold) + 8, sy((alloc * sold + fixed) / 2) + 4, `Belum terpulihkan ${rp(fixed - alloc * sold)}`, { size: 10, fill: K.orangeDeep, weight: 700 });
  else if (sold > planned) b += t(sx(sold) - 8, sy(alloc * sold) - 10, `Lebih terpulihkan ${rp(alloc * sold - fixed)}`, { size: 10, fill: K.orangeDeep, weight: 700, anchor: 'end' });
  b += `<circle cx="${sx(planned)}" cy="${sy(fixed)}" r="5" fill="${K.navy}" stroke="${K.white}" stroke-width="2"/>` + t(sx(planned) + 10, sy(fixed) + 16, `${num(planned)} unit = pulih penuh`, { size: 10, weight: 700 });
  b += l(x0, y0, x1, y0, K.navy, 1) + l(x0, y0, x0, y1, K.navy, 1);
  b += t((x0 + x1) / 2, h - 6, 'Unit terjual per bulan', { size: 9, anchor: 'middle', fill: K.navy70 });
  return svg(w, h, 'Pemulihan overhead melalui alokasi per unit', `Alokasi ${rp(alloc)} per unit dari biaya tetap ${rp(fixed)} pada rencana ${planned} unit. Pada ${sold} unit terjual, terpulihkan ${rp(alloc * sold)}, belum terpulihkan ${rp(fixed - alloc * sold)}.`, b);
}

/* 3 — Markup ↔ margin curve (SIM13) */
export function markupMarginCurve({ points = [], w = 640, h = 300 } = {}) {
  const x0 = 58, x1 = w - 20, y0 = h - 42, y1 = 18, mx = 1.5, my = 0.7;
  const sx = (m) => x0 + (m / mx) * (x1 - x0), sy = (g) => y0 - (g / my) * (y0 - y1);
  let b = '';
  [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].forEach((g) => { b += l(x0, sy(g), x1, sy(g), K.navy08) + t(x0 - 8, sy(g) + 3, pct(g, 0), { size: 9, anchor: 'end', fill: K.navy50 }); });
  [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].forEach((m) => { b += t(sx(m), y0 + 15, pct(m, 0), { size: 9, anchor: 'middle', fill: K.navy50 }); });
  // identity line (markup = margin) for reference
  b += l(sx(0), sy(0), sx(my), sy(my), K.navy30, 1, 'stroke-dasharray="3 4"') + t(sx(0.62), sy(0.66), 'jika markup = margin', { size: 8.5, fill: K.navy50 });
  let d = ''; for (let m = 0; m <= mx + 1e-9; m += 0.02) d += (d ? 'L' : 'M') + sx(m).toFixed(1) + ' ' + sy(C.marginFromMarkup(m)).toFixed(1);
  b += `<path d="${d}" fill="none" stroke="${K.orange}" stroke-width="3"/>`;
  b += t(sx(1.48), sy(C.marginFromMarkup(1.48)) - 10, 'margin = markup ÷ (1 + markup)', { size: 10, anchor: 'end', fill: K.orangeDeep, weight: 700 });
  points.forEach((p, i) => {
    const X = sx(p.markup), Y = sy(C.marginFromMarkup(p.markup));
    b += l(X, y0, X, Y, K.navy50, 0.8, 'stroke-dasharray="2 3"') + l(x0, Y, X, Y, K.navy50, 0.8, 'stroke-dasharray="2 3"');
    b += `<circle cx="${X}" cy="${Y}" r="5" fill="${p.hi ? K.orange : K.navy}" stroke="${K.white}" stroke-width="2"/>`;
    b += t(X + 8, Y + (p.dy ?? (i % 2 ? 14 : -8)), p.label, { size: 9.5, weight: 700 });
  });
  b += l(x0, y0, x1, y0, K.navy) + l(x0, y0, x0, y1, K.navy);
  b += t((x0 + x1) / 2, h - 6, 'Markup (selisih ÷ biaya)', { size: 9, anchor: 'middle', fill: K.navy70 });
  b += `<text transform="translate(12 ${(y0 + y1) / 2}) rotate(-90)" font-size="9" fill="${K.navy70}" text-anchor="middle">Margin (selisih ÷ harga)</text>`;
  return svg(w, h, 'Hubungan markup dan margin', 'Kurva margin = markup / (1 + markup). ' + points.map((p) => p.label).join('; '), b);
}

/* 4 — Price split with two denominators (markup vs margin) */
export function priceSplit({ cost, price, w = 640, h = 150 }) {
  const x0 = 10, x1 = w - 10, sx = (v) => x0 + (v / price) * (x1 - x0), gap = price - cost;
  let b = r(x0, 50, sx(cost) - x0, 36, K.navy) + r(sx(cost), 50, x1 - sx(cost), 36, K.orange);
  b += t(x0 + 10, 73, `Biaya ${rp(cost)}`, { size: 12, fill: K.white, weight: 700 }) + t(sx(cost) + 8, 73, `Selisih ${rp(gap)}`, { size: 12, fill: K.navy, weight: 700 });
  // markup bracket (top) over cost
  b += `<path d="M${x0} 40 V30 H${sx(cost)} V40" fill="none" stroke="${K.navy}" stroke-width="1.2"/>` + t(x0, 20, `MARKUP = selisih ÷ BIAYA = ${pct(gap / cost)}`, { size: 10, weight: 700 });
  b += `<path d="M${x0} 96 V106 H${x1} V96" fill="none" stroke="${K.orangeDeep}" stroke-width="1.2"/>` + t(x0, 124, `MARGIN = selisih ÷ HARGA = ${pct(gap / price)}`, { size: 10, weight: 700, fill: K.orangeDeep });
  b += t(x1, 124, `Harga ${rp(price)}`, { size: 10, anchor: 'end', fill: K.navy70 });
  return svg(w, h, 'Markup dan margin dari selisih yang sama', `Biaya ${rp(cost)}, harga ${rp(price)}, selisih ${rp(gap)}. Markup ${pct(gap / cost)}, margin ${pct(gap / price)}.`, b);
}

/* 5 — Waterfall: price → contribution (SIM14) */
export function waterfall(steps, { w = 640, h = 320, unit = 'per unit' } = {}) {
  // steps: [{label, value, type:'total'|'minus'}]
  const n = steps.length, x0 = 64, x1 = w - 10, y0 = h - 54, y1 = 26;
  const max = Math.max(...steps.map((s) => s.value)) * 1.08;
  const sy = (v) => y0 - (v / max) * (y0 - y1), bw = ((x1 - x0) / n) * 0.62, gap = (x1 - x0) / n;
  let b = '';
  niceTicks(max, 5).forEach((v) => { b += l(x0, sy(v), x1, sy(v), K.navy08) + t(x0 - 8, sy(v) + 3, rpShort(v), { size: 9, anchor: 'end', fill: K.navy50 }); });
  let level = 0;
  steps.forEach((s, i) => {
    const x = x0 + i * gap + (gap - bw) / 2;
    let top, bot, fill;
    if (s.type === 'total') { top = s.value; bot = 0; level = s.value; fill = s.hi ? K.orange : K.navy; }
    else { top = level; bot = level - s.value; level = bot; fill = K.navy30; }
    b += r(x, sy(top), bw, sy(bot) - sy(top), fill);
    if (i < n - 1) b += l(x + bw, sy(level), x + gap + (gap - bw) / 2, sy(level), K.navy50, 0.8, 'stroke-dasharray="2 2"');
    b += t(x + bw / 2, sy(top) - 6, (s.type === 'minus' ? '\u2212' : '') + rp(s.value), { size: 10, anchor: 'middle', weight: 700, fill: s.hi ? K.orangeDeep : K.navy });
    s.label.split('|').forEach((ln, k) => { b += t(x + bw / 2, y0 + 15 + k * 11, ln, { size: 9, anchor: 'middle', fill: K.navy70 }); });
  });
  b += l(x0, y0, x1, y0, K.navy);
  return svg(w, h, `Waterfall dari harga ke kontribusi ${unit}`, steps.map((s) => `${s.label.replace('|', ' ')} ${s.type === 'minus' ? 'minus ' : ''}${rp(s.value)}`).join(', '), b);
}

/* 6 — Channel composition: same product, different cost structure */
export function channelBars(channels, { w = 640 } = {}) {
  const price = channels[0].price, x0 = 132, x1 = w - 86, sx = (v) => x0 + (v / price) * (x1 - x0);
  const rowH = 30, gapY = 26, top = 14, h = top + channels.length * (rowH + gapY) + 40;
  let b = '';
  channels.forEach((c, i) => {
    const y = top + i * (rowH + gapY);
    b += t(0, y + 13, c.name, { size: 11, weight: 700, family: FONT_D }) + t(0, y + 26, c.sub, { size: 8.5, fill: K.navy50 });
    const segs = [['Produk', c.product, K.navy], ['Fee', c.fee, K.navy50], ['Iklan', c.ads, K.navy30], ['Kontribusi', c.contribution, K.orange]];
    let acc = 0;
    segs.forEach(([name, v, f]) => { b += r(sx(acc), y, sx(acc + v) - sx(acc), rowH, f, `stroke="${K.white}" stroke-width="1"`); if (sx(acc + v) - sx(acc) > 46) b += t(sx(acc) + 4, y + 19, rpShort(v), { size: 9, fill: f === K.navy30 || f === K.orange ? K.navy : K.white }); acc += v; });
    b += t(x1 + 8, y + 19, rp(c.contribution), { size: 11, weight: 700, fill: K.orangeDeep });
  });
  const ly = h - 18; let lx = x0;
  [['Produk', K.navy], ['Fee', K.navy50], ['Iklan', K.navy30], ['Kontribusi', K.orange]].forEach(([n, f]) => { b += r(lx, ly - 8, 10, 10, f) + t(lx + 14, ly + 1, n, { size: 9.5 }); lx += n.length * 7 + 34; });
  b += t(w, ly + 1, `skala: harga ${rp(price)} = 100%`, { size: 9, anchor: 'end', fill: K.navy50 });
  return svg(w, h, 'Perbandingan struktur biaya per channel', channels.map((c) => `${c.name}: produk ${rp(c.product)}, fee ${rp(c.fee)}, iklan ${rp(c.ads)}, kontribusi ${rp(c.contribution)}`).join('. '), b);
}

/* 7 — Unit scale: break-even, base, batch, target */
export function unitScale(marks, { max = 150, w = 640, h = 132 } = {}) {
  const x0 = 14, x1 = w - 14, y = 70, sx = (u) => x0 + (u / max) * (x1 - x0);
  let b = r(x0, y - 6, x1 - x0, 12, K.navy08);
  const be = marks.find((m) => m.kind === 'be'), tgt = marks.find((m) => m.kind === 'target');
  if (be) b += r(x0, y - 6, sx(be.u) - x0, 12, K.navy30);
  if (be && tgt) b += r(sx(be.u), y - 6, sx(tgt.u) - sx(be.u), 12, K.orange, 'opacity=".25"');
  for (let u = 0; u <= max; u += 25) b += l(sx(u), y + 8, sx(u), y + 13, K.navy50) + t(sx(u), y + 26, num(u), { size: 9, anchor: 'middle', fill: K.navy50 });
  marks.forEach((m, i) => {
    const X = sx(m.u), up = i % 2 === 0;
    b += l(X, up ? y - 28 : y + 6, X, up ? y - 6 : y + 34, m.hi ? K.orange : K.navy, 2);
    b += `<circle cx="${X}" cy="${y}" r="6" fill="${m.hi ? K.orange : K.navy}" stroke="${K.white}" stroke-width="2"/>`;
    const anchor = X > w - 90 ? 'end' : X < 90 ? 'start' : 'middle';
    b += t(X, up ? y - 44 : y + 48, `${num(m.u)} unit`, { size: 12, weight: 800, anchor, family: FONT_D, fill: m.hi ? K.orangeDeep : K.navy });
    b += t(X, up ? y - 32 : y + 60, m.label, { size: 9, anchor, fill: K.navy70 });
  });
  return svg(w, h + 8, 'Skala unit: break-even, penjualan, batch dan target', marks.map((m) => `${m.label}: ${m.u} unit`).join(', '), b);
}

/* 8 — Discount → units required to keep baseline contribution (SIM15) */
export function discountCurve({ base, baselineUnits, current, maxD = 0.2, w = 640, h = 300 }) {
  const x0 = 56, x1 = w - 20, y0 = h - 42, y1 = 18, ymax = Math.max(600, Math.ceil(baselineUnits * 3 / 100) * 100), ystep = ymax / 6;
  const sx = (d) => x0 + (d / maxD) * (x1 - x0), sy = (u) => y0 - (Math.min(u, ymax) / ymax) * (y0 - y1);
  let b = '';
  [0, 1, 2, 3, 4, 5, 6].map((k) => k * ystep).forEach((u) => { b += l(x0, sy(u), x1, sy(u), K.navy08) + t(x0 - 8, sy(u) + 3, num(u), { size: 9, anchor: 'end', fill: K.navy50 }); });
  for (let d = 0; d <= maxD + 1e-9; d += 0.025) b += t(sx(d), y0 + 15, pct(d, d * 1000 % 10 ? 1 : 0), { size: 9, anchor: 'middle', fill: K.navy50 });
  let path = '', clipped = false;
  for (let d = 0; d <= maxD + 1e-9; d += 0.0025) {
    const r0 = C.discountImpact({ ...base, discountRate: d, baselineUnits });
    if (r0.unitsToMatch == null || r0.unitsToMatch > ymax) { clipped = true; break; }
    path += (path ? 'L' : 'M') + sx(d).toFixed(1) + ' ' + sy(r0.unitsToMatch).toFixed(1);
  }
  b += l(x0, sy(baselineUnits), x1, sy(baselineUnits), K.navy, 1.2, 'stroke-dasharray="5 4"') + t(x1, sy(baselineUnits) - 6, `baseline ${baselineUnits} unit tanpa diskon`, { size: 9.5, anchor: 'end' });
  b += `<path d="${path}" fill="none" stroke="${K.orange}" stroke-width="3"/>`;
  const cur = C.discountImpact({ ...base, discountRate: current, baselineUnits });
  if (cur.unitsToMatch != null) {
    b += l(sx(current), y0, sx(current), sy(cur.unitsToMatch), K.navy50, 0.8, 'stroke-dasharray="2 3"') + `<circle cx="${sx(current)}" cy="${sy(cur.unitsToMatch)}" r="6" fill="${K.orange}" stroke="${K.white}" stroke-width="2"/>`;
    b += t(sx(current) - 10, sy(cur.unitsToMatch) - 10, `Diskon ${pct(current, 0)} → ${num(cur.unitsToMatch)} unit`, { size: 10.5, weight: 700, anchor: 'end' });
  }
  const md = cur.maxDiscountBeforeLoss;
  if (md != null && md < maxD) { b += l(sx(md), y0, sx(md), y1, K.orangeDeep, 1.5) + t(sx(md) - 4, y1 + 10, `${pct(md)}: kontribusi = 0`, { size: 9.5, anchor: 'end', fill: K.orangeDeep, weight: 700 }); }
  if (clipped) b += t(x1 - 2, y1 + 26, 'kurva naik tanpa batas →', { size: 8.5, anchor: 'end', fill: K.navy50 });
  b += l(x0, y0, x1, y0, K.navy) + l(x0, y0, x0, y1, K.navy);
  b += t((x0 + x1) / 2, h - 6, 'Diskon yang ditanggung penjual', { size: 9, anchor: 'middle', fill: K.navy70 });
  b += `<text transform="translate(12 ${(y0 + y1) / 2}) rotate(-90)" font-size="9" fill="${K.navy70}" text-anchor="middle">Unit untuk menyamai kontribusi</text>`;
  return svg(w, h, 'Unit yang dibutuhkan untuk mempertahankan kontribusi setelah diskon', `Dengan diskon ${pct(current, 0)}, dibutuhkan ${num(cur.unitsToMatch)} unit untuk menyamai kontribusi ${baselineUnits} unit tanpa diskon. Pada diskon ${pct(md)} kontribusi per unit menjadi nol.`, b);
}

/* 9 — Tornado (SIM14 sensitivity) */
export function tornadoChart(rows, base, { w = 640, h = 230, pctLabel = '±10%' } = {}) {
  const max = Math.max(...rows.map((x) => Math.max(Math.abs(x.dUp), Math.abs(x.dDown)))) * 1.15;
  const cx = w / 2 + 40, half = (w - 150) / 2 - 20, sx = (d) => cx + (d / max) * half, rowH = 28, top = 30;
  let b = l(cx, top - 14, cx, top + rows.length * (rowH + 12), K.navy, 1.2) + t(cx, top - 18, `Kontribusi dasar ${rp(base)}`, { size: 9.5, anchor: 'middle', weight: 700 });
  rows.forEach((x, i) => {
    const y = top + i * (rowH + 12);
    b += t(0, y + 18, x.label, { size: 10.5, weight: 700, family: FONT_D });
    const seg = (d, lbl) => { const a = Math.min(sx(0), sx(d)), bb = Math.max(sx(0), sx(d)); b += r(a, y, bb - a, rowH, d < 0 ? K.navy : K.orange); b += t(d < 0 ? a - 4 : bb + 4, y + 18, rp(d, { sign: true }), { size: 9.5, anchor: d < 0 ? 'end' : 'start', weight: 700, fill: d < 0 ? K.navy : K.orangeDeep }); };
    seg(x.dDown < 0 ? x.dDown : x.dUp < 0 ? x.dUp : x.dDown, ''); seg(x.dUp > 0 ? x.dUp : x.dDown > 0 ? x.dDown : x.dUp, '');
  });
  const ly = top + rows.length * (rowH + 12) + 12;
  b += r(cx - 150, ly - 8, 10, 10, K.navy) + t(cx - 136, ly + 1, 'kontribusi turun', { size: 9 }) + r(cx + 20, ly - 8, 10, 10, K.orange) + t(cx + 34, ly + 1, 'kontribusi naik', { size: 9 });
  b += t(w, ly + 1, `perubahan ${pctLabel} per variabel`, { size: 8.5, anchor: 'end', fill: K.navy50 });
  return svg(w, Math.max(h, ly + 12), 'Sensitivitas kontribusi per unit', rows.map((x) => `${x.label}: ${rp(x.dDown, { sign: true })} / ${rp(x.dUp, { sign: true })}`).join('; '), b);
}

/* 10 — SKU quadrant / bubble */
export function skuBubbles(skus, { w = 640, h = 300 } = {}) {
  const x0 = 64, x1 = w - 30, y0 = h - 44, y1 = 20, xmax = 100, ymax = 60000;
  const sx = (u) => x0 + (u / xmax) * (x1 - x0), sy = (c) => y0 - (c / ymax) * (y0 - y1);
  let b = '';
  [0, 20000, 40000, 60000].forEach((c) => { b += l(x0, sy(c), x1, sy(c), K.navy08) + t(x0 - 8, sy(c) + 3, rpShort(c), { size: 9, anchor: 'end', fill: K.navy50 }); });
  [0, 20, 40, 60, 80, 100].forEach((u) => { b += t(sx(u), y0 + 15, num(u), { size: 9, anchor: 'middle', fill: K.navy50 }); });
  const maxTot = Math.max(...skus.map((s) => s.units * s.c));
  skus.forEach((s) => {
    const R = 10 + 34 * Math.sqrt((s.units * s.c) / maxTot);
    b += `<circle cx="${sx(s.units)}" cy="${sy(s.c)}" r="${R}" fill="${s.hi ? K.orange : K.navy}" fill-opacity="${s.hi ? 0.9 : 0.85}"/>`;
    b += t(sx(s.units), sy(s.c) + 5, s.name, { size: 14, anchor: 'middle', weight: 800, fill: s.hi ? K.navy : K.white, family: FONT_D });
    b += t(sx(s.units) + R + 6, sy(s.c) - 4, `${num(s.units)} unit × ${rp(s.c)}`, { size: 9.5 }) + t(sx(s.units) + R + 6, sy(s.c) + 9, `= ${rp(s.units * s.c)}`, { size: 10, weight: 700, fill: K.orangeDeep });
  });
  b += l(x0, y0, x1, y0, K.navy) + l(x0, y0, x0, y1, K.navy);
  b += t((x0 + x1) / 2, h - 6, 'Unit terjual per bulan (volume)', { size: 9, anchor: 'middle', fill: K.navy70 });
  b += `<text transform="translate(12 ${(y0 + y1) / 2}) rotate(-90)" font-size="9" fill="${K.navy70}" text-anchor="middle">Kontribusi per unit</text>`;
  b += t(x1, y1 + 4, 'luas lingkaran = total kontribusi', { size: 8.5, anchor: 'end', fill: K.navy50 });
  return svg(w, h, 'Audit SKU: volume vs kontribusi per unit', skus.map((s) => `${s.name}: ${s.units} unit × ${rp(s.c)} = ${rp(s.units * s.c)}`).join('; '), b);
}

/* 11 — Exploded technical illustration of the CASE-B bag (conceptual, original) */
export function bagExploded({ w = 600, h = 600, labels = [] } = {}) {
  const S = K.navy, sw = 1.8, O = K.orange, uidL = 'lin' + (++uid), uidW = 'web' + uid;
  const stitch = (d) => `<path d="${d}" fill="none" stroke="${S}" stroke-width="1" stroke-dasharray="4 3"/>`;
  const guide = (x1, y1, x2, y2) => l(x1, y1, x2, y2, K.navy30, 1, 'stroke-dasharray="5 5"');
  const num = (n, x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="${S}"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>`;
  const lead = (n, px, py, cx, cy) => l(px, py, cx, cy, S, 1.1) + `<circle cx="${px}" cy="${py}" r="3.5" fill="${O}" stroke="#fff" stroke-width="1"/>` + num(n, cx, cy);
  let b = `<defs>${hatch(uidL, K.navy30)}<pattern id="${uidW}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${K.paper}"/><path d="M0 4 H8" stroke="${K.navy30}" stroke-width="1"/></pattern></defs>`;
  // ---- exploded guides
  b += guide(300, 92, 300, 128) + guide(470, 150, 492, 132) + guide(300, 352, 300, 392);
  // ---- 3 Zipper (top, exploded upward)
  b += `<g transform="translate(150 62)"><rect x="0" y="0" width="300" height="26" rx="5" fill="#fff" stroke="${S}" stroke-width="${sw}"/>` +
    Array.from({ length: 36 }, (_, i) => `<rect x="${10 + i * 7.9}" y="9" width="3.6" height="8" fill="${S}"/>`).join('') +
    `<rect x="232" y="-8" width="30" height="42" rx="6" fill="${O}" stroke="${S}" stroke-width="${sw}"/><rect x="241" y="32" width="12" height="26" rx="4" fill="#fff" stroke="${S}" stroke-width="${sw}"/></g>`;
  // ---- 2 Lining (behind, offset up-right)
  b += `<g transform="translate(176 106)"><path d="M0 22 H320 V214 Q320 236 298 236 H22 Q0 236 0 214 Z" fill="url(#${uidL})" stroke="${S}" stroke-width="${sw}"/></g>`;
  // ---- 1 Outer body (front) with pocket
  b += `<g transform="translate(140 130)"><path d="M0 0 H320 V204 Q320 226 298 226 H22 Q0 226 0 204 Z" fill="${K.paper}" stroke="${S}" stroke-width="${sw}"/>` +
    stitch('M10 10 H310 V202 Q310 216 296 216 H24 Q10 216 10 202 Z') +
    `<rect x="70" y="92" width="180" height="96" rx="6" fill="${K.white}" stroke="${S}" stroke-width="${sw}"/>` + stitch('M78 100 H242 V180 H78 Z') +
    `<path d="M70 92 H250 V118 Q160 132 70 118 Z" fill="${K.navy08}" stroke="${S}" stroke-width="${sw}"/>` +
    `<rect x="148" y="112" width="24" height="12" rx="3" fill="${S}"/>` +
    // side tabs where webbing attaches
    `<rect x="-14" y="22" width="18" height="30" rx="3" fill="${K.white}" stroke="${S}" stroke-width="${sw}"/><rect x="316" y="22" width="18" height="30" rx="3" fill="${K.white}" stroke="${S}" stroke-width="${sw}"/></g>`;
  // ---- 5 Labour: seam being stitched (needle + orange thread along bottom seam)
  b += `<path d="M170 348 H330" fill="none" stroke="${O}" stroke-width="2.4" stroke-dasharray="7 5"/>` +
    `<g transform="translate(330 340) rotate(-35)"><rect x="0" y="0" width="64" height="5" rx="2.5" fill="${S}"/><ellipse cx="56" cy="2.5" rx="4.5" ry="1.4" fill="#fff"/></g>`;
  // ---- 4 Webbing strap (left, exploded outward) with D-ring hardware
  b += `<g><rect x="66" y="96" width="26" height="300" rx="3" fill="url(#${uidW})" stroke="${S}" stroke-width="${sw}"/>` + stitch('M72 104 V388') + stitch('M86 104 V388') +
    `<rect x="62" y="70" width="34" height="22" rx="8" fill="none" stroke="${S}" stroke-width="3"/><rect x="62" y="400" width="34" height="22" rx="8" fill="none" stroke="${S}" stroke-width="3"/></g>` + guide(96, 166, 124, 166);
  // ---- 6 Packaging (isometric box)
  b += `<g transform="translate(330 420)"><path d="M0 34 L92 0 L184 34 L92 68 Z" fill="#fff" stroke="${S}" stroke-width="${sw}"/><path d="M0 34 V112 L92 146 V68 Z" fill="${K.navy08}" stroke="${S}" stroke-width="${sw}"/><path d="M184 34 V112 L92 146 V68 Z" fill="${K.navy15}" stroke="${S}" stroke-width="${sw}"/><path d="M46 17 L138 51" stroke="${O}" stroke-width="5"/></g>`;
  // ---- 7 QC hang tag
  b += `<g transform="translate(486 226) rotate(14)"><path d="M0 0 H62 L78 18 L62 36 H0 Z" fill="#fff" stroke="${S}" stroke-width="${sw}"/><circle cx="64" cy="18" r="4" fill="none" stroke="${S}" stroke-width="1.4"/><path d="M14 19 l8 8 l16 -16" fill="none" stroke="${O}" stroke-width="3.4"/><text x="40" y="31" font-size="8" fill="${S}">QC</text></g>`;
  // ---- 8 Inbound freight
  b += `<g transform="translate(120 470)"><rect x="0" y="12" width="96" height="44" fill="#fff" stroke="${S}" stroke-width="${sw}"/><path d="M96 24 H124 L142 42 V56 H96 Z" fill="${K.navy15}" stroke="${S}" stroke-width="${sw}"/><circle cx="26" cy="60" r="10" fill="${S}"/><circle cx="118" cy="60" r="10" fill="${S}"/><path d="M-60 34 H-12" stroke="${O}" stroke-width="3"/><path d="M-20 26 L-8 34 L-20 42" fill="none" stroke="${O}" stroke-width="3"/></g>`;
  // ---- callouts (numbers follow BOM order: 1 outer, 2 lining, 3 zipper, 4 webbing, 5 labour, 6 packaging, 7 QC, 8 freight)
  b += lead(1, 250, 200, 214, 196 - 0) ;
  b += lead(2, 486, 300, 548, 330);
  b += lead(3, 200, 75, 120, 40);
  b += lead(4, 79, 300, 30, 300);
  b += lead(5, 250, 348, 214, 392);
  b += lead(6, 470, 500, 548, 486);
  b += lead(7, 520, 244, 560, 190);
  b += lead(8, 170, 500, 70, 556);
  b += t(w - 4, h - 8, 'ILUSTRASI KONSEPTUAL · BUKAN TECHPACK', { size: 10, anchor: 'end', fill: K.navy50, ls: '.08em' });
  return svg(w, h, 'Ilustrasi teknis konseptual tas CASE-B (exploded view)', 'Komponen bernomor sesuai BOM: ' + labels.map((x, i) => `${i + 1} ${x.name} ${x.value}`).join(', ') + '. Ilustrasi konseptual original, bukan pola jahit atau techpack.', b, 'cl-chart cl-illustration');
}
