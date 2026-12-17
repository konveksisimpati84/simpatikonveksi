// Uji: 🗑 Hapus SO permanen (khusus Super Admin) dengan cek "tahapan yang masih tersambung".
// - Bukan Super Admin: tidak ada tombol.
// - SO tersambung (kiriman, pembayaran, invoice, order produksi, bukti customer, revisi): popup daftar 6 tahapan merah + rincian
//   nomor, tombol Hapus terkunci; "Buka →" tab Bayar / menu Pengiriman.
// - SO yang hanya punya 1 sambungan → hanya tahapan itu yang merah.
// - SO bersih: alasan wajib + ketik nomor SO; salah → tidak terhapus; benar → isDeleted + dihapusPermanen + link diputus + riwayat,
//   hilang dari daftar, muncul di "🗑 Catatan SO dihapus", nomor SO tidak dipakai ulang.
// - SO dibatalkan & bersih boleh dihapus. Link customer SO terhapus tidak bisa dibuka.
// Versi lama: tidak ada hapus permanen → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const no = (n) => `SO-${YYMM}-000${n}`;
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const ADM = { id: 'u2', username: 'dewi', name: 'Dewi (contoh)', role: 'Admin', _syncUpdatedAt: iso };
const SO = (n, extra = {}) => ({ id: 'SO-h' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: '', status: 'tungguDp', dpMode: 'nominal', dpNominal: 300000,
  shareToken: 'SOL-' + String(n).repeat(20), disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, riwayat: [], _syncUpdatedAt: iso, dpDiterima: 0, dpKeputusan: [],
  items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }], ...extra });
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const ORD = `ORD-${YYMM}-0001-A`, SJ = `SJ-${YYMM}-0001-1`, INV = 'INV-H1';
// SO 1: tersambung ke semua tahapan
const so1 = SO(1, { status: 'produksi', siapAt: iso, dpDiterima: 300000, dpKeputusan: [{ id: 'K1', status: 'diterima', nominal: 300000, tanggal: HARI_INI, metode: 'Transfer', dpId: 'DP-1', oleh: 'Budi (contoh)', at: iso }],
  revisi: [{ id: 'R1', status: 'menunggu', ringkas: 'Kaos +5 pcs', at: iso, oleh: 'Rina (contoh)' }] });
const so2 = SO(2, { status: 'siap', siapAt: iso, izinTanpaDp: { oleh: 'Super Admin', alasan: 'contoh', at: iso } }); // hanya punya order produksi
const so3 = SO(3); // bersih (Menunggu DP)
const so5 = SO(5, { status: 'siap', siapAt: iso, dpDiterima: 200000, dpKeputusan: [{ id: 'K5', status: 'diterima', nominal: 200000, tanggal: HARI_INI, metode: 'Transfer', dpId: 'DP-5', oleh: 'Budi (contoh)', at: iso }] });
const so4 = SO(4, { status: 'batal', batalAlasan: 'customer mundur', batalOleh: 'Super Admin', batalAt: iso }); // dibatalkan & bersih
const ord = (id, soId, soNomor) => ({ id, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: 'Kaos', deadline: '2099-01-20', sizes: { M: 10 }, total: 10, marketing: '', processFlow: flow, status: 'Produksi', materialStatus: 'Sudah', shipped: { M: 5 }, progress: {}, soId, soNomor, soItemId: 'K', soIsiId: '', _syncUpdatedAt: iso });
const data = { accounts: [SA, ADM],
  clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [{ id: 'DP-1', date: HARI_INI, amount: 300000, method: 'Transfer', note: `DP ${no(1)}`, soId: 'SO-h1' }, { id: 'DP-5', date: HARI_INI, amount: 200000, method: 'Transfer', note: `DP ${no(5)}`, soId: 'SO-h5' }], _syncUpdatedAt: iso }],
  templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so1, so2, so3, so4, so5],
  orders: [ord(ORD, 'SO-h1', no(1)), ord(`ORD-${YYMM}-0002-A`, 'SO-h2', no(2))],
  riwayatPengiriman: [{ id: SJ, date: HARI_INI, client: 'SMA Contoh Sepanjang', soId: 'SO-h1', soNomor: no(1), kirimanKe: 1, items: [], _syncUpdatedAt: iso }],
  invoices: [{ id: INV, customer: 'SMA Contoh Sepanjang', date: HARI_INI, soId: 'SO-h1', soNomor: no(1), invGrup: 'g1', sjId: SJ, invoiceItems: [], payments: [], _syncUpdatedAt: iso }],
  soBukti: [{ id: 'B1', soId: 'SO-h1', nominal: 100000, catatan: '', foto: [], at: iso }],
  _timestamps: { salesOrders: iso, accounts: iso, clients: iso, invoices: iso, orders: iso, riwayatPengiriman: iso, soBukti: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + String(info).slice(0, 300)}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, n) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(500); };
