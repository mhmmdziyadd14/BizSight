// CLARITY LAB Playbook App — Part I–V, full book CH00–CH12 (pp. 1–170). Multi-chapter shell (T3). CH06 (approved V02, DL-022) is rendered by ch06.js.
// Content: shared/data/ch0x.json (the same content JSON as the batch PDFs). Numbers: shared/engine (the same engine and
// token facts as the PDF, incl. facts-ext.mjs). Reading progress and implementation progress are stored separately.
import { createRenderer } from './shared/engine/blocks.mjs';
import { FORMULA_VERSION } from './shared/engine/clarity-calc.mjs';
import { extendFacts, formatWithMod } from './shared/engine/facts-ext.mjs';
import { assertFacts } from './shared/engine/facts.mjs';
import { diagram } from './shared/engine/diagrams.mjs';
import { mountModule, MODULES, armed, trackerSnapshot } from './modules.js';
import { mountModule as mount06, moduleList as list06 } from './ch06-modules.js';
import { createCh06 } from './ch06.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- storage (device-local; no account data) ---------- */
// staging review builds may set CL_REVIEW_NS (one namespace per synthetic review account); unset in the product build
const NS = 'cl.pb2027.p1.' + (globalThis.CL_REVIEW_NS || '');
const store = {
  get(k, d) { try { const v = localStorage.getItem(NS + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch { /* storage blocked: app keeps working without persistence */ } },
  del(k) { try { localStorage.removeItem(NS + k); } catch {} },
};
const toastEl = $('#toast'); let toastT;
const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };

/* ---------- data ---------- */
const bootEl = $('#view-read');
if (bootEl) bootEl.innerHTML = '<div style="padding:48px 20px;text-align:center;font-family:var(--f-display,system-ui,sans-serif);color:#3C4756;"><div style="font-weight:800;font-size:18px;color:#0B192C;margin-bottom:6px;">Memuat Playbook…</div><div style="font-size:13px;">Menyiapkan 13 bab &amp; 170 halaman interaktif.</div></div>';

const getJ = async (u, tries = 3) => {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(u, { credentials: 'same-origin' });
      if (!r.ok) throw new Error(`${u} (HTTP ${r.status})`);
      return await r.json();
    } catch (err) {
      lastErr = err;
      if (i < tries - 1) await new Promise((res) => setTimeout(res, 250 * (i + 1)));
    }
  }
  throw lastErr;
};

let sim, shared, list, photos, KITS, CHS;
try {
  // Single bundled request first (prevents shared hosting 503/508 from 18 parallel PHP requests)
  try {
    const bundle = await getJ('bundle.json', 2);
    ({ sim, shared, list, photos, kits: KITS, chapters: CHS } = bundle);
  } catch {
    [sim, shared, list, photos, KITS] = await Promise.all([
      'shared/data/sim.json',
      'shared/data/shared.json',
      'shared/data/chapters.json',
      'shared/photos/meta.json',
      'shared/data/kits.json',
    ].map((u) => getJ(u)));
    CHS = [];
    for (let i = 0; i < list.length; i += 3) {
      const chunk = await Promise.all(list.slice(i, i + 3).map((f) => getJ('shared/data/' + f)));
      CHS.push(...chunk);
    }
  }
} catch (err) {
  console.error('Playbook load error:', err);
  if (bootEl) {
    bootEl.innerHTML = `<div style="max-width:460px;margin:48px auto;padding:24px;border:2px solid #0B192C;border-radius:12px;font-family:var(--f-display,system-ui,sans-serif);background:#F3F0E9;">
      <div style="font-size:11px;font-weight:800;letter-spacing:.12em;color:#F05423;text-transform:uppercase;margin-bottom:6px;">Gagal Memuat</div>
      <h2 style="margin:0 0 8px;font-size:20px;color:#0B192C;">Isi Playbook belum berhasil dimuat</h2>
      <p style="margin:0 0 14px;font-size:14px;color:#3C4756;line-height:1.5;">${esc(err?.message || 'Koneksi terputus atau sesi habis.')}</p>
      <button type="button" onclick="location.reload()" style="background:#F05423;color:#fff;border:0;padding:10px 18px;border-radius:8px;font-weight:800;cursor:pointer;">Coba Lagi</button>
    </div>`;
  }
  throw err;
}
const C06 = CHS.find((c) => c.chapter.id === 'CH06');
if (C06) C06.chapter = { ...C06.chapter, part: (/PART (\w+)/.exec(C06.chapter.part) || [])[1] || C06.chapter.part };
const X = createRenderer(sim);
extendFacts(sim, X.facts, X.checks);
assertFacts(X.checks); // throws if any reconciliation check fails: the app refuses to show numbers that disagree with the PDF
const facts = X.facts;
const pre = (s) => String(s ?? '').replace(/\{\{([A-Za-z0-9_.]+)\|w\}\}/g, (m, k) => { if (!facts[k]) throw new Error(`Unknown content token: ${k}`); return formatWithMod(facts[k], 'w'); })
  .replace(/\{\{([A-Za-z0-9_.]+)\}\}/g, (m, k) => (facts[k] && /^(dec|rp2|roas)/.test(facts[k].t) ? formatWithMod(facts[k]) : m));
const R = (s) => X.R(pre(s));
const T = (s) => X.T(pre(s)).replace(/\*\*/g, '');
const F = (k) => R(`{{${k}}}`);
const photoMeta = Object.fromEntries(photos.map((m) => [m.asset_key, m]));
const PARTS = [...new Set(CHS.map((c) => c.chapter.part))], PART_LABEL = PARTS.length > 1 ? `Part ${PARTS[0]}–${PARTS[PARTS.length - 1]}` : `Part ${PARTS[0]}`;
$('#calcver').textContent = `${FORMULA_VERSION} · ${X.checks.length} cek data lolos`;
// review/staging builds carry <meta name="cl-staging" content="{json}"> (tools/build-staging.mjs); the normal app has none
const STAGING = (() => { try { return JSON.parse(document.querySelector('meta[name="cl-staging"]')?.content || 'null'); } catch { return null; } })();
const BUILD = { id: '' };
fetch('precache.js').then((r) => r.text()).then((t) => { BUILD.id = (/cl-app-(\w+)/.exec(t) || [])[1] || ''; $('#buildver').textContent = `Build ${BUILD.id}${STAGING ? ' · ' + STAGING.label + ' ' + STAGING.built_at : ''}`; }).catch(() => {});

const ALL = CHS.flatMap((c) => c.pages.map((p) => ({ ...p, ch: c })));
const PG = Object.fromEntries(ALL.map((p) => [p.page, p]));
const chOf = (n) => PG[n]?.ch;
const secOf = (n) => chOf(n)?.sections.find((s) => s.pages.includes(n));
const BOOK = [['00', 'Start Here', '1–6'], ['01', 'Making Money in Fashion', '7–16'], ['02', 'Choose Your Business Model', '17–28'], ['03', 'Find a Product Worth Selling', '29–40'], ['04', 'Product Development System', '41–56'], ['05', 'Production & Supply Chain', '57–70'], ['06', 'Product Economics & Pricing', '71–88'], ['07', 'Capital, Cash Flow & Income Planning', '89–104'], ['08', 'Business Readiness & Risk', '105–116'], ['09', 'Getting Your First Customers', '117–128'], ['10', 'Selling & Marketing System', '129–144'], ['11', 'Retention, Inventory & Scaling', '145–158'], ['12', 'The 14-Day Implementation Program', '159–170']];

