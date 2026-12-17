// Uji: Sales Order Tahap 3 — link customer (buat, kirim WA, ganti, cabut; terkunci sebelum disetujui), halaman link di HP
// (langkah, DP, rekening, upload foto bukti terkompres, nominal wajib bila DP kosong), Cek bukti DP oleh Kasir
// (tolak wajib alasan → customer melihat alasan & upload ulang; diterima → Saldo DP klien + Kwitansi Saldo, status Siap produksi),
// catat DP tanpa upload (klien baru dibuat otomatis), dan akun tanpa akses Cek bukti DP hanya melihat.
// Fungsi Supabase so_kirim_bukti diganti fungsi uji yang mengikuti aturan fungsi aslinya (token, status, maks. 3 foto).
// Data yang disimpan satu sesi dipakai sebagai data cloud sesi berikutnya (seperti beberapa perangkat).
// Versi Tahap 2: tombol "Buat link customer" tidak ada → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso },
  { id: 'u2', username: 'kasir', name: 'Sari', role: 'Kasir', _syncUpdatedAt: iso },
  { id: 'u3', username: 'kasir2', name: 'Dewi', role: 'Kasir', cekBuktiDp: false, _syncUpdatedAt: iso }];
const KASIR = accounts[1], KASIR_TANPA_CEK = accounts[2];
const no = (n) => `SO-${YYMM}-000${n}`;
const so = (n, extra = {}) => ({ id: 'SO-t' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-03-01', pemesan: 'Koperasi Guru', clientId: 'C1', instansi: 'SMA 3', marketing: 'Rina', hpCustomer: '0812-3456',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z1', size: 'M', qty: 20, harga: 60000 }, { id: 'z2', size: 'L', qty: 10, harga: 65000 }] }],
  dpMode: 'persen', dpPersen: 30, dpNominal: 0, status: 'tungguDp', disetujuiAt: iso, disetujuiOleh: 'Super Admin', riwayat: [{ at: iso, oleh: 'Sari', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
// Total SO = 20×60.000 + 10×65.000 = 1.850.000 → DP 30% = 555.000
let cloud = [so(1), so(2, { status: 'menunggu', shareToken: 'SOL-22222222222222222222' }),
  so(3, { pemesan: 'Bu Ani (pelanggan baru)', clientId: '', dpMode: '', dpPersen: 0, shareToken: 'SOL-33333333333333333333' }),
  so(4, { shareToken: 'SOL-44444444444444444444' })];
let clients = [{ id: 'C1', name: 'Koperasi Guru', clientDpPayments: [], _syncUpdatedAt: iso }];
const cloudBukti = [];
const img = {};
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111 2222', paymentBank1Name: 'Simpati Konveksi', paymentBank2: 'BANK DUA', paymentBank2No: '333 444', paymentBank2Name: 'Simpati' };
const rpcArgs = [];
// Mengikuti aturan fungsi SQL so_kirim_bukti (README): token cocok, SO belum dihapus & status tungguDp, 1–3 foto JPEG, nominal > 0
const soKirimBukti = (a) => {
  rpcArgs.push(a);
  const s = cloud.find(x => x.shareToken && x.shareToken === a.token && !x.isDeleted);
  if (!s) return { ok: false, alasan: 'link' };
  if (s.status !== 'tungguDp') return { ok: false, alasan: 'status' };
  if (!(Number(a.nominal) > 0)) return { ok: false, alasan: 'nominal' };
  if (!Array.isArray(a.foto) || !a.foto.length || a.foto.length > 3 || a.foto.some(f => !String(f).startsWith('data:image/jpeg') || f.length > 700000)) return { ok: false, alasan: 'foto' };
  const ada = cloudBukti.find(b => b.kunci && b.kunci === a.kunci); if (ada) return { ok: true, id: ada.id, at: ada.at };
  const id = 'SOB-' + Date.now() + '-' + cloudBukti.length; const at = new Date().toISOString();
  const foto = a.foto.map((f, i) => { const ref = `img:sob:${id}:${i + 1}`; img[ref] = f; return ref; });
  cloudBukti.push({ id, soId: s.id, nominal: Math.round(a.nominal), catatan: a.catatan || '', foto, kunci: a.kunci, at, _syncUpdatedAt: at });
  return { ok: true, id, at };
};
const dataCloud = () => ({ accounts, clients, templates, salesOrders: cloud, soBukti: cloudBukti, ...img, _timestamps: { salesOrders: iso, soBukti: new Date().toISOString(), clients: iso } });

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const selesaiUji = (kode) => { console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(kode); };
const sesi = async (user) => {
  const { b, p, errs } = await buka({ data: dataCloud(), user });
  const kirimSO = [], kirimKlien = [];
  p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (y.id === 'salesOrders') kirimSO.push(y.data); if (y.id === 'clients') kirimKlien.push(y.data); }); } catch (e) {} } });
  await p.evaluate(() => { const x = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')); if (x) x.click(); });
  await p.waitForTimeout(700);
  const selesai = async () => { await p.waitForTimeout(500); if (kirimSO.length) cloud = kirimSO[kirimSO.length - 1]; if (kirimKlien.length) clients = kirimKlien[kirimKlien.length - 1]; await b.close(); return errs; };
  return { p, b, errs, selesai };
};
const pelanggan = async (token) => {
  const { b, p, errs } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + token, data: dataCloud(), rpc: { so_kirim_bukti: soKirimBukti } });
  return { b, p, errs };
};
const bukaSO = async (p, n) => { await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(400); };
const ada = async (p, sel) => (await p.locator(sel).count()) > 0;
const teks = async (p, sel) => (await p.locator(sel).first().innerText().catch(() => ''));
const cari = (n) => cloud.find(x => x.nomor === no(n));
const fotoContoh = async (p) => ({ name: 'bukti.png', mimeType: 'image/png', buffer: await p.screenshot() });

