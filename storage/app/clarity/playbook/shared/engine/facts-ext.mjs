// Extra content tokens for chapters beyond CH06 (Part I onward).
// Same rule as facts.mjs: every value comes from the canonical JSON or from clarity-calc.mjs,
// and is cross-checked where the JSON carries its own figure. CH06 does not use this file,
// so its 177 checks are unchanged.
import * as C from './clarity-calc.mjs';

const nfJt = (d) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: d });

/** Prose money form: Rp3 juta, Rp7,48 juta, Rp149.000, Rp64.000 */
export function rpWords(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const neg = n < 0 ? '\u2212' : '';
  const a = Math.abs(n);
  if (a >= 1e9) return `${neg}Rp${nfJt(2).format(a / 1e9)} miliar`;
  if (a >= 1e6) return `${neg}Rp${nfJt(2).format(a / 1e6)} juta`;
  return `${neg}Rp${new Intl.NumberFormat('id-ID').format(Math.round(a))}`;
}

export function extendFacts(sim, facts, checks) {
  const byId = Object.fromEntries(sim.cases.map((c) => [c.id, c]));
  const A = byId['CASE-A'], B = byId['CASE-B'], Cc = byId['CASE-C'];
  const X = sim.standalone_examples;
  const put = (k, v, t = 'rp') => { if (facts[k]) throw new Error(`token already defined: ${k}`); facts[k] = { v, t }; };
  const eq = (label, a, b) => checks.push({ label: 'ext · ' + label, a, b, pass: Math.abs(a - b) < 1e-6 });

  // CASE-B: cash left after setup + full batch, before selling and operating costs (CH00 p.02)
  put('B.afterStock', B.capital - B.setup - B.qty * B.product);
  for (const [tag, c] of [['A', A], ['B', B], ['C', Cc]]) put(`${tag}.stockCost`, c.qty * c.product);
  put('A.goodsGap', A.derived.target_goods_cost - A.capital);
  put('A.targetPerWeek', Math.round((A.derived.target_units / 30) * 7 * 10) / 10, 'dec1');
  put('A.priceLessSelling', A.price - A.selling);
  eq('CASE-B cash after setup+batch = first balance before selling in timeline', B.capital - B.setup - B.qty * B.product, B.cash_timeline[2].balance);

  // CASE-C optimisation (standalone_examples.C_optimization) — DL-017 labels
  const o = X.C_optimization;
  const cBefore = Cc.price - Cc.product - o.baseline_selling;
  const cAfter = Cc.price - Cc.product - o.current_selling;
  eq('C_opt profit before', o.units * cBefore - Cc.fixed, o.baseline_profit);
  eq('C_opt profit after', o.units * cAfter - Cc.fixed, o.current_profit);
  eq('C_opt after = canonical CASE-C base scenario', o.current_profit, Cc.scenarios[1].operating_profit);
  eq('C_opt current selling = canonical CASE-C selling', o.current_selling, Cc.selling);
  put('Copt.units', o.units, 'num');
  put('Copt.sellBefore', o.baseline_selling); put('Copt.sellAfter', o.current_selling);
  put('Copt.contribBefore', cBefore); put('Copt.contribAfter', cAfter);
  put('Copt.before', o.baseline_profit); put('Copt.after', o.current_profit); put('Copt.improvement', o.improvement);

  put('Copt.pct', o.improvement / o.baseline_profit, 'pct');

  // SIM04 time capacity (CH02 p.25): fixture + manuscript example (60 min/day non-fulfillment)
  const s4 = sim.module_fixtures.SIM04;
  const t0 = C.timeCapacity({ minutesAvailable: s4.minutes_per_day * s4.working_days, minutesPerOrder: s4.minutes_per_order });
  const t1 = C.timeCapacity({ minutesAvailable: s4.minutes_per_day * s4.working_days, fixedMinutes: [60 * s4.working_days], minutesPerOrder: s4.minutes_per_order, requiredOrders: A.derived.target_units });
  eq('SIM04 capacity before other work', t0.capacity, s4.capacity_orders);
  put('S04.perDay', s4.minutes_per_day, 'num'); put('S04.days', s4.working_days, 'num'); put('S04.perOrder', s4.minutes_per_order, 'num');
  put('S04.total', s4.minutes_per_day * s4.working_days, 'num'); put('S04.cap0', t0.capacity, 'num');
  put('S04.nonFul', 60, 'num'); put('S04.free', t1.free, 'num'); put('S04.cap', t1.capacity, 'num');
  // Weekly rhythm example (CH02 p.26) — manuscript illustration, not canonical data
  const wk = { src: 2, content: 2, admin: 1, ful: 4, buffer: 1 };
  const tw = C.timeCapacity({ minutesAvailable: wk.ful * 60, minutesPerOrder: 12 });
  for (const [k, v] of Object.entries(wk)) put(`WK.${k}`, v, 'num');
  put('WK.hours', Object.values(wk).reduce((a, b) => a + b, 0), 'num'); put('WK.cap', tw.capacity, 'num');
  eq('weekly rhythm 4 h fulfillment at 12 min = CH01 p.14 time example (600−180−120−60)/12', tw.capacity, C.timeCapacity({ minutesAvailable: 600, fixedMinutes: [180, 120, 60], minutesPerOrder: 12 }).capacity);
  // EX-CH02-PO-01 pre-order (CH02 p.21) — independent example
  const po = { orders: 20, price: 250000, product: 150000, selling: 30000, fixed: 400000 };
  put('PO.orders', po.orders, 'num'); put('PO.price', po.price); put('PO.product', po.product); put('PO.selling', po.selling); put('PO.fixed', po.fixed);
  put('PO.revenue', po.orders * po.price); put('PO.goods', po.orders * po.product); put('PO.sellCost', po.orders * po.selling);
  put('PO.profit', C.operatingProfit(po.orders, po.price - po.product - po.selling, po.fixed));

  // CH03 target cost (p.36) — CASE-A + independent quotation sensitivity
  const aC = A.price - A.product - A.selling;
  put('A.costLimit', A.price - A.selling - aC);
  eq('CASE-A cost limit = canonical product cost', A.price - A.selling - aC, A.product);
  const minC = (A.target + A.fixed) / A.derived.target_units;
  put('A.minContribution', minC, 'rp2'); put('A.costLimitMin', A.price - A.selling - minC, 'rp2');
  const q = 95000, cQ = A.price - q - A.selling;
  put('Q95.product', q); put('Q95.contribution', cQ); put('Q95.units', C.targetUnits(A.fixed, A.target, cQ), 'num');
  // EX-CH03-SKU-01 (p.35) — independent example
  for (const [k, colors] of [['wide', 3], ['focus', 1]]) {
    const sku = colors * 4, units = sku * 10;
    put(`SKU.${k}.colors`, colors, 'num'); put(`SKU.${k}.sku`, sku, 'num'); put(`SKU.${k}.units`, units, 'num'); put(`SKU.${k}.cost`, units * 85000);
  }
  // EX-CH03-TEST-01 / SIM05 (p.38) — independent example
  const tb = { doc: 50000, dist: 150000, interview: 50000, buffer: 50000 }, actual = 250000, visits = 100, signups = 12, talks = 5;
  for (const [k, v] of Object.entries(tb)) put(`T5.${k}`, v);
  put('T5.budget', Object.values(tb).reduce((a, b) => a + b, 0)); put('T5.actual', actual); put('T5.unspent', Object.values(tb).reduce((a, b) => a + b, 0) - actual);
  put('T5.visits', visits, 'num'); put('T5.signups', signups, 'num'); put('T5.talks', talks, 'num');
  put('T5.intent', signups / visits, 'pct0'); put('T5.perSignup', actual / signups, 'rp2');

  /* ---------- Part II (B2): CH04 + CH05 ---------- */
  const cA2 = A.price - A.product - A.selling, cB2 = B.price - B.product - B.selling;
  // SIM06 (CH04 p.42): CASE-A ready goods vs CASE-B development — capital allocation
  const aSell = A.qty * A.selling, aRes = A.capital - A.qty * A.product - A.fixed - aSell;
  put('D06.A.sellBudget', aSell); put('D06.A.reserve', aRes);
  eq('SIM06 CASE-A goods+fixed+selling+reserve = capital', A.qty * A.product + A.fixed + aSell + aRes, A.capital);
  put('D06.B.commit', B.setup + B.qty * B.product);
  eq('SIM06 CASE-B commitment + remaining = capital', B.setup + B.qty * B.product + (B.capital - B.setup - B.qty * B.product), B.capital);
  // SIM07 (CH04 p.47): outer material +Rp5.000
  const f7 = sim.module_fixtures.SIM07, c7 = cB2 - f7.material_delta;
  eq('SIM07 product cost', B.product + f7.material_delta, f7.product_cost);
  eq('SIM07 contribution', c7, f7.contribution);
  eq('SIM07 fee 12% = canonical channel fee', C.feeAmount(B.price, 0.12), B.selling_breakdown.channel_fee);
  put('D07.outer', B.breakdown.outer_material + f7.material_delta); put('D07.product', f7.product_cost); put('D07.contribution', c7);
  put('D07.delta', f7.material_delta); put('D07.dropPct', f7.material_delta / cB2, 'pct');
  put('D07.batchDelta', B.qty * f7.material_delta);
  put('D07.be', C.breakEvenUnits(B.fixed, c7), 'num'); put('D07.tu', C.targetUnits(B.fixed, B.target, c7), 'num');
  eq('SIM07 BE 23 -> 25', C.breakEvenUnits(B.fixed, c7), 25);
  // BOM split (CH04 p.49)
  const bd = B.breakdown, phys = bd.outer_material + bd.lining + bd.hardware_zipper + bd.webbing + bd.packaging, svc = bd.labor + bd.qc + bd.inbound_freight;
  put('D49.physical', phys); put('D49.services', svc);
  eq('BOM physical+services = product cost', phys + svc, B.product);
  // CASE-B timeline (CH04 p.53, CH05 p.63) through the engine's cashLedger
  const bEvents = (sold, { fixedEarly = false, extraSetup = 0 } = {}) => {
    const half = (B.qty * B.product) / 2;
    const ev = [
      { day: 0, label: 'Development / setup', amount: -(B.setup + extraSetup) },
      { day: 1, label: 'DP vendor 50%', amount: -half },
      { day: 15, label: 'Pelunasan vendor 50%', amount: -half },
      { day: 20, label: `Biaya jual ${sold} unit`, amount: -sold * B.selling },
    ];
    const rec = { day: 27, label: `Settlement ${sold} unit`, amount: sold * B.price }, fx = { day: 30, label: 'Biaya tetap', amount: -B.fixed };
    return fixedEarly ? [...ev, { ...fx, day: 25 }, rec] : [...ev, rec, fx];
  };
  const L0 = C.cashLedger(B.capital, bEvents(60));
  eq('SIM10 ledger balances = canonical cash_timeline', L0.rows.map((r) => r.balance).join() === B.cash_timeline.map((e) => e.balance).join() ? 1 : 0, 1);
  eq('SIM10 minimum = canonical minimum_cash', L0.min, B.minimum_cash);
  L0.rows.forEach((r, i) => { put(`T10.d${i}`, r.amount); put(`T10.b${i}`, r.balance); });
  put('T10.sell60', 60 * B.selling); put('T10.rec60', 60 * B.price);
  const LF = C.cashLedger(B.capital, bEvents(60, { fixedEarly: true })), L90 = C.cashLedger(B.capital, bEvents(90));
  put('T10.minFixedEarly', LF.min); put('T10.min90', L90.min);
  eq('SIM10 fixed before settlement min', LF.min, -936000); eq('SIM10 90 sold min', L90.min, -1454000);
  // SIM08 (CH04 p.53): one more revision Rp250.000
  const f8 = sim.module_fixtures.SIM08;
  put('D08.extra', f8.revision_extra); put('D08.setup', f8.setup_revised);
  put('D08.commit', f8.setup_revised + B.qty * B.product); put('D08.left', B.capital - f8.setup_revised - B.qty * B.product);
  put('D08.after60', B.scenarios[1].operating_profit - f8.setup_revised);
  const L8 = C.cashLedger(B.capital, bEvents(60, { extraSetup: f8.revision_extra }));
  put('D08.min', L8.min);
  eq('SIM08 min cash', L8.min, -186000); eq('SIM08 after setup at 60', B.scenarios[1].operating_profit - f8.setup_revised, 474000);
  // SIM09 (CH05 p.60): MOQ vs capital — independent example
  const v = X.B_vendor_comparison;
  eq('SIM09 A commitment', v.A_unit * v.A_moq, v.A_commitment); eq('SIM09 B commitment', v.B_unit * v.B_moq, v.B_commitment);
  put('V09.Aunit', v.A_unit); put('V09.Amoq', v.A_moq, 'num'); put('V09.Bunit', v.B_unit); put('V09.Bmoq', v.B_moq, 'num');
  put('V09.Acommit', v.A_commitment); put('V09.Bcommit', v.B_commitment); put('V09.diff', v.A_commitment - v.B_commitment);
  put('V09.unitDiff', v.B_unit - v.A_unit); put('V09.Aover', v.A_commitment - B.capital); put('V09.Bleft', B.capital - v.B_commitment);
  put('V09.Adp', v.A_commitment / 2); put('V09.Bdp', v.B_commitment / 2);
  // Normalized quote (CH05 p.61) — independent example
  const nq = { qty: 100, aUnit: 90000, aPack: 5000, aInbound: 300000, bUnit: 96000 };
  const nqA = nq.qty * nq.aUnit + nq.qty * nq.aPack + nq.aInbound, nqB = nq.qty * nq.bUnit;
  for (const [k, x] of Object.entries(nq)) put(`NQ.${k}`, x, k === 'qty' ? 'num' : 'rp');
  put('NQ.Atotal', nqA); put('NQ.Aper', nqA / nq.qty); put('NQ.Btotal', nqB); put('NQ.diff', nqA - nqB);
  put('NQ.Agoods', nq.qty * nq.aUnit); put('NQ.Apack', nq.qty * nq.aPack);
  eq('normalized quote A = 9,8 jt', nqA, 9800000);
  // Quantity (CH05 p.64)
  const f25 = sim.module_fixtures.SIM25;
  eq('SIM25 base goods', f25.base_qty * B.product, f25.base_goods_cost); eq('SIM25 expanded goods', f25.expanded_qty * B.product, f25.expanded_goods_cost);
  put('Q64.qty2', f25.expanded_qty, 'num'); put('Q64.goods2', f25.expanded_goods_cost);
  // Final inspection disposition (CH05 p.68) — independent example
  const disp = { received: 100, accepted: 92, rework: 5, rejected: 3 };
  for (const [k, x] of Object.entries(disp)) put(`QC.${k}`, x, 'num');
  eq('QC disposition reconciles', disp.accepted + disp.rework + disp.rejected, disp.received);
  void cA2;

  /* ---------- Part III (B3): CH07 + CH08 ---------- */
  // CH07 p.89: CASE-B target incl. one-off development in the same month
  const tuDev = C.targetUnits(B.fixed + B.setup, B.target, cB2);
  put('D89.tuDev', tuDev, 'num'); put('D89.profitDev', C.operatingProfit(tuDev, cB2, B.fixed) - B.setup);
  eq('CH07 p89 target incl. development = 155', tuDev, 155); eq('CH07 p89 profit after both costs', C.operatingProfit(tuDev, cB2, B.fixed) - B.setup, 5037000);
  // Reserve example Rp2 juta (CH07 p.94/97, CH08 p.108/114) — illustrative, not a recommendation
  const R2 = 2000000;
  const LB = C.cashLedger(B.capital, bEvents(60), { reserve: R2 }), LBF = C.cashLedger(B.capital, bEvents(60, { fixedEarly: true }), { reserve: R2 });
  put('R.reserve', R2); put('R.gapZero', LB.gapToZero); put('R.gapB', LB.gapToReserve); put('R.gapFixedEarly', LBF.gapToReserve); put('R.fundFixedEarly', LBF.gapToZero);
  eq('CH07 p94 reserve gap 1.936.000', LB.gapToReserve, 1936000); eq('CH07 p97 reserve gap fixed early 2.936.000', LBF.gapToReserve, 2936000);
  eq('CH07 p96 closing cash = canonical base closing cash', LB.end, B.scenarios[1].closing_cash);
  // CH07 p.98: CASE-C profit vs cash (opening inventory paid before the period)
  const cb = Cc.scenarios[1];
  put('C98.cashUp', cb.closing_cash - Cc.capital); put('C98.assets0', Cc.capital + Cc.qty * Cc.product); put('C98.assets1', cb.closing_cash + cb.inventory_value);
  eq('CH07 p98 asset increase = operating profit', cb.closing_cash + cb.inventory_value - Cc.capital - Cc.qty * Cc.product, cb.operating_profit);
  // CH07 p.99: owner draw variation (SIM24 restock goods cost, illustrative reserve and draw)
  const s24 = sim.module_fixtures.SIM24, draw = 3000000, cRes = 5000000;
  put('D99.restock', s24.goods_cost); put('D99.restockUnits', s24.suggested_units_before_validation, 'num'); put('D99.draw', draw); put('D99.reserve', cRes);
  put('D99.left', cb.closing_cash - s24.goods_cost - draw); put('D99.above', cb.closing_cash - s24.goods_cost - draw - cRes);
  eq('SIM24 goods = units × CASE-C product', s24.suggested_units_before_validation * Cc.product, s24.goods_cost);
  eq('CH07 p99 left after restock+draw = 25,35 jt', cb.closing_cash - s24.goods_cost - draw, 25350000);
  // CH07 p.100: SIM19 batch vs upfront
  const f19 = sim.module_fixtures.SIM19;
  eq('SIM19 batch goods = CASE-A stock cost', A.qty * A.product, f19.batch_goods_cost); eq('SIM19 upfront = CASE-A target goods', A.derived.target_goods_cost, f19.upfront_target_goods_cost);
  // CH07 p.101: generic_100_unit (independent example)
  const g = X.generic_100_unit, gC = g.price - g.product - g.selling;
  put('G.price', g.price); put('G.product', g.product); put('G.selling', g.selling); put('G.qty', g.qty, 'num'); put('G.stockCost', g.qty * g.product);
  g.sold.forEach((n, i) => {
    eq(`generic_100 sold=${n} contribution`, n * gC, g.contribution[i]);
    eq(`generic_100 sold=${n} cash before fixed`, n * g.price - g.qty * g.product - n * g.selling, g.cash_delta_before_fixed[i]);
    put(`G.s${i}`, n, 'num'); put(`G.c${i}`, g.contribution[i]); put(`G.d${i}`, g.cash_delta_before_fixed[i]); put(`G.k${i}`, (g.qty - n) * g.product);
  });
  // CH08 p.108: SIM20 minimum cash before settlement for 30/60/90 (same timing for all three)
  B.scenarios.forEach((sc, i) => {
    const n = ['cons', 'base', 'up'][i], lg = C.cashLedger(B.capital, bEvents(sc.sold), { reserve: R2 });
    put(`S20.${n}.min`, lg.min); put(`S20.${n}.fgap`, lg.gapToZero); put(`S20.${n}.rgap`, lg.gapToReserve);
    eq(`SIM20 sold=${sc.sold} min = 3.100.000 − sold × selling`, lg.min, B.capital - B.setup - B.qty * B.product - sc.sold * B.selling);
    eq(`SIM20 sold=${sc.sold} ledger end = canonical closing cash`, lg.end, sc.closing_cash);
  });
  eq('SIM20 conservative min 1.582.000', C.cashLedger(B.capital, bEvents(30)).min, 1582000);
  // CH08 p.109: CASE-B nothing sold
  const zB = B.capital - B.setup - B.qty * B.product - B.fixed;
  put('S20.zero.cash', zB); put('S20.zero.loss', -(B.fixed + B.setup)); put('S20.zero.writeDown', -(B.fixed + B.setup + B.qty * B.product));
  eq('CH08 p109 cash if nothing sold = 2,1 jt', zB, 2100000);
  // CH08 p.111: CASE-A nothing sold
  put('S21.zero.cash', A.capital - A.qty * A.product - A.fixed); put('S21.zero.writeDown', A.fixed + A.qty * A.product);
  eq('CH08 p111 cash if nothing sold = 800 rb', A.capital - A.qty * A.product - A.fixed, 800000);
  // CH08 p.112: SIM21 batch cap via engine batchCap
  const cap = C.batchCap({ cash: A.capital, fixed: A.fixed, reserve: aRes, costPerUnit: A.product + A.selling });
  put('S21.reserve', aRes); put('S21.avail', cap.available); put('S21.perUnit', A.product + A.selling); put('S21.cap', cap.units, 'num');
  eq('SIM21 CASE-A cap = 20 = CASE-A batch', cap.units, A.qty);

  /* ---------- Part IV (B4): CH09 + CH10 ---------- */
  // CH09 p.120: CASE-A discount Rp10.000, other costs held constant (independent variation)
  const disc = 10000, cDisc = cA2 - disc;
  put('D120.disc', disc); put('D120.price', A.price - disc); put('D120.contribution', cDisc); put('D120.tu', C.targetUnits(A.fixed, A.target, cDisc), 'num');
  put('D120.be', C.breakEvenUnits(A.fixed, cDisc), 'num');
  eq('CH09 p120 discount target 117', C.targetUnits(A.fixed, A.target, cDisc), 117);
  // CH09 p.125–126: SIM22 = CASE-A scenarios; sales budget = qty × selling (fee + acquisition + handling)
  eq('SIM22 selling breakdown = 12.000 + 10.000 + 2.000', A.selling_breakdown.channel_fee + A.selling_breakdown.acquisition + A.selling_breakdown.handling, A.selling);
  A.scenarios.forEach((s) => eq(`SIM22 sold=${s.sold} closing cash = capital − stock − fixed + sold × (price − selling)`, A.capital - A.qty * A.product - A.fixed + s.sold * (A.price - A.selling), s.closing_cash));
  put('S22.netPerUnit', A.price - A.selling);
  // CH10 p.131: channel economics (independent example, DL-007 breakdown)
  const s23 = sim.module_fixtures.SIM23, adProd = 100000, adNon = 30000;
  eq('SIM23 contribution before ads = price − 100.000 − 30.000 (DL-007)', s23.price - adProd - adNon, s23.contribution_before_ads_per_unit);
  const ch = { A: { non: adNon, acq: 25000 }, B: { non: 20000, acq: 40000 } };
  put('CHN.price', s23.price); put('CHN.product', adProd);
  for (const [k, x] of Object.entries(ch)) {
    const before = s23.price - adProd - x.non;
    put(`CHN.${k}.non`, x.non); put(`CHN.${k}.before`, before); put(`CHN.${k}.acq`, x.acq); put(`CHN.${k}.after`, before - x.acq);
  }
  eq('CH10 p131 channel A after acquisition 44.000', s23.price - adProd - ch.A.non - ch.A.acq, 44000);
  eq('CH10 p131 channel B after acquisition 39.000', s23.price - adProd - ch.B.non - ch.B.acq, 39000);
  // CH10 p.139–142: SIM23 via adEconomics
  const ad = (orders) => C.adEconomics({ adSpend: s23.ad_spend, orders, units: orders, price: s23.price, contributionPerUnit: s23.contribution_before_ads_per_unit });
  const a15 = ad(s23.orders);
  eq('SIM23 ROAS', a15.roas, s23.roas); eq('SIM23 CPA', a15.cpa, s23.cpa); eq('SIM23 contribution after ads', a15.contributionAfterAds, s23.contribution_after_ads);
  put('AD.spend', s23.ad_spend); put('AD.price', s23.price); put('AD.product', adProd); put('AD.non', adNon); put('AD.before', s23.contribution_before_ads_per_unit);
  put('AD.orders', s23.orders, 'num'); put('AD.revenue', a15.revenue); put('AD.roas', a15.roas, 'roas'); put('AD.cpa', a15.cpa, 'rp2'); put('AD.after', a15.contributionAfterAds);
  put('AD.goods', s23.orders * adProd); put('AD.nonTotal', s23.orders * adNon);
  const adFixed = 600000;
  put('AD.fixed', adFixed); put('AD.op', a15.contributionAfterAds - adFixed);
  eq('CH10 p141 operating result with fixed 600.000 = −65.000', a15.contributionAfterAds - adFixed, -65000);
  put('AD.beOrders', a15.breakEvenOrders, 'num'); put('AD.beCover', a15.breakEvenOrders * s23.contribution_before_ads_per_unit - s23.ad_spend);
  put('AD.beRoas', a15.breakEvenRoas, 'roas'); put('AD.maxCpa', a15.maxCpa);
  eq('CH10 p139 8 orders cover spend', a15.breakEvenOrders, 8); eq('CH10 p139 8 × 69.000 − 500.000 = 52.000', a15.breakEvenOrders * s23.contribution_before_ads_per_unit - s23.ad_spend, 52000);
  [0, 5, 15, 25].forEach((o, i) => {
    const r = ad(o);
    put(`AD.o${i}`, o, 'num'); put(`AD.r${i}`, r.revenue); put(`AD.after${i}`, r.contributionAfterAds);
    put(`AD.roas${i}`, r.roas == null ? 'N/A' : r.roas, r.roas == null ? 'text' : 'roas');
    put(`AD.cpa${i}`, r.cpa == null ? 'N/A' : r.cpa, r.cpa == null ? 'text' : (Number.isInteger(r.cpa) ? 'rp' : 'rp2'));
  });
  eq('SIM23 5 orders after ads −155.000', ad(5).contributionAfterAds, -155000); eq('SIM23 25 orders after ads 1.225.000', ad(25).contributionAfterAds, 1225000);
  // CH10 p.142: CASE-A acquisition ceiling (contribution before acquisition, target 88, fixed, target profit)
  const aBeforeAcq = A.price - A.product - (A.selling - A.selling_breakdown.acquisition);
  const need = (A.target + A.fixed) / A.derived.target_units, ceiling = aBeforeAcq - need;
  put('CEIL.nonAcq', A.selling - A.selling_breakdown.acquisition); put('CEIL.before', aBeforeAcq); put('CEIL.need', need, 'rp2'); put('CEIL.max', ceiling, 'rp2');
  const acq30 = 30000;
  put('CEIL.acq30', acq30); put('CEIL.c30', aBeforeAcq - acq30); put('CEIL.p30', C.operatingProfit(A.derived.target_units, aBeforeAcq - acq30, A.fixed));
  eq('CH10 p142 contribution before acquisition 50.000', aBeforeAcq, 50000);
  eq('CH10 p142 ceiling 10.227,27', Math.round(ceiling * 100) / 100, 10227.27);
  eq('CH10 p142 profit at acquisition 30.000 = 1.260.000', C.operatingProfit(A.derived.target_units, aBeforeAcq - acq30, A.fixed), 1260000);
  eq('CH10 p142 canonical acquisition 10.000 ≤ ceiling', A.selling_breakdown.acquisition <= ceiling ? 1 : 0, 1);
  // CH10 p.143: funnel example (independent)
  const fn = { imp: 10000, clicks: 100, visits: 80, orders: 4 };
  for (const [k, x] of Object.entries(fn)) put(`FN.${k}`, x, 'num');
  put('FN.ctr', fn.clicks / fn.imp, 'pct0'); put('FN.visitRate', fn.visits / fn.clicks, 'pct0'); put('FN.conv', fn.orders / fn.visits, 'pct0');


  /* ---------- Part V (B5): CH11 + CH12 ---------- */
  const cC = Cc.price - Cc.product - Cc.selling, cb5 = Cc.scenarios[1];
  // CH11 p.146: selling 40k -> 30k at 150 units, profit change ~39%
  put('Copt.pct0', o.improvement / o.baseline_profit, 'pct0');
  eq('CH11 p146 improvement = 150 × 10.000', o.improvement, o.units * (o.baseline_selling - o.current_selling));
  // CH11 p.147: repeat purchase rate (independent example)
  put('RP.repeat', 20, 'num'); put('RP.base', 100, 'num'); put('RP.rate', 20 / 100, 'pct0');
  // CH11 p.148: bundle economics (independent example)
  const bn = { mP: 149000, mV: 109000, aP: 49000, aV: 25000, bP: 189000 };
  const bnC = { m: bn.mP - bn.mV, a: bn.aP - bn.aV }, bnV = bn.mV + bn.aV, bnB = bn.bP - bnV;
  for (const [k, x] of Object.entries(bn)) put(`BN.${k}`, x);
  put('BN.mC', bnC.m); put('BN.aC', bnC.a); put('BN.bV', bnV); put('BN.bC', bnB);
  put('BN.vsMain', bnB - bnC.m); put('BN.vsSep', bnC.m + bnC.a - bnB); put('BN.sepC', bnC.m + bnC.a); put('BN.sepP', bn.mP + bn.aP);
  put('BN.disc', bn.mP + bn.aP - bn.bP);
  eq('CH11 p148 bundle contribution 55.000', bnB, 55000); eq('CH11 p148 +15.000 vs main', bnB - bnC.m, 15000); eq('CH11 p148 −9.000 vs separate', bnC.m + bnC.a - bnB, 9000);
  // CH11 p.149: sell-through CASE-C base
  put('ST.rate', cb5.sold / Cc.qty, 'pct0');
  eq('CH11 p149 sell-through 75%', cb5.sold / Cc.qty, 0.75); eq('CH11 p149 remaining stock value 5 jt', cb5.unsold * Cc.product, cb5.inventory_value);
  // CH11 p.151: clearance (independent example)
  const cl = { qty: 10, cost: 100000, price: 85000, extra: 10000 };
  for (const [k, x] of Object.entries(cl)) put(`CL.${k}`, x, k === 'qty' ? 'num' : 'rp');
  put('CL.gross', cl.qty * cl.price); put('CL.cash', cl.qty * (cl.price - cl.extra)); put('CL.cogs', cl.qty * cl.cost); put('CL.result', cl.qty * (cl.price - cl.extra - cl.cost));
  put('CL.perUnit', cl.price - cl.extra - cl.cost);
  eq('CH11 p151 clearance cash 750.000', cl.qty * (cl.price - cl.extra), 750000); eq('CH11 p151 clearance result −250.000', cl.qty * (cl.price - cl.extra - cl.cost), -250000);
  // CH11 p.153: SIM24 via restockNeed
  const rs = C.restockNeed({ demand: s24.demand, safetyStock: s24.safety_stock, remaining: s24.remaining, inbound: s24.inbound, unitCost: Cc.product });
  eq('SIM24 units = fixture', rs.units, s24.suggested_units_before_validation); eq('SIM24 goods = fixture', rs.goodsCost, s24.goods_cost);
  eq('SIM24 remaining stock = CASE-C base unsold', s24.remaining, cb5.unsold);
  put('R24.demand', s24.demand, 'num'); put('R24.buffer', s24.safety_stock, 'num'); put('R24.stock', s24.remaining, 'num'); put('R24.inbound', s24.inbound, 'num');
  put('R24.units', rs.units, 'num'); put('R24.goods', rs.goodsCost);
  put('R24.cashAfter', cb5.closing_cash - rs.goodsCost); put('R24.above', cb5.closing_cash - rs.goodsCost - cRes);
  eq('CH11 p153 cash after restock 28,35 jt', cb5.closing_cash - rs.goodsCost, 28350000); eq('CH11 p153 above reserve 23,35 jt', cb5.closing_cash - rs.goodsCost - cRes, 23350000);
  [100, 150, 200].forEach((d, i) => {
    const r = C.restockNeed({ demand: d, safetyStock: s24.safety_stock, remaining: s24.remaining, inbound: s24.inbound, unitCost: Cc.product });
    put(`R24.d${i}`, d, 'num'); put(`R24.u${i}`, r.units, 'num'); put(`R24.g${i}`, r.goodsCost); put(`R24.c${i}`, cb5.closing_cash - r.goodsCost);
  });
  [[100, 70], [150, 120], [200, 170]].forEach(([d, u]) => eq(`SIM24 demand ${d} -> ${u} units`, C.restockNeed({ demand: d, safetyStock: s24.safety_stock, remaining: s24.remaining, inbound: s24.inbound }).units, u));
  const moq = 150;
  put('R24.moq', moq, 'num'); put('R24.excess', moq - rs.units, 'num'); put('R24.moqGoods', moq * Cc.product); put('R24.moqCash', cb5.closing_cash - moq * Cc.product);
  // CH11 p.156: SIM25 scaling stress
  eq('SIM25 CASE-C target units 218', C.targetUnits(Cc.fixed, 10000000, cC), 218);
  const ssC = cC - 10000, ssF = Cc.fixed + 1000000, tgtU = C.targetUnits(Cc.fixed, Cc.target, cC);
  put('SS.sellUp', 10000); put('SS.fixedUp', 1000000); put('SS.contribution', ssC); put('SS.fixed', ssF);
  put('SS.profit', C.operatingProfit(tgtU, ssC, ssF)); put('SS.tu', C.targetUnits(ssF, Cc.target, ssC), 'num'); put('SS.num', Cc.target + ssF);
  put('SS.numBase', Cc.target + Cc.fixed); put('SS.gapStock', tgtU - Cc.qty, 'num'); put('SS.gapStock2', C.targetUnits(ssF, Cc.target, ssC) - Cc.qty, 'num');
  eq('SIM25 stress profit 6,862 jt', C.operatingProfit(tgtU, ssC, ssF), 6862000); eq('SIM25 stress target 272', C.targetUnits(ssF, Cc.target, ssC), 272);
  eq('SIM25 CASE-C target profit 10,042 jt', C.operatingProfit(tgtU, cC, Cc.fixed), 10042000);
  eq('SIM25 CASE-B 90 sold after setup 2,086 jt', B.scenarios[2].profit_after_setup, 2086000);
  // CH11 p.157: KPI dashboard
  put('KPI.cm', cb5.contribution / cb5.revenue, 'decpct'); put('KPI.om', cb5.operating_profit / cb5.revenue, 'decpct');
  eq('CH11 p157 contribution margin 34,67%', Math.round(cb5.contribution / cb5.revenue * 10000) / 100, 34.67);
  eq('CH11 p157 operating margin 17,92%', Math.round(cb5.operating_profit / cb5.revenue * 10000) / 100, 17.92);
  // CH12 p.163/165: reuse B.*, T10.*; fixed-early funding gap as positive number
  put('D12.gapEarly', -LF.min);
  eq('CH12 p165 fixed-early gap 936.000', -LF.min, 936000);
  eq('CH12 p163 CASE-B contribution 45.400', cB2, 45400);

  // Income ladder (CH01 p.13)
  X.income_ladder.forEach((r, i) => {
    const u = C.targetUnits(r.fixed, r.target, r.contribution);
    eq(`income ladder row ${i + 1}`, u, r.units);
    put(`L${i + 1}.target`, r.target); put(`L${i + 1}.contribution`, r.contribution); put(`L${i + 1}.fixed`, r.fixed);
    put(`L${i + 1}.units`, u, 'num'); put(`L${i + 1}.perDay`, Math.round((u / 30) * 100) / 100, 'dec2');
  });

  // Scenario shortcuts for all three cases: revenue / profit / closing cash / unsold stock value
  for (const [tag, c] of [['A', A], ['B', B], ['C', Cc]]) {
    c.scenarios.forEach((s, i) => {
      const n = ['cons', 'base', 'up'][i];
      const r = C.caseScenario(c, s.sold);
      put(`${tag}.${n}.cogs`, r.cogs); put(`${tag}.${n}.sellCost`, r.selling_cost); put(`${tag}.${n}.cashPlusStock`, s.closing_cash + s.inventory_value);
      // cash + unsold stock at cost − capital = profit after setup (only when the batch was bought in-period)
      if (!c.opening_inventory_paid) eq(`${c.id} sold=${s.sold} cash+stock−capital = profit after setup`, s.closing_cash + s.inventory_value - c.capital, r.operating_profit - (c.setup || 0));
      put(`${tag}.${n}.cash`, s.closing_cash); put(`${tag}.${n}.stock`, s.inventory_value); put(`${tag}.${n}.unsold`, s.unsold, 'num');
      if (s.profit_after_setup != null) put(`${tag}.${n}.afterSetup`, s.profit_after_setup);
    });
  }
  return facts;
}

/** Format a fact with an optional modifier: |w = prose money (Rp3 juta), |raw = number as-is. */
export function formatWithMod(f, mod) {
  if (mod === 'w') return rpWords(f.v);
  if (f.t === 'rp2') return 'Rp' + new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(f.v);
  if (f.t === 'dec1') return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(f.v);
  if (f.t === 'roas') return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(f.v) + 'x';
  if (f.t === 'decpct') return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(f.v * 100) + '%';
  if (f.t === 'dec2') return new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(f.v);
  return null;
}