/* ---------- learning paths (MOD-00A): focus derived from the route map on CH00 p.3 ---------- */
const routeBlock = (() => { let r; const walk = (b) => { if (b.type === 'route') r = b; (b.blocks || []).forEach(walk); }; PG[3].rows.forEach((row) => row.blocks.forEach(walk)); return r; })();
const expand = (code) => { // "CH01–03" → [1,2,3]; "CH09–10 · CH12" → [9,10,12]
  return code.split('·').flatMap((part) => { const m = part.trim().match(/^CH(\d\d)(?:–(\d\d))?$/); if (!m) return []; const a = +m[1], b = m[2] ? +m[2] : a; return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
};
const PATHS = Object.fromEntries(routeBlock.paths.map((p) => [p.code, { name: p.name, steps: p.steps, chapters: new Set([0, ...p.steps.flatMap(([c]) => expand(c))]) }]));
const pathFocus = (chId) => !!state.path && PATHS[state.path].chapters.has(+chId.slice(2));

/* ---------- state ---------- */
const state = {
  read: store.get('read', {}), impl: store.get('impl', {}), bm: store.get('bm', []), path: store.get('path', null),
  ws: store.get('ws', {}), chk: store.get('chk', {}),
};
// implementation items: every action point + one output per chapter
const IMPL = [];
for (const c of CHS) {
  if (c === C06) continue; // added after the renderers exist (ch06.js)
  for (const p of c.pages) {
    let i = 0; const walk = (b) => { if (b.type === 'action') { IMPL.push({ id: `act.${p.page}.${i}`, page: p.page, ch: c.chapter.id, text: T(b.text) }); i++; } (b.blocks || []).forEach(walk); };
    (p.rows || []).forEach((r) => r.blocks.forEach(walk));
  }
  IMPL.push({ id: `out.${c.chapter.id}`, page: c.chapter.page_range[1], ch: c.chapter.id, text: `Output ${c.chapter.id}: ${T(c.chapter.output)}` });
}
const implDone = (id) => !!state.impl[id];

/* ---------- block renderers (web versions of the PDF blocks, same content) ---------- */
let RCTX = null; // { page, idx } while rendering a page
const bid = () => `${RCTX.page}.${RCTX.idx++}`;
const tbl = (html, label = 'Tabel (bisa digeser)') => `<div class="tbl" tabindex="0" role="region" aria-label="${esc(label)}">${html}</div>`;
const photo = (a, cap, cls = '') => { const m = photoMeta[a] || {}; return `<figure class="photo blk ${cls}"><img src="shared/photos/${esc(a)}.jpg" alt="${R(cap)}" loading="lazy" decoding="async" width="${m.local_px?.[0] || 960}" height="${m.local_px?.[1] || 640}"><figcaption>${R(cap)} · ${esc(m.creator_display || '')} (${esc((m.license || '').toUpperCase())})</figcaption></figure>`; };
const bh = (t) => (t ? `<h4 class="bh">${R(t)}</h4>` : '');
const formPages = new Set(); // pages whose worksheet is replaced by an interactive form module (MOD-00B, MOD-01B)

const B = {
  p: (b) => `<div class="blk body">${b.texts.map((t) => `<p>${R(t)}</p>`).join('')}</div>`,
  pull: (b) => `<blockquote class="blk pull">${R(b.text)}</blockquote>`,
  action: (b) => { const id = `act.${RCTX.page}.${RCTX.act++}`, on = implDone(id); return `<div class="blk action ${on ? 'done' : ''}" data-impl-box="${id}"><div class="h"><span>ACTION POINT</span><label class="chk"><input type="checkbox" data-impl="${id}" ${on ? 'checked' : ''}> <span>${on ? 'Selesai' : 'Tandai selesai'}</span></label></div>${R(b.text)}</div>`; },
  warn: (b) => `<div class="blk warn"><b>${R(b.label)}</b>${R(b.text)}</div>`,
  boxNavy: (b) => `<div class="blk navybox"><b>${R(b.label)}</b>${R(b.text)}</div>`,
  boxLine: (b) => `<div class="blk boxl"><b>${R(b.label)}</b>${R(b.text)}</div>`,
  list: (b) => { const k = bid(); return b.style === 'boxchk'
    ? `<div class="blk">${bh(b.title)}<ul class="checklist">${b.items.map((x, i) => `<li><label><input type="checkbox" data-chk="${k}.${i}" ${state.chk[`${k}.${i}`] ? 'checked' : ''}><span>${R(x)}</span></label></li>`).join('')}</ul></div>`
    : `<div class="blk">${bh(b.title)}<ul class="ul ${b.style || ''}">${b.items.map((x) => `<li>${R(x)}</li>`).join('')}</ul></div>`; },
  matrix: (b) => `<div class="blk">${bh(b.title)}${tbl(`<table class="cl-table ${b.cls || ''}"><thead><tr>${b.head.map((h) => `<th>${R(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${c === '' ? '<span class="blankcell"></span>' : R(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`, b.title ? T(b.title) : 'Tabel')}</div>`,
  module: (b) => { const m = MODULES[b.id]; if (!m) throw new Error('unknown module ' + b.id); const home = m.home === RCTX.page || (m.mountPages || []).includes(RCTX.page);
    return home ? `<div class="mod-mount" data-mod="${esc(b.id)}" data-page="${RCTX.page}"></div>` : `<a class="mod-link" href="#/baca/${m.home}"><span class="tag">INTERAKTIF · ${esc(b.id)}</span><span><b>${esc(m.name)}</b> ada di hlm. ${m.home}. ${R(b.text)}</span></a>`; },
  stack: (b) => b.blocks.map(block).join(''),
  photo: (b) => photo(b.asset, b.caption),
  next: (b) => { const n = RCTX.ch.chapter.next, live = !!PG[n.page]; return `<div class="blk"><a class="next" href="${live ? '#/baca/' + n.page : '#/baca'}" ${live ? '' : 'aria-disabled="true" data-soon="' + esc(n.id) + '"'}><span><small>BERIKUTNYA · ${esc(n.id)} · HLM. ${n.page}${live ? '' : ' · SEGERA'}</small>${R(n.title)}<em class="nx">${R(b.text)}</em></span><span aria-hidden="true">→</span></a></div>`; },
  paths: (b) => `<div class="blk pathcards">${b.items.map((p) => `<div class="pc ${state.path === p.code ? 'on' : ''}" data-pc="${p.code}">${p.photo ? photo(p.photo.asset, p.photo.caption, 'pc-ph') : ''}<div class="pc-h"><span class="code">${p.code}</span><span class="nm">${R(p.name)}</span></div><div class="who">${R(p.who)}</div><p>${R(p.body)}</p>
    <div class="pcase"><div class="casehead"><span>${R(p.case.tag)}</span><em>${R(shared.labels.sim)}</em></div><div class="lines">${p.case.lines.map(([a, v]) => `<div class="ln"><span>${R(a)}</span><span>${R(v)}</span></div>`).join('')}</div><p class="rd">${R(p.case.reading)}</p></div>
    <button type="button" class="btn ${state.path === p.code ? 'navy' : 'ghost'}" data-setpath="${p.code}" aria-pressed="${state.path === p.code}">${state.path === p.code ? `Jalur ${p.code} dipilih` : `Pilih jalur ${p.code}`}</button></div>`).join('')}</div>`,
  route: (b) => `<div class="blk route">${b.paths.map((p) => `<div class="rt ${state.path === p.code ? 'on' : ''}"><div class="rt-h"><span class="code">${p.code}</span>${R(p.name)}</div><ol>${p.steps.map(([c, t]) => `<li><span class="c">${R(c)}</span><span>${R(t)}</span></li>`).join('')}</ol></div>`).join('')}</div>`,
  toolkit: (b) => `<div class="blk">${bh(b.title)}<div class="lines">${b.kits.map(([k, t]) => `<div class="ln"><span><b class="mono">${k}</b> ${R(t)}</span><span></span></div>`).join('')}${b.tools.map(([k, n, t]) => `<div class="ln"><span><b class="mono">${k}</b> ${R(n)} · <span class="muted">${R(t)}</span></span><span><a href="#/tools">akses</a></span></div>`).join('')}</div><p class="cap">${R(b.caption)}</p></div>`,
  framework: (b) => `<div class="blk fw" role="group" aria-label="The Clarity Framework, tujuh tahap CF01–CF07"><ol class="fw-st">${b.stages.map(([id, name, q, out, chs], i) => `<li><div class="n">${String(i + 1).padStart(2, '0')}</div><div><div class="id">${id} · ${name}</div><div class="q">${R(q)}</div><div class="o"><small>OUTPUT</small> ${R(out)} · <span class="mono">${R(chs)}</span></div></div></li>`).join('')}</ol>
    <div class="fw-back"><b>BUKAN SATU ARAH · KEMBALI KE TAHAP SEBELUMNYA BILA</b>${b.loops.map((l) => `<div><span class="ar">CF0${l.from} ↩ CF0${l.to}</span> ${R(l.label)}</div>`).join('')}</div></div>`,
  decisions: (b) => `<div class="blk gates static">${b.items.map(([c, w, x]) => `<div class="gate"><div class="c">${esc(c)}</div><div class="w">${R(w)}</div><div class="x"><b>CONTOH</b> ${R(x)}</div></div>`).join('')}</div>`,
  ladder: (b) => `<div class="blk">${bh(b.title)}<ol class="ladder">${b.rungs.map((r, i) => `<li style="--i:${i}"><span class="k">E0${i + 1}</span><span>${R(r)}</span></li>`).join('')}</ol><p class="cap">${R(b.caption)}</p></div>`,
  record: (b) => { const k = bid(); const td = /^CH12-D(\d{2})(?:–(\d{2}))?/.exec(b.title || ''); if (td) { const a = +td[1], z = +(td[2] || td[1]), days = Array.from({ length: z - a + 1 }, (_, i) => a + i); /* CH12 day records bind to the 14-Day Tracker state (MOD-12A) */ return `<div class="blk">${bh(b.title)}<ul class="ul">${b.fields.filter((f) => !/^Bukti \(evidence ID\)/.test(f)).map((f) => `<li>${R(f)}</li>`).join('')}</ul><div class="mod-mount" data-mod="MOD-12A" data-page="${RCTX.page}" data-days="${days.join(',')}"></div></div>`; } return `<div class="blk ws" data-ws="${k}">${bh(b.title)}${b.fields.map((f, i) => `<div class="row"><span class="k">${i + 1}</span><label for="ws${k}-${i}">${R(f)}</label><input class="field-in" id="ws${k}-${i}" data-wsi="${i}" value="${esc(state.ws[`${k}.${i}`] || '')}" autocomplete="off"></div>`).join('')}<div class="dec" role="group" aria-label="Keputusan">${b.decision.map((d, i) => `<button type="button" data-wsd="${i}" aria-pressed="${state.ws[`${k}.dec`] === i}">${esc(d)}</button>`).join('')}</div><p class="cap">Tersimpan di perangkat ini.</p></div>`; },
  worksheet: (b) => { const k = bid(); if (formPages.has(RCTX.page)) return ''; return `<div class="blk ws" data-ws="${k}">${bh(b.title)}${b.rows.map((r, i) => `<div class="row"><span class="k">${String(i + 1).padStart(2, '0')}</span><label for="ws${k}-${i}">${R(r)}</label><input class="field-in" id="ws${k}-${i}" data-wsi="${i}" value="${esc(state.ws[`${k}.${i}`] || '')}" autocomplete="off"></div>`).join('')}<p class="cap">Tersimpan di perangkat ini. Kolom kosong berarti belum diketahui, bukan nol.</p></div>`; },
  steps: (b) => `<div class="blk">${bh(b.title)}<ol class="numlist">${b.items.map((x) => `<li><span>${R(x)}</span></li>`).join('')}</ol></div>`,
  promise: (b) => `<p class="blk promise">${R(b.text)}</p>`,
  access: () => { const a = shared.tools_access; return `<div class="blk navybox access"><b>AKSES TOOLS · VCP · PCC · DE</b>${R(shared.access_short)}<ol class="numlist dark">${a.steps.map((x) => `<li><span>${R(x)}</span></li>`).join('')}</ol><p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0"><a class="btn" href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.label)} ↗</a><a class="btn ghost" href="#/tools">Konfirmasi via WhatsApp</a></p></div>`; },
  toc: (b) => `<div class="blk">${bh(b.title || 'Di bab ini')}<ol class="numlist">${RCTX.ch.sections.map((s) => `<li><a href="#/baca/${s.pages[0]}" style="text-decoration:none"><b>${esc(s.content_id)} · hlm. ${s.pages[0]}${s.pages.length > 1 ? '–' + s.pages.at(-1) : ''}</b>${R(s.title)}</a></li>`).join('')}</ol></div>`,
  outputs: (b) => `<div class="blk">${bh(b.title || 'Output bab')}<ul class="ul">${b.items.map((x) => `<li>${R(x)}</li>`).join('')}</ul></div>`,
  chain: (b) => `<div class="blk"><div class="chain">${b.items.map((c) => `<div class="${c.hi ? 'hi' : ''}"><div class="l">${R(c.label)}</div><div class="v">${c.minus ? '−' : ''}${c.token ? F(c.token) : R(c.value || '')}</div>${c.sub ? `<div class="s">${R(c.sub)}</div>` : ''}</div>`).join('')}</div>${b.caption ? `<p class="cap">${R(b.caption)}</p>` : ''}</div>`,
  defs: (b) => `<div class="blk grid2 defs">${b.items.map(([t, en, d]) => `<div class="card"><h3>${R(t)}</h3><div class="tag">${R(en)}</div><p>${R(d)}</p></div>`).join('')}</div>`,
  stats: (b) => `<div class="blk kpis">${b.items.map((x) => `<div class="kpi"><div class="l">${R(x.label)}</div><div class="v sm">${R(x.value)}</div><div class="s">${R(x.scope)} <b class="mono">[${esc(x.src)}]</b></div></div>`).join('')}</div>${b.caption ? `<p class="cap">${R(b.caption)}</p>` : ''}`,
  nodes: (b) => `<div class="blk">${bh(b.title)}<ol class="nodes">${b.items.map((x) => `<li><small>${R(x[0])}</small>${R(x[1])}</li>`).join('')}</ol>${b.caption ? `<p class="cap">${R(b.caption)}</p>` : ''}</div>`,
  cards: (b) => `<div class="blk">${bh(b.title)}<div class="cards">${b.items.map((x) => `<div class="card ${x.hi ? 'hi' : ''}">${x.tag ? `<div class="tag">${R(x.tag)}</div>` : ''}<h3>${R(x.title)}</h3>${x.body ? `<p>${R(x.body)}</p>` : ''}${x.q ? `<p class="q"><b>${R(b.qlabel || 'PERTANYAAN AWAL')}</b> ${R(x.q)}</p>` : ''}</div>`).join('')}</div></div>`,
  bars: (b) => { const vals = b.items.map((x) => facts[x.token].v), max = Math.max(...vals, b.max || 0); return `<div class="blk">${bh(b.title)}<div class="bars" role="img" aria-label="${esc(b.items.map((x) => T(x.label) + ' ' + T(`{{${x.token}}}`)).join('; '))}">${b.items.map((x, i) => `<div class="br ${x.hi ? 'hi' : ''}"><span class="l">${R(x.label)}</span><span class="track"><span style="width:${(100 * vals[i] / max).toFixed(1)}%"></span></span><span class="v">${x.suffix ? R(`{{${x.token}}}${x.suffix}`) : F(x.token)}</span></div>`).join('')}</div>${b.caption ? `<p class="cap">${R(b.caption)}</p>` : ''}</div>`; },
  ledger: (b) => `<div class="blk ledger">${bh(b.title)}<div class="lines">${b.lines.map(([l, t, minus]) => `<div class="ln"><span>${R(l)}</span><span>${minus ? '−' : ''}${R(t)}</span></div>`).join('')}<div class="ln tot"><span>${R(b.total[0])}</span><span>${R(b.total[1])}</span></div></div></div>`,
  units: (b) => `<div class="blk"><div class="unitgrid" role="img" aria-label="${R(b.label)}">${Array.from({ length: b.total }, (_, i) => `<span class="${i < b.on ? 'on' : ''}"></span>`).join('')}</div><p class="cap">${R(b.label)}</p></div>`,
  formulas: (b) => `<div class="blk formulas">${b.items.map(([n, f]) => `<div><div class="n">${R(n)}</div><div class="f">${R(f)}</div></div>`).join('')}</div>${b.caption ? `<p class="cap">${R(b.caption)}</p>` : ''}`,
  diagram: (b) => `<figure class="blk dgf"><div class="dg-scroll" tabindex="0" role="region" aria-label="${esc(b.id || 'Diagram')} (bisa digeser)">${diagram(sim, b.kind, b.opts || {})}</div>${b.caption ? `<figcaption class="cap">${b.id ? `<b class="mono">${esc(b.id)}</b> · ` : ''}${R(b.caption)}</figcaption>` : ''}</figure>`,
  sources: () => RCTX.ch.sources.length ? `<div class="blk">${bh('Sumber')}<div class="src">${RCTX.ch.sources.map((s) => `<div><b>${esc(s.id)}</b> ${R(s.org)}: <a href="${esc(s.url)}" target="_blank" rel="noopener">${R(s.title)}</a> · <span class="st">${esc(s.status)}</span></div>`).join('')}</div></div>` : '',
};
function block(b) { const f = B[b.type]; if (!f) throw new Error('unknown block type ' + b.type); return f(b); }

/* ---------- CH06 (approved V02 prototype pages, ported) ---------- */
const CH06 = C06 ? createCh06({ content: C06, R, T, F, X, esc, state, store, toast, photoMeta, meta: (pg) => meta(pg), waBlock: (k) => waBlock(k) }) : null;
if (CH06) IMPL.splice(IMPL.findIndex((i) => i.ch === 'CH07'), 0, ...CH06.impl);
const MODS06 = Object.fromEntries(list06(sim).map((m) => [m.id, { name: m.name, home: m.page, blurb: m.context.split('. ')[0] + '.', ch06: true }]));
const HUB = Object.fromEntries(Object.entries({ ...MODULES, ...MODS06 }).sort((a, b) => a[1].home - b[1].home));
const mountAny = (el, id, ctx) => (MODS06[id] ? mount06(el, id, { sim, store, toast, instance: ctx.instance === 'hub' ? 'hub' : 'read' }) : mountModule(el, id, ctx));

/* ---------- pages ---------- */
const bmIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
const meta = (pg) => { const s = secOf(pg.page); return `<div class="pg-meta"><span class="tags"><span class="pn">${pg.page}</span><span>${esc(s.content_id)} · ${esc(s.short)}</span>${state.read[pg.page] ? '<span class="rd">DIBACA</span>' : ''}${pathFocus(pg.ch.chapter.id) ? `<span class="fc">FOKUS JALUR ${state.path}</span>` : ''}</span><button type="button" class="bm-btn" data-bm="${pg.page}" aria-pressed="${state.bm.includes(pg.page)}" aria-label="Tandai halaman ${pg.page}">${bmIcon}</button></div>`; };
const chapterOutput = (c) => { const id = `out.${c.chapter.id}`, on = implDone(id); return `<div class="blk outbox"><h4 class="bh">Output ${esc(c.chapter.id)} · centang saat selesai</h4><ul class="checklist"><li><label><input type="checkbox" data-impl="${id}" ${on ? 'checked' : ''}><span>${R(c.chapter.output)} <span class="muted">· ${esc(c.chapter.kit)}</span></span></label></li></ul></div>`; };

function renderPage(pg) {
  const c = pg.ch;
  if (c === C06) return CH06.render(pg);
  RCTX = { page: pg.page, idx: 0, act: 0, ch: c };
  if (pg.opener) {
    const o = pg.opener;
    return `<article class="pg opener" id="p${pg.page}" data-page="${pg.page}" aria-labelledby="h${pg.page}">
      <div class="op-hero"><img src="shared/photos/${esc(o.photo.asset)}.jpg" alt="" fetchpriority="high"><div class="op-in">${meta(pg)}<div class="op-no" aria-hidden="true">${esc(c.chapter.number)}</div><div class="kicker">${R(shared.parts[c.chapter.part])}</div><h1 id="h${pg.page}">${R(c.chapter.title)}</h1><div class="sub">${R(c.chapter.title_id)}</div><div class="q">“${R(c.chapter.customer_question)}”</div></div></div>
      <div class="op-body"><h2 class="hl">${R(o.headline)}</h2><div class="blk body">${o.intro.map((t) => `<p>${R(t)}</p>`).join('')}</div>${o.pull ? `<blockquote class="blk pull">${R(o.pull)}</blockquote>` : ''}
        ${[...(pg.lower?.left || []), ...(pg.lower?.right || [])].map(block).join('')}
        <p class="cap" style="color:var(--n30)">Foto: ${R(o.photo.caption)}</p></div></article>`;
  }
  const body = (pg.rows || []).map((r) => r.blocks.map(block).join('')).join('');
  const last = pg.page === c.chapter.page_range[1];
  return `<article class="pg ${pg.cls === 'paper' ? 'paperpg' : ''}" id="p${pg.page}" data-page="${pg.page}" aria-labelledby="h${pg.page}">${meta(pg)}<div class="kicker">${R(pg.kicker)}</div><h2 class="title" id="h${pg.page}">${R(pg.title)}</h2>${pg.dek ? `<p class="dek">${R(pg.dek)}</p>` : ''}${body}${last ? chapterOutput(c) : ''}${pg.note ? `<div class="note"><b>CATATAN</b> · ${R(pg.note)}</div>` : ''}</article>`;
}
for (const c of CHS) for (const p of c.pages) { const walk = (b) => { if (b.type === 'module' && MODULES[b.id]?.form) formPages.add(p.page); (b.blocks || []).forEach(walk); }; (p.rows || []).forEach((r) => r.blocks.forEach(walk)); }

/* ---------- reading view: one chapter at a time ---------- */
const readEl = $('#view-read');
let CUR = null, curPage = 1;
const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) visible.add(+en.target.dataset.page); else visible.delete(+en.target.dataset.page); }), { threshold: [0, 0.25, 0.5] });
const visible = new Set(), seen = {};
function showChapter(c) {
  if (CUR === c) return;
  CUR = c; visible.clear(); io.disconnect();
  readEl.innerHTML = c.pages.map((p) => renderPage(PG[p.page])).join('') + chapterFooter(c);
  if (c === C06) CH06.bind(readEl);
  $$('[data-wa]', readEl).forEach(waUpdate); // fill the WhatsApp preview on first render, as the prototype does
  $$('.mod-mount', readEl).forEach((el) => mountAny(el, el.dataset.mod, { ...modCtx(+el.dataset.page), ...(el.dataset.days ? { days: el.dataset.days.split(',').map(Number), instance: 'day' } : {}) }));
  $$('.pg', readEl).forEach((el) => io.observe(el));
  $('#tb-ch').textContent = `${c.chapter.number} · ${c.chapter.title}`;
  renderNav();
}
const chapterFooter = (c) => { const i = CHS.indexOf(c), prev = CHS[i - 1], nx = CHS.find((x) => x.chapter.id === c.chapter.next.id); if (c.chapter.next.id === 'END') return `<nav class="chnav" aria-label="Bab sebelumnya dan akhir buku">${prev ? `<a class="btn ghost" href="#/baca/${prev.chapter.page_range[0]}">← ${esc(prev.chapter.id)} ${esc(prev.chapter.title)}</a>` : '<span></span>'}<a class="btn navy" href="#/modul/MOD-12A">${esc(c.chapter.next.title)} · buka 14-Day Tracker →</a></nav>`; /* next follows the book order: CH05 → CH06 (separate prototype), not CH07 */ return `<nav class="chnav" aria-label="Bab sebelumnya dan berikutnya">${prev ? `<a class="btn ghost" href="#/baca/${prev.chapter.page_range[0]}">← ${esc(prev.chapter.id)} ${esc(prev.chapter.title)}</a>` : '<span></span>'}${nx ? `<a class="btn navy" href="#/baca/${nx.chapter.page_range[0]}">${esc(nx.chapter.id)} ${esc(nx.chapter.title)} →</a>` : `<a class="btn" href="#/baca" data-soon="${esc(c.chapter.next.id)}" aria-disabled="true">${esc(c.chapter.next.id)} ${esc(c.chapter.next.title)} →</a>`}</nav>`; };
const modCtx = (page) => ({ sim, store, toast, facts, R, T, page, pages: PG, state, shared, setPath, onSave: () => { updateMeters(); } });

