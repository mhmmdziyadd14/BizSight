// CLARITY LAB — Shared calculation engine (CALC-1.1.0)
// 1.1.0 (2026-12-17): adds cashLedger, batchCap, adEconomics, restockNeed, timeCapacity (DL-112).
// No 1.0.0 formula changed.
// Single source of formulas for PDF build, PWA modules and tests.
// Rules: 06_INCOME_SIMULATION_MASTER_DATA_V01.md §1 (canonical JSON = numbers).
// - Integer rupiah for money that is actually charged (fees are rounded to nearest rupiah).
// - Required units are rounded UP and only exist when contribution > 0.
// - Invalid / zero denominators return null, never a misleading 0.
// - Pure functions, no DOM, no Node APIs: runs in browser and Node.

export const FORMULA_VERSION = 'CALC-1.1.0';

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Ceil helper that is robust to float noise (e.g. 132.00000000001 -> 133 is wrong). */
export function ceilUnits(numerator, perUnit) {
  if (!isNum(numerator) || !isNum(perUnit) || perUnit <= 0) return null;
  const q = numerator / perUnit;
  const r = Math.round(q);
  return Math.abs(q - r) < 1e-9 ? Math.max(0, r) : Math.max(0, Math.ceil(q));
}

export const breakEvenUnits = (fixed, contribution) => ceilUnits(fixed, contribution);
export const targetUnits = (fixed, targetProfit, contribution) => ceilUnits(fixed + targetProfit, contribution);

/** Fee charged on a (net) price; rounded to whole rupiah. */
export const feeAmount = (netPrice, feeRate) => Math.round(netPrice * feeRate);

/**
 * Unit economics for one SKU / channel.
 * price: list price; discountRate: seller-funded discount (0..1)
 * feeRate: % of net price (0..1); feeFixed: fixed fee per order (Rp)
 * adsPerUnit: acquisition per unit (Rp); otherSellingPerUnit: handling etc. (Rp)
 */
export function unitEconomics({ price, discountRate = 0, productCost, feeRate = 0, feeFixed = 0, adsPerUnit = 0, otherSellingPerUnit = 0 }) {
  const netPrice = Math.round(price * (1 - discountRate));
  const fee = feeAmount(netPrice, feeRate) + feeFixed;
  const sellingCost = fee + adsPerUnit + otherSellingPerUnit;
  const grossPerUnit = netPrice - productCost; // before selling costs
  const contribution = netPrice - productCost - sellingCost;
  return {
    netPrice, fee, sellingCost, grossPerUnit, contribution,
    productMargin: netPrice > 0 ? grossPerUnit / netPrice : null,
    markup: productCost > 0 ? grossPerUnit / productCost : null,
    contributionMargin: netPrice > 0 ? contribution / netPrice : null,
  };
}

export function operatingProfit(unitsSold, contribution, fixed) {
  return unitsSold * contribution - fixed;
}

/* ---------- Markup / margin (SIM13) ---------- */
export const priceFromMarkup = (cost, markup) => (cost >= 0 && markup >= 0 ? cost * (1 + markup) : null);
export const priceFromMargin = (cost, margin) => (cost >= 0 && margin >= 0 && margin < 1 ? cost / (1 - margin) : null);
export const markupOf = (price, cost) => (cost > 0 ? (price - cost) / cost : null);
export const marginOf = (price, cost) => (price > 0 ? (price - cost) / price : null);
export const marginFromMarkup = (m) => (m > -1 ? m / (1 + m) : null);
export const markupFromMargin = (g) => (g < 1 ? g / (1 - g) : null);

/** Minimum list price so that contribution >= target, with a %-fee on price. */
export function minPriceForContribution({ productCost, adsPerUnit = 0, otherSellingPerUnit = 0, feeRate = 0, targetContribution = 0 }) {
  if (feeRate >= 1) return null;
  return (productCost + adsPerUnit + otherSellingPerUnit + targetContribution) / (1 - feeRate);
}

/* ---------- Overhead allocation (SIM12) ---------- */
export function overheadAllocation({ fixed, plannedUnits, actualUnits, contributionPerUnit, productCost = null }) {
  const errors = [];
  if (!isNum(fixed) || fixed < 0) errors.push('Biaya tetap harus angka ≥ 0.');
  if (!isNum(plannedUnits) || plannedUnits <= 0 || !Number.isInteger(plannedUnits)) errors.push('Volume rencana harus bilangan bulat > 0.');
  if (!isNum(actualUnits) || actualUnits < 0 || !Number.isInteger(actualUnits)) errors.push('Unit terjual harus bilangan bulat ≥ 0.');
  if (!isNum(contributionPerUnit)) errors.push('Kontribusi per unit harus angka.');
  if (errors.length) return { ok: false, errors };
  const allocPerUnit = fixed / plannedUnits;
  const recovered = allocPerUnit * actualUnits;
  const unrecovered = fixed - recovered; // negative = over-recovered
  const remainderAfterAlloc = contributionPerUnit - allocPerUnit;
  const profitMethodA = actualUnits * contributionPerUnit - fixed;
  const profitMethodB = actualUnits * remainderAfterAlloc - unrecovered;
  return {
    ok: true, allocPerUnit, recovered, unrecovered, remainderAfterAlloc,
    pricingBase: productCost == null ? null : productCost + allocPerUnit,
    profitMethodA, profitMethodB,
    reconciled: Math.abs(profitMethodA - profitMethodB) < 0.5,
    breakEven: breakEvenUnits(fixed, contributionPerUnit),
  };
}

