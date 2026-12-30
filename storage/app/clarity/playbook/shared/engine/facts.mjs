// Builds the token map used by the master content ({{B.price}} etc.).
// Every value is read from the canonical JSON or computed by clarity-calc.mjs,
// then cross-checked against the JSON's own derived values / fixtures.
// If any check fails the build must stop (see assertFacts).
import * as C from './clarity-calc.mjs';
import { rp, pct, num } from './format.mjs';

export function buildFacts(sim) {
  const byId = Object.fromEntries(sim.cases.map((c) => [c.id, c]));
  const A = byId['CASE-A'], B = byId['CASE-B'], Cc = byId['CASE-C'];
  const fx = sim.module_fixtures;
  const checks = [];
  const eq = (label, a, b, tol = 1e-6) => checks.push({ label, a, b, pass: Math.abs(a - b) <= tol });
  const F = {}; // key -> {v, t}  t: rp|pct|num|text
  const put = (k, v, t = 'rp') => (F[k] = { v, t });

  for (const [tag, c] of [['A', A], ['B', B], ['C', Cc]]) {
    const ci = C.caseInputs(c);
    const ue = C.unitEconomics(ci);
    eq(`${c.id} product breakdown sum`, Object.values(c.breakdown).reduce((s, x) => s + x, 0), c.product);
    eq(`${c.id} selling breakdown sum`, Object.values(c.selling_breakdown).reduce((s, x) => s + x, 0), c.selling);
    eq(`${c.id} contribution`, ue.contribution, c.derived.contribution);
    eq(`${c.id} margin_before_selling`, ue.productMargin, c.derived.margin_before_selling, 1e-12);
    eq(`${c.id} contribution_margin`, ue.contributionMargin, c.derived.contribution_margin, 1e-12);
    const be = C.breakEvenUnits(c.fixed, ue.contribution), tu = C.targetUnits(c.fixed, c.target, ue.contribution);
    eq(`${c.id} break_even`, be, c.derived.break_even);
    eq(`${c.id} target_units`, tu, c.derived.target_units);
    eq(`${c.id} target_revenue`, tu * c.price, c.derived.target_revenue);
    eq(`${c.id} target_profit`, C.operatingProfit(tu, ue.contribution, c.fixed), c.derived.target_profit);
    eq(`${c.id} target_goods_cost`, tu * c.product, c.derived.target_goods_cost);
    for (const s of c.scenarios) {
      const r = C.caseScenario(c, s.sold);
      for (const k of Object.keys(s)) eq(`${c.id} scenario sold=${s.sold} ${k}`, r[k], s[k]);
      eq(`${c.id} scenario sold=${s.sold} COGS+inventory = stock cost`, r.cogs + r.inventory_value, c.qty * c.product);
    }
    let bal = c.capital, min = Infinity;
    for (const e of c.cash_timeline) { bal += e.delta; eq(`${c.id} timeline day ${e.day} balance`, bal, e.balance); min = Math.min(min, bal); }
    eq(`${c.id} minimum_cash`, min, c.minimum_cash);
    eq(`${c.id} peak_funding_gap`, Math.max(0, -min), c.peak_funding_gap);

    put(`${tag}.price`, c.price); put(`${tag}.product`, c.product); put(`${tag}.selling`, c.selling);
    put(`${tag}.fixed`, c.fixed); put(`${tag}.target`, c.target); put(`${tag}.capital`, c.capital);
    put(`${tag}.setup`, c.setup || 0); put(`${tag}.qty`, c.qty, 'num');
    put(`${tag}.gross`, ue.grossPerUnit); put(`${tag}.contribution`, ue.contribution);
    put(`${tag}.margin`, ue.productMargin, 'pct'); put(`${tag}.markup`, ue.markup, 'pct');
    put(`${tag}.cm`, ue.contributionMargin, 'pct'); put(`${tag}.feeRate`, ci.feeRate, 'pct');
    put(`${tag}.be`, be, 'num'); put(`${tag}.targetUnits`, tu, 'num');
    put(`${tag}.targetRevenue`, tu * c.price); put(`${tag}.targetProfit`, C.operatingProfit(tu, ue.contribution, c.fixed));
    put(`${tag}.targetGoods`, tu * c.product); put(`${tag}.minCash`, c.minimum_cash);
    for (const [k, v] of Object.entries(c.breakdown)) put(`${tag}.bom.${k}`, v);
    for (const [k, v] of Object.entries(c.selling_breakdown)) put(`${tag}.sell.${k}`, v);
    c.scenarios.forEach((s, i) => { const n = ['cons', 'base', 'up'][i]; put(`${tag}.${n}.sold`, s.sold, 'num'); put(`${tag}.${n}.contribution`, s.contribution); put(`${tag}.${n}.profit`, s.operating_profit); put(`${tag}.${n}.revenue`, s.revenue); });
  }

  // ---- CH06-specific derived values (all from CASE-B + fixtures) ----
  const bi = C.caseInputs(B);
  const bUE = C.unitEconomics(bi);
  const base60 = B.scenarios[1].sold; // base case 60 units
  put('B.feeRate0', bi.feeRate, 'pct0');
  put('B.oneMinusFee', num(1 - bi.feeRate, 2), 'text');
  put('B.productPlusAds', B.product + bi.adsPerUnit);
  put('SN.step', 10000);
  // SIM12 overhead
  const oh = C.overheadAllocation({ fixed: fx.SIM12.fixed, plannedUnits: fx.SIM12.planned_units, actualUnits: base60, contributionPerUnit: bUE.contribution, productCost: B.product });
  eq('SIM12 allocated_per_unit', oh.allocPerUnit, fx.SIM12.allocated_per_unit);
  eq('SIM12 reconciliation A=B', oh.profitMethodA, oh.profitMethodB);
  eq('SIM12 profit = CASE-B base operating profit', oh.profitMethodA, B.scenarios[1].operating_profit);
  put('S12.alloc', oh.allocPerUnit); put('S12.pricingBase', oh.pricingBase); put('S12.recovered', oh.recovered);
  put('S12.unrecovered', oh.unrecovered); put('S12.remainder', oh.remainderAfterAlloc); put('S12.profit', oh.profitMethodA);
  put('S12.planned', fx.SIM12.planned_units, 'num'); put('S12.sold', base60, 'num');
  put('S12.remainderTotal', base60 * oh.remainderAfterAlloc);
  put('S12.marginOnPricingBase', C.marginOf(B.price, oh.pricingBase), 'pct');
  // SIM13 markup/margin
  eq('SIM13 markup', C.markupOf(B.price, B.product), fx.SIM13.markup, 1e-12);
  eq('SIM13 margin', C.marginOf(B.price, B.product), fx.SIM13.margin, 1e-12);
  const demoCost = 100000, demoRate = 0.4;
  put('S13.demoCost', demoCost); put('S13.demoRate', demoRate, 'pct0');
  put('S13.demoMarkupPrice', C.priceFromMarkup(demoCost, demoRate)); put('S13.demoMarginPrice', C.priceFromMargin(demoCost, demoRate));
  put('S13.demoDiff', C.priceFromMargin(demoCost, demoRate) - C.priceFromMarkup(demoCost, demoRate));
  put('S13.demoMarkupMargin', C.marginOf(C.priceFromMarkup(demoCost, demoRate), demoCost), 'pct');
  put('S13.demoMarginMarkup', C.markupOf(C.priceFromMargin(demoCost, demoRate), demoCost), 'pct');
  put('S13.price40', C.priceFromMargin(B.product, 0.4)); put('S13.gap40', C.priceFromMargin(B.product, 0.4) - B.price);
  const minP = C.minPriceForContribution({ productCost: B.product, adsPerUnit: bi.adsPerUnit, feeRate: bi.feeRate, targetContribution: bUE.contribution });
  eq('Min price model returns CASE-B price', minP, B.price, 1e-6);
  put('S13.minPriceNumerator', B.product + bi.adsPerUnit + bUE.contribution); put('S13.minPrice', minP);
  // SIM14 channel
  const fee15 = C.unitEconomics({ ...bi, feeRate: fx.SIM14.fee_rate });
  eq('SIM14 contribution at fee 15%', fee15.contribution, fx.SIM14.contribution);
  const chB = C.unitEconomics({ ...bi, feeRate: 0.03, adsPerUnit: 40000 });
  eq('CH06 p82 channel B contribution (manuscript V01)', chB.contribution, 48350);
  put('S14.fee15.contribution', fee15.contribution); put('S14.fee15.fee', fee15.fee);
  put('S14.fee15.be', C.breakEvenUnits(B.fixed, fee15.contribution), 'num'); put('S14.fee15.tu', C.targetUnits(B.fixed, B.target, fee15.contribution), 'num');
  put('S14.chB.contribution', chB.contribution); put('S14.chB.fee', chB.fee); put('S14.chB.diff', chB.contribution - bUE.contribution);
  put('S14.chB.be', C.breakEvenUnits(B.fixed, chB.contribution), 'num'); put('S14.chB.tu', C.targetUnits(B.fixed, B.target, chB.contribution), 'num');
  put('B.base60.contribution', base60 * bUE.contribution); put('B.base60.profit', C.operatingProfit(base60, bUE.contribution, B.fixed));
  // SIM15 discount
  const d = C.discountImpact({ price: B.price, discountRate: fx.SIM15.discount_rate, productCost: B.product, feeRate: fx.SIM15.fee_rate, adsPerUnit: bi.adsPerUnit, baselineUnits: base60, fixed: B.fixed });
  eq('SIM15 net_price', d.promo.netPrice, fx.SIM15.net_price);
  eq('SIM15 contribution', d.promo.contribution, fx.SIM15.contribution);
  eq('SIM15 break_even', d.breakEvenPromo, fx.SIM15.break_even);
  eq('CH06 p84 units to match 60-unit baseline (manuscript V01)', d.unitsToMatch, 119);
  put('S15.rate', fx.SIM15.discount_rate, 'pct0'); put('S15.net', d.promo.netPrice); put('S15.fee', d.promo.fee);
  put('S15.contribution', d.promo.contribution); put('S15.drop', -d.contributionDrop, 'pct'); put('S15.be', d.breakEvenPromo, 'num');
  put('S15.match', d.unitsToMatch, 'num'); put('S15.uplift', d.volumeUplift, 'pct'); put('S15.maxDisc', d.maxDiscountBeforeLoss, 'pct');
  put('S15.baselineTotal', d.baselineTotal);
  // SIM07 + manuscript sensitivity
  const mat5 = C.sensitivity(bi, { dProductCost: fx.SIM07.material_delta });
  eq('SIM07 product cost', B.product + fx.SIM07.material_delta, fx.SIM07.product_cost);
  eq('SIM07 contribution', mat5.scenario.contribution, fx.SIM07.contribution);
  put('S07.delta', fx.SIM07.material_delta); put('S07.contribution', mat5.scenario.contribution);
  put('S07.tu', C.targetUnits(B.fixed, B.target, mat5.scenario.contribution), 'num');
  const one = C.sensitivity(bi, { dProductCost: 10000 }).scenario.contribution;
  const two = C.sensitivity(bi, { dProductCost: 10000, dAds: 10000 }).scenario.contribution;
  eq('CH06 p85 one +Rp10k', one, 35400); eq('CH06 p85 two +Rp10k', two, 25400);
  put('SN.one', one); put('SN.two', two);
  put('SN.oneTu', C.targetUnits(B.fixed, B.target, one), 'num'); put('SN.twoTu', C.targetUnits(B.fixed, B.target, two), 'num');
  eq('CH06 p85 one-change target 170', C.targetUnits(B.fixed, B.target, one), 170);
  eq('CH06 p85 two-change target 237', C.targetUnits(B.fixed, B.target, two), 237);
  // SKU mini audit (independent, manuscript V01 p86)
  put('SKU.X.units', 80, 'num'); put('SKU.X.c', 20000); put('SKU.X.total', 80 * 20000);
  put('SKU.Y.units', 40, 'num'); put('SKU.Y.c', 50000); put('SKU.Y.total', 40 * 50000);
  // Framework example (01 brief §12 / 04 §5)
  eq('Brief §12 example = CASE-A target units', C.targetUnits(500000, 3000000, 40000), A.derived.target_units);

  return { facts: F, checks, cases: { A, B, C: Cc }, fixtures: fx };
}

export function formatFact(f) {
  if (!f) return null;
  switch (f.t) {
    case 'rp': return rp(f.v);
    case 'pct': return pct(f.v);
    case 'pct0': return pct(f.v, 0);
    case 'num': return num(f.v);
    default: return String(f.v);
  }
}

/** Replace {{KEY}} or {{KEY|raw}} tokens. Throws on unknown keys. */
export function resolveTokens(text, facts) {
  return text.replace(/\{\{([A-Za-z0-9_.]+)(\|raw)?\}\}/g, (m, key, raw) => {
    const f = facts[key];
    if (!f) throw new Error(`Unknown content token: ${key}`);
    return raw ? String(f.v) : formatFact(f);
  });
}

export function assertFacts(checks) {
  const bad = checks.filter((c) => !c.pass);
  if (bad.length) throw new Error('Canonical data check failed:\n' + bad.map((b) => ` - ${b.label}: ${b.a} != ${b.b}`).join('\n'));
  return checks.length;
}
