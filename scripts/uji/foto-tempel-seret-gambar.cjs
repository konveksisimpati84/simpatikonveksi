// Foto hasil jadi: tempel & seret gambar (v2026.12.16-6) → scripts/uji/hasil/tempel-seret-gambar-jadi/
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'tempel-seret-gambar-jadi'); fs.mkdirSync(OUT, { recursive: true });
const iso = new Date().toISOString();
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const data = { accounts: [SA], _timestamps: { accounts: iso } };
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const kotakIO = (p) => p.evaluate(() => { const k = [...document.querySelectorAll('[data-gambar-kotak]')].find(e => /Gambar Desain Depan \(Opsional\)/.test(e.innerText) && e.getClientRects().length); if (k) k.parentElement.setAttribute('data-foto-io', '1'); return !!k; });
(async () => {
  { const { b, p } = await buka({ data, user: SA, viewport: { width: 1280, height: 900 }, dpr: 2 });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(700); await kotakIO(p);
    await p.hover('[data-foto-io] [data-gambar-kotak="depan"] [data-zona-gambar]'); await p.waitForTimeout(150);
    await p.locator('[data-foto-io]').screenshot({ path: `${OUT}/1-kotak-desain-aktif.jpg`, type: 'jpeg', quality: 86 });
    await p.mouse.move(5, 890);
    await p.evaluate(() => document.querySelector('[data-foto-io] [data-gambar-kotak="belakang"] [data-zona-gambar]').classList.add('zona-seret'));
    await p.locator('[data-foto-io]').screenshot({ path: `${OUT}/2-saat-diseret.jpg`, type: 'jpeg', quality: 86 });
    await b.close(); }
  { const { b, p } = await buka({ data, user: SA, mobile: true });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(700); await kotakIO(p);
    await p.locator('[data-foto-io]').screenshot({ path: `${OUT}/4-hp-tidak-berubah.jpg`, type: 'jpeg', quality: 86 });
    await b.close(); }
  fs.copyFileSync(path.join(__dirname, 'hasil', 'uji-tempel-seret-gambar', '2-so-foto-dobel.jpg'), `${OUT}/3-peringatan-foto-dobel.jpg`);
  console.log('selesai');
})().catch(e => { console.error(e); process.exit(1); });
