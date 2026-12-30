// Shared content-block renderer: token text, data tables and figures.
// Used by the PDF build (Node) and the PWA (browser) so both show identical numbers.
import * as C from './clarity-calc.mjs';
import * as G from './charts.mjs';
import { rp, pct, num } from './format.mjs';
import { buildFacts, assertFacts, resolveTokens } from './facts.mjs';

export const BOM_LABELS = {
  outer_material: 'Outer material', lining: 'Lining', hardware_zipper: 'Zipper & hardware', webbing: 'Webbing (tali)',
  labor: 'Jasa jahit (labor)', packaging: 'Packaging', qc: 'Quality control', inbound_freight: 'Ongkir masuk', supplier_goods: 'Barang dari supplier',
};
const escH = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function createRenderer(sim) {
  const { facts, checks, cases } = buildFacts(sim);
  assertFacts(checks);
  const B = cases.B, bi = C.caseInputs(B), bUE = C.unitEconomics(bi);
  const fx = sim.module_fixtures;
  const T = (s) => resolveTokens(String(s ?? ''), facts);
  // Escaped, token-resolved inline text with **bold** support
  const R = (s) => escH(T(s)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const F = (key) => R(`{{${key}}}`);

  function table(head, rows, cls = '') {
    return `<table class="cl-table ${cls}"><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${(r.cells || r).map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  const channels = () => {
    const mk = (name, sub, feeRate, ads) => { const u = C.unitEconomics({ ...bi, feeRate, adsPerUnit: ads }); return { name, sub, feeRate, ads, price: B.price, product: B.product, fee: u.fee, contribution: u.contribution, cm: u.contributionMargin, be: C.breakEvenUnits(B.fixed, u.contribution), tu: C.targetUnits(B.fixed, B.target, u.contribution) }; };
    return [mk('Channel A', `fee ${pct(bi.feeRate, 0)} · iklan ${rp(bi.adsPerUnit)}`, bi.feeRate, bi.adsPerUnit), mk('Channel B', 'fee 3% · iklan Rp40.000', 0.03, 40000), mk('Channel A′', `fee ${pct(fx.SIM14.fee_rate, 0)} · iklan ${rp(bi.adsPerUnit)}`, fx.SIM14.fee_rate, bi.adsPerUnit)];
  };

  function dataTable(spec) {
    switch (spec.kind) {
      case 'bom': {
        const c = sim.cases.find((x) => x.id === spec.case);
        const items = Object.entries(c.breakdown);
        const top = [...items].sort((a, b) => b[1] - a[1]).slice(0, spec.top || 0).map((x) => x[0]);
        const rows = items.map(([k, v], i) => ({ cls: top.includes(k) ? 'hi' : '', cells: [`<span class="cl-num">${i + 1}</span> ${BOM_LABELS[k] || k}`, rp(v), pct(v / c.product)] }));
        rows.push({ cls: 'total', cells: ['Biaya produk / unit', rp(c.product), '100%'] });
        const topShare = top.reduce((s, k) => s + c.breakdown[k], 0) / c.product;
        return table(['Komponen BOM', 'Rp / unit', 'Porsi'], rows, 'bom') + `<p class="cl-tablenote">Tiga komponen termahal = ${pct(topShare)} dari biaya produk.</p>`;
      }
      case 'overheadUnits': {
        const alloc = fx.SIM12.fixed / fx.SIM12.planned_units;
        const rows = spec.units.map((u) => { const o = C.overheadAllocation({ fixed: fx.SIM12.fixed, plannedUnits: fx.SIM12.planned_units, actualUnits: u, contributionPerUnit: bUE.contribution }); return { cls: u === B.scenarios[1].sold ? 'hi' : '', cells: [num(u), rp(o.recovered), o.unrecovered >= 0 ? rp(o.unrecovered) : 'lebih ' + rp(-o.unrecovered), rp(o.profitMethodA)] }; });
        return table(['Unit terjual', 'Terpulihkan', 'Belum terpulihkan', 'Laba operasional'], rows) + `<p class="cl-tablenote">Alokasi ${rp(alloc)}/unit; laba memakai kontribusi ${rp(bUE.contribution)}/unit − biaya tetap ${rp(fx.SIM12.fixed)}.</p>`;
      }
      case 'marginTargets': {
        const rows = spec.margins.map((m) => {
          if (m === 'base') return { cls: 'hi', cells: [`${pct(C.marginOf(B.price, B.product))} (baseline)`, rp(B.price), pct(C.markupOf(B.price, B.product)), '—'] };
          const p = C.priceFromMargin(B.product, m);
          return { cells: [pct(m, 0), rp(p), pct(C.markupFromMargin(m)), rp(p - B.price, { sign: true })] };
        });
        return table(['Target margin', 'Harga (biaya ' + rp(B.product) + ')', 'Setara markup', 'vs baseline'], rows);
      }
      case 'channelMatrix': {
        const rows = channels().map((c, i) => ({ cls: i === 1 ? 'hi' : '', cells: [c.name, pct(c.feeRate, 0) + ' · ' + rp(c.fee), rp(c.ads), rp(c.contribution), pct(c.cm), num(c.be), num(c.tu)] }));
        return table(['Skenario', 'Fee', 'Iklan', 'Kontribusi', 'CM', 'BE', 'Target'], rows, 'tight') + `<p class="cl-tablenote">BE = break-even unit/bulan (biaya tetap ${rp(B.fixed)}); Target = unit untuk laba operasional ${rp(B.target)}/bulan.</p>`;
      }
      case 'caseMatrix': {
        const rows = sim.cases.map((c) => { const u = C.unitEconomics(C.caseInputs(c)); return { cls: c.id === 'CASE-B' ? 'hi' : '', cells: [`${c.id.replace('CASE-', '')} · ${c.path}`, rp(c.price), rp(u.contribution), pct(u.contributionMargin), num(c.derived.break_even), `${num(c.derived.target_units)} <span class="cl-muted">/ ${rpShortTarget(c.target)}</span>`, num(c.qty) + (c.opening_inventory_paid ? '*' : '')] }; });
        return table(['Case · path', 'Harga', 'Kontribusi', 'CM', 'BE', 'Target unit / laba', 'Stok awal'], rows, 'tight') + '<p class="cl-tablenote">* CASE-C: stok awal sudah dibayar. Ketiga case menunjukkan target di atas stok awal; target bukan forecast.</p>';
      }
      case 'sensitivityScenarios': {
        const sc = [
          ['Baseline', {}],
          [`Outer material +${rp(fx.SIM07.material_delta)} (SIM07)`, { dProductCost: fx.SIM07.material_delta }],
          ['Material +Rp10.000', { dProductCost: 10000 }],
          ['Iklan +Rp10.000', { dAds: 10000 }],
          ['Material & iklan +Rp10.000', { dProductCost: 10000, dAds: 10000 }],
        ];
        const rows = sc.map(([n, d], i) => { const s = C.sensitivity(bi, d); return { cls: i === 4 ? 'hi' : '', cells: [n, rp(s.scenario.contribution), i ? rp(s.delta, { sign: true }) : '—', num(C.targetUnits(B.fixed, B.target, s.scenario.contribution))] }; });
        return table(['Skenario CASE-B', 'Kontribusi', 'Δ / unit', `Target unit (laba ${rpShortTarget(B.target)})`], rows);
      }
      case 'costsheet': {
        const head = ['SKU / channel', 'Biaya produk', 'Alokasi overhead', 'Harga bersih', 'Fee', 'Iklan / unit', 'Biaya jual lain', 'Kontribusi / unit', 'Margin produk', 'CM', 'Tgl. sumber'];
        const ex = ['Contoh: CASE-B / Channel A', rp(B.product), rp(fx.SIM12.allocated_per_unit), rp(B.price), rp(bUE.fee), rp(bi.adsPerUnit), rp(0), rp(bUE.contribution), pct(bUE.productMargin), pct(bUE.contributionMargin), 'simulasi'];
        const blank = Array.from({ length: spec.blank_rows || 5 }, () => ({ cls: 'blank', cells: head.map(() => '&nbsp;') }));
        return table(head, [{ cls: 'example', cells: ex }, ...blank], 'costsheet');
      }
      default: return '';
    }
  }
  function rpShortTarget(v) { return v % 1e6 === 0 ? `Rp${v / 1e6} jt` : rp(v); }

  function figure(fig, opts = {}) {
    switch (fig.kind) {
      case 'stackedCost': {
        const A = cases.A;
        return G.stackedCost([
          { label: 'CASE-A|barang jadi', parts: Object.fromEntries(Object.entries(A.breakdown).map(([k, v]) => [BOM_LABELS[k], v])), total: A.product },
          { label: 'CASE-B|produksi sendiri', parts: Object.fromEntries(Object.entries(B.breakdown).map(([k, v]) => [BOM_LABELS[k], v])), total: B.product },
        ], opts);
      }
      case 'bagExploded': return G.bagExploded({ labels: Object.entries(B.breakdown).map(([k, v]) => ({ name: BOM_LABELS[k], value: rp(v) })), ...opts });
      case 'overheadRecovery': return G.overheadRecovery({ fixed: fx.SIM12.fixed, planned: fx.SIM12.planned_units, sold: B.scenarios[1].sold, ...opts });
      case 'priceSplit': return G.priceSplit({ cost: B.product, price: B.price, ...opts });
      case 'markupMarginCurve': return G.markupMarginCurve({ points: [
        { markup: 0.4, label: 'markup 40% → margin 28,6%', dy: 16 },
        { markup: C.markupOf(B.price, B.product), label: `CASE-B: ${pct(C.markupOf(B.price, B.product))} → ${pct(C.marginOf(B.price, B.product))}`, hi: true, dy: 18 },
        { markup: C.markupFromMargin(0.4), label: 'markup 66,7% → margin 40%', dy: -10 },
        { markup: 1, label: 'markup 100% → margin 50%', dy: -10 },
      ], ...opts });
      case 'waterfall': return G.waterfall([
        { label: 'Harga|jual', value: B.price, type: 'total' },
        { label: 'Biaya|produk', value: B.product, type: 'minus' },
        { label: 'Selisih', value: B.price - B.product, type: 'total' },
        { label: `Fee|${pct(bi.feeRate, 0)}`, value: bUE.fee, type: 'minus' },
        { label: 'Iklan|/ unit', value: bi.adsPerUnit, type: 'minus' },
        { label: 'Kontri-|busi', value: bUE.contribution, type: 'total', hi: true },
      ], opts);
      case 'channelBars': return G.channelBars(channels(), opts);
      case 'unitScale': return G.unitScale([
        { u: B.derived.break_even, label: 'break-even', kind: 'be' },
        { u: B.scenarios[1].sold, label: 'base case terjual' },
        { u: B.qty, label: 'batch awal' },
        { u: B.derived.target_units, label: `target laba ${rpShortTarget(B.target)}`, kind: 'target', hi: true },
      ], opts);
      case 'discountCurve': return G.discountCurve({ base: { price: B.price, productCost: B.product, feeRate: bi.feeRate, adsPerUnit: bi.adsPerUnit, fixed: B.fixed }, baselineUnits: B.scenarios[1].sold, current: fx.SIM15.discount_rate, ...opts });
      case 'tornado': return G.tornadoChart(C.tornado(bi, 0.1), bUE.contribution, opts);
      case 'skuBubbles': return G.skuBubbles([{ name: 'X', units: 80, c: 20000 }, { name: 'Y', units: 40, c: 50000, hi: true }], opts);
      default: return `<div class="cl-missing">Figure ${escH(fig.kind)} not implemented</div>`;
    }
  }

  return { facts, checks, R, T, F, dataTable, figure, cases, bi, bUE };
}
