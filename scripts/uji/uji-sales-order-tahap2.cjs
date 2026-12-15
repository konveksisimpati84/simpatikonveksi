// Uji: Sales Order Tahap 2 — Ajukan approval, angka notifikasi untuk Super Admin, panel persetujuan (harga vs Price List,
// DP, deadline), Minta revisi (wajib alasan), Setujui, Cetak SO terkunci sebelum disetujui, hasil cetak
// ("Konfirmasi Pesanan · Bukan Tagihan", 2 tanda tangan, rekening), dan approval diulang bila harga/jumlah/DP diubah.
// Data yang disimpan satu akun dipakai sebagai data cloud untuk akun berikutnya (seperti dua perangkat).
// Versi Tahap 1: tombol Ajukan approval tidak ada → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }, { id: 'u2', username: 'kasir', name: 'Sari', role: 'Kasir', _syncUpdatedAt: iso }];
const ADMIN = null, KASIR = accounts[1];
const so = (n, extra = {}) => ({ id: 'SO-t' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: HARI_INI, deadline: '2099-03-01', pemesan: 'Koperasi Guru', clientId: 'C1', instansi: 'SMA 3', marketing: 'Rina', hpCustomer: '0812',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z1', size: 'M', qty: 20, harga: 60000 }, { id: 'z2', size: 'L', qty: 10, harga: 65000 }] },
    { id: 'b', tipe: 'paket', judul: 'Setelan PDH', satuan: 'setel', jumlahSetel: 10, hargaSetelManual: false, hargaSetel: 285000,
      isi: [{ id: 'i1', jenis: 'Kemeja PDH', perSetel: 1, harga: 180000, sizes: [] }, { id: 'i2', jenis: 'Celana Bahan', perSetel: 1, harga: 105000, sizes: [{ id: 'q', size: '30', qty: 10 }] }] }],
  dpMode: '', dpPersen: 0, dpNominal: 0, status: 'draf', riwayat: [{ at: iso, oleh: 'Sari', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const base = { accounts, clients: [{ id: 'C1', name: 'Koperasi Guru' }],
  invoices: [{ id: 'INV-1', customer: 'Koperasi Guru', date: '2026-10-01', invoiceItems: [{ productionType: 'Kaos Olahraga', sizes: [{ size: 'M', qty: 20, pricePerPcs: 65000 }, { size: 'L', qty: 5, pricePerPcs: 65000 }] }], _syncUpdatedAt: iso }],
  _timestamps: { salesOrders: iso } };
let cloud = [so(1), so(2, { status: 'menunggu', diajukanAt: iso, diajukanOleh: 'Sari' })];

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const sesi = async (user) => {
  const { b, p, errs } = await buka({ data: { ...base, salesOrders: cloud }, user });
  const kirim = [];
  p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (y.id === 'salesOrders') kirim.push(y.data); }); } catch (e) {} } });
  await p.evaluate(() => { const x = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')); if (x) x.click(); });
  await p.waitForTimeout(600);
  const selesai = async () => { if (kirim.length) cloud = kirim[kirim.length - 1]; await b.close(); return errs; };
  return { p, errs, selesai };
};
const bukaSO = async (p, n) => { await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="SO-${YYMM}-000${n}"]`); await p.waitForTimeout(400); };
const ada = async (p, sel) => (await p.locator(sel).count()) > 0;
const cari = (n) => cloud.find(x => x.nomor === `SO-${YYMM}-000${n}`);

(async () => {
  // ===== 1. Kasir: SO Draf → Cetak terkunci, Ajukan approval; tidak melihat panel / angka Super Admin =====
  { const { p, selesai } = await sesi(KASIR);
    cek('Kasir: tidak ada angka notifikasi di menu', !(await ada(p, '[data-menu-badge]')));
    await bukaSO(p, 1);
    cek('Draf: tombol Cetak SO terkunci 🔒', (await ada(p, '[data-so-cetak-kunci]')) && !(await ada(p, '[data-so-cetak]')));
    if (!(await ada(p, '[data-so-ajukan]'))) { cek('Tombol Ajukan approval ada', false, 'tidak ada'); await selesai(); console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(1); }
    await p.click('[data-so-ajukan]'); await p.waitForTimeout(1200);
    cek('Sesudah diajukan: status Menunggu approval + info ⏳', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'menunggu' && (await ada(p, '[data-so-info="menunggu"]')));
    cek('Kasir tidak melihat panel persetujuan', !(await ada(p, '[data-so-panel-approval]')));
    const errs = await selesai(); const s1 = cari(1);
    cek('Tersimpan: status menunggu, diajukan oleh Sari, riwayat "Diajukan approval"', s1 && s1.status === 'menunggu' && s1.diajukanOleh === 'Sari' && s1.riwayat.some(r => r.aksi === 'Diajukan approval'), JSON.stringify(s1 && s1.status));
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 2. Super Admin: angka, banner, panel, Minta revisi =====
  { const { p, selesai } = await sesi(ADMIN);
    const angka = await p.locator('[data-menu-badge="sales_order"]').innerText().catch(() => '');
    cek('Super Admin: angka 2 di menu Sales Order', angka.trim() === '2', angka);
    cek('Super Admin: banner "2 Sales Order menunggu persetujuan"', /2 Sales Order/.test(await p.locator('[data-so-banner-menunggu]').innerText().catch(() => '')));
    await bukaSO(p, 1);
    cek('Panel persetujuan tampil', await ada(p, '[data-so-panel-approval]'));
    const teks = await p.locator('[data-so-panel-approval]').innerText().catch(() => '');
    cek('Cek harga: Kaos M Rp 60.000 < Price List Rp 65.000 ditandai diskon 7,7%', /Kaos Olahraga M Rp\s?60\.000 · Price List Rp\s?65\.000 → diskon 7,7%/.test(teks), teks);
    cek('Isi paket tanpa Price List ditandai "belum ada di Price List"', /Kemeja PDH .*belum ada di Price List/.test(teks), teks);
    cek('DP kosong ditandai "sesuai customer"', /DP kosong — sesuai customer/.test(teks));
    cek('Deadline + sisa hari tampil', /Deadline .* hari lagi/.test(teks));
    await p.click('[data-so-minta-revisi]'); await p.waitForTimeout(400);
    cek('Minta revisi tanpa alasan ditolak', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'menunggu');
    await p.fill('[data-so-catatan-approval]', 'DP minimal 30%'); await p.click('[data-so-minta-revisi]'); await p.waitForTimeout(1200);
    cek('Minta revisi dengan alasan → status Perlu revisi', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'revisi');
    const errs = await selesai(); const s1 = cari(1);
    cek('Tersimpan: revisi + alasan + riwayat', s1 && s1.status === 'revisi' && s1.revisiAlasan === 'DP minimal 30%' && s1.riwayat.some(r => r.aksi === 'Minta revisi'), JSON.stringify(s1 && { st: s1.status, a: s1.revisiAlasan }));
    cek('Super Admin: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 3. Kasir: lihat alasan, ubah DP 30%, ajukan lagi =====
  { const { p, selesai } = await sesi(KASIR);
    await bukaSO(p, 1);
    cek('Kasir melihat alasan revisi', /DP minimal 30%/.test(await p.locator('[data-so-info="revisi"]').innerText().catch(() => '')));
    await p.click('[data-so-ubah]'); await p.waitForTimeout(300); await p.click('[data-so-dp="30"]'); await p.click('[data-so-simpan]'); await p.waitForTimeout(1200);
    cek('Sesudah diubah tetap Perlu revisi sampai diajukan lagi', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'revisi');
    await p.click('[data-so-ajukan]'); await p.waitForTimeout(1200);
    await selesai(); const s1 = cari(1);
    cek('Diajukan lagi: menunggu, DP 30%', s1 && s1.status === 'menunggu' && s1.dpMode === 'persen' && s1.dpPersen === 30, JSON.stringify(s1 && s1.status)); }

  // ===== 4. Super Admin: Setujui → Cetak SO terbuka, hasil cetak =====
  { const { p, selesai } = await sesi(ADMIN);
    await bukaSO(p, 1);
    const teks = await p.locator('[data-so-panel-approval]').innerText().catch(() => '');
    cek('Panel: DP 30% tampil sebagai DP diminta', /DP diminta Rp\s?1\.410\.000 \(30% dari total\)/.test(teks), teks);
    await p.fill('[data-so-catatan-approval]', 'ok, harga khusus'); await p.click('[data-so-setujui]'); await p.waitForTimeout(800);
    cek('Disetujui: status Disetujui · tunggu DP, info ✅', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'tungguDp' && (await ada(p, '[data-so-info="disetujui"]')));
    cek('Cetak SO terbuka', (await ada(p, '[data-so-cetak]')) && !(await ada(p, '[data-so-cetak-kunci]')));
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
    await pop.waitForTimeout(500); const html = await pop.content(); const isi = await pop.evaluate(() => document.body.innerText);
    cek('Cetak: judul SALES ORDER + nomor + cap KONFIRMASI PESANAN · BUKAN TAGIHAN', /SALES ORDER/.test(isi) && isi.includes(`SO-${YYMM}-0001`) && /KONFIRMASI PESANAN · BUKAN TAGIHAN/i.test(isi), isi.slice(0, 200));
    // v2026.12.15-4: cetak SO sama dengan invoice → isi paket ditulis "Isi: …" tanpa harga per isi
    cek('Cetak: barang satuan + paket dengan isi paket', /Kaos Olahraga/.test(isi) && /Setelan PDH/.test(isi) && /Isi: /.test(isi) && /Kemeja PDH/.test(isi));
    // total: 20×60.000 + 10×65.000 + 10×285.000 = 4.700.000; DP 30% = 1.410.000
    cek('Cetak: total Rp 4.700.000 dan DP diminta (30%) Rp 1.410.000', /4\.700\.000/.test(isi) && /DP diminta \(30%\)/i.test(isi) && /1\.410\.000/.test(isi), isi.slice(-600));
    cek('Cetak: 2 tanda tangan (Pemesan & Hormat Kami)', /Pemesan,/.test(isi) && /Hormat Kami,/.test(isi));
    cek('Cetak: tidak ada teks HTML mentah / script tampil', !/<script|undefined|NaN/.test(isi), '');
    await pop.close();
    const errs = await selesai(); const s1 = cari(1);
    cek('Tersimpan: tungguDp, disetujui oleh Super Admin + catatan', s1 && s1.status === 'tungguDp' && s1.disetujuiOleh === 'Super Admin' && s1.catatanApproval === 'ok, harga khusus', JSON.stringify(s1 && s1.status));
    cek('Angka notifikasi turun (1 SO lagi menunggu)', cloud.filter(x => x.status === 'menunggu').length === 1);
    cek('Super Admin: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 5. Kasir: ubah catatan saja → tetap disetujui; ubah jumlah → approval diulang =====
  { const { p, selesai } = await sesi(KASIR);
    await bukaSO(p, 1);
    cek('Kasir: Cetak SO terbuka setelah disetujui', await ada(p, '[data-so-cetak]'));
    await p.click('[data-so-ubah]'); await p.waitForTimeout(300);
    await p.fill('textarea', 'warna navy'); await p.click('[data-so-simpan]'); await p.waitForTimeout(1000);
    cek('Ubah catatan saja: tetap Disetujui · tunggu DP', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'tungguDp');
    await p.click('[data-so-ubah]'); await p.waitForTimeout(300);
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]').nth(0).fill('25'); await p.click('[data-so-simpan]'); await p.waitForTimeout(1200);
    cek('Ubah jumlah: kembali Menunggu approval, Cetak terkunci lagi', (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'menunggu' && (await ada(p, '[data-so-cetak-kunci]')));
    const errs = await selesai(); const s1 = cari(1);
    cek('Riwayat mencatat "approval diulang"', s1 && s1.riwayat.some(r => /approval diulang/.test(r.ket || '')));
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 6. HP: angka di menu & titik di tombol Menu untuk Super Admin =====
  { const { b, p, errs } = await buka({ data: { ...base, salesOrders: cloud }, mobile: true, viewport: { width: 390, height: 844 } });
    cek('HP Super Admin: titik notifikasi di tombol Menu', await ada(p, '[data-menu-badge-titik]'));
    await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => e.innerText.trim().startsWith('☰')); if (x) x.click(); }); await p.waitForTimeout(300);
    cek('HP Super Admin: angka di daftar menu', (await p.locator('[data-menu-badge-hp="sales_order"]').innerText().catch(() => '')).trim() === '2');
    cek('HP: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus}/${hasil.length} lulus`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