const soData = async (p, id) => ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === id);
const tahap = (p) => p.$$eval('[data-so-hapus-tahap]', es => Object.fromEntries(es.map(e => [e.dataset.soHapusTahap, e.dataset.ok === '1'])));
const adaTeks = (p, t) => p.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: 2500 }).then(() => true).catch(() => false);

(async () => {
  try {
    // ===== 1. Admin biasa: tidak ada tombol =====
    { const { b, p } = await buka({ data, user: ADM, viewport: { width: 1366, height: 900 } });
      await bukaSO(p, 3);
      cek('Admin biasa (bukan Super Admin): tidak ada tombol 🗑 Hapus permanen', await p.locator('[data-so-hapus-permanen]').count() === 0 && await p.locator('[data-so-batalkan]').count() === 1);
      await b.close(); }
    const { b, p, errs } = await buka({ data, user: SA, viewport: { width: 1366, height: 900 } });
    // ===== 2. SO tersambung ke semua tahapan =====
    await bukaSO(p, 1);
    cek('Super Admin: tombol 🗑 Hapus permanen ada di detail SO', await p.locator('[data-so-hapus-permanen]').count() === 1);
    if (!(await p.locator('[data-so-hapus-permanen]').count())) throw new Error('tidak ada tombol hapus');
    await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    const t1 = await tahap(p);
    cek('Popup: 6 tahapan urut (kiriman → pembayaran → invoice → order → bukti → revisi), semua ❌ merah', JSON.stringify(Object.keys(t1)) === JSON.stringify(['kirim', 'bayar', 'invoice', 'order', 'bukti', 'revisi']) && Object.values(t1).every(v => !v), JSON.stringify(t1));
    const isi = await p.innerText('[data-so-modal-hapus]');
    cek('Rincian nomor: SJ, pembayaran Rp 300.000, invoice, order produksi, bukti, revisi', isi.includes(SJ) && /300\.000/.test(isi) && isi.includes(INV) && isi.includes(ORD) && /1 bukti menunggu/.test(isi) && isi.includes('Kaos +5 pcs') && /masih tersambung ke 6 tahapan/i.test(isi), isi);
    cek('Tombol Hapus terkunci, tidak ada isian alasan / ketik nomor', await p.locator('[data-so-hapus-ya]').isDisabled() && await p.locator('[data-so-hapus-alasan]').count() === 0);
    await p.locator('[data-so-modal-hapus]').screenshot({ path: require('path').join(__dirname, 'hasil', 'uji-so-hapus-permanen-1.jpg'), type: 'jpeg', quality: 82 }).catch(() => {});
    await p.click('[data-so-hapus-buka="bayar"]'); await p.waitForTimeout(300);
    cek('"Tab Bayar →": popup tertutup, tab 💰 Bayar terbuka', await p.locator('[data-so-modal-hapus]').count() === 0 && /bg-white text-blue-700/.test(await p.getAttribute('[data-so-tab="bayar"]', 'class')));
    await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(200);
    await p.click('[data-so-hapus-buka="kirim"]'); await p.waitForTimeout(600);
    const diPengiriman = await p.evaluate(() => { const h = document.querySelector('header'); return h ? h.innerText : ''; });
    cek('"Pengiriman →": pindah ke menu Pengiriman', /Pengiriman/.test(diPengiriman) && !/Sales Order/.test(diPengiriman.split('\n')[0] || ''), diPengiriman.slice(0, 80));
    const s1 = await soData(p, 'SO-h1');
    cek('SO tersambung tetap ada (tidak terhapus)', s1 && !s1.isDeleted);
    // ===== 3. SO hanya punya order produksi =====
    await bukaSO(p, 2); await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    const t2 = await tahap(p);
    cek('SO dengan order produksi saja → hanya 🏭 Order produksi merah, lainnya ✅ Bersih', t2.order === false && t2.kirim && t2.bayar && t2.invoice && t2.bukti && t2.revisi && await p.locator('[data-so-hapus-ya]').isDisabled(), JSON.stringify(t2));
    await p.keyboard.press('Escape'); await p.evaluate(() => { const m = document.querySelector('[data-so-modal-hapus]'); if (m) m.parentElement.click(); });
    // ===== 4. SO bersih =====
    await bukaSO(p, 3); await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    cek('SO bersih → "✅ Semua tahapan bersih" + isian alasan & ketik nomor SO', await p.locator('[data-so-hapus-bersih]').count() === 1 && await p.locator('[data-so-hapus-alasan]').count() === 1 && await p.locator('[data-so-hapus-ketik]').count() === 1 && !(await p.locator('[data-so-hapus-ya]').isDisabled()));
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(300);
    cek('Tanpa alasan → ditolak', await adaTeks(p, 'Tulis alasan menghapus SO') && !(await soData(p, 'SO-h3')).isDeleted);
    await p.fill('[data-so-hapus-alasan]', 'Salah input, dobel (uji)'); await p.fill('[data-so-hapus-ketik]', no(2));
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(300);
    cek('Nomor SO salah → ditolak', await adaTeks(p, 'untuk konfirmasi') && !(await soData(p, 'SO-h3')).isDeleted);
    await p.locator('[data-so-modal-hapus]').screenshot({ path: require('path').join(__dirname, 'hasil', 'uji-so-hapus-permanen-2.jpg'), type: 'jpeg', quality: 82 }).catch(() => {});
    await p.fill('[data-so-hapus-ketik]', no(3).toLowerCase());
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(800);
    const s3 = await soData(p, 'SO-h3');
    cek('Nomor benar (huruf kecil pun boleh) → SO ditandai terhapus + dihapusPermanen (oleh, alasan, status sebelumnya)', s3 && s3.isDeleted === true && s3.dihapusPermanen && s3.dihapusPermanen.oleh === 'Super Admin' && s3.dihapusPermanen.alasan === 'Salah input, dobel (uji)' && s3.dihapusPermanen.statusSebelum === 'tungguDp' && !!s3.deletedAt, JSON.stringify(s3 && s3.dihapusPermanen));
    cek('Link customer diputus + riwayat "Dihapus permanen"', s3.shareToken === '' && s3.riwayat.slice(-1)[0].aksi === 'Dihapus permanen');
    cek('Kembali ke daftar SO; SO terhapus tidak tampil lagi', await p.locator('[data-so-daftar]').count() >= 1 && await p.locator(`[data-so-baris="${no(3)}"]`).count() === 0);
    await p.click('[data-so-catatan-hapus-buka]'); await p.waitForTimeout(200);
    cek('🗑 Catatan SO dihapus: nomor, oleh, alasan', /Salah input, dobel \(uji\)/.test(await p.innerText(`[data-so-terhapus="${no(3)}"]`).catch(() => '')) && /Super Admin/.test(await p.innerText(`[data-so-terhapus="${no(3)}"]`).catch(() => '')));
    // ===== 5. SO dibatalkan & bersih =====
    await bukaSO(p, 4); await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    await p.fill('[data-so-hapus-alasan]', 'Percobaan (uji)'); await p.fill('[data-so-hapus-ketik]', no(4));
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(800);
    const s4 = await soData(p, 'SO-h4');
    cek('SO dibatalkan & bersih boleh dihapus permanen', s4 && s4.isDeleted && s4.dihapusPermanen.statusSebelum === 'batal');
    // ===== 5b. Alur lengkap: SO dengan DP → hapus DP di tab Bayar → SO bersih → hapus permanen =====
    await bukaSO(p, 5); await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    const t5 = await tahap(p);
    cek('SO dengan DP: tahapan 💰 Pembayaran merah', t5.bayar === false && t5.order && t5.kirim, JSON.stringify(t5));
    await p.click('[data-so-hapus-buka="bayar"]'); await p.waitForTimeout(300);
    await p.click('[data-so-keputusan="diterima"] [data-so-bayar-lain]'); await p.waitForTimeout(150);
    await p.click('[data-so-bayar-hapus]'); await p.waitForTimeout(200);
    await p.fill('[data-so-bayar-hapus-alasan]', 'DP salah catat (uji)'); await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(700);
    const klien = ((await ls(p, 'simpati_clients_sync')) || []).find(c => c.id === 'C1');
    cek('DP dihapus lewat tab Bayar → Saldo DP klien ikut bersih', klien && klien.clientDpPayments.find(d => d.id === 'DP-5').isDeleted === true, JSON.stringify(klien && klien.clientDpPayments));
    await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    cek('Sesudah DP dihapus → popup "✅ Semua tahapan bersih"', await p.locator('[data-so-hapus-bersih]').count() === 1);
    await p.fill('[data-so-hapus-alasan]', 'Salah input (uji)'); await p.fill('[data-so-hapus-ketik]', no(5));
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(800);
    cek('SO berhasil dihapus permanen', (await soData(p, 'SO-h5') || {}).isDeleted === true);
    // ===== 6. Nomor tidak dipakai ulang =====
    await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-baru]'); await p.waitForTimeout(500);
    cek(`SO baru memakai nomor berikutnya (${no(6)}), bukan nomor yang dihapus (${no(5)})`, await adaTeks(p, `${no(6)} (perkiraan)`));
    cek('Tidak ada error di halaman', !errs.length, errs.join(' | '));
    await b.close();
    // ===== 7. Link customer SO terhapus =====
    { const d2 = JSON.parse(JSON.stringify(data)); d2.salesOrders = d2.salesOrders.map(x => x.id === 'SO-h3' ? { ...x, isDeleted: true, dihapusPermanen: { oleh: 'Super Admin', at: iso, alasan: 'x' } } : x);
      const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + so3.shareToken, data: d2 });
      await p.waitForTimeout(1500);
      cek('Link customer SO terhapus: "tidak ditemukan"', await adaTeks(p, 'tidak ditemukan') && await p.locator('[data-sos]').count() === 0);
      await b.close(); }
  } catch (e) { console.error(e); hasil.push(false); }
  const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length && hasil.length ? 0 : 1);
})();
