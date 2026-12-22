// Gambar HASIL (v2026.12.20-5): katalog customer di lapisan aplikasi terpasang iPad dengan header Netlify asli,
// + panel cadangan bila halaman tetap kosong (diblokir). Hasil: scripts/uji/hasil/preview-lapisan-hasil/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path'); const os = require('os');
const OUT = path.join(__dirname, 'hasil', 'preview-lapisan-hasil'); fs.mkdirSync(OUT, { recursive: true });
const TERPASANG = "(() => { const a = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode:\\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } : a(q); Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }); })()";
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 }, dpr: 2 };
const DENY = path.join(os.tmpdir(), 'preview-deny-' + process.pid + '.toml');
fs.writeFileSync(DENY, '[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Frame-Options = "DENY"\n');
const keMenu = (p, l) => p.evaluate((l) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), l);
(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errs = [];
  for (const [nama, toml, tunggu] of [['1-ipad-katalog-customer-tampil', true, 6000], ['2-ipad-bila-tetap-kosong-ada-cadangan', DENY, 8000]]) {
    const r = await buka({ data: DATA, storage: c.storage, init: TERPASANG, netlify: toml, ...IPAD }); const p = r.p;
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1500);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '👁 Lihat sebagai customer').click());
    await p.waitForTimeout(tunggu);
    await p.screenshot({ path: path.join(OUT, nama + '.png') });
    errs.push(...r.errs); await r.b.close();
  }
  fs.unlinkSync(DENY);
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
