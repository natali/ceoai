'use client';

import { useEffect, useMemo, useState } from 'react';
import { fmtBn, dec1, cssVar } from '../lib/format';
import { TipRow } from './Tooltip';

const RAMP = ['--b100', '--b200', '--b300', '--b400', '--b500', '--b600', '--b700'];

export default function Heatmap({ idx, rows, REV, pOrder, rOrder, products, regions, total, theme, tip }) {
  const [colors, setColors] = useState(RAMP.map(() => 'transparent'));
  useEffect(() => { setColors(RAMP.map((v) => cssVar(v))); }, [theme]);

  const { cell, mx } = useMemo(() => {
    const cell = {};
    let mx = 0;
    idx.forEach((i) => {
      const k = rows[i][1] + '|' + rows[i][2];
      cell[k] = (cell[k] || 0) + REV[i];
      if (cell[k] > mx) mx = cell[k];
    });
    return { cell, mx };
  }, [idx, rows, REV]);

  if (!pOrder.length || !rOrder.length) return <div className="empty">Tidak ada data untuk filter ini.</div>;

  const isDark = theme === 'dark';

  return (
    <div onMouseLeave={tip.hide}>
      <table className="hm">
        <thead>
          <tr>
            <th />
            {rOrder.map((r) => <th key={r}>{regions[r]}</th>)}
          </tr>
        </thead>
        <tbody>
          {pOrder.map((p) => (
            <tr key={p}>
              <th title={products[p]}>{products[p]}</th>
              {rOrder.map((r) => {
                const v = cell[p + '|' + r] || 0;
                const step = Math.min(RAMP.length - 1, Math.round((mx ? v / mx : 0) * (RAMP.length - 1)));
                // "deep" = the dark end of the ramp, which flips between modes.
                const deep = isDark ? step <= 2 : step >= 4;
                return (
                  <td
                    key={r}
                    style={{ background: colors[step], color: deep ? '#fff' : '#0b0b0b' }}
                    onMouseMove={(e) =>
                      tip.show(
                        <>
                          <div className="tt">{products[p]}</div>
                          <TipRow label={regions[r]} value={fmtBn(v)} />
                          <TipRow label="Kontribusi" value={dec1(total ? (v / total) * 100 : 0) + '%'} />
                        </>,
                        e
                      )
                    }
                  >
                    {dec1(v / 1e9)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
