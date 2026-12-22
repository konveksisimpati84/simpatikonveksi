// Uji (21 Des): katalog customer di HP — "Zoom & Periksa" tidak terpotong & katalog tidak ikut menunggu.
// A. 5–6 foto: kotak zoom tetap pas layar HP, deretan foto kecil digeser · komputer tetap 2 kolom
// B. Permintaan data yang terputus karena muat ulang / pindah halaman TIDAK menyalakan rem darurat koneksi
// C. Server benar-benar bermasalah (503): rem darurat tetap menyala, katalog tetap tampil
// D. Logo / nama usaha lambat: katalog tampil duluan
// Gagal di v2026.12.20-5, lulus mulai v2026.12.21-1.
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const JUDUL = ['Model depan', 'Model belakang', 'Detail / zoom', 'Foto lain', 'Foto lain', 'Foto lain'];
const tungguKatalog = async (p, ms) => { const t0 = Date.now(); const ok = await p.waitForSelector('[data-katalog-kat]', { timeout: ms }).then(() => true).catch(() => false); return ok ? Date.now() - t0 : null; };
const rem = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('simpati_cloud_health') || 'null'); } catch (e) { return 'galat'; } });
const tunggu = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await new Promise(r => setTimeout(r, 50)); } return false; };
process.on('unhandledRejection', () => {}); // jawaban tiruan yang ditahan, permintaannya sudah dibatalkan browser saat muat ulang

