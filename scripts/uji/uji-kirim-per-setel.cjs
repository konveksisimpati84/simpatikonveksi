// Uji: Paket 1 B — pengiriman dari Sales Order per setel + nomor surat jalan mengikuti SO.
// - 1 surat jalan = 1 SO (order SO tidak bisa dicampur order lain)
// - Paket: pilih 1 isi → isi lain ikut; jumlah setel per ukuran mengisi pcs semua isi; pcs terkunci
// - Nomor SJ-YYMM-NNNN-1, -2, …; riwayat menyimpan rincian setel; cetak SJ ada baris "Paket … n setel"
// - Setel tidak lengkap: non-Admin tidak bisa; Admin wajib centang izin + alasan
// - Status SO: Sebagian dikirim → Selesai; batal kirim hanya kiriman terakhir, status SO dihitung ulang
// Versi sebelum Paket 1: tidak ada isian setel / nomor SJ SO → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-kirim-per-setel'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SO_NO = `SO-${YYMM}-0001`, SJ = (n) => `SJ-${YYMM}-0001-${n}`, ORD = (h) => `ORD-${YYMM}-0001-${h}`;
const KLIEN = 'SMA Contoh Setel';
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const wl = (sizes) => Object.entries(sizes).map(([s, q], i) => ({ id: 'wl-' + s + i + Math.random(), empId: 'E1', size: s, qty: q, checkBefore: true, checkAfter: true, createdAt: iso, _syncUpdatedAt: iso }));
const ord = (id, type, sizes, extra) => ({ id, date: HARI_INI, client: KLIEN, type, deadline: '2099-01-20', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina', processFlow: flow, tahapPisah: true, status: 'Siap Kirim', materialStatus: 'Sudah', shipped: {},
  progress: { cutting: { status: 'Selesai', workLogs: wl(sizes) }, jahit: { status: 'Selesai', workLogs: wl(sizes) }, finishing: { status: 'Selesai', workLogs: wl(sizes) } }, _syncUpdatedAt: iso, ...extra });
const so = { id: 'SO-k1', nomor: SO_NO, tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Pak Kirim', instansi: KLIEN, marketing: 'Rina', status: 'produksi', dpMode: '', riwayat: [], isDeleted: false, _syncUpdatedAt: iso,
  items: [
    { id: 'P', tipe: 'paket', judul: 'Seragam', satuan: 'setel', hargaPerUkuran: true, ukuranSetel: [{ id: 'us', size: 'S', qty: 5, harga: 200000 }, { id: 'um', size: 'M', qty: 5, harga: 210000 }], jumlahSetel: 10, hargaSetel: 205000, hargaSetelManual: false,
      isi: [{ id: 'k', jenis: 'Kemeja', perSetel: 1, harga: 120000, sizes: [{ id: 'a', size: 'S', qty: 5 }, { id: 'b', size: 'M', qty: 5 }] }, { id: 'c', jenis: 'Celana', perSetel: 1, harga: 90000, sizes: [{ id: 'a', size: 'S', qty: 5 }, { id: 'b', size: 'M', qty: 5 }] }] },
    { id: 'T', tipe: 'satuan', jenis: 'Topi', sizes: [{ id: 't', size: 'All size', qty: 10, harga: 25000 }] },
  ] };