(async () => {
  // ===== 1. Kasir: buat link (SO disetujui), pesan WA, ganti link; SO belum disetujui → terkunci =====
  let token1 = '', token2 = '';
  { const { p, selesai } = await sesi(KASIR);
    await bukaSO(p, 2);
    cek('SO menunggu approval: link customer terkunci 🔒', (await ada(p, '[data-so-link-kunci]')) && !(await ada(p, '[data-so-buat-link]')));
    await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click('text=← Daftar SO').catch(() => {}); await p.waitForTimeout(300);
    await bukaSO(p, 1);
    if (!(await ada(p, '[data-so-buat-link]'))) { cek('Tombol "Buat link customer" ada', false, 'tidak ada'); await selesai(); selesaiUji(1); }
    await p.click('[data-so-buat-link]'); await p.waitForTimeout(800);
    const url = await teks(p, '[data-so-link-url]');
    token1 = decodeURIComponent((url.split('#so=')[1] || ''));
    cek('Link dibuat: …#so=SOL-(20 huruf acak)', /^SOL-[0-9a-f]{20}$/.test(token1), url);
    const wa = await teks(p, '[data-so-pesan-wa]');
    cek('Pesan WA: nomor SO, total, DP 30% Rp 555.000, link', wa.includes(no(1)) && /1\.⁠?850\.⁠?000/.test(wa) && /DP Rp\s?555\.⁠?000/.test(wa) && wa.includes('#so=' + token1), wa);
    const href = await p.getAttribute('[data-so-kirim-wa]', 'href');
    cek('Tombol Kirim via WhatsApp langsung ke nomor customer (62…)', /phone=628123456&/.test(href || ''), href);
    await p.click('[data-ganti-link]'); await p.click('[data-ganti-link-ya]'); await p.waitForTimeout(800);
    token2 = decodeURIComponent(((await teks(p, '[data-so-link-url]')).split('#so=')[1] || ''));
    cek('Ganti link → kode baru', /^SOL-[0-9a-f]{20}$/.test(token2) && token2 !== token1, token2);
    // Cabut link SO-4
    await p.click('text=← Daftar SO'); await p.waitForTimeout(300); await bukaSO(p, 4);
    await p.click('[data-so-cabut-link]'); await p.click('[data-so-cabut-ya]'); await p.waitForTimeout(800);
    cek('Cabut link → tombol "Buat link customer" muncul lagi', await ada(p, '[data-so-buat-link]'));
    const errs = await selesai();
    cek('Tersimpan: token baru SO-1 + riwayat dibuat/diganti; SO-4 tanpa token', cari(1).shareToken === token2 && cari(1).riwayat.some(r => r.aksi === 'Link customer dibuat') && cari(1).riwayat.some(r => r.aksi === 'Link customer diganti') && !cari(4).shareToken, JSON.stringify({ t: cari(1).shareToken, t4: cari(4).shareToken }));
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 2. Customer: link lama / dicabut tidak berlaku; SO menunggu → "sedang diperbarui" tanpa upload =====
  for (const [nama, tok] of [['link lama (sudah diganti)', token1], ['link dicabut', 'SOL-44444444444444444444'], ['kode asal-asalan', 'abc']]) {
    const { b, p } = await pelanggan(tok);
    cek(`Customer: ${nama} → "Link Tidak Berlaku"`, await ada(p, '[data-sos-tidak-berlaku]'));
    await b.close(); }
  { const { b, p } = await pelanggan('SOL-22222222222222222222');
    cek('Customer: SO menunggu approval → "pesanan sedang diperbarui", tidak ada tombol upload', (await ada(p, '[data-sos-diperbarui]')) && !(await ada(p, '[data-sos-input-foto]')));
    await b.close(); }

  // ===== 3. Customer: halaman DP, rekening + Salin, upload bukti =====
  { const { b, p, errs } = await pelanggan(token2);
    cek('Customer: status "MENUNGGU DP", langkah ke-2 (Bayar DP)', /MENUNGGU DP/.test(await teks(p, '[data-sos-pill]')) && (await p.getAttribute('[data-sos-langkah]', 'data-sos-langkah')) === '1');
    cek('Customer: DP Rp 555.000 & total Rp 1.850.000', /555\.000/.test(await teks(p, '[data-sos-dp]')) && /1\.850\.000/.test(await teks(p, '[data-sos-total]')));
    cek('Customer: 2 rekening dari Pengaturan Cetak + tombol Salin', (await p.locator('[data-sos-bank]').count()) === 2 && /000 111 2222/.test(await teks(p, '[data-sos-bank="1"]')) && await ada(p, '[data-sos-salin="1"]'));
    await p.setInputFiles('[data-sos-input-foto]', [await fotoContoh(p)]); await p.waitForTimeout(1200);
    cek('Foto dipasang (pratinjau) + nominal terisi DP 555000', (await p.locator('[data-sos-foto]').count()) === 1 && (await p.inputValue('[data-sos-nominal]')) === '555000');
    await p.fill('[data-sos-catatan]', 'transfer dari rek. koperasi');
    await p.click('[data-sos-kirim]'); await p.waitForTimeout(1500);
    const a = rpcArgs[rpcArgs.length - 1] || {};
    cek('Terkirim lewat fungsi so_kirim_bukti: token, nominal 555000, 1 foto JPEG dikecilkan (< 700 KB), kode kirim', a.token === token2 && a.nominal === 555000 && Array.isArray(a.foto) && a.foto.length === 1 && a.foto[0].startsWith('data:image/jpeg') && a.foto[0].length < 700000 && !!a.kunci, JSON.stringify({ t: a.token, n: a.nominal, f: a.foto && a.foto.length }));
    cek('Sesudah kirim: "Terima kasih", status "BUKTI SEDANG DICEK"', (await ada(p, '[data-sos-terkirim]')) && /BUKTI SEDANG DICEK/.test(await teks(p, '[data-sos-pill]')));
    cek('Bukti tersimpan terpisah: data soBukti + foto di baris img:sob:…', cloudBukti.length === 1 && cloudBukti[0].soId === 'SO-t1' && cloudBukti[0].foto.length === 1 && !!img[cloudBukti[0].foto[0]]);
    cek('Customer: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 4. Kasir tanpa akses Cek bukti DP: hanya melihat =====
  { const { p, selesai } = await sesi(KASIR_TANPA_CEK);
    cek('Tanpa akses Cek DP: tidak ada angka di menu, tidak ada banner bukti', !(await ada(p, '[data-menu-badge="sales_order"]')) && !(await ada(p, '[data-so-banner-bukti]')));
    await bukaSO(p, 1);
    cek('Status tampil "Bukti DP dicek"', (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'dpDicek');
    cek('Tanpa akses: "Menunggu dicek Kasir", tanpa tombol terima/tolak', (await ada(p, '[data-so-bukti-tunggu]')) && !(await ada(p, '[data-so-terima-dp]')) && !(await ada(p, '[data-so-catat-dp]')));
    await selesai(); }

  // ===== 5. Kasir (akses Cek DP): angka & banner, tolak wajib alasan =====
  { const { p, selesai } = await sesi(KASIR);
    cek('Kasir: angka 1 di menu Sales Order', (await teks(p, '[data-menu-badge="sales_order"]')).trim() === '1');
    cek('Kasir: banner "1 Sales Order punya bukti transfer DP"', /1 Sales Order/.test(await teks(p, '[data-so-banner-bukti]')));
    await p.click('[data-so-banner-bukti]'); await p.waitForTimeout(300);
    cek('Banner → daftar hanya SO yang punya bukti', (await p.locator('[data-so-baris]').count()) === 1 && await ada(p, `[data-so-baris="${no(1)}"]`));
    await p.click(`[data-so-baris="${no(1)}"]`); await p.waitForTimeout(400);
    cek('Bukti tampil: foto + nominal customer Rp 555.000 + catatan', (await ada(p, '[data-so-bukti-foto="0"]')) && /555\.000/.test(await teks(p, '[data-so-bukti-nominal]')) && /rek\. koperasi/.test(await teks(p, '[data-so-bukti="menunggu"]')));
    await p.click('[data-so-tolak-dp]'); await p.click('[data-so-konfirmasi-tolak]'); await p.waitForTimeout(400);
    cek('Tolak tanpa alasan ditolak', await ada(p, '[data-so-bukti="menunggu"]'));
    await p.fill('[data-so-alasan-tolak]', 'Nominal di foto tidak terbaca'); await p.click('[data-so-konfirmasi-tolak]'); await p.waitForTimeout(1000);
    cek('Sesudah ditolak: tampil "Ditolak … alasan", status kembali "tunggu DP"', /Nominal di foto tidak terbaca/.test(await teks(p, '[data-so-keputusan="ditolak"]')) && (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'tungguDp');
    const errs = await selesai(); const s1 = cari(1);
    cek('Tersimpan: keputusan ditolak + alasan + riwayat; DP belum masuk Saldo', s1.status === 'tungguDp' && s1.dpKeputusan && s1.dpKeputusan[0].status === 'ditolak' && s1.dpKeputusan[0].buktiId === cloudBukti[0].id && s1.riwayat.some(r => r.aksi === 'Bukti DP ditolak') && clients[0].clientDpPayments.length === 0);
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 6. Customer: melihat alasan, upload ulang =====
  { const { b, p, errs } = await pelanggan(token2);
    cek('Customer melihat alasan penolakan + form upload lagi', /Nominal di foto tidak terbaca/.test(await teks(p, '[data-sos-ditolak]')) && await ada(p, '[data-sos-input-foto]'));
    await p.setInputFiles('[data-sos-input-foto]', [await fotoContoh(p), await fotoContoh(p)]); await p.waitForTimeout(1500);
    cek('2 foto dipasang', (await p.locator('[data-sos-foto]').count()) === 2);
    await p.fill('[data-sos-nominal]', '600000'); await p.click('[data-sos-kirim]'); await p.waitForTimeout(1500);
    cek('Upload ulang terkirim (bukti ke-2, 2 foto, nominal 600.000)', cloudBukti.length === 2 && cloudBukti[1].foto.length === 2 && cloudBukti[1].nominal === 600000 && await ada(p, '[data-sos-terkirim]'));
    cek('Customer: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 7. Kasir: DP diterima → Saldo DP klien, Kwitansi Saldo, Siap produksi =====
  { const { p, selesai } = await sesi(KASIR);
    await bukaSO(p, 1);
    cek('Bukti ke-2 menunggu, nominal terisi dari customer (600000)', (await p.locator('[data-so-bukti="menunggu"]').count()) === 1 && (await p.inputValue('[data-so-bukti="menunggu"] [data-so-dp-terima-nominal]')) === '600000');
    await p.click('[data-so-bukti="menunggu"] [data-so-terima-dp]'); await p.waitForTimeout(2000);
    cek('Sesudah diterima: status "Siap produksi", DP diterima Rp 600.000', (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'siap' && /600\.000/.test(await teks(p, '[data-so-dp-total]')));
    const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 5000 }).catch(() => null), p.click('[data-so-keputusan="diterima"] [data-so-kwitansi]')]);
    await p.waitForTimeout(600);
    const htmlKw = pop ? await pop.content().catch(() => '') : '';
    cek('Kwitansi Saldo: "KWITANSI SALDO", Koperasi Guru, Rp 600.000, DP ' + no(1), /KWITANSI SALDO/.test(htmlKw) && /Koperasi Guru/.test(htmlKw) && /600\.000/.test(htmlKw) && htmlKw.includes(no(1)), htmlKw.slice(0, 120));
    if (pop) await pop.close().catch(() => {});
    cek('Angka menu hilang (tidak ada bukti menunggu)', !(await ada(p, '[data-menu-badge="sales_order"]')));
    const errs = await selesai(); const s1 = cari(1); const dp = (clients.find(c => c.id === 'C1') || {}).clientDpPayments || [];
    cek('Tersimpan SO: siap, dpDiterima 600000, keputusan diterima (bukti ke-2), riwayat', s1.status === 'siap' && s1.dpDiterima === 600000 && s1.dpKeputusan.some(k => k.status === 'diterima' && k.buktiId === cloudBukti[1].id && k.dpId) && s1.riwayat.some(r => r.aksi === 'DP diterima'), JSON.stringify({ st: s1.status, dp: s1.dpDiterima }));
    cek('Tersimpan Saldo DP klien C1: 600.000, Transfer, No. Order = nomor SO', dp.length === 1 && dp[0].amount === 600000 && dp[0].method === 'Transfer' && dp[0].orderId === no(1) && dp[0].soId === 'SO-t1' && dp[0].id === s1.dpKeputusan.find(k => k.status === 'diterima').dpId, JSON.stringify(dp));
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 8. Customer: DP diterima + kwitansi =====
  { const { b, p, errs } = await pelanggan(token2);
    cek('Customer: "DP DITERIMA", langkah ke-3 (Produksi), "DP Rp 600.000 diterima"', /DP DITERIMA/.test(await teks(p, '[data-sos-pill]')) && (await p.getAttribute('[data-sos-langkah]', 'data-sos-langkah')) === '2' && /DP Rp\s?600\.000 diterima/.test(await teks(p, '[data-sos-dp-diterima]')));
    cek('Customer: form upload tidak tampil lagi', !(await ada(p, '[data-sos-input-foto]')));
    const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 5000 }).catch(() => null), p.click('[data-sos-kwitansi="0"]')]);
    await p.waitForTimeout(1200);
    const htmlKw = pop ? await pop.content().catch(() => '') : '';
    cek('Customer: Kwitansi DP terbuka (KWITANSI SALDO Rp 600.000)', /KWITANSI SALDO/.test(htmlKw) && /600\.000/.test(htmlKw), htmlKw.slice(0, 120));
    cek('Customer: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 9. DP kosong: customer wajib menulis nominal; Kasir catat DP tanpa upload → klien baru =====
  { const { b, p } = await pelanggan('SOL-33333333333333333333');
    cek('DP kosong: "sesuai kesepakatan"', /sesuai kesepakatan/.test(await teks(p, '[data-sos-dp]')));
    await p.setInputFiles('[data-sos-input-foto]', [await fotoContoh(p)]); await p.waitForTimeout(1200);
    const n0 = rpcArgs.length;
    await p.click('[data-sos-kirim]'); await p.waitForTimeout(500);
    cek('Nominal kosong → tidak dikirim, pesan "Tulis nominal"', rpcArgs.length === n0 && /Tulis nominal/.test(await teks(p, '[data-sos-pesan]')));
    await b.close(); }
  { const { p, selesai } = await sesi(KASIR);
    await bukaSO(p, 3);
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300);
    await p.fill('[data-so-form-cek-dp="manual"] [data-so-dp-terima-nominal]', '250000');
    await p.selectOption('[data-so-form-cek-dp="manual"] [data-so-dp-terima-metode]', 'Tunai');
    await p.fill('[data-so-dp-terima-catatan]', 'bayar tunai di toko');
    await p.setInputFiles('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]');
    await p.click('[data-so-form-cek-dp="manual"] [data-so-terima-dp]'); await p.waitForTimeout(2000);
    cek('Catat DP tanpa upload → Siap produksi', (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'siap');
    const errs = await selesai(); const s3 = cari(3);
    const baru = clients.find(c => c.name === 'Bu Ani (pelanggan baru)');
    cek('Klien baru dibuat otomatis dengan Saldo DP Rp 250.000 Tunai', !!baru && baru.clientDpPayments.length === 1 && baru.clientDpPayments[0].amount === 250000 && baru.clientDpPayments[0].method === 'Tunai' && /bayar tunai/.test(baru.clientDpPayments[0].note), JSON.stringify(baru));
    cek('SO-3 terhubung ke klien baru (clientId) + dpDiterima 250000', !!baru && s3.clientId === baru.id && s3.dpDiterima === 250000);
    cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); }

  // ===== 10. Status sudah berubah: fungsi menolak upload (SO Siap produksi) =====
  cek('Fungsi menolak bukti untuk SO yang sudah Siap produksi', soKirimBukti({ token: 'SOL-33333333333333333333', nominal: 1, foto: ['data:image/jpeg;base64,AA'], kunci: 'x' }).alasan === 'status');

  selesaiUji(hasil.every(Boolean) ? 0 : 1);
})();
