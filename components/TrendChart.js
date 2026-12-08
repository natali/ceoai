'use client';

import { useEffect, useState } from 'react';
import { lbl, fmtBn, fmtSm, fmtInt, pct, niceMax, cssVar } from '../lib/format';
import { TipRow } from './Tooltip';

const W = 1000, H = 280, mL = 64, mR = 18, mT = 14, mB = 30;
const iw = W - mL - mR, ih = H - mT - mB;

export default function TrendChart({ byM, byMu, mIdx, months, theme, tip }) {
  const [hover, setHover] = useState(null);
  const [c, setC] = useState({ s1: '#2a78d6', grid: '#e1e0d9', axis: '#c3c2b7', muted: '#898781', surface: '#fcfcfb' });

  // Colors live in CSS custom properties so light/dark swap in one place; read them after paint.
  useEffect(() => {
    setC({
      s1: cssVar('--s1'), grid: cssVar('--grid'), axis: cssVar('--axis'),
      muted: cssVar('--muted'), surface: cssVar('--surface'),
    });
  }, [theme]);

  const n = byM.length;
  if (!n) return <div className="empty">Tidak ada data untuk filter ini.</div>;

  const top = niceMax(Math.max(...byM, 1));
  const X = (i) => (n === 1 ? mL + iw / 2 : mL + (i * iw) / (n - 1));
  const Y = (v) => mT + ih - (v / top) * ih;
  const gl = [0, 1, 2, 3, 4].map((t) => ({ v: (top * t) / 4, y: Y((top * t) / 4) }));
  const line = byM.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const area = n > 1 ? `${line}L${X(n - 1).toFixed(1)},${Y(0)}L${X(0).toFixed(1)},${Y(0)}Z` : '';
  const avgv = byM.reduce((a, b) => a + b, 0) / n;
  const bandW = n > 1 ? iw / (n - 1) : iw;

  return (
    <div onMouseLeave={() => { setHover(null); tip.hide(); }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Tren pendapatan bulanan">
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c.s1} stopOpacity=".26" />
            <stop offset="100%" stopColor={c.s1} stopOpacity="0" />
          </linearGradient>
        </defs>

        {gl.map((g) => (
          <g key={g.v}>
            <line className="gl" x1={mL} y1={g.y} x2={W - mR} y2={g.y} />
            <text className="tick" x={mL - 10} y={g.y + 4} textAnchor="end">{fmtSm(g.v)}</text>
          </g>
        ))}

        {area && <path d={area} fill="url(#ag)" />}
        <line className="bl" x1={mL} y1={Y(0)} x2={W - mR} y2={Y(0)} />
        <line x1={mL} y1={Y(avgv)} x2={W - mR} y2={Y(avgv)} stroke={c.muted} strokeWidth="1.5" strokeDasharray="5 5" opacity=".8" />
        <path d={line} fill="none" stroke={c.s1} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {byM.map((v, i) => (
          <g key={i}>
            <circle cx={X(i)} cy={Y(v)} r="4.5" fill={c.s1} stroke={c.surface} strokeWidth="2" />
            <text className="tick" x={X(i)} y={H - 8} textAnchor="middle">{lbl(months[mIdx[i]])}</text>
          </g>
        ))}

        {hover !== null && (
          <line x1={X(hover)} y1={mT} x2={X(hover)} y2={mT + ih} stroke={c.axis} strokeWidth="1.5" opacity=".9" />
        )}

        {byM.map((v, i) => {
          const prev = i > 0 ? byM[i - 1] : 0;
          const d = prev ? ((v - prev) / prev) * 100 : null;
          return (
            <rect
              key={'hz' + i}
              x={X(i) - bandW / 2}
              y={mT}
              width={bandW}
              height={ih}
              fill="transparent"
              style={{ cursor: 'crosshair' }}
              onMouseMove={(e) => {
                setHover(i);
                tip.show(
                  <>
                    <div className="tt">{lbl(months[mIdx[i]])}</div>
                    <TipRow label="Pendapatan" value={fmtBn(v)} />
                    <TipRow label="Unit" value={fmtInt(byMu[i])} />
                    {d !== null && <TipRow label="vs bulan lalu" value={pct(d)} cls={d < 0 ? 'down' : 'up'} />}
                  </>,
                  e
                );
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}
