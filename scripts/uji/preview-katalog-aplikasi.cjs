// Gambar laporan menu Katalog dari APLIKASI ASLI (index.html hasil build) dengan data & foto contoh.
// Jalankan: node scripts/uji/preview-katalog-aplikasi.cjs [folder hasil]
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-katalog-aplikasi'); fs.mkdirSync(OUT, { recursive: true });
const tunggu = (p, ms) => p.waitForTimeout(ms);
const keKatalog = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Katalog').click());
const tahan = () => { window.open = () => ({}); };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 };
const KOMP = { viewport: { width: 1366, height: 900 }, dpr: 1.5 };

(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errs = [];
  const ke = async (p, sel, blok = 'start', dy = 0) => { await p.evaluate(({ sel, blok, dy }) => { document.querySelector(sel).scrollIntoView({ block: blok }); scrollBy(0, dy); }, { sel, blok, dy }); await tunggu(p, 500); };
  // Customer HP
  { const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: tahan, ...HP }); const p = r.p;
    await p.screenshot({ path: OUT + '/1-customer-hp.png' });
    await p.click('[data-katalog-kat="pdh"]'); await tunggu(p, 900); await p.screenshot({ path: OUT + '/1b-customer-hp-pdh.png' });
    await ke(p, '[data-katalog-lihat]', 'start', -60); await p.screenshot({ path: OUT + '/2-zoom-titik-detail.png' });
    await p.click('[data-katalog-titik="0"]'); await tunggu(p, 1100); await p.screenshot({ path: OUT + '/2b-zoom-ke-saku.png' });
    await ke(p, '[data-katalog-info]', 'start', -20); await p.screenshot({ path: OUT + '/2c-info-desain.png' });
    await ke(p, '[data-katalog-rak]', 'start', -150); await p.screenshot({ path: OUT + '/3-rak-kartu.png' });
    await ke(p, '[data-katalog-tim]', 'start', -170); await p.screenshot({ path: OUT + '/3b-tim-marketing.png' });
    await p.click('[data-katalog-tanya-kartu="KP-pdh2"]'); await tunggu(p, 700); await p.screenshot({ path: OUT + '/3c-pilih-marketing-wa.png' });
    errs.push(...r.errs); await r.b.close(); }
  { const r = await buka({ tamu: true, path: '/katalog/rina', data: DATA, storage: c.storage, init: tahan, ...HP });
    await r.p.screenshot({ path: OUT + '/4-link-pribadi-rina.png' });
    await ke(r.p, '[data-katalog-tim]', 'start', -170); await r.p.screenshot({ path: OUT + '/4b-link-pribadi-rina-bawah.png' });
    errs.push(...r.errs); await r.b.close(); }
  // Customer komputer
  { const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: tahan, ...KOMP }); const p = r.p;
    await p.screenshot({ path: OUT + '/5-customer-komputer.png' });
    await ke(p, '[data-katalog-lihat]', 'start', -90);
    await p.click('[data-katalog-detail="0"]'); await tunggu(p, 1100); await p.screenshot({ path: OUT + '/5b-zoom-komputer.png' });
    await ke(p, '[data-katalog-rak]', 'start', -170); await p.screenshot({ path: OUT + '/5c-rak-komputer.png' });
    errs.push(...r.errs); await r.b.close(); }
  // Admin komputer
  { const r = await buka({ data: DATA, storage: c.storage, simpan: true, ...KOMP }); const p = r.p;
    await keKatalog(p); await tunggu(p, 1500);
    await p.screenshot({ path: OUT + '/6-admin-produk.png' });
    await p.click('[data-katalog-baris="KP-pdh2"] > button'); await tunggu(p, 700);
    await p.evaluate(() => { document.querySelector('main').scrollTop = 190; }); await tunggu(p, 300);
    await p.screenshot({ path: OUT + '/6b-admin-edit-produk.png' });
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }); await tunggu(p, 400);
    await p.screenshot({ path: OUT + '/6c-unduh-qr.png' });
    const qr = await p.getAttribute('[data-katalog-qr-gambar]', 'src'); fs.writeFileSync(OUT + '/6d-contoh-qr-katalog.png', Buffer.from(qr.split(',')[1], 'base64'));
    await p.evaluate(() => [...document.querySelectorAll('[data-katalog-qr] button')].find(e => e.innerText.trim() === '×').click());
    await p.click('[data-katalog-tab="tim"]'); await tunggu(p, 400);
    await p.evaluate(() => { document.querySelector('main').scrollTop = 0; });
    await p.screenshot({ path: OUT + '/7-admin-tim-marketing.png' });
    await p.click('[data-katalog-mk-atur="Andi"]'); await tunggu(p, 400);
    await p.screenshot({ path: OUT + '/7b-admin-atur-marketing.png' });
    await p.click('[data-katalog-mk-qr="rina"]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }); await tunggu(p, 400);
    const qr2 = await p.getAttribute('[data-katalog-qr-gambar]', 'src'); fs.writeFileSync(OUT + '/7c-contoh-qr-rina.png', Buffer.from(qr2.split(',')[1], 'base64'));
    errs.push(...r.errs); await r.b.close(); }
  { const r = await buka({ data: DATA, storage: c.storage, storageGagal: true, ...KOMP }); const p = r.p;
    await keKatalog(p); await tunggu(p, 1200);
    await p.click('[data-katalog-produk-baru]'); await tunggu(p, 200);
    await p.setInputFiles('[data-katalog-upload]', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: c.storage['contoh/KP-jas1-depan-k.jpg'] });
    await p.waitForSelector('[data-katalog-perlu-sql]', { timeout: 10000 }); await tunggu(p, 600);
    await p.evaluate(() => { document.querySelector('main').scrollTop = 0; });
    await p.screenshot({ path: OUT + '/8-sekali-saja-sql-supabase.png' });
    errs.push(...r.errs); await r.b.close(); }
  // Admin HP
  { const r = await buka({ data: DATA, storage: c.storage, ...HP }); const p = r.p;
    await keKatalog(p); await tunggu(p, 1500);
    await p.screenshot({ path: OUT + '/9-admin-hp.png' });
    await p.click('[data-katalog-baris="KP-jas1"] > button'); await tunggu(p, 600);
    await p.screenshot({ path: OUT + '/9b-admin-hp-edit.png' });
    errs.push(...r.errs); await r.b.close(); }
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
