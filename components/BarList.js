'use client';

import { useEffect, useState } from 'react';
import { fmtSm, dec1, cssVar } from '../lib/format';

/** Ranking bars: magnitude, so a single-hue sequential ramp — never one hue per row. */
export default function BarList({ order, names, values, total, ramp, theme }) {
  const [colors, setColors] = useState(ramp.map(() => 'currentColor'));
  useEffect(() => { setColors(ramp.map((v) => cssVar(v))); }, [theme, ramp]);

  if (!order.length) return <div className="empty">Tidak ada data untuk filter ini.</div>;
  const max = Math.max(...order.map((i) => values[i]), 1);

  return (
    <div className="rows">
      {order.map((i, r) => (
        <div className="row" key={names[i]}>
          <div className="rowhead">
            <span className="rowname">{names[i]}</span>
            <span className="rowval">
              <b>{fmtSm(values[i])}</b> &middot; {dec1(total ? (values[i] / total) * 100 : 0)}%
            </span>
          </div>
          <div className="track">
            <div
              className="fill"
              style={{
                width: Math.max((values[i] / max) * 100, 0.6) + '%',
                background: colors[Math.min(r, colors.length - 1)],
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
