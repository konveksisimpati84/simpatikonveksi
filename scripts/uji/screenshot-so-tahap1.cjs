// Screenshot hasil Sales Order Tahap 1 (aplikasi asli, data contoh): daftar, form, detail, Master Akun, HP.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'so-tahap1'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0'); const iso = now.toISOString();
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sat = (jenis, sz, h) => ({ id: 'i' + jenis, tipe: 'satuan', jenis, sizes: Object.entries(sz).map(([size, qty], i) => ({ id: 'z' + i, size, qty, harga: h })) });
const SO = (n, pemesan, instansi, mkt, items, st, dp = {}) => ({ id: 'SO-x' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: T(n + 2), deadline: '2027-01-2' + n, pemesan, instansi, marketing: mkt, hpCustomer: '', items, status: st, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], _syncUpdatedAt: iso, ...dp });
const DATA = { employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'] }, { id: 'E2', name: 'Rina (contoh)', divisions: ['Marketing'] }],
  accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }, { id: 'u2', username: 'kasir', name: 'Sari (contoh)', role: 'Kasir' }],
  clients: [{ id: 'C1', name: 'Koperasi Guru (contoh)', phone: '08xx-xxxx-xxxx' }],
  invoices: [{ id: 'INV-1', customer: 'Koperasi Guru (contoh)', date: '2026-10-01', invoiceItems: [{ productionType: 'Kaos Olahraga', sizes: [{ size: 'S', qty: 20, pricePerPcs: 65000 }, { size: 'M', qty: 20, pricePerPcs: 65000 }, { size: 'L', qty: 20, pricePerPcs: 65000 }, { size: 'XL', qty: 5, pricePerPcs: 70000 }] }] }],
  salesOrders: [SO(1, 'Yayasan Bina (contoh)', 'SD Bina (contoh)', 'Rina (contoh)', [sat('Kaos Olahraga', { S: 30, M: 40, L: 30 }, 60000)], 'draf', { dpMode: 'persen', dpPersen: 30 }),
    SO(2, 'PT Maju (contoh)', 'PT Maju (contoh)', '', [sat('Wearpack', { M: 10, L: 15, XL: 5 }, 185000)], 'draf', { dpMode: 'nominal', dpNominal: 2000000 })],
  _timestamps: { salesOrders: iso } };
const go = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), l);
const isiForm = async (p) => {
  await p.click('[data-so-baru]'); await p.waitForTimeout(300);
  await p.fill('[data-so-pemesan]', 'Koperasi Guru (contoh)'); await p.fill('[data-so-instansi]', 'SMA Negeri 3 (contoh)'); await p.fill('[data-so-marketing]', 'Rina (contoh)'); await p.fill('[data-so-deadline]', '2027-01-20');
  await p.fill('[data-so-jenis]', 'Kaos Olahraga'); const q = p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]'); for (const [i, v] of [[0, 30], [1, 40], [2, 35], [3, 15]]) await q.nth(i).fill(String(v));
  await p.click('[data-so-pakai-saran]');
  await p.click('[data-so-tambah-paket]'); await p.fill('[data-so-paket-judul]', 'Setelan PDH Guru'); await p.fill('[data-so-paket-jumlah]', '40');
  await p.locator('[data-so-isi-jenis]').nth(0).fill('Kemeja PDH'); await p.locator('[data-so-isi-harga]').nth(0).fill('180000');
  await p.locator('[data-so-isi-jenis]').nth(1).fill('Celana Bahan'); await p.locator('[data-so-isi-harga]').nth(1).fill('105000');
  const u = p.locator('[data-so-isi]').nth(0).locator('[data-so-ukuran-qty]'); for (const [i, v] of [[0, 6], [1, 14], [2, 14], [3, 6]]) await u.nth(i).fill(String(v));
  await p.click('[data-so-dp="30"]'); await p.waitForTimeout(300);
};
(async () => {
  { const { b, p } = await buka({ data: DATA, dpr: 2 }); await go(p, 'Sales Order'); await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/1-daftar-so.jpg`, type: 'jpeg', quality: 82 });
    await isiForm(p); await p.evaluate(() => document.querySelector('main').scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/2-form-atas.jpg`, type: 'jpeg', quality: 82 });
    await p.evaluate(() => document.querySelector('[data-so-item="paket"]').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/3-form-paket-dp.jpg`, type: 'jpeg', quality: 82 });
    await p.click('[data-so-simpan]'); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/4-detail-so.jpg`, type: 'jpeg', quality: 82 });
    await go(p, 'Master Akun'); await p.waitForTimeout(800); await p.locator('button[title="Edit Akun"]').nth(1).click(); await p.waitForTimeout(500);
    await p.evaluate(() => { const l = [...document.querySelectorAll('label')].find(x => x.innerText.trim() === 'Hak Akses Menu'); l.scrollIntoView({ block: 'start' }); });
    await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/5-master-akun-kasir.jpg`, type: 'jpeg', quality: 82 }); await b.close(); }
  { const { b, p } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '☰'); if (x) x.click(); }); await p.waitForTimeout(300);
    await go(p, 'Sales Order'); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/6-hp-daftar.jpg`, type: 'jpeg', quality: 82 });
    await isiForm(p); await p.evaluate(() => document.querySelector('[data-so-item="satuan"]').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/7-hp-form.jpg`, type: 'jpeg', quality: 82 }); await b.close(); }
  console.log('selesai', OUT);
})();