setInterval(() => { // reading progress: page ≥ half visible for ≥ 4 s
  if (readEl.hidden || document.hidden) return;
  for (const n of visible) {
    const el = document.getElementById('p' + n); if (!el) continue;
    const r = el.getBoundingClientRect(), shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 56);
    if (shown >= Math.min(innerHeight * 0.5, r.height * 0.5)) {
      seen[n] = (seen[n] || 0) + 0.5;
      if (seen[n] >= 4 && !state.read[n]) { state.read[n] = Date.now(); store.set('read', state.read); refreshMeta(n); renderNav(); }
    }
  }
}, 500);
function onScroll() {
  if (readEl.hidden || !CUR) return;
  const doc = document.documentElement, max = doc.scrollHeight - innerHeight;
  $('#readbar').style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  let best = CUR.pages[0].page;
  for (const el of $$('.pg', readEl)) { if (el.getBoundingClientRect().top <= innerHeight * 0.35) best = +el.dataset.page; else break; }
  if (best !== curPage) { curPage = best; store.set('last', curPage); updateMeters(); updateBmBtn(); history.replaceState(null, '', '#/baca/' + curPage); }
}
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
function refreshMeta(n) { const el = document.getElementById('p' + n); if (el) el.querySelector('.pg-meta').outerHTML = meta(PG[n]); }
const refreshMetas = () => CUR && CUR.pages.forEach((p) => refreshMeta(p.page));