const orders = [
  ord(ORD('A'), 'Kemeja', { S: 5, M: 5 }, { soId: 'SO-k1', soNomor: SO_NO, soItemId: 'P', soIsiId: 'k', paketJudul: 'Seragam' }),
  ord(ORD('B'), 'Celana', { S: 5, M: 5 }, { soId: 'SO-k1', soNomor: SO_NO, soItemId: 'P', soIsiId: 'c', paketJudul: 'Seragam' }),
  ord(ORD('C'), 'Topi', { 'All size': 10 }, { soId: 'SO-k1', soNomor: SO_NO, soItemId: 'T', soIsiId: '' }),
  ord('ORD-900', 'Kaos lain', { M: 4 }),
];
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }, { id: 'u2', username: 'gudang', name: 'Gudang', role: 'Kasir', menuAccess: ['dashboard', 'pengiriman'], _syncUpdatedAt: iso }];
let data = { accounts, orders, salesOrders: [so], riwayatPengiriman: [], clients: [], employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'] }], templates: { companyName: 'Simpati Konveksi' }, _timestamps: { salesOrders: iso, orders: iso, riwayatPengiriman: iso, accounts: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const tangkapCetak = (p) => p.evaluate(() => { window.__cetak = []; window.open = () => ({ document: { open() {}, write(h) { window.__cetak.push(h); }, close() {} }, focus() {}, print() {} }); });
const bukaKlien = async (p) => { await p.evaluate((k) => { if ([...document.querySelectorAll('input[type=checkbox]')].some(c => c.parentElement && /ORD-/.test(c.parentElement.innerText))) return; const el = [...document.querySelectorAll('div.font-black')].find(e => e.innerText.trim() === k); if (el) el.click(); }, KLIEN); await p.waitForTimeout(250); };
const pilih = (p, id) => p.evaluate((id) => { const c = [...document.querySelectorAll('input[type=checkbox]')].find(c => c.parentElement && c.parentElement.innerText.includes(id) && !c.parentElement.innerText.includes('dipilih')); if (c && !c.checked) c.click(); return !!c; }, id);
const klikKirim = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^Kirim/.test(e.innerText.trim()) && !e.disabled); if (b) b.click(); return !!b; });
const isi = async (p, sel, v) => { await p.fill(sel, String(v)); await p.waitForTimeout(80); };
const adaTeks = (p, t) => p.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: 2500 }).then(() => true).catch(() => false);
const lanjut = async (p) => { const sj = await ls(p, 'simpati_riwayat_sj_sync'); const o = await ls(p, 'simpati_orders_sync'); const s = await ls(p, 'simpati_sales_orders_sync'); data = { ...data, riwayatPengiriman: sj || data.riwayatPengiriman, orders: o || data.orders, salesOrders: s || data.salesOrders }; };
(async () => {
  // ===== 1. Non-Admin: kirim per setel =====
  {
    const { b, p, errs } = await buka({ data, user: accounts[1] });
    await keMenu(p, 'Pengiriman'); await p.waitForTimeout(500); await tangkapCetak(p);
    await bukaKlien(p);
    await pilih(p, 'ORD-900'); await pilih(p, ORD('A')); await klikKirim(p);
    cek('Order SO dicampur order lain dalam 1 SJ → ditolak', await adaTeks(p, '1 surat jalan hanya untuk 1 Sales Order') && !(await p.$('[data-kirim-proses]')));
    await pilih(p, 'ORD-900'); // lepas pilihan (toggle)
    await p.evaluate(() => { const c = [...document.querySelectorAll('input[type=checkbox]')].find(c => c.parentElement.innerText.includes('ORD-900')); if (c && c.checked) c.click(); });
    await pilih(p, ORD('C')); await klikKirim(p); await p.waitForTimeout(300);
    cek('Pilih Kemeja saja → Celana (isi paket lain) ikut di jendela kirim', !!(await p.$(`[data-kirim-pcs="${ORD('B')}|S"]`)) && !!(await p.$('[data-kirim-paket="Seragam"]')));
    cek('Nomor SJ mengikuti SO: SJ-…-1, kiriman ke-1', /SJ-\d{4}-0001-1/.test(await p.locator('[data-kirim-sj-nomor]').innerText().catch(() => '')));
    cek('Pcs isi paket terkunci (dihitung dari setel)', await p.locator(`[data-kirim-pcs="${ORD('A')}|S"]`).isDisabled());
    cek('Non-Admin tidak ada tombol "Ubah per pcs"', !(await p.$('[data-kirim-ubah-pcs]')));
    await isi(p, '[data-kirim-setel="S"]', 3); await isi(p, '[data-kirim-setel="M"]', 2);
    const v = await p.evaluate((ids) => ids.map(i => document.querySelector(`[data-kirim-pcs="${i}"]`).value), [`${ORD('A')}|S`, `${ORD('A')}|M`, `${ORD('B')}|S`, `${ORD('B')}|M`]);
    cek('Setel S 3 + M 2 → Kemeja & Celana masing-masing S3 M2', v.join(',') === '3,2,3,2', v.join(','));
    cek('Info: 5 setel lengkap', /5 setel lengkap/.test(await p.locator('[data-kirim-setel-info]').innerText().catch(() => '')));
    await isi(p, `[data-kirim-pcs="${ORD('C')}|All size"]`, 10);
    await p.screenshot({ path: `${OUT}/1-modal-setel.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-kirim-proses]'); await p.waitForTimeout(800);
    const sj = await ls(p, 'simpati_riwayat_sj_sync') || [];
    const r1 = sj.find(r => r.id === SJ(1));
    cek('Riwayat: SJ-…-1 tersimpan dengan SO & kiriman ke-1', r1 && r1.soId === 'SO-k1' && r1.soNomor === SO_NO && r1.kirimanKe === 1, JSON.stringify(sj.map(r => r.id)));
    const pk = r1 && r1.soKirim.find(k => k.tipe === 'paket'); const sat = r1 && r1.soKirim.find(k => k.tipe === 'satuan');
    cek('Rincian kiriman: paket 5 setel (S3 M2) lengkap + Topi 10', pk && pk.setelTotal === 5 && pk.setel.S === 3 && pk.setel.M === 2 && pk.lengkap === true && sat && sat.sizes['All size'] === 10, JSON.stringify(r1 && r1.soKirim));
    const cetak = await p.evaluate(() => (window.__cetak || []).join(''));
    cek('Cetak SJ: nomor SJ-…-1 + baris "Paket Seragam — 5 setel (S: 3, M: 2)"', cetak.includes(SJ(1)) && cetak.includes('Paket Seragam — 5 setel (S: 3, M: 2)'), cetak.slice(0, 80));
    const s1 = (await ls(p, 'simpati_sales_orders_sync') || [])[0];
    cek('Status SO: Sebagian dikirim + catatan riwayat', s1 && s1.status === 'sebagian' && /Dikirim SJ-/.test(JSON.stringify(s1.riwayat)), s1 && s1.status);
    const o = await ls(p, 'simpati_orders_sync') || [];
    cek('Order Kemeja shipped S3 M2, Topi Terkirim', JSON.stringify(o.find(x => x.id === ORD('A')).shipped) === '{"S":3,"M":2}' && o.find(x => x.id === ORD('C')).status === 'Terkirim');
    cek('Tidak ada error (non-Admin)', errs.length === 0, errs.join(' | '));
    await lanjut(p); await b.close();
  }
  // ===== 2. Admin: setel tidak lengkap butuh izin + alasan =====
  {
    const { b, p, errs } = await buka({ data });
    await keMenu(p, 'Pengiriman'); await p.waitForTimeout(500); await tangkapCetak(p);
    await bukaKlien(p); await pilih(p, ORD('A')); await klikKirim(p); await p.waitForTimeout(300);
    cek('Admin: tombol "Ubah per pcs (Admin)" ada', !!(await p.$('[data-kirim-ubah-pcs]')));
    await p.click('[data-kirim-ubah-pcs]'); await p.waitForTimeout(150);
    await isi(p, `[data-kirim-pcs="${ORD('A')}|S"]`, 2); await isi(p, `[data-kirim-pcs="${ORD('A')}|M"]`, 3);
    cek('Info: belum membentuk setel lengkap', /belum membentuk setel lengkap/.test(await p.locator('[data-kirim-setel-info]').innerText().catch(() => '')));
    await p.click('[data-kirim-proses]'); await p.waitForTimeout(300);
    cek('Tanpa centang izin → ditolak', await adaTeks(p, 'setel tidak lengkap') && !(((await ls(p, 'simpati_riwayat_sj_sync')) || []).some(r => r.id === SJ(2))));
    await p.click('[data-kirim-izin-setel]'); await p.click('[data-kirim-proses]'); await p.waitForTimeout(300);
    cek('Izin tanpa alasan → ditolak', !(((await ls(p, 'simpati_riwayat_sj_sync')) || []).some(r => r.id === SJ(2))));
    await p.fill('[data-kirim-izin-setel-alasan]', 'celana menyusul'); await p.click('[data-kirim-proses]'); await p.waitForTimeout(800);
    const r2 = ((await ls(p, 'simpati_riwayat_sj_sync')) || []).find(r => r.id === SJ(2));
    cek('SJ-…-2 tersimpan, kiriman ke-2, setel tidak lengkap + alasan di catatan', r2 && r2.kirimanKe === 2 && r2.soKirim[0].lengkap === false && /izin Admin: celana menyusul/.test(r2.note), JSON.stringify(r2 && { k: r2.kirimanKe, n: r2.note }));
    // Kiriman 3: Celana sisa S2 M3 → semua terkirim → SO selesai
    await bukaKlien(p); await pilih(p, ORD('B')); await klikKirim(p); await p.waitForTimeout(300);
    await p.click('[data-kirim-ubah-pcs]'); await isi(p, `[data-kirim-pcs="${ORD('B')}|S"]`, 2); await isi(p, `[data-kirim-pcs="${ORD('B')}|M"]`, 3);
    await p.click('[data-kirim-izin-setel]'); await p.fill('[data-kirim-izin-setel-alasan]', 'pelengkap kiriman 2'); await p.click('[data-kirim-proses]'); await p.waitForTimeout(800);
    let s = (await ls(p, 'simpati_sales_orders_sync') || [])[0];
    cek('Semua barang SO terkirim → status SO Selesai', s && s.status === 'selesai', s && s.status);
    // Riwayat: batal kirim hanya kiriman terakhir
    await p.click('text=Riwayat Pengiriman'); await p.waitForTimeout(400);
    cek('Riwayat menampilkan tanda SO · kiriman ke-n', await p.locator(`[data-sj-so="${SO_NO}"]`).count() >= 3);
    await p.screenshot({ path: `${OUT}/2-riwayat.jpg`, type: 'jpeg', quality: 80 });
    const batal = async (id) => { await p.evaluate((id) => { const tr = [...document.querySelectorAll('tr')].find(t => t.innerText.includes(id)); const bt = tr && [...tr.querySelectorAll('button')].find(x => /Batal Kirim/.test(x.innerText)); if (bt) bt.click(); }, id); await p.waitForTimeout(250);
      await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].reverse().find(x => /^(Ya|Hapus|Batalkan)/i.test(x.innerText.trim()) && x.offsetParent); if (bt) bt.click(); }); await p.waitForTimeout(500); };
    await batal(SJ(1));
    cek('Batal kiriman ke-1 (bukan terakhir) → ditolak', await adaTeks(p, 'Hanya kiriman terakhir') && !(((await ls(p, 'simpati_riwayat_sj_sync')) || []).find(r => r.id === SJ(1)) || {}).isDeleted);
    await batal(SJ(3));
    const r3 = ((await ls(p, 'simpati_riwayat_sj_sync')) || []).find(r => r.id === SJ(3));
    s = (await ls(p, 'simpati_sales_orders_sync') || [])[0];
    cek('Batal kiriman terakhir → SJ-…-3 dihapus, status SO kembali Sebagian dikirim', r3 && r3.isDeleted && s.status === 'sebagian', JSON.stringify({ del: r3 && r3.isDeleted, st: s && s.status }));
    cek('Tidak ada error (Admin)', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(hasil.every(Boolean) ? 0 : 1);
})();
