// Preview AUDIT: "Katalog › 👁 Lihat sebagai customer" putih kosong di aplikasi terpasang iPad.
// Penyebab: netlify.toml mengirim X-Frame-Options: DENY → halaman aplikasi sendiri dilarang tampil di lapisan (iframe).
// 1 = sekarang (header Netlify asli), 2 = sesudah usulan (SAMEORIGIN), 3 = usulan jaring pengaman (gambar tiruan).
// Kode aplikasi TIDAK diubah. Hasil: scripts/uji/hasil/preview-katalog-putih/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path'); const os = require('os');
const OUT = path.join(__dirname, 'hasil', 'preview-katalog-putih'); fs.mkdirSync(OUT, { recursive: true });
const TERPASANG = "(() => { const a = window.matchMedia.bind(window); window.matchMedia = (q) => /display-mode:\\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } : a(q); Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' }); })()";
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 }, dpr: 2 };
const TOML_ASLI = path.join(__dirname, '..', '..', 'netlify.toml');
const TOML_USUL = path.join(os.tmpdir(), 'netlify-usulan-' + process.pid + '.toml');
fs.writeFileSync(TOML_USUL, fs.readFileSync(TOML_ASLI, 'utf8').replace('X-Frame-Options = "DENY"', 'X-Frame-Options = "SAMEORIGIN"\n    Content-Security-Policy = "frame-ancestors \'self\'"'));
const keMenu = (p, l) => p.evaluate((l) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), l);
const pita = (p, teks, warna) => p.evaluate(([t, w]) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = `position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483600;background:${w};color:#fff;font:900 17px/1.3 system-ui,Arial;padding:10px 20px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.25);white-space:nowrap`; document.body.appendChild(d); }, [teks, warna]);
const isiBingkai = (p) => p.evaluate(() => { try { const d = document.querySelector('[data-lapis-bingkai]').contentDocument; return d && d.body ? d.body.innerText.trim().length : -1; } catch (e) { return -2; } });
(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const hasil = {};
  for (const [nama, toml] of [['1-sekarang-putih', TOML_ASLI], ['2-sesudah-diperbaiki', TOML_USUL], ['3-usulan-jaring-pengaman', TOML_ASLI]]) {
    const r = await buka({ data: DATA, storage: c.storage, init: TERPASANG, netlify: toml, ...IPAD }); const p = r.p;
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1500);
    await p.evaluate(() => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '👁 Lihat sebagai customer').click());
    await p.waitForTimeout(6000);
    hasil[nama] = await isiBingkai(p);
    if (nama.startsWith('1')) await pita(p, 'SEKARANG: putih kosong (diblokir pengaturan Netlify X-Frame-Options: DENY)', '#dc2626');
    if (nama.startsWith('2')) await pita(p, 'SESUDAH: katalog tampil · tombol ‹ Kembali tetap ada', '#16a34a');
    if (nama.startsWith('3')) {
      await p.evaluate(() => {
        const lapis = document.querySelector('[data-lapis-halaman]');
        const k = document.createElement('div');
        k.style.cssText = 'position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(520px,90%);background:#fff;border:3px dashed #f59e0b;border-radius:18px;padding:22px;text-align:center;font-family:system-ui,Arial;box-shadow:0 10px 30px rgba(0,0,0,.12)';
        k.innerHTML = '<div style="display:inline-block;background:#f59e0b;color:#fff;font:900 12px system-ui;padding:3px 10px;border-radius:999px;margin-bottom:10px">BARU · jaring pengaman</div>'
          + '<div style="font:800 19px system-ui;color:#111827">Halaman belum tampil di sini</div>'
          + '<div style="font:500 14.5px/1.5 system-ui;color:#4b5563;margin:8px 0 16px">Muncul otomatis bila dalam ±5 detik halaman masih kosong.</div>'
          + '<button style="background:#2563eb;color:#fff;border:0;border-radius:12px;padding:12px 18px;font:900 15px system-ui;margin:4px">↗ Buka langsung</button>'
          + '<button style="background:#16a34a;color:#fff;border:0;border-radius:12px;padding:12px 18px;font:900 15px system-ui;margin:4px">Bagikan ke WA</button>'
          + '<div style="font:500 13px/1.5 system-ui;color:#6b7280;margin-top:12px">"Buka langsung" membuka halaman penuh dengan tombol kecil ‹ Ke aplikasi untuk kembali.</div>';
        lapis.appendChild(k);
      });
      await pita(p, 'USULAN: bila tetap kosong, ada tombol cadangan (tidak buntu)', '#b45309');
    }
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, nama + '.png') });
    await r.b.close();
  }
  fs.unlinkSync(TOML_USUL);
  console.log('isi lapisan (jumlah huruf; -2 = diblokir):', JSON.stringify(hasil));
  console.log('selesai', OUT);
})();