/* ---------- nav ---------- */
function setPath(code) {
  state.path = state.path === code ? null : code; store.set('path', state.path);
  renderNav(); refreshMetas();
  $$('[data-pc]').forEach((el) => { const on = el.dataset.pc === state.path; el.classList.toggle('on', on); const b = el.querySelector('[data-setpath]'); b.className = `btn ${on ? 'navy' : 'ghost'}`; b.setAttribute('aria-pressed', on); b.textContent = on ? `Jalur ${el.dataset.pc} dipilih` : `Pilih jalur ${el.dataset.pc}`; });
  $$('.route .rt').forEach((el, i) => el.classList.toggle('on', routeBlock.paths[i].code === state.path));
  document.dispatchEvent(new CustomEvent('cl:path'));
  toast(state.path ? `Jalur ${state.path} · ${PATHS[state.path].name} dipilih. Bab yang jadi fokus ditandai.` : 'Jalur dihapus. Semua bab tetap terbuka.');
}
function renderNav() {
  $('#paths').innerHTML = Object.entries(PATHS).map(([k, p]) => `<button type="button" role="radio" aria-checked="${state.path === k}" data-path="${k}"><b>${k}</b>${esc(p.name)}</button>`).join('');
  $('#path-desc').textContent = state.path ? `Urutan: ${PATHS[state.path].steps.map(([c, t]) => `${c} ${t}`).join(' → ')}. Semua halaman tetap bisa dibaca.` : 'Pilih jalur untuk menandai bab yang jadi fokus. Semua konten tetap terbuka.';
  if (CUR) {
    $('#toc-lab').textContent = `${CUR.chapter.id} · ${CUR.chapter.title}`;
    $('#toc').innerHTML = CUR.sections.map((s) => `<li><a class="sec" href="#/baca/${s.pages[0]}"><span class="id">${esc(s.content_id)}</span><span>${R(s.title)}</span></a><div class="pgs">${s.pages.map((n) => `<a href="#/baca/${n}" class="${state.read[n] ? 'read' : ''}" data-navpg="${n}" aria-label="Halaman ${n}${state.read[n] ? ', sudah dibaca' : ''}">${n}</a>`).join('')}</div></li>`).join('');
  }
  $('#chapters').innerHTML = BOOK.map(([n, t, p]) => {
    const c = CHS.find((x) => x.chapter.number === n);
    if (c) { const nr = c.pages.filter((x) => state.read[x.page]).length; return `<li class="on ${CUR === c ? 'cur' : ''} ${pathFocus(c.chapter.id) ? 'focus' : ''}"><b>CH${n}</b><a href="#/baca/${c.chapter.page_range[0]}">${esc(t)}</a><em>${nr}/${c.pages.length}</em></li>`; }
    return `<li><b>CH${n}</b><span>${esc(t)}</span><em>SEGERA</em></li>`;
  }).join('');
  $('#bm-count').textContent = state.bm.length;
  updateMeters();
}
function updateMeters() {
  const nRead = ALL.filter((p) => state.read[p.page]).length, rPct = Math.round((nRead / ALL.length) * 100);
  const nImpl = IMPL.filter((i) => implDone(i.id)).length, iPct = Math.round((nImpl / IMPL.length) * 100);
  $('#m-read').textContent = rPct + '%'; $('#m-read-bar').style.width = rPct + '%'; $('#m-read-sub').textContent = `${nRead} dari ${ALL.length} halaman`;
  $('#m-impl').textContent = iPct + '%'; $('#m-impl-bar').style.width = iPct + '%'; $('#m-impl-sub').textContent = `${nImpl} dari ${IMPL.length} langkah selesai`;
  $$('[data-navpg]').forEach((a) => a.classList.toggle('cur', +a.dataset.navpg === curPage));
}
const nav = $('#nav'), scrim = $('#scrim'), btnNav = $('#btn-nav');
const setNav = (open) => { nav.classList.toggle('open', open); scrim.hidden = !open; btnNav.setAttribute('aria-expanded', open); $('#bn-menu').setAttribute('aria-expanded', open); };
$('#bn-menu').onclick = () => setNav(!nav.classList.contains('open'));
btnNav.onclick = () => setNav(!nav.classList.contains('open'));
scrim.onclick = () => setNav(false);
nav.addEventListener('click', (e) => { const p = e.target.closest('[data-path]'); if (p) { setPath(p.dataset.path); return; } if (e.target.closest('a')) setNav(false); });

