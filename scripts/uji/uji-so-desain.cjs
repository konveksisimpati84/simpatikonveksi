// Uji: Gambar desain (Depan / Belakang) per barang di Sales Order → otomatis ikut saat Input Order "Dari Sales Order".
// - Detail SO (tab Pesanan): unggah desain per barang satuan & per isi paket; tersimpan sebagai penanda gambar (img:ds:…), bukan isi gambar
//   (data SO tetap ringan); tercatat di riwayat. SO dibatalkan: hanya bisa dilihat.
// - Form SO (buat / ubah): kotak desain per barang, ikut tersimpan.
// - Input Order dari SO: gambar desain barang terisi otomatis (penanda sama, tidak diunggah ulang) + keterangan "dari Sales Order";
//   ganti barang SO → gambar mengikuti barang itu; order tersimpan memakai gambar SO.
// Versi lama: tidak ada kotak desain di SO → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const no = (n) => `SO-${YYMM}-000${n}`;
const SO = (n, extra = {}) => ({ id: 'SO-d' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-02-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: '', hpCustomer: '',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z1', size: 'S', qty: 10, harga: 50000 }] },
    { id: 'p', tipe: 'paket', judul: 'Setelan PDH', satuan: 'setel', jumlahSetel: 5, hargaSetel: 200000, isi: [
      { id: 'i1', jenis: 'Kemeja PDH', perSetel: 1, harga: 120000, sizes: [{ id: 'a', size: 'M', qty: 5 }] },
      { id: 'i2', jenis: 'Celana PDH', perSetel: 1, harga: 80000, sizes: [{ id: 'c', size: '30', qty: 5 }] }] }],
  dpMode: 'persen', dpPersen: 30, status: 'siap', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 500000, riwayat: [], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const salesOrders = [SO(1), SO(2, { status: 'draf', disetujuiAt: '', dpDiterima: 0 }),
  SO(3, { status: 'batal', batalAlasan: 'contoh', items: [{ id: 'k', tipe: 'satuan', jenis: 'Topi', desain1: 'img:ds:lama', sizes: [{ id: 'z', size: 'All size', qty: 5, harga: 1 }] }] })];
const DATA = { accounts: [ADMIN], salesOrders, clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], 'img:ds:lama': buka.fotoUji ? 'data:image/png;base64,' + buka.fotoUji.buffer.toString('base64') : '',
  _timestamps: { accounts: iso, salesOrders: iso, clients: iso } };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + String(info).slice(0, 300))); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, l);
const lokal = (p, key) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || '[]') : (v || []); } catch (e) { return []; } }, key);
const selesai = async (b) => { if (b) await b.close(); const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length ? 0 : 1); };
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, n) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(600); };
// Kotak desain di form Input Order (menu SO tetap terpasang di latar, jadi dicari lewat labelnya)
const ioGambar = (p, sisi) => p.evaluate(s => { const k = [...document.querySelectorAll(`[data-gambar-kotak="${s}"]`)].find(e => /Gambar Desain (Depan|Belakang) \(Opsional\)/.test(e.innerText)); return k ? k.querySelectorAll('img').length : -1; }, sisi);
const unggah = async (p, kunci, sisi) => { await p.setInputFiles(`[data-so-desain="${kunci}"] [data-so-desain-sisi="${sisi}"] input[type=file]`, buka.fotoUji); await p.waitForTimeout(1200); };

