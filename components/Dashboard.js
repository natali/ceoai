'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { D } from '../lib/data';
import { lbl, fmtBn, fmtInt, pct, dec1 } from '../lib/format';
import Tooltip, { useTooltip } from './Tooltip';
import TrendChart from './TrendChart';
import BarList from './BarList';
import Heatmap from './Heatmap';
import Sparklines from './Sparklines';
import DataTable from './DataTable';

const { months, products, regions, price, rows } = D;
const REV = rows.map((r) => r[3] * price[r[1]]);
const ALL_P = new Set(products.map((_, i) => i));
const ALL_R = new Set(regions.map((_, i) => i));
const BLUES = ['--b600', '--b550', '--b500', '--b450', '--b400', '--b350'];
const ORANGES = ['--o700', '--o600', '--o500', '--o400', '--o250'];

function Chips({ names, selected, onToggle }) {
  return (
    <div className="chips">
      {names.map((n, i) => (
        <button key={n} className="chip" aria-pressed={selected.has(i)} onClick={() => onToggle(i)} type="button">
          <span className="dot" />
          {n}
        </button>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(months.length - 1);
  const [prod, setProd] = useState(ALL_P);
  const [reg, setReg] = useState(ALL_R);
  const [theme, setTheme] = useState('light');
  const tip = useTooltip();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback((set, size, setter) => (i) => {
    const next = new Set(set);
    if (next.has(i) && next.size === size) {
      next.clear();
      next.add(i); // click one while all are on → solo it
    } else if (next.has(i)) {
      next.delete(i);
      if (!next.size) for (let k = 0; k < size; k++) next.add(k);
    } else next.add(i);
    setter(next);
  }, []);

  const reset = () => {
    setFrom(0);
    setTo(months.length - 1);
    setProd(ALL_P);
    setReg(ALL_R);
  };

  const model = useMemo(() => {
    const idx = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r[0] < from || r[0] > to) continue;
      if (!prod.has(r[1]) || !reg.has(r[2])) continue;
      idx.push(i);
    }
    const mIdx = [];
    for (let m = from; m <= to; m++) mIdx.push(m);

    const total = idx.reduce((a, i) => a + REV[i], 0);
    const units = idx.reduce((a, i) => a + rows[i][3], 0);

    const byM = mIdx.map(() => 0);
    const byMu = mIdx.map(() => 0);
    idx.forEach((i) => {
      const k = rows[i][0] - from;
      byM[k] += REV[i];
      byMu[k] += rows[i][3];
    });

    const pv = products.map(() => 0);
    const rv = regions.map(() => 0);
    idx.forEach((i) => {
      pv[rows[i][1]] += REV[i];
      rv[rows[i][2]] += REV[i];
    });

    const pOrder = [...prod].sort((a, b) => pv[b] - pv[a]);
    const rOrder = [...reg].sort((a, b) => rv[b] - rv[a]);

    const h = Math.floor(byM.length / 2);
    const h1 = byM.slice(0, h).reduce((a, b) => a + b, 0);
    const h2 = byM.slice(byM.length - h).reduce((a, b) => a + b, 0);
    const prevM = byM.length > 1 ? byM[byM.length - 2] : 0;

    return {
      idx, mIdx, total, units, byM, byMu, pv, rv, pOrder, rOrder,
      avg: mIdx.length ? total / mIdx.length : 0,
      half: h1 ? ((h2 - h1) / h1) * 100 : 0,
      mom: prevM ? ((byM[byM.length - 1] - prevM) / prevM) * 100 : 0,
      peakK: byM.length ? byM.indexOf(Math.max(...byM)) : 0,
    };
  }, [from, to, prod, reg]);

  const { total, units, byM, byMu, mIdx, pv, rv, pOrder, rOrder, avg, half, mom, peakK, idx } = model;
  const peak = byM.length ? Math.max(...byM) : 0;
  const lastv = byM[byM.length - 1] || 0;
  const dropFromPeak = peak ? ((lastv - peak) / peak) * 100 : 0;

  const kpis = [
    ['Total Pendapatan', fmtBn(total), `${mIdx.length} bulan · ${prod.size}/6 produk · ${reg.size}/5 wilayah`],
    ['Total Unit Terjual', fmtInt(units) + ' unit', 'Rata-rata ' + fmtInt(units / (mIdx.length || 1)) + ' unit/bulan'],
    ['Rata-rata per Bulan', fmtBn(avg), `Puncak ${lbl(months[from + peakK])} · ${fmtBn(byM[peakK] || 0)}`],
  ];

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>Dashboard Penjualan &mdash; 12 Bulan Terakhir</h1>
          <p className="sub">
            Farmasi digital &middot; 6 produk &middot; 5 wilayah &middot; {lbl(months[from])} – {lbl(months[to])}
          </p>
        </div>
        <button className="iconbtn" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? '◑ Mode terang' : '◐ Mode gelap'}
        </button>
      </header>

      <div className="filters">
        <div className="fgroup">
          <span className="flabel">Periode</span>
          <div className="range">
            <select value={from} onChange={(e) => { const v = +e.target.value; setFrom(v); if (v > to) setTo(v); }}>
              {months.map((m, i) => <option key={m} value={i}>{lbl(m)}</option>)}
            </select>
            <span>s/d</span>
            <select value={to} onChange={(e) => { const v = +e.target.value; setTo(v); if (v < from) setFrom(v); }}>
              {months.map((m, i) => <option key={m} value={i}>{lbl(m)}</option>)}
            </select>
          </div>
        </div>
        <div className="fgroup">
          <span className="flabel">Produk</span>
          <Chips names={products} selected={prod} onToggle={toggle(prod, products.length, setProd)} />
        </div>
        <div className="fgroup">
          <span className="flabel">Wilayah</span>
          <Chips names={regions} selected={reg} onToggle={toggle(reg, regions.length, setReg)} />
        </div>
        <div className="spacer" />
        <div className="fgroup">
          <span className="flabel">&nbsp;</span>
          <button className="iconbtn" type="button" onClick={reset}>↺ Reset filter</button>
        </div>
      </div>

      <div className="kpis">
        {kpis.map((k) => (
          <div className="kpi" key={k[0]}>
            <div className="lab">{k[0]}</div>
            <div className="val">{k[1]}</div>
            <div className="note">{k[2]}</div>
          </div>
        ))}
        <div className="kpi">
          <div className="lab">Tren Paruh Akhir</div>
          <div className="val">{pct(half)}</div>
          <div className="note">
            <span className={half < 0 ? 'down' : 'up'}>{half < 0 ? '▼' : '▲'}</span> vs paruh awal · MoM {pct(mom)}
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Tren Pendapatan Bulanan</h2>
          <p className="cap">Total {fmtBn(total)} · garis putus-putus = rata-rata bulanan {fmtBn(avg)}</p>
          <TrendChart byM={byM} byMu={byMu} mIdx={mIdx} months={months} theme={theme} tip={tip} />
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2>Produk Teratas</h2>
          <p className="cap">Pendapatan &amp; kontribusi terhadap total terfilter</p>
          <BarList order={pOrder} names={products} values={pv} total={total} ramp={BLUES} theme={theme} />
        </div>
        <div className="card">
          <h2>Breakdown Wilayah</h2>
          <p className="cap">Pendapatan &amp; kontribusi terhadap total terfilter</p>
          <BarList order={rOrder} names={regions} values={rv} total={total} ramp={ORANGES} theme={theme} />
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <h2>Peta Panas: Produk × Wilayah</h2>
          <p className="cap">Warna = intensitas pendapatan. Angka dalam miliar Rupiah.</p>
          <Heatmap idx={idx} rows={rows} REV={REV} pOrder={pOrder} rOrder={rOrder} products={products} regions={regions} total={total} theme={theme} tip={tip} />
        </div>
        <div className="card">
          <h2>Tren per Produk</h2>
          <p className="cap">Skala tiap panel independen · % = periode akhir vs periode awal</p>
          <Sparklines idx={idx} rows={rows} REV={REV} pOrder={pOrder} products={products} mIdx={mIdx} from={from} theme={theme} />
        </div>
      </div>

      <div className="ins">
        <div className="ic">
          <div className="tag">Risiko #1</div>
          <h3>Momentum melemah di seluruh lini</h3>
          <p>
            Pendapatan paruh akhir <b>{pct(half)}</b> vs paruh awal, dan bulan terakhir <b>{pct(dropFromPeak)}</b> di
            bawah puncaknya. Harga satuan tidak berubah sepanjang periode &mdash; jadi ini murni{' '}
            <b>penurunan volume</b>, bukan diskon. Cek retensi pelanggan lama sebelum menambah belanja akuisisi.
          </p>
        </div>
        <div className="ic w">
          <div className="tag">Konsentrasi</div>
          <h3>Satu produk menopang bisnis</h3>
          <p>
            <b>{products[pOrder[0]] || '—'}</b> menyumbang <b>{dec1(total ? (pv[pOrder[0]] / total) * 100 : 0)}%</b> dari
            total pendapatan terfilter. Digabung dengan <b>{regions[rOrder[0]] || '—'}</b> (
            {dec1(total ? (rv[rOrder[0]] / total) * 100 : 0)}% dari total), sebagian besar omzet bertumpu pada satu
            kombinasi produk×wilayah. Guncangan kecil di sana langsung terasa di P&amp;L.
          </p>
        </div>
        <div className="ic g">
          <div className="tag">Yang mudah terlewat</div>
          <h3>Puncak Desember menyamarkan trennya</h3>
          <p>
            Lonjakan akhir tahun membuat rata-rata terlihat sehat. Jika bulan puncak dikeluarkan, garis dasar bisnis
            rata &mdash; bahkan menurun. Bandingkan tiap bulan dengan bulan yang sama tahun lalu, bukan dengan bulan
            sebelumnya, sebelum mengambil keputusan.
          </p>
        </div>
      </div>

      <DataTable idx={idx} rows={rows} REV={REV} months={months} products={products} regions={regions} price={price} />

      <footer>Sumber: penjualan_12_bulan.csv &middot; 360 baris &middot; Semua nilai dalam Rupiah</footer>
      <Tooltip state={tip.state} />
    </div>
  );
}