/* ---------- bookmarks ---------- */
function toggleBm(n) {
  const i = state.bm.indexOf(n); if (i >= 0) state.bm.splice(i, 1); else state.bm.push(n);
  state.bm.sort((a, b) => a - b); store.set('bm', state.bm); refreshMeta(n); updateBmBtn(); $('#bm-count').textContent = state.bm.length;
  toast(i >= 0 ? `Penanda hlm. ${n} dihapus.` : `Hlm. ${n} ditandai.`);
}
const updateBmBtn = () => $('#btn-bm').setAttribute('aria-pressed', state.bm.includes(curPage));
$('#btn-bm').onclick = () => { if (!readEl.hidden) toggleBm(curPage); else toast('Buka halaman bacaan untuk menandai.'); };

/* ---------- global interactions ---------- */
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.impl) {
    if (t.checked) state.impl[t.dataset.impl] = Date.now(); else delete state.impl[t.dataset.impl];
    store.set('impl', state.impl);
    $$(`[data-impl="${t.dataset.impl}"]`).forEach((x) => { x.checked = t.checked; const b = x.closest('[data-impl-box]'); if (b) { b.classList.toggle('done', t.checked); x.nextElementSibling.textContent = t.checked ? 'Selesai' : 'Tandai selesai'; } });
    updateMeters(); if (t.checked) toast('Langkah implementasi tercatat.');
  } else if (t.dataset.chk) { if (t.checked) state.chk[t.dataset.chk] = true; else delete state.chk[t.dataset.chk]; store.set('chk', state.chk); }
});
document.addEventListener('input', (e) => { const w = e.target.closest('[data-ws]'); if (w && e.target.dataset.wsi != null) { state.ws[`${w.dataset.ws}.${e.target.dataset.wsi}`] = e.target.value; store.set('ws', state.ws); } });
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a'); if (!t) return;
  if (t.dataset.bm) toggleBm(+t.dataset.bm);
  else if (t.dataset.setpath) setPath(t.dataset.setpath);
  else if (t.dataset.wsd != null) { const w = t.closest('[data-ws]'), k = `${w.dataset.ws}.dec`, i = +t.dataset.wsd; state.ws[k] = state.ws[k] === i ? null : i; store.set('ws', state.ws); $$('[data-wsd]', w).forEach((b) => b.setAttribute('aria-pressed', state.ws[k] === +b.dataset.wsd)); }
  else if (t.dataset.soon) { e.preventDefault(); toast(`${t.dataset.soon} belum tersedia di app ini. Versi PDF menyusul per batch.`); }
  else if (CH06 && CH06.onClick(t)) { /* handled by ch06.js */ }
  else if (t.hasAttribute('data-wa-copy')) { const msg = waMessage(t.closest('[data-wa]')); (navigator.clipboard?.writeText(msg) || Promise.reject()).then(() => toast('Pesan disalin. Tempel di WhatsApp ke ' + shared.tools_access.confirm.display + '.'), () => toast('Tidak bisa menyalin otomatis. Salin dari pratinjau.')); }
});

/* ---------- WhatsApp confirmation (DL-012): builds a wa.me link only, nothing is stored or sent by the app ---------- */
function waBlock(key) {
  const c = shared.tools_access.confirm, id = (k) => `wa-${key}-${k}`;
  return `<div class="blk wa-box" data-wa="${key}"><div class="wa-head"><b>LANGKAH 2 · KONFIRMASI VIA WHATSAPP</b><span class="mono">${esc(c.display)}</span></div>
    <p class="cap" style="color:var(--n70);margin:8px 0 10px">Setelah daftar akun, isi data di bawah. Pesan konfirmasi terisi otomatis; tidak ada data yang disimpan oleh app.</p>
    <div class="mod-form">
      <div class="fld"><label for="${id('nama')}">Nama</label><div class="in"><input id="${id('nama')}" data-waf="nama" autocomplete="name"></div></div>
      <div class="fld"><label for="${id('email')}">Email akun (= email pembelian)</label><div class="in"><input id="${id('email')}" data-waf="email" type="email" inputmode="email" autocomplete="email"></div><div class="msg" aria-live="polite"></div></div>
      <div class="fld"><label for="${id('order')}">No. order (jika ada)</label><div class="in"><input id="${id('order')}" data-waf="order" autocomplete="off"></div></div>
      <div class="fld"><label for="${id('bump')}">Tambahan yang dibeli</label><div class="in"><select id="${id('bump')}" data-waf="bump" class="field-sel"><option>tidak ada</option><option>Bump 01 tools 30 hari</option><option>Bump 02 Playbook App</option><option>Bump 01 + Bump 02</option></select></div></div>
    </div><pre class="wa-prev" role="note" aria-label="Pratinjau pesan WhatsApp"></pre>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn wa-go" target="_blank" rel="noopener" href="${esc(c.url)}">Kirim konfirmasi via WhatsApp ↗</a><button type="button" class="btn ghost" data-wa-copy>Salin pesan</button></div></div>`;
}
function waMessage(box) {
  const v = (k) => box.querySelector(`[data-waf="${k}"]`).value.trim(), t = shared.tools_access.confirm.template;
  return [t[0], `Nama: ${v('nama')}`, `Email akun (sama dengan email pembelian): ${v('email')}`, `No. order (jika ada): ${v('order') || '-'}`, t[4], `Tambahan: ${v('bump')}`].join('\n');
}
function waUpdate(box) {
  const msg = waMessage(box), email = box.querySelector('[data-waf="email"]'), bad = email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  email.closest('.fld').classList.toggle('err', !!bad); email.closest('.fld').querySelector('.msg').textContent = bad ? 'Format email belum benar.' : '';
  box.querySelector('.wa-prev').textContent = msg;
  box.querySelector('.wa-go').href = `https://wa.me/${shared.tools_access.confirm.number}?text=${encodeURIComponent(msg)}`;
}
document.addEventListener('input', (e) => { const wb = e.target.closest('[data-wa]'); if (wb) waUpdate(wb); });
document.addEventListener('change', (e) => { const wb = e.target.closest('[data-wa]'); if (wb) waUpdate(wb); });

