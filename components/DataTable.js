'use client';

import { lbl, fmtInt } from '../lib/format';

/** The table view is the accessibility fallback for every chart on the page. */
export default function DataTable({ idx, rows, REV, months, products, regions, price }) {
  return (
    <details>
      <summary>Lihat data mentah (tabel)</summary>
      <div className="tbwrap">
        <table className="dt">
          <thead>
            <tr>
              <th>Bulan</th>
              <th>Produk</th>
              <th>Wilayah</th>
              <th style={{ textAlign: 'right' }}>Unit</th>
              <th style={{ textAlign: 'right' }}>Harga</th>
              <th style={{ textAlign: 'right' }}>Pendapatan</th>
            </tr>
          </thead>
          <tbody>
            {idx.length === 0 && (
              <tr><td colSpan={6} className="empty">Tidak ada data.</td></tr>
            )}
            {idx.map((i) => {
              const r = rows[i];
              return (
                <tr key={i}>
                  <td>{lbl(months[r[0]])}</td>
                  <td>{products[r[1]]}</td>
                  <td>{regions[r[2]]}</td>
                  <td className="n">{fmtInt(r[3])}</td>
                  <td className="n">{fmtInt(price[r[1]])}</td>
                  <td className="n">{fmtInt(REV[i])}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}
