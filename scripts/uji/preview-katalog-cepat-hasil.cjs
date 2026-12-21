// Gambar HASIL (v2026.12.21-1): katalog customer di HP dengan 6 foto — "Zoom & Periksa" pas layar, foto kecil digeser.
// Hasil: scripts/uji/hasil/preview-katalog-cepat-hasil/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'preview-katalog-cepat-hasil'); fs.mkdirSync(OUT, { recursive: true });
const JUDUL = ['Model depan', 'Model belakang', 'Detail / zoom', 'Foto lain', 'Foto lain', 'Foto lain'];
(async () => {
  const c = await siapkanContoh();
  const kat = JSON.parse(JSON.stringify(c.katalog));
  const p0 = kat.produk.find(p => p.tampil && p.foto.length && p.kat === kat.kategori[0].id);
  p0.foto = JUDUL.map((j, i) => ({ ...(kat.produk[i % kat.produk.length].foto[0] || p0.foto[0]), judul: j, titik: i ? [] : p0.foto[0].titik }));
  const DATA = { katalog: kat, templates: { companyName: 'SIMPATI KONVEKSI' } };
  const errs = [];
  const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 }); const p = r.p;
  await p.evaluate((id) => document.querySelector(`[data-katalog-item="${id}"]`)?.click(), p0.id); await p.waitForTimeout(700);
  await p.evaluate(() => { const e = document.querySelector('[data-katalog-lihat]'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 110); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, '1-hp-zoom-pas-layar.png') });
  await p.evaluate(() => { const t = document.querySelector('[data-katalog-thumbs]'); t.scrollLeft = t.scrollWidth; window.scrollBy(0, 380); });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, '2-hp-foto-kecil-digeser-dan-info.png') });
  errs.push(...r.errs); await r.b.close();
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