/* ---------- panels ---------- */
const panel = $('#view-panel');
const TOOLS = [
  { id: 'VCP', stage: 'CF03 · DEVELOP', role: 'Spesifikasi, vendor, sampling dan rencana produksi.', ch: 'CH04–CH05' },
  { id: 'PCC', stage: 'CF04 · CALCULATE', role: 'Profit Clarity Calculator: biaya, overhead, harga dan target.', ch: 'CH06–CH07' },
  { id: 'DE', stage: 'CF05 · VALIDATE', role: 'Permintaan, modal, kuantitas, risiko dan keputusan go / revise / stop.', ch: 'CH07–CH08' },
];
const views = {
  modul(id) {
    const ids = Object.keys(HUB).filter((k) => !id || k === id);
    panel.innerHTML = `<div class="wrap"><div class="kicker">MODUL INTERAKTIF · ${PART_LABEL.toUpperCase()}</div><h2 class="title">${id ? esc(HUB[id]?.name || 'Modul') : 'Modul interaktif, satu sumber angka.'}</h2><p class="dek">Rumus yang sama dengan PDF (${FORMULA_VERSION}). Semua modul punya versi manual di halaman bacaannya, dan isian lo hanya tersimpan di perangkat ini.</p>
      ${id ? '' : `<div class="tile-grid">${ids.map((k) => `<a class="tile" href="#/modul/${k}"><span class="t">${k} · hlm. ${HUB[k].home}</span><h3>${esc(HUB[k].name)}</h3><p>${esc(HUB[k].blurb)}</p></a>`).join('')}</div>`}
      ${id && HUB[id] ? `<div class="mod-mount" data-mod="${esc(id)}" data-page="${HUB[id].home}"></div><p class="cap" style="margin-top:10px"><a href="#/baca/${HUB[id].home}">Baca konteks di hlm. ${HUB[id].home}</a> · <a href="#/modul">Semua modul</a></p>` : ''}</div>`;
    $$('.mod-mount', panel).forEach((el) => mountAny(el, el.dataset.mod, { ...modCtx(+el.dataset.page), instance: 'hub' }));
  },
  progres() {
    const nRead = ALL.filter((p) => state.read[p.page]).length;
    panel.innerHTML = `<div class="wrap"><div class="kicker">PROGRES</div><h2 class="title">Membaca dan mengerjakan dihitung terpisah.</h2>
      <p class="dek">Progres membaca naik otomatis saat halaman benar-benar terlihat beberapa detik. Progres implementasi hanya naik saat lo menandai langkah selesai.</p>
      <div class="blk kpis"><div class="kpi"><div class="l">Membaca</div><div class="v">${nRead}/${ALL.length}</div><div class="s">halaman ${PART_LABEL}</div></div><div class="kpi hi"><div class="l">Implementasi</div><div class="v">${IMPL.filter((i) => implDone(i.id)).length}/${IMPL.length}</div><div class="s">action point & output bab</div></div><div class="kpi"><div class="l">14-Day Tracker</div><div class="v">${trackerSnapshot({ store }).cnt.documented}/14</div><div class="s"><a href="#/modul/MOD-12A">documented · ${trackerSnapshot({ store }).cnt.blocked} blocked</a></div></div><div class="kpi"><div class="l">Jalur</div><div class="v">${state.path || '—'}</div><div class="s">${state.path ? esc(PATHS[state.path].name) : 'belum dipilih'}</div></div></div>
      ${CHS.map((c) => `<div class="blk"><h4 class="bh">${esc(c.chapter.id)} · ${esc(c.chapter.title)} · dibaca ${c.pages.filter((p) => state.read[p.page]).length}/${c.pages.length}</h4><ul class="checklist">${IMPL.filter((i) => i.ch === c.chapter.id).map((i) => `<li><label><input type="checkbox" ${i.auto ? 'disabled' : `data-impl="${i.id}"`} ${implDone(i.id) ? 'checked' : ''}><span><b class="mono" style="font-size:12px;color:var(--deep)">HLM. ${i.page}</b> ${esc(i.text)}</span></label></li>`).join('')}</ul>
        <div class="pgs" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${c.pages.map((p) => `<a href="#/baca/${p.page}" class="${state.read[p.page] ? 'btn navy' : 'btn ghost'}" style="min-width:52px;padding:8px" aria-label="Halaman ${p.page}${state.read[p.page] ? ', sudah dibaca' : ''}">${p.page}</a>`).join('')}</div></div>`).join('')}
      <div class="blk" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" id="exp">Ekspor progres (JSON)</button><button type="button" class="btn ghost" id="rst">Reset progres di perangkat ini</button></div>
      <p class="cap">Progres disimpan di browser ini saja (localStorage). Sinkronisasi antar perangkat butuh akun dan database yang belum diaudit (AUD-13).</p></div>`;
    $('#exp').onclick = () => { const all = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(NS)) all[k.slice(NS.length)] = JSON.parse(localStorage.getItem(k)); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: `CLARITY LAB Playbook App · ${PART_LABEL}`, calc: FORMULA_VERSION, exported_at: new Date().toISOString(), data: all }, null, 2)], { type: 'application/json' })); a.download = 'playbook-progres.json'; a.click(); };
    $('#rst').onclick = (e) => { if (!armed(e.currentTarget, 'Yakin hapus semua? Klik lagi')) return; const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(NS)) ks.push(k); } ks.forEach((k) => localStorage.removeItem(k)); location.hash = '#/baca/1'; location.reload(); };
  },
  kit(id) { // B6: map of KIT-01..05 pages to the Playbook pages / modules that explain or calculate them (no new module, XC-14)
    const ks = KITS.filter((k) => !id || k.id === id);
    panel.innerHTML = `<div class="wrap"><div class="kicker">IMPLEMENTATION KITS · A4 WORKBOOK</div><h2 class="title">${id && ks[0] ? esc(ks[0].id + ' · ' + ks[0].title) : 'Lima workbook, satu buku.'}</h2>
      <p class="dek">Kit adalah workbook PDF A4 untuk dicetak atau diisi manual, permanen dan tetap bisa dipakai tanpa tools. Halaman ini memetakan tiap halaman kit ke halaman Playbook dan modul app yang menjelaskan atau menghitungnya.</p>
      ${!id && STAGING && STAGING.downloads ? `<div class="blk"><h4 class="bh">Unduhan build review</h4><ul class="checklist">${STAGING.downloads.map((d) => `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.label)}</a> <span class="muted">· ${esc(d.size)}</span></li>`).join('')}</ul></div>` : ''}${id ? '' : `<div class="tile-grid">${KITS.map((k) => `<a class="tile" href="#/kit/${k.id}"><span class="t">${k.id} · ${esc(k.stage)} · ${k.pages.length} hlm.</span><h3>${esc(k.title)}</h3><p>Pendamping ${k.chapters.join(' · ')}. ${k.pages.filter((p) => p.app).length} halaman punya pasangan di app.</p></a>`).join('')}</div>`}
      ${id ? ks.map((k) => `<div class="blk"><h4 class="bh">${esc(k.id)} · ${esc(k.pdf)}</h4><div class="tbl" tabindex="0" role="region" aria-label="Peta halaman ${esc(k.id)}"><table class="cl-table"><thead><tr><th>Hlm.</th><th>Halaman kit</th><th>Di Playbook / app</th></tr></thead><tbody>
        ${k.pages.map((p) => `<tr><td class="mono">${String(p.page).padStart(2, '0')}</td><td><b>${esc(p.title)}</b>${p.sub ? `<br><span class="muted">${esc(p.sub)}</span>` : ''}</td><td>${p.app ? `<a href="#/baca/${p.app.page}">hlm. ${p.app.page}</a>${p.app.module ? ` · <a href="#/modul/${p.app.module}">${esc(p.app.module)} ${esc(HUB[p.app.module]?.name || '')}</a>` : ''}` : '<span class="muted">manual</span>'}</td></tr>`).join('')}</tbody></table></div>
        ${k.pdf_url ? `<p class="blk"><a class="btn navy" href="${esc(k.pdf_url)}" target="_blank" rel="noopener">Buka PDF ${esc(k.id)} (A4, ${esc(k.pdf_pages || '')} hlm. PDF)</a></p>` : ''}<p class="cap">Proof ${esc(k.version)} · format ${esc(k.format)}. ${k.pdf_url ? 'PDF ini disertakan di build review.' : 'File PDF dikirim terpisah dari app.'}</p></div>`).join('') + '<p class="cap"><a href="#/kit">Semua kit</a></p>' : ''}</div>`;
  },
  penanda() {
    panel.innerHTML = `<div class="wrap"><div class="kicker">PENANDA</div><h2 class="title">Halaman yang lo tandai.</h2>${state.bm.length ? `<div class="bm-list blk">${state.bm.filter((n) => PG[n]).map((n) => `<a href="#/baca/${n}"><span>HLM. ${n}</span><span>${R(PG[n].title || PG[n].ch.chapter.title)}<small>${esc(secOf(n).content_id)} · ${esc(PG[n].ch.chapter.title)}</small></span></a>`).join('')}</div>` : '<p class="empty">Belum ada penanda. Ketuk ikon penanda di pojok halaman atau di bar atas.</p>'}</div>`;
  },
  async tools() {
    const acc = await loadAccount();
    const ta = shared.tools_access;
    const isConnected = !!acc;
    const toolCards = TOOLS.map((t) => {
      const info = acc?.tools?.[t.id];
      const active = info && ['lifetime', 'trial', 'admin'].includes(info.status);
      const badge = info
        ? `<span class="status ${active ? 'on' : info.status === 'expired' ? 'warn' : 'off'}" style="margin-bottom:8px;display:inline-block;">${esc(info.label)}${info.expires_at ? ' · s/d ' + esc(fmtShortDate(info.expires_at)) : ''}</span>`
        : '';
      const action = info
        ? `<p style="margin:12px 0 0"><a class="btn ${active ? 'navy' : 'ghost'}" href="${esc(info.url)}">${active ? 'Buka ' + t.id + ' →' : 'Lihat Paket →'}</a></p>`
        : '';
      return `<div class="tile"><span class="t">${t.stage} · ${t.ch}</span><h3>${t.id}</h3>${badge}<p>${esc(t.role)}</p>${action}</div>`;
    }).join('');
    panel.innerHTML = `<div class="wrap"><div class="kicker">TOOLS · TERHUBUNG KE AKUN WEB</div><h2 class="title">VCP · PCC · DE, satu akun.</h2>
      <div class="blk navybox"><b>${isConnected ? 'AKUN TERHUBUNG' : 'AKSES TOOLS'}</b>${isConnected ? `Login sebagai <strong>${esc(acc.user.name)}</strong> (${esc(acc.user.email)}). Status akses di bawah diambil langsung dari database claritylab.id.` : esc(ta.note)}
        <p style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0"><a class="btn" href="${esc(acc?.urls?.dashboard || '/dashboard')}">Buka Dashboard →</a><a class="btn ghost" href="${esc(acc?.urls?.products || '/products')}">Lihat Katalog Produk</a></p>
      </div>
      <div class="tile-grid">${toolCards}</div>
      <p class="cap blk">Semua langkah di buku juga tetap bisa dikerjakan manual lewat worksheet, kalkulator di app ini, Income Planner, dan lembar cost sheet CH06 (<a href="#/baca/87">hlm. 87</a>).</p></div>`;
  },
  async akses() {
    panel.innerHTML = `<div class="wrap"><div class="kicker">STATUS AKSES</div><h2 class="title">Akses &amp; pembelian lo.</h2><p class="dek">Mengambil status terbaru dari database claritylab.id…</p></div>`;
    const acc = await loadAccount(true);
    if (!acc) {
      panel.innerHTML = `<div class="wrap"><div class="kicker">STATUS AKSES</div><h2 class="title">Akses &amp; pembelian lo.</h2>
        <div class="blk warn"><b>MODE OFFLINE</b>Tidak bisa terhubung ke server claritylab.id saat ini. Pastikan koneksi internet aktif untuk melihat status pembelian terbaru.</div>
        <p class="blk"><button type="button" class="btn navy" onclick="location.reload()">Muat Ulang</button></p></div>`;
      return;
    }
    const pbActive = acc.playbook?.state === 'active';
    const betaState = acc.beta?.state || 'none';
    const toolRows = ['VCP', 'PCC', 'DE'].map((code) => {
      const t = acc.tools?.[code];
      if (!t) return '';
      const cls = ['lifetime', 'admin'].includes(t.status) ? 'on' : t.status === 'trial' ? 'warn' : 'off';
      const note = t.status === 'admin'
        ? 'Akses penuh administrator.'
        : t.status === 'lifetime'
          ? 'Akses permanen terhubung dengan akun.'
          : t.status === 'trial'
            ? (t.expires_at ? `Aktif s/d ${fmtShortDate(t.expires_at)} (23.59 WIB).` : 'Masa trial aktif.')
            : t.status === 'expired'
              ? `Masa trial berakhir ${t.expires_at ? fmtShortDate(t.expires_at) : ''}.`
              : 'Belum aktif di akun ini.';
      const btn = ['lifetime', 'trial', 'admin'].includes(t.status)
        ? `<a href="${esc(t.url)}">Buka →</a>`
        : `<a href="${esc(acc.urls.products)}">Beli →</a>`;
      return `<tr><td><b>${esc(t.name)} (${code})</b></td><td><span class="status ${cls}">${esc(t.label)}</span></td><td>${esc(note)} ${btn}</td></tr>`;
    }).join('');

    const orderRows = (acc.orders || []).length
      ? acc.orders.map((o) => `<tr><td class="mono">${esc(o.id)}</td><td>${esc(fmtShortDate(o.date))}</td><td>${esc((o.items || []).join(', ') || 'Produk')}</td><td class="n">Rp${Number(o.amount || 0).toLocaleString('id-ID')}</td><td><span class="status ${['PAID', 'SUCCESS'].includes(o.status) ? 'on' : 'warn'}">${esc(o.status)}</span></td></tr>`).join('')
      : `<tr><td colspan="5" style="text-align:center;color:var(--n50);">Belum ada riwayat transaksi tercatat di akun ini.</td></tr>`;

    const betaLabel = betaState === 'active'
      ? ['on', acc.beta?.source === 'admin' ? 'ADMIN PREVIEW' : 'AKTIF']
      : betaState === 'scheduled'
        ? ['warn', 'TERJADWAL']
        : betaState === 'expired'
          ? ['off', 'EXPIRED']
          : ['off', 'NONAKTIF'];

    const installSection = isStandaloneApp()
      ? `<p class="cap blk" style="color:#16a34a;font-weight:700;">App ini sudah terpasang di perangkat lo sebagai aplikasi.</p>`
      : `<div class="blk navybox"><b>PASANG SEBAGAI APLIKASI HP</b>Supaya bisa dibuka langsung dari layar utama HP (tanpa buka browser dulu):
          <ul style="margin:8px 0 12px 18px;font-size:14px;line-height:1.5;">
            <li><b>Android (Chrome):</b> tekan tombol <b>Pasang App</b> di bawah atau menu <b>⋮ → Install app / Add to Home Screen</b>.</li>
            <li><b>iPhone (Safari):</b> tap ikon <b>Share (□↑)</b> → pilih <b>Add to Home Screen</b>.</li>
          </ul>
          ${deferred ? `<button type="button" class="btn" id="acc-install-btn">Pasang App Sekarang</button>` : ''}
        </div>`;

    panel.innerHTML = `<div class="wrap"><div class="kicker">STATUS AKSES · LIVE DATABASE</div><h2 class="title">${esc(acc.user.name)}</h2>
      <p class="dek">${esc(acc.user.email)}${acc.user.is_admin ? ' · <b>Admin</b>' : ''} — data tersinkron langsung dari database claritylab.id.</p>
      <div class="blk tbl"><table class="cl-table acc-table"><thead><tr><th>Produk</th><th>Status</th><th>Keterangan</th></tr></thead><tbody>
        <tr><td><b>Playbook App (Full)</b></td><td><span class="status ${pbActive ? 'on' : 'off'}">${pbActive ? (acc.playbook?.source === 'admin' ? 'ADMIN AKTIF' : 'LIFETIME') : 'NONAKTIF'}</span></td><td>Edisi lengkap 13 bab (170 halaman) + PDF Audit 7 Hari.</td></tr>
        <tr><td><b>Playbook 7-Day Beta</b></td><td><span class="status ${betaLabel[0]}">${betaLabel[1]}</span></td><td>${acc.beta?.last_day ? `Periode s/d ${esc(fmtShortDate(acc.beta.last_day))} (23.59 WIB).` : 'Edisi ringkas Founding Readers 7 hari.'}</td></tr>
        ${toolRows}
      </tbody></table></div>
      <div class="blk" style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn navy" href="${esc(acc.urls.dashboard)}">Buka Dashboard Web →</a>
        <a class="btn ghost" href="${esc(acc.urls.products)}">Beli / Upgrade Produk</a>
      </div>
      ${installSection}
      <h4 class="bh blk">Riwayat Pembelian Akun</h4>
      <div class="blk tbl"><table class="cl-table"><thead><tr><th>Order</th><th>Tanggal</th><th>Produk</th><th class="n">Total</th><th>Status</th></tr></thead><tbody>${orderRows}</tbody></table></div>
      <p class="cap">Catatan: progres baca &amp; catatan worksheet tersimpan di perangkat ini (localStorage) agar tetap bisa dibuka offline. Status pembelian &amp; akses selalu mengikuti akun claritylab.id saat online.</p></div>`;

    const ib = $('#acc-install-btn');
    if (ib && deferred) {
      ib.onclick = async () => { deferred.prompt(); await deferred.userChoice; deferred = null; ib.remove(); $('#btn-install').hidden = true; };
    }
  },
};
const VIEW_TITLES = { kit: 'Implementation Kits', modul: 'Modul interaktif', progres: 'Progres', penanda: 'Penanda', tools: 'Tools', akses: 'Status akses' };

