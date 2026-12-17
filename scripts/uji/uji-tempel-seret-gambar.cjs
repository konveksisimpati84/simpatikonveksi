// Uji: Tempel (Ctrl+V) & seret gambar ke kotak gambar + peringatan foto bukti bayar dobel.
// - Input Order: kotak desain menampilkan petunjuk "seret · Ctrl+V" + tombol 📋 Tempel (komputer); di HP petunjuk disembunyikan.
// - Ctrl+V dengan 2 kotak & belum ada kotak aktif → pesan "Klik dulu kotak"; arahkan mouse ke kotak Depan → Ctrl+V masuk ke Depan.
// - Seret gambar ke kotak Belakang → kotak menyala "Lepaskan…", gambar terpasang.
// - Tempel teks biasa tidak diganggu; berkas yang dilepas di luar kotak tidak membuka tab berkas.
// - SO "Catat pembayaran": Ctrl+V menambah foto bukti; foto sama 2x di form → peringatan; foto yang sudah dipakai pembayaran SO lain
//   → "⚠️ Foto dobel … SO-… (tanggal, nominal)" tetapi tetap bisa disimpan; foto lain → tanpa peringatan.
// Versi lama: tidak ada tempel / seret → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-tempel-seret-gambar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const no = (n) => `SO-${YYMM}-000${n}`;
const SO = (n) => ({ id: 'SO-t' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: '', status: 'tungguDp', dpMode: 'nominal', dpNominal: 300000,
  shareToken: 'SOL-' + String(n).repeat(20), disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, riwayat: [], _syncUpdatedAt: iso, dpDiterima: 0, dpKeputusan: [],
  items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }] });
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const data = { accounts: [SA], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' }, salesOrders: [SO(1), SO(2)], invoices: [],
  _timestamps: { salesOrders: iso, accounts: iso, clients: iso, invoices: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + String(info).slice(0, 300)}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, n) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(500); };
// Tandai kotak desain Input Order (menu lain tetap terpasang di latar, jadi dicari lewat labelnya)
const tandaiIO = (p) => p.evaluate(() => { document.querySelectorAll('[data-gambar-kotak]').forEach(k => { const m = /Gambar Desain (Depan|Belakang) \(Opsional\)/.exec(k.innerText); if (m && k.getClientRects().length) k.setAttribute('data-uji-io', m[1].toLowerCase()); }); });
const ioGambar = (p, sisi) => p.evaluate(s => { const k = document.querySelector(`[data-uji-io="${s}"]`); return k ? k.querySelectorAll('img').length : -1; }, sisi);
// Gambar PNG kecil dibuat di browser (warna berbeda = gambar berbeda)
const SIAPKAN = () => { window.__gbr = async (warna) => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const g = c.getContext('2d'); g.fillStyle = warna; g.fillRect(0, 0, 40, 30); const blob = await new Promise(r => c.toBlob(r, 'image/png')); return new File([blob], 'screenshot.png', { type: 'image/png' }); }; };
const tempel = (p, { warna = '', teks = '', ke = '' } = {}) => p.evaluate(async ({ warna, teks, ke }) => {
  const dt = new DataTransfer();
  if (warna) dt.items.add(await window.__gbr(warna));
  if (teks) dt.setData('text/plain', teks);
  const t = (ke && document.querySelector(ke)) || document.activeElement || document.body;
  const ev = new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true });
  t.dispatchEvent(ev); return ev.defaultPrevented;
}, { warna, teks, ke });
const seret = (p, sel, warna) => p.evaluate(async ({ sel, warna }) => {
  const el = document.querySelector(sel); if (!el) return null;
  const dt = new DataTransfer(); dt.items.add(await window.__gbr(warna));
  el.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }));
  const z = el.closest('[data-zona-gambar]'); const menyala = !!(z && z.classList.contains('zona-seret'));
  const teksLepas = z ? getComputedStyle(z, '::after').content : '';
  const ev = new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }); el.dispatchEvent(ev);
  return { menyala, teksLepas, dicegah: ev.defaultPrevented };
}, { sel, warna });
const pesan = (p) => p.evaluate(() => { const e = document.getElementById('zona-gambar-pesan'); return e ? e.textContent : ''; });
const hapusPesan = (p) => p.evaluate(() => { const e = document.getElementById('zona-gambar-pesan'); if (e) e.remove(); });
const FORM = '[data-so-form-cek-dp="manual"]';