(async () => {
  const { b, p, errs } = await buka({ data: DATA, user: ADMIN });
  const kirimGambar = [];
  p.on('request', r => { if (r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (String(y.id || '').startsWith('img:ds:')) kirimGambar.push(y); }); } catch (e) {} } });
  // ---- 1. Detail SO: unggah desain ----
  await bukaSO(p, 1); await p.click('[data-so-tab="pesanan"]').catch(() => {}); await p.waitForTimeout(300);
  const kotak = await p.$$eval('[data-so-desain]', es => es.map(e => e.dataset.soDesain));
  cek('Detail SO: kotak 🎨 desain per barang satuan & per isi paket', kotak.join(',') === 'p|i1,p|i2,k|' || (kotak.includes('k|') && kotak.includes('p|i1') && kotak.includes('p|i2')), JSON.stringify(kotak));
  if (!kotak.length) await selesai(b);
  await unggah(p, 'k|', 'desain1'); await unggah(p, 'p|i1', 'desain2');
  let s1 = (await lokal(p, 'simpati_sales_orders_sync')).find(x => x.id === 'SO-d1');
  const d1 = s1.items[0].desain1, d2 = s1.items[1].isi[0].desain2;
  cek('Tersimpan sebagai penanda gambar img:ds:… (satuan Depan & isi paket Belakang)', /^img:ds:/.test(d1) && /^img:ds:/.test(d2) && !s1.items[1].isi[0].desain1, JSON.stringify(s1.items));
  cek('Data SO tetap ringan: tidak ada isi gambar di data SO', !JSON.stringify(s1).includes('data:image'));
  cek('Gambar diunggah ke baris gambar sendiri (1x per gambar)', kirimGambar.some(g => g.id === d1 && String(g.data).startsWith('data:image/jpeg')) && kirimGambar.some(g => g.id === d2), JSON.stringify(kirimGambar.map(g => g.id)));
  cek('Riwayat: Gambar desain diunggah', s1.riwayat.filter(r => r.aksi === 'Gambar desain diunggah').length === 2 && s1.riwayat.some(r => /Kaos Olahraga · Depan/.test(r.ket)), JSON.stringify(s1.riwayat));
  cek('Detail menampilkan gambar yang diunggah', await p.locator('[data-so-desain="k|"] [data-so-desain-sisi="desain1"] img').count() === 1);
  // ---- 2. Input Order dari SO ----
  await keMenu(p, 'Input Order'); await p.waitForTimeout(500); await p.click('[data-io-sumber-btn="so"]').catch(() => {});
  await p.selectOption('[data-io-pilih-so]', 'SO-d1'); await p.waitForTimeout(200);
  await p.click('[data-io-pakai="k|"]'); await p.waitForTimeout(400);
  cek('Input Order: gambar Depan terisi otomatis + keterangan "dari Sales Order"', await p.locator('[data-io-desain-dari-so]').count() === 1 && await ioGambar(p, 'depan') === 1 && await ioGambar(p, 'belakang') === 0);
  await p.click('[data-io-pakai="p|i1"]'); await p.waitForTimeout(400);
  cek('Ganti barang SO → gambar ikut barang itu (Kemeja PDH: hanya Belakang)', await ioGambar(p, 'depan') === 0 && await ioGambar(p, 'belakang') === 1);
  await p.click('[data-io-pakai="k|"]'); await p.waitForTimeout(300);
  await p.click('main button[type=submit]'); await p.waitForTimeout(700);
  const ord = (await lokal(p, 'simpati_orders_sync')).find(o => o.soId === 'SO-d1' && o.soItemId === 'k');
  cek('Order tersimpan memakai gambar SO yang sama (tidak diunggah ulang)', ord && ord.designImage1 === d1 && !ord.designImage2 && kirimGambar.length === 2, JSON.stringify(ord && { d1: ord.designImage1, d2: ord.designImage2 }));
  // ---- 3. Form SO (ubah draf) ----
  await bukaSO(p, 2); await p.click('[data-so-ubah]'); await p.waitForTimeout(500);
  cek('Form SO: kotak desain di bagian Barang', await p.locator('[data-so-bagian-form="barang"] [data-so-desain="k|"]').count() === 1 && await p.locator('[data-so-bagian-form="barang"] [data-so-desain="p|i2"]').count() === 1);
  await unggah(p, 'k|', 'desain2');
  await p.click('[data-so-simpan]'); await p.waitForTimeout(1200);
  const s2 = (await lokal(p, 'simpati_sales_orders_sync')).find(x => x.id === 'SO-d2');
  cek('Form SO: desain ikut tersimpan', s2 && /^img:ds:/.test(s2.items[0].desain2) && !JSON.stringify(s2).includes('data:image'), JSON.stringify(s2 && s2.items[0]));
  // ---- 4. SO dibatalkan: hanya lihat ----
  await bukaSO(p, 3); await p.click('[data-so-tab="pesanan"]').catch(() => {}); await p.waitForTimeout(300);
  cek('SO dibatalkan: desain hanya bisa dilihat (tanpa unggah / hapus)', await p.locator('[data-so-desain="k|"][data-so-desain-lihat]').count() === 1 && await p.locator('[data-so-desain] input[type=file]').count() === 0);
  cek('Tidak ada error di halaman', !errs.length, errs.join(' | '));
  await selesai(b);
})().catch(e => { console.error(e); process.exit(1); });