/* ---------- router ---------- */
function route(hash = location.hash) {
  const [, v = 'baca', arg] = (hash || '#/baca').split('/');
  if (v === 'baca' || !views[v]) {
    panel.hidden = true; readEl.hidden = false;
    let n = +arg || store.get('last', null) || 1;
    if (!PG[n]) n = 1;
    showChapter(chOf(n));
    const el = document.getElementById('p' + n);
    requestAnimationFrame(() => { el.scrollIntoView({ block: 'start' }); curPage = n; store.set('last', n); if (location.hash !== '#/baca/' + n) history.replaceState(null, '', '#/baca/' + n); updateMeters(); updateBmBtn(); });
    document.title = `${chOf(n).chapter.id} · ${T(PG[n].title || chOf(n).chapter.title)} — Playbook`;
  } else {
    readEl.hidden = true; panel.hidden = false; views[v](arg); scrollTo(0, 0);
    document.title = `${VIEW_TITLES[v]} — Playbook ${PART_LABEL}`;
  }
  $$('#bnav [data-bn]').forEach((a) => { if (a.dataset.bn === (views[v] ? v : 'baca')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  setNav(false);
  $('#main').focus({ preventScroll: true });
}
addEventListener('hashchange', (e) => route(new URL(e.newURL).hash));

/* ---------- search across all chapters in the app ---------- */
const sIdx = ALL.map((pg) => {
  const parts = [];
  const walk = (v, k) => { if (['asset', 'type', 'col', 'cls', 'layout', 'token', 'id', 'src', 'mt', 'align', 'style'].includes(k)) return; if (typeof v === 'string') { try { parts.push(T(v)); } catch { parts.push(v); } } else if (Array.isArray(v)) v.forEach((x) => walk(x)); else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, x]) => walk(x, kk)); };
  const { ch, ...rest } = pg; walk(rest);
  return { n: pg.page, ch: ch.chapter.id, title: T(pg.title || ch.chapter.title), text: parts.join(' · ') };
});
const sBox = $('#search'), sQ = $('#search-q'), sRes = $('#search-results'), sCount = $('#search-count');
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const openSearch = () => { sBox.hidden = false; sQ.focus(); sQ.select(); };
const closeSearch = () => { sBox.hidden = true; $('#btn-search').focus(); };
$('#btn-search').onclick = openSearch; $('#search-close').onclick = closeSearch;
sBox.addEventListener('click', (e) => { if (e.target === sBox) closeSearch(); if (e.target.closest('a')) sBox.hidden = true; });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!sBox.hidden) closeSearch(); else if (nav.classList.contains('open')) setNav(false); }
  if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && sBox.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});