(async () => {
  const c = await siapkanContoh();
  const kat = JSON.parse(JSON.stringify(c.katalog));
  const p0 = kat.produk.find(p => p.tampil && p.foto.length && p.kat === kat.kategori[0].id);
  p0.foto = JUDUL.map((j, i) => ({ ...(kat.produk[i % kat.produk.length].foto[0] || p0.foto[0]), judul: j, titik: i ? [] : p0.foto[0].titik }));
  const DATA = { katalog: kat, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errsSemua = [];

  // ===== A. Zoom pas di layar HP =====
  for (const lebar of [390, 360]) {
    const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: lebar, height: 800 } });
    await p.evaluate((id) => document.querySelector(`[data-katalog-item="${id}"]`)?.click(), p0.id); await p.waitForTimeout(600);
    const u = await p.evaluate(() => {
      const d = document.querySelector('.detail'), t = document.querySelector('[data-katalog-thumbs]'), info = document.querySelector('[data-katalog-info]'), cat = document.querySelector('[data-katalog-info] .catatan'), lihat = document.querySelector('[data-katalog-lihat]');
      return { layar: innerWidth, dok: document.documentElement.scrollWidth, kolom: Math.round(parseFloat(getComputedStyle(d).gridTemplateColumns)), muat: Math.round(d.getBoundingClientRect().width), lihatKanan: Math.round(lihat.getBoundingClientRect().right), infoKanan: Math.round(info.getBoundingClientRect().right), catKanan: Math.round(cat.getBoundingClientRect().right), jmlThumb: t ? t.children.length : 0, thumbLebar: t ? t.scrollWidth : 0, thumbTampak: t ? t.clientWidth : 0 };
    });
    cek(`HP ${lebar}px: 6 foto → kotak zoom pas (kolom ${u.kolom} ≤ ${u.muat} px)`, u.jmlThumb === 6 && u.kolom <= u.muat, JSON.stringify(u));
    cek(`HP ${lebar}px: kotak zoom, kartu info & teks "gratis konsultasi" tidak keluar layar`, u.lihatKanan <= u.layar && u.infoKanan <= u.layar && u.catKanan <= u.layar && u.dok <= u.layar, JSON.stringify(u));
    cek(`HP ${lebar}px: deretan foto kecil bisa digeser ke samping`, u.thumbLebar > u.thumbTampak, JSON.stringify(u));
    if (lebar === 390) {
      const akhir = await p.evaluate(() => { const t = document.querySelector('[data-katalog-thumbs]'); t.scrollLeft = t.scrollWidth; const l = t.lastElementChild.getBoundingClientRect(), r = t.getBoundingClientRect(); return Math.round(l.right) <= Math.round(r.right) + 1 && l.left >= r.left; });
      cek('HP: foto kecil terakhir bisa dicapai dengan digeser', akhir);
      await p.evaluate(() => { const t = document.querySelector('[data-katalog-thumbs]'); t.lastElementChild.click(); }); await p.waitForTimeout(500);
      cek('HP: ketuk foto kecil terakhir → foto itu yang tampil', await p.evaluate(() => document.querySelector('[data-katalog-thumbs]').lastElementChild.classList.contains('on')));
      await p.evaluate(() => document.querySelector('[data-katalog-thumbs]').firstElementChild.click()); await p.waitForTimeout(500);
      await p.evaluate(() => document.querySelector('[data-katalog-lihat]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
      await p.click('[data-katalog-titik="0"]'); await p.waitForTimeout(800);
      const z = await p.evaluate(() => ({ zoom: +document.querySelector('[data-katalog-lihat]').getAttribute('data-zoom'), lebar: Math.round(document.querySelector('[data-katalog-lihat]').getBoundingClientRect().width), dok: document.documentElement.scrollWidth, layar: innerWidth }));
      cek('HP: zoom tetap jalan & kotak tidak melebar saat diperbesar', z.zoom > 1 && z.lebar <= z.layar && z.dok <= z.layar, JSON.stringify(z));
      cek('Katalog customer tidak menulis data', rek.tulis.length === 0, JSON.stringify(rek.tulis.map(t => t.id)));
    }
    errsSemua.push(...errs); await b.close();
  }
  { const { b, p, errs } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage });
    await p.evaluate((id) => document.querySelector(`[data-katalog-item="${id}"]`)?.click(), p0.id); await p.waitForTimeout(600);
    const u = await p.evaluate(() => { const d = document.querySelector('.detail'); const l = document.querySelector('[data-katalog-lihat]').getBoundingClientRect(), i = document.querySelector('[data-katalog-info]').getBoundingClientRect(); return { kolom: getComputedStyle(d).gridTemplateColumns.split(' ').length, lihatKiri: l.right <= i.left + 1, dok: document.documentElement.scrollWidth, layar: innerWidth }; });
    cek('Komputer: tetap 2 kolom (foto kiri, keterangan kanan), tidak melebar', u.kolom === 2 && u.lihatKiri && u.dok <= u.layar, JSON.stringify(u));
    errsSemua.push(...errs); await b.close(); }

  // ===== B. Muat ulang saat permintaan data masih berjalan → rem darurat TIDAK menyala =====
  { const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 800 }, tunda: [{ pola: 'companyLogo', ms: 5000 }], tunggu: 300, cpu: 6 });
    const adaYgDitunda = await tunggu(() => (rek.ditunda || 0) > 0, 8000);
    await p.reload({ waitUntil: 'commit' });
    const ms = await tungguKatalog(p, 15000);
    const h = await rem(p);
    cek('Muat ulang saat data masih dimuat: rem darurat koneksi TIDAK menyala', adaYgDitunda && !h, JSON.stringify({ adaYgDitunda, rem: h }));
    cek('Sesudah muat ulang katalog tampil cepat (< 3 detik)', ms !== null && ms < 3000, 'ms ' + ms);
    errsSemua.push(...errs); await b.close(); }

  // Sambungan putus saat halaman sedang ditinggalkan (beforeunload) → bukan server bermasalah → rem tidak menyala
  for (const [nama, tinggal] of [['ditinggal', true], ['tidak', false]]) {
    const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 800 }, tunda: [{ pola: 'select=companyLogo:data->companyLogo&', ms: 2500, putus: true }], tunggu: 200 });
    const ada = await tunggu(() => (rek.ditunda || 0) > 0, 8000);
    if (tinggal) await p.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
    await p.waitForTimeout(3500);
    const h = await rem(p);
    if (tinggal) cek('Sambungan terputus saat halaman ditinggalkan → rem darurat TIDAK menyala', ada && !h, JSON.stringify({ ada, rem: h }));
    else cek('Sambungan terputus biasa (bukan pindah halaman) → rem darurat tetap menyala', ada && h && h.failures >= 1, JSON.stringify({ ada, rem: h }));
    errsSemua.push(...errs); await b.close();
  }

  // ===== C. Server benar-benar bermasalah (503) → rem tetap menyala, katalog tetap tampil =====
  { const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 800 }, server503: 'select=companyLogoMini:data->companyLogoMini,companyName', tunggu: 300 });
    const ms = await tungguKatalog(p, 15000);
    await tunggu(() => (rek.gagal503 || 0) > 0, 5000); await p.waitForTimeout(800);
    const h = await rem(p);
    cek('Server bermasalah (503): rem darurat tetap menyala (perlindungan tetap ada)', (rek.gagal503 || 0) > 0 && h && h.failures >= 1 && h.blockedUntil > Date.now(), JSON.stringify({ g: rek.gagal503, rem: h }));
    cek('Server bermasalah: katalog tetap tampil', ms !== null, 'ms ' + ms);
    errsSemua.push(...errs); await b.close(); }

  // ===== D. Logo / nama usaha lambat (6 detik) → katalog tampil duluan =====
  { const t0 = Date.now();
    const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 800 }, tunda: [{ pola: 'id=eq.templates', ms: 6000 }], tunggu: 1 });
    const ms = await tungguKatalog(p, 20000);
    const total = Date.now() - t0;
    cek('Logo/nama usaha lambat: katalog & foto tampil duluan (tidak menunggu ±6 detik)', ms !== null && (rek.ditunda || 0) > 0 && total < 5500, JSON.stringify({ msSesudahBuka: total, ditunda: rek.ditunda }));
    errsSemua.push(...errs); await b.close(); }

  cek('Tanpa error JavaScript', errsSemua.length === 0, errsSemua.slice(0, 3).join(' | '));
  const g = hasil.filter(x => !x).length;
  console.log(g ? `\nGAGAL: ${g} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(g ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
