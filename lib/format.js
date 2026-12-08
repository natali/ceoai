export const MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

export const lbl = (m) => MN[+m.slice(5, 7) - 1] + " '" + m.slice(2, 4);

export const fmtBn = (v) =>
  'Rp ' + (v / 1e9).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' M';

export const fmtSm = (v) =>
  v >= 1e9
    ? (v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M'
    : v >= 1e6
    ? (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' jt'
    : Math.round(v).toLocaleString('id-ID');

export const fmtInt = (v) => Math.round(v).toLocaleString('id-ID');

export const pct = (v) =>
  (v > 0 ? '+' : '') + v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';

export const dec1 = (v) => v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function niceMax(v) {
  const e = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / e;
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  return (steps.find((s) => f <= s) || 10) * e;
}

/** Read a CSS custom property off :root — resolves the active light/dark theme. */
export const cssVar = (n) =>
  typeof window === 'undefined' ? '' : getComputedStyle(document.documentElement).getPropertyValue(n).trim();