(async () => {
  let gagalFatal = false;
  try {
    const { b, p, errs } = await buka({ data, user: SA, viewport: { width: 1366, height: 900 } });
    await p.evaluate(SIAPKAN);
    // ===== 1. Input Order: kotak desain =====
    await keMenu(p, 'Input Order'); await p.waitForTimeout(600); await tandaiIO(p);
    const zonaIO = await p.locator('[data-uji-io] [data-zona-gambar]').count();
    cek('Input Order: kotak desain Depan & Belakang bisa diseret / ditempel', zonaIO === 2, zonaIO);
    if (!zonaIO) { gagalFatal = true; throw new Error('tidak ada kotak tempel'); }
    cek('Petunjuk "seret · Ctrl+V" + tombol 📋 Tempel terlihat di komputer', await p.locator('[data-uji-io="depan"] .zona-hint').first().isVisible() && await p.locator('[data-uji-io="depan"] [data-tempel-gambar]').isVisible());
    await p.locator('[data-uji-io="depan"]').screenshot({ path: `${OUT}/1-input-order-kotak.jpg`, type: 'jpeg', quality: 84 }).catch(() => {});
    // Ctrl+V tanpa kotak aktif (ada 2 kotak) → minta klik dulu
    const dicegah0 = await tempel(p, { warna: '#e11d48' }); await p.waitForTimeout(300);
    cek('Ctrl+V, 2 kotak, belum dipilih → pesan "Klik dulu kotak yang dituju", gambar tidak masuk', dicegah0 && /Klik dulu kotak/.test(await pesan(p)) && await ioGambar(p, 'depan') === 0 && await ioGambar(p, 'belakang') === 0, await pesan(p));
    await hapusPesan(p);
    // Arahkan mouse ke kotak Depan → kotak aktif → Ctrl+V
    await p.hover('[data-uji-io="depan"] [data-zona-gambar]');
    const aktif = await p.evaluate(() => document.querySelector('[data-uji-io="depan"] [data-zona-gambar]').classList.contains('zona-aktif'));
    const tandaAktif = await p.locator('[data-uji-io="depan"] .zona-tanda-aktif').isVisible();
    await p.mouse.move(5, 890);
    await tempel(p, { warna: '#e11d48' }); await p.waitForTimeout(1500);
    cek('Kotak Depan jadi aktif ("● Ctrl+V masuk ke sini") → Ctrl+V memasang gambar di Depan saja', aktif && tandaAktif && await ioGambar(p, 'depan') === 1 && await ioGambar(p, 'belakang') === 0, JSON.stringify({ aktif, tandaAktif, d: await ioGambar(p, 'depan'), bl: await ioGambar(p, 'belakang') }));
    // Seret ke kotak Belakang
    const sr = await seret(p, '[data-uji-io="belakang"] [data-zona-gambar]', '#2563eb'); await p.waitForTimeout(1500);
    cek('Seret ke kotak Belakang: kotak menyala "Lepaskan untuk memasang gambar" → gambar terpasang', sr && sr.menyala && /Lepaskan untuk memasang gambar/.test(sr.teksLepas) && sr.dicegah && await ioGambar(p, 'belakang') === 1, JSON.stringify(sr));
    // Kotak sudah berisi: Ctrl+V = ganti gambar (tetap 1)
    await p.hover('[data-uji-io="depan"] [data-zona-gambar]'); await tempel(p, { warna: '#16a34a' }); await p.waitForTimeout(1500);
    cek('Kotak yang sudah berisi: Ctrl+V mengganti gambar (tetap 1 gambar)', await ioGambar(p, 'depan') === 1);
    // Tempel teks biasa tidak diganggu
    await hapusPesan(p);
    const inputTeks = await p.evaluate(() => { const i = [...document.querySelectorAll('main input[type=text], main input:not([type])')].find(e => e.getClientRects().length); if (i) { i.setAttribute('data-uji-teks', '1'); i.focus(); } return !!i; });
    const dicegahTeks = await tempel(p, { teks: 'teks biasa', ke: '[data-uji-teks]' });
    cek('Tempel teks biasa di kolom isian tidak diganggu', inputTeks && !dicegahTeks && !(await pesan(p)), JSON.stringify({ inputTeks, dicegahTeks }));
    // Berkas dilepas di luar kotak: tidak membuka tab berkas, tidak memasang apa pun
    const luar = await seret(p, 'main h2, main h1, main', '#000000'); await p.waitForTimeout(400);
    cek('Gambar dilepas di luar kotak: diabaikan (aplikasi tidak tertutup)', luar && luar.dicegah && !luar.menyala && await ioGambar(p, 'depan') === 1, JSON.stringify(luar));

    // ===== 2. SO Catat pembayaran: tempel + foto dobel =====
    await bukaSO(p, 1); await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.waitForTimeout(200);
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300);
    cek('Catat pembayaran: kotak foto bukti punya petunjuk seret / Ctrl+V + 📋 Tempel', await p.locator(`${FORM} [data-foto-bayar-tambah][data-zona-gambar]`).count() === 1 && await p.locator(`${FORM} [data-foto-bayar-tambah] [data-tempel-gambar]`).isVisible());
    await p.mouse.move(5, 890);
    await tempel(p, { warna: '#f59e0b' }); await p.waitForTimeout(800);
    cek('Ctrl+V (1 kotak di layar) → foto bukti terpasang', await p.locator(`${FORM} [data-foto-bayar-isi]`).count() === 1);
    cek('Foto baru (belum pernah dipakai) → tanpa peringatan', await p.locator(`${FORM} [data-foto-bayar-dobel]`).count() === 0);
    await tempel(p, { warna: '#f59e0b' }); await p.waitForTimeout(800);
    cek('Foto yang sama ditempel 2x → "Foto ke-2 sama persis dengan foto ke-1"', await p.locator(`${FORM} [data-foto-bayar-isi]`).count() === 2 && /Foto ke-2 sama persis dengan foto ke-1/.test(await p.locator(`${FORM} [data-foto-bayar-dobel]`).innerText().catch(() => '')));
    await p.click(`${FORM} [data-foto-bayar-hapus="1"]`); await p.waitForTimeout(200);
    cek('Foto kembar dihapus → peringatan hilang', await p.locator(`${FORM} [data-foto-bayar-dobel]`).count() === 0);
    await p.fill(`${FORM} [data-so-dp-terima-nominal]`, '300000');
    await p.click(`${FORM} [data-so-terima-dp]`); await p.waitForTimeout(1800);
    const s1 = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-t1');
    const k1 = s1 && safeArr(s1.dpKeputusan)[0];
    cek('Pembayaran SO pertama tersimpan dengan foto (penanda img:bb:…)', !!k1 && safeArr(k1.foto).length === 1 && /^img:bb:/.test(k1.foto[0]), JSON.stringify(k1));
    // SO kedua: foto yang sama
    await bukaSO(p, 2); await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.waitForTimeout(200);
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300); await p.mouse.move(5, 890);
    await tempel(p, { warna: '#f59e0b' }); await p.waitForTimeout(800);
    const teksDobel = await p.locator(`${FORM} [data-foto-bayar-dobel]`).innerText().catch(() => '');
    cek(`SO lain, foto sama → "⚠️ Foto dobel … ${no(1)} (tanggal, Rp 300.000)"`, new RegExp(`Foto dobel[\\s\\S]*${no(1)}[\\s\\S]*Rp[\\s\\u00a0]*300\\.000`).test(teksDobel), teksDobel);
    await p.locator(FORM).screenshot({ path: `${OUT}/2-so-foto-dobel.jpg`, type: 'jpeg', quality: 84 }).catch(() => {});
    await p.fill(`${FORM} [data-so-dp-terima-nominal]`, '300000');
    await p.click(`${FORM} [data-so-terima-dp]`); await p.waitForTimeout(1800);
    const s2 = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-t2');
    cek('Peringatan tidak memblokir: pembayaran SO kedua tetap tersimpan', !!(s2 && safeArr(s2.dpKeputusan).length === 1 && safeArr(s2.dpKeputusan[0].foto).length === 1), JSON.stringify(s2 && s2.dpKeputusan));
    // Foto berbeda → tanpa peringatan
    await bukaSO(p, 2); await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.waitForTimeout(200);
    const adaCatat = await p.$('[data-so-catat-dp]');
    if (adaCatat) { await adaCatat.click(); await p.waitForTimeout(300); await p.mouse.move(5, 890); await tempel(p, { warna: '#7c3aed' }); await p.waitForTimeout(800); }
    cek('Foto berbeda → tanpa peringatan dobel', !!adaCatat && await p.locator(`${FORM} [data-foto-bayar-isi]`).count() === 1 && await p.locator(`${FORM} [data-foto-bayar-dobel]`).count() === 0);
    cek('Tidak ada error di halaman', !errs.length, errs.join(' | '));
    await b.close();

    // ===== 3. HP: tidak berubah (petunjuk & tombol Tempel disembunyikan) =====
    { const { b, p } = await buka({ data, user: SA, mobile: true });
      await keMenu(p, 'Input Order'); await p.waitForTimeout(600); await tandaiIO(p);
      const n = await p.locator('[data-uji-io="depan"] [data-zona-gambar]').count();
      cek('HP: kotak tetap sama, petunjuk seret / tombol Tempel tidak tampil', n === 1 && !(await p.locator('[data-uji-io="depan"] [data-tempel-gambar]').isVisible()) && !(await p.locator('[data-uji-io="depan"] .zona-hint').first().isVisible()), n);
      await b.close(); }
  } catch (e) { if (!gagalFatal) { console.error(e); hasil.push(false); } }
  const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length && hasil.length ? 0 : 1);
})();
function safeArr(v) { return Array.isArray(v) ? v : []; }
