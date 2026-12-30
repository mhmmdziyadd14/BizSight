// Indonesian number formatting (Rp149.000, 37,6%, 100 pcs). Shared by PDF + PWA.
const nf0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const MINUS = '\u2212';

export function rp(n, { sign = false } = {}) {
  if (n == null || !Number.isFinite(n)) return '—';
  const v = Math.round(n);
  const s = 'Rp' + nf0.format(Math.abs(v));
  if (v < 0) return MINUS + s;
  return sign && v > 0 ? '+' + s : s;
}
/** Short form: Rp1 juta, Rp1,7 juta, Rp96 rb */
export function rpShort(n) {
  if (n == null || !Number.isFinite(n)) return '—';
  const a = Math.abs(n), neg = n < 0 ? MINUS : '';
  if (a >= 1e6) return neg + 'Rp' + pctNum(a / 1e6, a % 1e6 === 0 ? 0 : (a % 1e5 === 0 ? 1 : 2)) + ' jt';
  if (a >= 1e3) return neg + 'Rp' + pctNum(a / 1e3, a % 1e3 === 0 ? 0 : 1) + ' rb';
  return neg + 'Rp' + nf0.format(a);
}
function pctNum(x, d) {
  return new Intl.NumberFormat('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
}
/** Ratio → "37,6%" (one decimal by default; rule 06 MD §1). */
export function pct(ratio, d = 1) {
  if (ratio == null || !Number.isFinite(ratio)) return '—';
  const s = pctNum(Math.abs(ratio * 100), d) + '%';
  return ratio < 0 ? MINUS + s : s;
}
export function num(n, d = 0) {
  if (n == null || !Number.isFinite(n)) return '—';
  return (n < 0 ? MINUS : '') + pctNum(Math.abs(n), d);
}
export const units = (n) => (n == null ? 'tidak tercapai' : num(n) + ' unit');