sQ.addEventListener('input', () => {
  const q = norm(sQ.value.trim()); if (q.length < 2) { sRes.innerHTML = ''; sCount.textContent = q ? 'Ketik minimal 2 huruf.' : ''; return; }
  const terms = q.split(/\s+/).filter(Boolean);
  const hits = sIdx.map((d) => { const t = norm(d.text), ti = norm(d.title); if (!terms.every((w) => t.includes(w) || ti.includes(w))) return null; return { d, score: terms.reduce((s, w) => s + (ti.includes(w) ? 10 : 0) + t.split(w).length - 1, 0), pos: Math.max(0, t.indexOf(terms[0])) }; }).filter(Boolean).sort((a, b) => b.score - a.score);
  sCount.textContent = hits.length ? `${hits.length} halaman cocok di ${PART_LABEL}` : 'Tidak ada hasil. Coba kata lain, misalnya "kontribusi", "modal" atau "pre-order".';
  const re = new RegExp(`(${terms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  sRes.innerHTML = hits.slice(0, 15).map(({ d, pos }) => { const a = Math.max(0, pos - 60), snip = (a ? '…' : '') + d.text.slice(a, a + 170) + '…'; return `<li><a href="#/baca/${d.n}"><div class="t"><span>${d.ch} · HLM. ${d.n}</span>${esc(d.title)}</div><div class="s">${esc(snip).replace(re, '<mark>$1</mark>')}</div></a></li>`; }).join('');
});

/* ---------- account sync (live from web database) ---------- */
let ACCOUNT_CACHE = null;
const isStandaloneApp = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
const fmtShortDate = (ymd) => {
  if (!ymd) return '';
  try {
    return new Date(ymd + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return ymd; }
};
async function loadAccount(force = false) {
  if (!force && ACCOUNT_CACHE) return ACCOUNT_CACHE;
  try {
    const r = await fetch('account.json', { cache: 'no-store', credentials: 'same-origin' });
    if (!r.ok) return null;
    ACCOUNT_CACHE = await r.json();
    return ACCOUNT_CACHE;
  } catch {
    return null;
  }
}

/* ---------- PWA ---------- */
let deferred = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e;
  const bi = $('#btn-install');
  if (bi) bi.hidden = false;
  showInstallBanner();
});
$('#btn-install').onclick = async () => {
  if (!deferred) return;
  deferred.prompt();
  await deferred.userChoice;
  deferred = null;
  $('#btn-install').hidden = true;
  document.getElementById('cl-install-banner')?.remove();
};
function showInstallBanner() {
  if (isStandaloneApp()) return;
  if (document.getElementById('cl-install-banner')) return;
  try { if (sessionStorage.getItem('cl.install.dismissed') === '1') return; } catch {}
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!deferred && !isIOS) return;

  const bar = document.createElement('div');
  bar.id = 'cl-install-banner';
  bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:70px;z-index:60;background:#0B192C;color:#fff;border:1px solid #F05423;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 12px 28px rgba(0,0,0,.35);font-family:var(--f-display,system-ui,sans-serif);';
  bar.innerHTML = `<div style="flex:1;min-width:0;">
      <div style="font-size:13px;font-weight:800;">Pasang Playbook di HP</div>
      <div style="font-size:11.5px;color:#dfe3e8;line-height:1.35;">${isIOS ? 'Tap ikon <b>Share</b> di Safari → <b>Add to Home Screen</b>' : 'Buka seperti aplikasi native &amp; tetap lancar saat offline.'}</div>
    </div>
    ${!isIOS ? '<button type="button" data-cl-inst style="background:#F05423;color:#fff;border:0;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;">Pasang</button>' : ''}
    <button type="button" data-cl-close aria-label="Tutup" style="background:transparent;color:#94a3b8;border:0;font-size:18px;line-height:1;padding:4px;cursor:pointer;">×</button>`;
  document.body.appendChild(bar);
  bar.querySelector('[data-cl-close]').onclick = () => {
    try { sessionStorage.setItem('cl.install.dismissed', '1'); } catch {}
    bar.remove();
  };
  const btn = bar.querySelector('[data-cl-inst]');
  if (btn) {
    btn.onclick = async () => {
      if (!deferred) return;
      deferred.prompt();
      await deferred.userChoice;
      deferred = null;
      $('#btn-install').hidden = true;
      bar.remove();
    };
  }
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

route(); renderNav(); onScroll();
// Show iOS install hint banner when opened in Safari browser (not standalone)
setTimeout(showInstallBanner, 1200);
window.__CL_READY = true; // used by the automated QA run
