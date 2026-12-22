// Gambar HASIL (v2026.12.20-3) tombol kembali di aplikasi terpasang iPad/iPhone, dari aplikasi asli + data contoh.
// Hasil: scripts/uji/hasil/preview-tombol-kembali-hasil/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tombol-kembali-hasil'); fs.mkdirSync(OUT, { recursive: true });
const TERPASANG = "(() => { const a = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode:\\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } : a(q); Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }); navigator.canShare = () => true; navigator.share = async () => { const e = new Error('x'); e.name = 'NotAllowedError'; throw e; }; })()";
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 }, dpr: 2 };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 };
const now = new Date().toISOString();
const it = (id, name, qty, unit, price) => ({ id, name, qty, unit, price });
const purchaseNotes = [
  { id: 'PN-A', date: '2026-12-03', vendor: 'Toko Kain Contoh', items: [it('a', 'Kain Drill Navy', 60, 'Meter', 32000)], payments: [{ id: 'p1', date: '2026-12-05', amount: 1000000, method: 'Transfer' }], method: 'Transfer', _syncUpdatedAt: now },
  { id: 'PN-B', date: '2026-12-12', vendor: 'Toko Kain Contoh', items: [it('b', 'Kain Toyobo Abu', 35, 'Meter', 26000)], payments: [], method: 'Transfer', _syncUpdatedAt: now },
];
const keMenu = (p, l) => p.evaluate((l) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), l);
(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, purchaseNotes, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errs = [];
  { const r = await buka({ data: DATA, storage: c.storage, init: TERPASANG, ...IPAD }); const p = r.p;
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1500);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '👁 Lihat sebagai customer').click());
    await p.waitForTimeout(5000);
    await p.screenshot({ path: OUT + '/1-ipad-katalog-dalam-aplikasi.png' });
    await p.click('[data-lapis-kembali]'); await p.waitForTimeout(500);
    await p.screenshot({ path: OUT + '/1b-ipad-sesudah-kembali.png' });
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }); await p.waitForTimeout(400);
    await p.screenshot({ path: OUT + '/3-ipad-qr-simpan-bagikan.png' });
    await p.click('[data-katalog-qr-unduh]'); await p.waitForTimeout(500);
    await p.screenshot({ path: OUT + '/3b-ipad-panel-simpan-bagikan.png' });
    await p.click('[data-panel-tutup]'); await p.evaluate(() => [...document.querySelectorAll('[data-katalog-qr] button')].find(e => e.innerText.trim() === '×').click());
    await keMenu(p, 'Pembelian Bahan'); await p.waitForTimeout(1200);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(600);
    p.on('dialog', d => d.accept());
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rekap-cetak]')]);
    await pop.setViewportSize(IPAD.viewport); await pop.waitForSelector('[data-cetak-bar-kembali]', { timeout: 5000 }); await pop.waitForTimeout(400);
    await pop.screenshot({ path: OUT + '/2-ipad-jendela-cetak.png' });
    errs.push(...r.errs); await r.b.close(); }
  { const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: TERPASANG, ...HP });
    await r.p.screenshot({ path: OUT + '/4-hp-halaman-link-ke-aplikasi.png' });
    errs.push(...r.errs); await r.b.close(); }
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
