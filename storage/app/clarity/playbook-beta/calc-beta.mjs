// BETA7 calculations. Every formula delegates to the shared CALC engine (vendor/clarity-calc.mjs, copied unchanged
// from 04_INCOME_SIMULATIONS/engine by tools/build.mjs). This file only combines engine results for the beta screens.
// Pure functions: no DOM, runs in browser and Node.
import * as C from './vendor/clarity-calc.mjs';

const ok = (v) => typeof v === 'number' && Number.isFinite(v);
export const ENGINE = C.FORMULA_VERSION;

// D01-S / Day 1 planner
export function planner({ price, product, selling, fixed, target, cash }) {
  if (![price, product, selling, fixed, target].every(ok) || price <= 0) return null;
  const u = C.unitEconomics({ price, productCost: product, otherSellingPerUnit: selling });
  const be = C.breakEvenUnits(fixed, u.contribution), tu = C.targetUnits(fixed, target, u.contribution);
  const upfront = tu == null ? null : tu * product;
  return { contribution: u.contribution, cm: u.contributionMargin, be, targetUnits: tu, upfront, overCash: ok(cash) && upfront != null ? upfront > cash : null, cash };
}

// D02-S upfront commitment vs cash and reserve
export function commitment({ units, unitCost, setup = 0, cash, reserve = 0, prepaid = false }) {
  if (![units, unitCost, setup, cash, reserve].every(ok)) return null;
  const goods = units * unitCost, spend = (prepaid ? 0 : goods) + setup;
  const left = cash - spend;
  return { goods, spend, left, belowReserve: left < reserve, belowZero: left < 0, stockAtCost: goods };
}

// D03-S mini BOM
export function bom(lines, { price, selling, delta = 0 } = {}) {
  const vals = lines.map(([, v]) => v);
  if (!vals.every(ok)) return null;
  const cost = vals.reduce((a, b) => a + b, 0) + delta;
  const contribution = ok(price) && ok(selling) ? price - cost - selling : null;
  return { cost, contribution };
}

// D04-S unit economics with discount and percentage or flat fee
export function unitScenario({ price, discountPct = 0, product, feePct = 0, feeFlat = 0, acq = 0, other = 0, fixed = 0, target = 0, sold = null }) {
  if (![price, discountPct, product, feePct, feeFlat, acq, other, fixed, target].every(ok) || price <= 0 || discountPct < 0 || discountPct >= 100 || feePct < 0 || feePct >= 100) return null;
  const u = C.unitEconomics({ price, discountRate: discountPct / 100, productCost: product, feeRate: feePct / 100, feeFixed: feeFlat, adsPerUnit: acq, otherSellingPerUnit: other });
  const positive = u.contribution > 0;
  return { ...u, be: positive ? C.breakEvenUnits(fixed, u.contribution) : null, targetUnits: positive ? C.targetUnits(fixed, target, u.contribution) : null,
    profit: ok(sold) ? C.operatingProfit(sold, u.contribution, fixed) : null };
}

// D05-S partial sell-through with cash timeline (order: buy stock, setup, selling cost, receipts, fixed cost)
export function partialSell({ bought, sold, price, product, selling, fixed, setup = 0, cash, reserve = 0, prepaid = false }) {
  if (![bought, sold, price, product, selling, fixed, setup, cash, reserve].every(ok)) return null;
  if (sold > bought) return { error: 'sold>stock' };
  const contribution = price - product - selling;
  const profit = C.operatingProfit(sold, contribution, fixed);
  const events = [
    { label: prepaid ? 'Stok awal (sudah dibayar sebelumnya)' : 'Beli stok', amount: prepaid ? 0 : -bought * product },
    { label: 'Setup', amount: -setup },
    { label: 'Biaya jual dibayar', amount: -sold * selling },
    { label: 'Uang penjualan masuk', amount: sold * price },
    { label: 'Biaya tetap dibayar', amount: -fixed },
  ];
  const led = C.cashLedger(cash, events, { reserve });
  return { revenue: sold * price, contribution, profit, launchProfit: profit - setup, endingInventory: (bought - sold) * product,
    closingCash: led.end, minCash: led.min, minAt: led.minAt == null ? null : events[led.minAt].label, belowReserve: led.min < reserve, belowZero: led.min < 0, rows: led.rows };
}

// D06-S first-sales test
export function adsTest({ spend, orders, price, contributionBeforeAds }) {
  const r = C.adEconomics({ adSpend: spend, orders, price, contributionPerUnit: contributionBeforeAds });
  return r && { cpa: r.cpa, ratio: r.roas, afterAds: r.contributionAfterAds, revenue: r.revenue };
}

// D07-S indicative restock
export function restock({ demand, safety = 0, available = 0, inbound = 0, unitCost = null }) {
  return C.restockNeed({ demand, safetyStock: safety, remaining: available, inbound, unitCost });
}

/* ---------- 7-day beta access window (handoff §07) ----------
   Day 1 = activation calendar date in WIB; access ends 23.59 WIB on day 7; denied from 00:00 WIB day 8.
   Not 168 hours. The window comes from the server (access.json); the browser date never extends it. */
const WIB = 7 * 3600e3;
const ymd = (d) => new Date(d.getTime() + WIB).toISOString().slice(0, 10);
export function betaWindow(activation) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(activation || '')) return null;
  const start = Date.parse(activation + 'T00:00:00+07:00');
  if (!ok(start)) return null;
  const denyAt = start + 7 * 86400e3;
  return { day1: activation, lastDay: ymd(new Date(denyAt - 1)), denyAt: new Date(denyAt).toISOString(), startAt: new Date(start).toISOString() };
}
export function betaState(activation, now = new Date()) {
  const w = betaWindow(activation);
  if (!w) return { state: 'pending' };
  const t = now.getTime();
  if (t < Date.parse(w.startAt)) return { state: 'scheduled', ...w };
  if (t >= Date.parse(w.denyAt)) return { state: 'expired', ...w };
  return { state: 'active', day: Math.floor((t - Date.parse(w.startAt)) / 86400e3) + 1, ...w };
}
