// Foto hasil (sudah dikerjakan, v2026.12.16-5): hapus DP → kembali Menunggu DP / tanda DP belum masuk, link customer,
// gambar desain per barang di SO → otomatis di Input Order. Layar asli aplikasi + data contoh (tanpa tempelan).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'so-hapus-dp-desain-jadi'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const kaos = (warna, teks, belakang) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f5f9"/><path d="M140 40 L110 55 L60 95 L85 135 L115 118 L115 270 L285 270 L285 118 L315 135 L340 95 L290 55 L260 40 Q200 75 140 40 Z" fill="${warna}" stroke="#0f172a" stroke-width="3"/>${belakang ? `<text x="200" y="150" font-family="Arial" font-weight="900" font-size="54" text-anchor="middle" fill="#fff">10</text><text x="200" y="200" font-family="Arial" font-weight="700" font-size="22" text-anchor="middle" fill="#fff">${teks}</text>` : `<text x="200" y="170" font-family="Arial" font-weight="900" font-size="24" text-anchor="middle" fill="#fff">${teks}</text>`}</svg>`).toString('base64');
const IMG = { 'img:ds:depan': kaos('#1d4ed8', 'SMA CONTOH'), 'img:ds:belakang': kaos('#1d4ed8', 'NAMA', true), 'img:ds:topi': kaos('#0f766e', 'TOPI') };
const dasar = (n, extra) => ({ id: 'SO-f' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: HARI_INI, deadline: '2027-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', desain1: 'img:ds:depan', desain2: 'img:ds:belakang', sizes: sz({ S: 10, M: 20, L: 15 }, 60000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', desain1: 'img:ds:topi', sizes: sz({ 'All size': 45 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, _syncUpdatedAt: iso, riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }], ...extra });
const kep = { id: 'k0', status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', dpId: 'DP0', oleh: 'Budi (contoh)', at: iso };
const SO1 = dasar(1, { status: 'siap', siapAt: iso, dpDiterima: 1000000, dpKeputusan: [kep], shareToken: 'SOL-11111111111111111111' });
const SO2 = dasar(2, { status: 'produksi', dpDiterima: 0, dpKeputusan: [{ ...kep, status: 'dihapus', dihapusOleh: 'Super Admin', dihapusAt: iso, alasanHapus: 'Salah konfirmasi' }],
  dpDihapus: { at: iso, oleh: 'Super Admin', nominal: 1000000, alasan: 'Salah konfirmasi', keCustomer: false, kembali: false } });
const DATA = { accounts: [ADMIN], salesOrders: [SO1, SO2], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [{ id: 'DP0', date: HARI_INI, amount: 1000000, method: 'Transfer', soId: 'SO-f1', _syncUpdatedAt: iso }], _syncUpdatedAt: iso }],
  templates: { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111 2222', paymentBank1Name: 'Simpati Konveksi' }, ...IMG, _timestamps: { accounts: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 12) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(400);
  const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  const vp = p.viewportSize(); const y = Math.max(0, r.y - pad); await foto(p, nama, { clip: { x: Math.max(0, r.x - pad), y, width: Math.min(r.w + pad * 2, vp.width), height: Math.min(r.h + pad * 2, vp.height - y) } }); };
const bukaSO = async (p, no) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no}"]`); await p.waitForTimeout(800); };
(async () => {
  const PC = { width: 1366, height: 1000 };
  const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
  await bukaSO(p, SO1.nomor); await p.click('[data-so-tab="pesanan"]'); await p.waitForTimeout(1200); await fotoEl(p, '[data-so-barang]', '1-desain-di-so');
  await keMenu(p, 'Input Order'); await p.waitForTimeout(600); await p.click('[data-io-sumber-btn="so"]').catch(() => {});
  await p.selectOption('[data-io-pilih-so]', SO1.id); await p.waitForTimeout(300); await p.click('[data-io-pakai="k|"]'); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('[data-io-desain-dari-so]').scrollIntoView({ block: 'center' })); await foto(p, '2-input-order-otomatis');
  await bukaSO(p, SO1.nomor); await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(300);
  await p.click('[data-so-bayar-lain]'); await p.click('[data-so-bayar-hapus]'); await p.fill('[data-so-bayar-hapus-alasan]', 'DP belum masuk rekening (salah konfirmasi)');
  await fotoEl(p, '[data-so-bagian="bayar"]', '3-popup-hapus-dp');
  await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('main').scrollTo(0, 0)); await foto(p, '4-so-kembali-menunggu-dp');
  const cloud = await p.evaluate(async () => { const c = window.__simpatiDataCache; let v = c ? await c.get('simpati_sales_orders_sync') : null; if (v == null) v = localStorage.getItem('simpati_sales_orders_sync'); return typeof v === 'string' ? JSON.parse(v) : v; });
  await bukaSO(p, SO2.nomor); await p.evaluate(() => document.querySelector('main').scrollTo(0, 0)); await foto(p, '5-so-produksi-dp-belum-masuk');
  await keDaftar(p); await p.waitForTimeout(500); await fotoEl(p, '[data-so-baris]', '6-daftar-tanda', 60);
  await b.close();
  const t = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + SO1.shareToken, data: { ...DATA, salesOrders: cloud } });
  await t.p.waitForTimeout(1500); await t.p.evaluate(() => { const x = document.querySelector('[data-sos-bayar]'); if (x) x.scrollIntoView({ block: 'center' }); }); await foto(t.p, '7-link-customer');
  await t.b.close(); console.log('selesai');
})().catch(e => { console.error(e); process.exit(1); });
