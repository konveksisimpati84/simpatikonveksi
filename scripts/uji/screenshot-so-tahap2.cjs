// Screenshot hasil Sales Order Tahap 2 (aplikasi asli, data contoh): Ajukan approval, angka notifikasi Super Admin,
// panel persetujuan, setelah disetujui, hasil Cetak SO, dan HP.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'so-tahap2'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const so = (n, extra) => ({ id: 'SO-s' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: T(n + 3), deadline: '2027-01-20', pemesan: 'Koperasi Guru (contoh)', clientId: 'C1', instansi: 'SMA Negeri 3 (contoh)', marketing: 'Rina (contoh)', hpCustomer: '08xx-xxxx-xxxx',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [...sz({ S: 30, M: 40 }, 60000), ...sz({ L: 35 }, 65000), ...sz({ XL: 15 }, 70000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan PDH Guru', satuan: 'setel', jumlahSetel: 40, hargaSetelManual: false, hargaSetel: 285000,
      isi: [{ id: 'i1', jenis: 'Kemeja PDH', perSetel: 1, harga: 180000, sizes: [{ id: 'k1', size: 'S', qty: 6 }, { id: 'k2', size: 'M', qty: 14 }, { id: 'k3', size: 'L', qty: 14 }, { id: 'k4', size: 'XL', qty: 6 }] },
        { id: 'i2', jenis: 'Celana Bahan', perSetel: 1, harga: 105000, sizes: [] }] }],
  dpMode: 'persen', dpPersen: 30, status: 'draf', riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const kecil = (n, pemesan, st) => ({ ...so(n, { status: st }), id: 'SO-k' + n, pemesan, instansi: pemesan, items: [{ id: 'x', tipe: 'satuan', jenis: 'Wearpack', sizes: sz({ M: 10, L: 10 }, 185000) }], dpMode: '' });
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }, { id: 'u2', username: 'kasir', name: 'Sari (contoh)', role: 'Kasir' }],
  clients: [{ id: 'C1', name: 'Koperasi Guru (contoh)' }],
  invoices: [{ id: 'INV-1', customer: 'Koperasi Guru (contoh)', date: '2026-10-01', invoiceItems: [{ productionType: 'Kaos Olahraga', sizes: [{ size: 'S', qty: 20, pricePerPcs: 65000 }, { size: 'M', qty: 20, pricePerPcs: 65000 }, { size: 'L', qty: 20, pricePerPcs: 65000 }, { size: 'XL', qty: 5, pricePerPcs: 70000 }] }, { productionType: 'Kemeja PDH', sizes: [{ size: 'M', qty: 10, pricePerPcs: 180000 }] }] }],
  _timestamps: { salesOrders: iso } };
const pakai = (list) => ({ ...DATA, salesOrders: list });
const go = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());
const buka1 = (p, n) => p.click(`[data-so-baris="SO-${YYMM}-000${n}"]`);
const foto = (p, nama) => p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 });
(async () => {
  // 1. Marketing/Kasir: SO Draf — Cetak terkunci, tombol Ajukan approval
  { const { b, p } = await buka({ data: pakai([so(1, {})]), user: DATA.accounts[1], dpr: 2 }); await go(p); await p.waitForTimeout(500); await buka1(p, 1); await p.waitForTimeout(400);
    await foto(p, '1-kasir-draf-ajukan'); await p.click('[data-so-ajukan]'); await p.waitForTimeout(800); await foto(p, '2-kasir-menunggu'); await b.close(); }
  const menunggu = [so(1, { status: 'menunggu', diajukanAt: iso, diajukanOleh: 'Rina (contoh)' }), kecil(2, 'PT Maju (contoh)', 'menunggu'), kecil(3, 'Yayasan Bina (contoh)', 'draf')];
  // 2. Super Admin: angka di menu + banner + panel persetujuan
  { const { b, p } = await buka({ data: pakai(menunggu), dpr: 2 }); await go(p); await p.waitForTimeout(600); await foto(p, '3-superadmin-daftar-angka');
    await buka1(p, 1); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-so-panel-approval]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); await foto(p, '4-superadmin-panel-persetujuan');
    await p.fill('[data-so-catatan-approval]', 'Harga kaos S–M khusus, OK'); await p.click('[data-so-setujui]'); await p.waitForTimeout(800);
    await p.evaluate(() => document.querySelector('main').scrollTo(0, 0)); await foto(p, '5-disetujui-cetak-terbuka');
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
    await pop.setViewportSize({ width: 900, height: 1250 }); await pop.addStyleTag({ content: 'html{background:#cbd5e1}body{padding:20px!important}.page{background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);padding:12mm 14mm!important}' });
    await pop.waitForTimeout(400); await pop.screenshot({ path: `${OUT}/6-hasil-cetak-so.jpg`, type: 'jpeg', quality: 85, fullPage: true }); await b.close(); }
  // 3. HP Super Admin: titik di Menu + angka di daftar menu
  { const { b, p } = await buka({ data: pakai(menunggu), mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => e.innerText.trim().startsWith('☰')); if (x) x.click(); }); await p.waitForTimeout(400); await foto(p, '7-hp-menu-angka'); await b.close(); }
  console.log('selesai', OUT);
})();