/* ---------- Discount (SIM15) ---------- */
export function discountImpact({ price, discountRate, productCost, feeRate, adsPerUnit = 0, otherSellingPerUnit = 0, baselineUnits, fixed = 0 }) {
  const base = unitEconomics({ price, productCost, feeRate, adsPerUnit, otherSellingPerUnit });
  const promo = unitEconomics({ price, discountRate, productCost, feeRate, adsPerUnit, otherSellingPerUnit });
  const baselineTotal = base.contribution * baselineUnits;
  const unitsToMatch = base.contribution > 0 && promo.contribution > 0 ? ceilUnits(baselineTotal, promo.contribution) : null;
  // discount at which promo contribution hits zero: price*(1-d)*(1-fee) = cost+ads+other
  const denom = price * (1 - feeRate);
  const maxDiscount = denom > 0 ? 1 - (productCost + adsPerUnit + otherSellingPerUnit) / denom : null;
  return {
    base, promo, baselineTotal,
    contributionDrop: base.contribution !== 0 ? (promo.contribution - base.contribution) / base.contribution : null,
    unitsToMatch,
    volumeUplift: unitsToMatch != null && baselineUnits > 0 ? unitsToMatch / baselineUnits - 1 : null,
    breakEvenPromo: breakEvenUnits(fixed, promo.contribution),
    maxDiscountBeforeLoss: maxDiscount,
  };
}

/* ---------- Sensitivity (SIM14 / SIM07) ---------- */
export function sensitivity(base, { dPrice = 0, dProductCost = 0, dFeeRate = 0, dAds = 0, dOther = 0 } = {}) {
  const b = unitEconomics(base);
  const s = unitEconomics({
    ...base,
    price: base.price + dPrice,
    productCost: base.productCost + dProductCost,
    feeRate: (base.feeRate || 0) + dFeeRate,
    adsPerUnit: (base.adsPerUnit || 0) + dAds,
    otherSellingPerUnit: (base.otherSellingPerUnit || 0) + dOther,
  });
  return { base: b, scenario: s, delta: s.contribution - b.contribution };
}

/** Tornado: contribution at ±pct of each driver (fee rate varies relatively). */
export function tornado(base, pct = 0.1) {
  const drivers = [
    ['price', 'Harga jual', (v) => ({ ...base, price: base.price * (1 + v) })],
    ['productCost', 'Biaya produk', (v) => ({ ...base, productCost: base.productCost * (1 + v) })],
    ['feeRate', 'Fee channel', (v) => ({ ...base, feeRate: base.feeRate * (1 + v) })],
    ['adsPerUnit', 'Iklan / unit', (v) => ({ ...base, adsPerUnit: base.adsPerUnit * (1 + v) })],
  ];
  const c0 = unitEconomics(base).contribution;
  return drivers.map(([key, label, f]) => {
    const up = unitEconomics(f(+pct)).contribution;
    const down = unitEconomics(f(-pct)).contribution;
    return { key, label, up, down, dUp: up - c0, dDown: down - c0, swing: Math.abs(up - down) };
  }).sort((a, b) => b.swing - a.swing);
}

/* ---------- Scenario & reconciliation (CASE scenarios) ---------- */
export function caseScenario(c, sold) {
  const contribution = c.price - c.product - c.selling;
  const revenue = sold * c.price;
  const cogs = sold * c.product;
  const sellingCost = sold * c.selling;
  const opProfit = sold * contribution - c.fixed;
  const inventoryValue = (c.qty - sold) * c.product;
  const purchase = c.opening_inventory_paid ? 0 : c.qty * c.product;
  const cashDelta = revenue - sellingCost - c.fixed - purchase - (c.setup || 0);
  return {
    sold, unsold: c.qty - sold, revenue, cogs, selling_cost: sellingCost,
    contribution: sold * contribution, operating_profit: opProfit,
    profit_after_setup: opProfit - (c.setup || 0), inventory_value: inventoryValue,
    cash_delta: cashDelta, closing_cash: c.capital + cashDelta,
  };
}

