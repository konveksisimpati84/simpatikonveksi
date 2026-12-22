// Screenshot [UMSA] dari aplikasi asli (data contoh): login, komputer (Dashboard, Sales Order, Invoice › Cek Pembayaran), HP.
// Hasil: scripts/uji/hasil/umsa/ — node scripts/uji/screenshot-umsa.cjs [dpr]
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'umsa'); fs.mkdirSync(OUT, { recursive: true });
const dpr = Number(process.argv[2]) || 1;
const HARI = new Date().toISOString().slice(0, 10);
const FOTO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const inv = (id, c, qty, h, x = {}) => ({ id, date: HARI, dueDate: HARI, customer: c, address: '', marketing: '', invoiceItems: [{ id: 'I' + id, productionType: 'Kaos Polo', sizes: [{ id: 'S' + id, size: 'All size', qty, pricePerPcs: h }] }], ...x });
const data = {
  invoices: [inv('INV-2612-0001', 'Toko Contoh A', 120, 85000, { payments: [{ id: 'P1', date: HARI, amount: 3000000, method: 'Transfer', note: '', proofImage: FOTO, oleh: 'Kasir Contoh', dicatatOleh: 'Kasir Contoh', dicatatAt: new Date().toISOString(), cek: { status: 'menunggu' } }] }),
    inv('INV-2612-0002', 'Sekolah Contoh B', 60, 95000)],
  clients: [{ id: 'C1', name: 'Toko Contoh A' }, { id: 'C2', name: 'Sekolah Contoh B' }],
  orders: [{ id: 'ORD-1', customer: 'Toko Contoh A', productionType: 'Kaos Polo', qty: 120, status: 'Proses', deadline: HARI, date: HARI }],
};
(async () => {
  let r = await buka({ tamu: true, viewport: { width: 1280, height: 760 }, dpr });
  await r.p.screenshot({ path: OUT + '/1-login.png' }); await r.b.close();
  r = await buka({ data, viewport: { width: 1366, height: 820 }, dpr });
  await r.p.screenshot({ path: OUT + '/2-dashboard.png' });
  await r.p.click('[data-nav="sales_order"]'); await r.p.waitForTimeout(900); await r.p.screenshot({ path: OUT + '/3-sales-order.png' });
  await r.p.click('[data-nav="invoice"]'); await r.p.waitForTimeout(1200); await r.p.screenshot({ path: OUT + '/4-invoice.png' });
  await r.p.click('[data-inv-tab="cek_bayar"]'); await r.p.waitForTimeout(700); await r.p.screenshot({ path: OUT + '/5-cek-pembayaran.png' });
  await r.b.close();
  r = await buka({ data, mobile: true, viewport: { width: 390, height: 844 }, dpr });
  await r.p.screenshot({ path: OUT + '/6-hp.png' });
  await r.p.click('[data-nav-menu-hp]'); await r.p.waitForTimeout(500); await r.p.screenshot({ path: OUT + '/7-hp-menu.png' });
  await r.b.close();
  console.log('selesai', OUT);
})();
