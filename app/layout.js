import './globals.css';

export const metadata = {
  title: 'Dashboard Penjualan — 12 Bulan',
  description: 'Dashboard penjualan farmasi digital: tren pendapatan, produk teratas, dan breakdown wilayah.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