/* ---------- Case → module inputs ---------- */
export function caseInputs(c) {
  const sb = c.selling_breakdown || {};
  const feeRate = (sb.channel_fee || 0) / c.price;
  return {
    id: c.id, name: c.name, path: c.path,
    price: c.price, productCost: c.product, feeRate,
    adsPerUnit: sb.acquisition || 0, otherSellingPerUnit: sb.handling || 0,
    fixed: c.fixed, targetProfit: c.target, batch: c.qty, setup: c.setup || 0,
  };
}

/* ---------- Validation helper for UI modules ---------- */
export function readNumber(raw, { min = -Infinity, max = Infinity, integer = false, label = 'Nilai' } = {}) {
  if (raw === '' || raw == null) return { ok: false, error: `${label} wajib diisi.` };
  let v;
  if (typeof raw === 'number') v = raw;
  else {
    const s = String(raw).trim().replace(/^Rp\s?/i, '');
    // Indonesian grouping "1.250.000,5" vs plain "12.5" / "12,5"
    v = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s.replace(',', '.'));
  }
  if (!isNum(v)) return { ok: false, error: `${label} harus berupa angka.` };
  if (integer && !Number.isInteger(v)) return { ok: false, error: `${label} harus bilangan bulat.` };
  if (v < min) return { ok: false, error: `${label} minimal ${min}.` };
  if (v > max) return { ok: false, error: `${label} maksimal ${max}.` };
  return { ok: true, value: v };
}

/* ---------- CALC-1.1.0 shared functions (DL-112) ---------- */

/**
 * Running cash balance (SIM10, CH07–08 cash timeline, KIT-03).
 * events: [{ label, amount, day? }] in order; amount negative = cash out.
 * reserve: minimum cash buffer the owner wants to keep (Rp).
 */
export function cashLedger(opening, events, { reserve = 0 } = {}) {
  if (!isNum(opening) || !Array.isArray(events)) return null;
  let balance = opening, min = opening, minAt = null;
  const rows = events.map((e, i) => {
    balance += e.amount;
    if (balance < min) { min = balance; minAt = i; }
    return { ...e, balance, belowZero: balance < 0, belowReserve: balance < reserve };
  });
  return {
    opening, rows, end: balance, min, minAt,
    gapToZero: Math.max(0, -min),
    gapToReserve: Math.max(0, reserve - min),
  };
}

/**
 * Largest whole batch that cash can fund (SIM21, CH08 p.112).
 * cash − fixed − reserve, divided by cash cost per unit (product + selling), rounded DOWN.
 */
export function batchCap({ cash, fixed = 0, reserve = 0, costPerUnit }) {
  if (![cash, fixed, reserve, costPerUnit].every(isNum) || costPerUnit <= 0) return null;
  const available = cash - fixed - reserve;
  return { available, units: available > 0 ? Math.floor(available / costPerUnit + 1e-9) : 0 };
}

/**
 * Ad economics for one campaign (SIM23, CH10, KIT-04).
 * contributionPerUnit = contribution BEFORE ads (selling costs without ads already deducted).
 */
export function adEconomics({ adSpend, orders, units = orders, price, contributionPerUnit }) {
  if (![adSpend, orders, units, price, contributionPerUnit].every(isNum)) return null;
  const revenue = units * price;
  return {
    revenue,
    roas: adSpend > 0 ? revenue / adSpend : null,
    cpa: orders > 0 ? adSpend / orders : null,
    contributionAfterAds: units * contributionPerUnit - adSpend,
    breakEvenOrders: contributionPerUnit > 0 ? ceilUnits(adSpend, contributionPerUnit) : null,
    breakEvenRoas: contributionPerUnit > 0 ? price / contributionPerUnit : null,
    maxCpa: contributionPerUnit,
  };
}

/** Restock suggestion before validation (SIM24, CH11 p.153). */
export function restockNeed({ demand, safetyStock = 0, remaining = 0, inbound = 0, unitCost = null }) {
  if (![demand, safetyStock, remaining, inbound].every(isNum)) return null;
  const units = Math.max(0, demand + safetyStock - remaining - inbound);
  return { units, goodsCost: isNum(unitCost) ? units * unitCost : null };
}

/**
 * Orders the owner can actually handle (CH01 p.14, CH02 pp.25–26).
 * minutesAvailable per period; fixedMinutes = non-order work in the same period.
 */
export function timeCapacity({ minutesAvailable, fixedMinutes = [], minutesPerOrder, requiredOrders = null }) {
  const fixedTotal = fixedMinutes.reduce((a, b) => a + b, 0);
  if (!isNum(minutesAvailable) || !isNum(minutesPerOrder) || minutesPerOrder <= 0 || !isNum(fixedTotal)) return null;
  const free = minutesAvailable - fixedTotal;
  const capacity = free > 0 ? Math.floor(free / minutesPerOrder + 1e-9) : 0;
  return {
    fixedTotal, free, capacity,
    shortfall: isNum(requiredOrders) ? Math.max(0, requiredOrders - capacity) : null,
  };
}
