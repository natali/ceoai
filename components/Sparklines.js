'use client';

import { useEffect, useMemo, useState } from 'react';
import { fmtSm, pct, cssVar } from '../lib/format';

const W = 200, H = 48;

export default function Sparklines({ idx, rows, REV, pOrder, products, mIdx, from, theme }) {
  const [s1, setS1] = useState('#2a78d6');
  useEffect(() => { setS1(cssVar('--s1')); }, [theme]);

  const series = useMemo(() => {
    const s = {};
    pOrder.forEach((p) => { s[p] = mIdx.map(() => 0); });
    idx.forEach((i) => {
      const p = rows[i][1];
      if (s[p]) s[p][rows[i][0] - from] += REV[i];
    });
    return s;
  }, [idx, rows, REV, pOrder, mIdx, from]);

  if (!pOrder.length) return <div className="empty">Tidak ada data untuk filter ini.</div>;

  return (
    <div className="sparks">
      {pOrder.map((p) => {
        const v = series[p];
        const n = v.length;
        const mx = Math.max(...v, 1);
        const X = (i) => (n === 1 ? W / 2 : (i * W) / (n - 1));
        const Y = (x) => H - 4 - (x / mx) * (H - 10);
        const d = v.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x).toFixed(1)}`).join('');
        const t = v.reduce((a, b) => a + b, 0);
        const lastv = v[n - 1] || 0;
        // Compare the tail window to the head window — a single first-vs-last month is noise.
        const k = Math.max(1, Math.min(3, Math.floor(n / 2)));
        const f3 = v.slice(0, k).reduce((a, b) => a + b, 0);
        const l3 = v.slice(n - k).reduce((a, b) => a + b, 0);
        const ch = f3 ? ((l3 - f3) / f3) * 100 : 0;

        return (
          <div className="spark" key={p}>
            <div className="sn" title={products[p]}>{products[p]}</div>
            <div className="sv">
              {fmtSm(t)} &middot;{' '}
              <span className={ch < 0 ? 'down' : 'up'} title={`${k} bulan terakhir vs ${k} bulan pertama`}>
                {ch < 0 ? '▼' : '▲'} {pct(ch)}
              </span>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height: 48 }}>
              <path d={d} fill="none" stroke={s1} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <circle cx={X(n - 1)} cy={Y(lastv)} r="3.5" fill={s1} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
