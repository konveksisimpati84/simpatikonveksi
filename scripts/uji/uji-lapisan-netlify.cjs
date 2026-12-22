// Uji: halaman link di lapisan "‹ Kembali ke aplikasi" (aplikasi terpasang iPad) tidak putih kosong
// dengan pengaturan header Netlify ASLI (netlify.toml), + jaring pengaman bila isi lapisan tetap kosong.
// Gagal di v2026.12.20-4 (X-Frame-Options: DENY → putih, tanpa cadangan), lulus mulai v2026.12.20-5.
// UJI_TOML=path → pakai netlify.toml lain (untuk cek versi lama).
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path'); const os = require('os');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const TOML = process.env.UJI_TOML || path.join(__dirname, '..', '..', 'netlify.toml');
const TOML_DENY = path.join(os.tmpdir(), 'uji-netlify-deny-' + process.pid + '.toml');
fs.writeFileSync(TOML_DENY, '[[headers]]\n  for = "/*"\n  [headers.values]\n    X-Frame-Options = "DENY"\n');
const terpasang = () => {
  const asli = window.matchMedia.bind(window);
  window.matchMedia = (q) => /display-mode:\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } : asli(q);
  Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
};
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 } };
const keMenu = (p, l) => p.evaluate((l) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), l);
const klikTeks = (p, t) => p.evaluate((t) => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === t).click(), t);
const isiLapisan = (p) => p.evaluate(() => { try { const d = document.querySelector('[data-lapis-bingkai]').contentDocument; return d && d.body ? d.body.innerText.trim().length : -1; } catch (e) { return -2; } });
const akhir = () => { try { fs.unlinkSync(TOML_DENY); } catch (e) {} const g = hasil.filter(x => !x).length; console.log(g ? `\nGAGAL: ${g} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`); process.exit(g ? 1 : 0); };

(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errsSemua = [];

  // 1. Pengaturan Netlify: hanya aplikasi sendiri yang boleh menampilkan halaman (website lain tetap diblokir)
  const toml = fs.readFileSync(TOML, 'utf8');
  const blok = toml.split('[[headers]]').find(b => /for\s*=\s*"\/\*"/.test(b)) || '';
  const xfo = (blok.match(/^\s*X-Frame-Options\s*=\s*"([^"]*)"/m) || [])[1];
  cek('Netlify: X-Frame-Options = SAMEORIGIN (bukan DENY)', xfo === 'SAMEORIGIN', String(xfo));
  cek('Netlify: frame-ancestors \'self\' (website lain tidak bisa menampilkan aplikasi)', /Content-Security-Policy\s*=\s*"frame-ancestors 'self'"/.test(blok));

  // 2. Header Netlify asli: katalog customer tampil di lapisan, tanpa panel cadangan
  { const { b, p, errs, rek } = await buka({ data: DATA, storage: c.storage, init: terpasang, netlify: TOML, ...IPAD });
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    const tulisAwal = rek.tulis.length; // tulisan saat aplikasi dibuka (merapikan data contoh) tidak dihitung
    await klikTeks(p, '👁 Lihat sebagai customer');
    const fr = await (async () => { for (let i = 0; i < 30; i++) { const f = p.frames().find(f => /\/katalog$/.test(f.url())); if (f) return f; await p.waitForTimeout(200); } return null; })();
    const kat = fr ? await fr.waitForSelector('[data-katalog-kat]', { timeout: 15000 }).then(() => true).catch(() => false) : false;
    cek('Header Netlify asli: katalog customer tampil di lapisan (tidak putih)', kat && await isiLapisan(p) > 50, 'isi ' + await isiLapisan(p));
    await p.waitForTimeout(7500);
    cek('Halaman tampil → panel cadangan TIDAK muncul', await p.locator('[data-lapis-cadangan]').count() === 0);
    await p.click('[data-lapis-kembali]'); await p.waitForTimeout(400);
    cek('"‹ Kembali ke aplikasi" tetap menutup lapisan', await p.locator('[data-lapis-halaman]').count() === 0);
    // Halaman link lain (#biaya=) juga tampil di lapisan
    await p.evaluate(() => window.open(location.origin + '/#biaya=contoh', '_blank'));
    await p.waitForTimeout(4000);
    cek('Header Netlify asli: halaman link lain (#biaya=) juga tampil di lapisan', await isiLapisan(p) > 0, 'isi ' + await isiLapisan(p));
    await p.click('[data-lapis-kembali]'); await p.waitForTimeout(300);
    cek('Lapisan tidak menulis data ke Supabase', rek.tulis.length === tulisAwal, JSON.stringify(rek.tulis.slice(tulisAwal).map(t => t.id || t)));
    errsSemua.push(...errs); await b.close(); }

  // 3. Bila tetap diblokir (mis. pengaturan hosting lama) → jaring pengaman, tidak buntu putih
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, init: terpasang, netlify: TOML_DENY, ...IPAD });
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    await klikTeks(p, '👁 Lihat sebagai customer');
    await p.waitForTimeout(3000);
    cek('Diblokir: panel cadangan belum muncul di 3 detik pertama (memberi waktu memuat)', await p.locator('[data-lapis-halaman]').count() === 1 && await p.locator('[data-lapis-cadangan]').count() === 0);
    await p.waitForSelector('[data-lapis-cadangan]', { timeout: 6000 }).catch(() => {});
    const panel = await p.evaluate(() => { const k = document.querySelector('[data-lapis-cadangan]'); if (!k) return null; const r = k.getBoundingClientRect(); return { teks: k.innerText, terlihat: r.width > 200 && r.height > 100 && r.top >= 0 && r.bottom <= innerHeight, buka: !!k.querySelector('[data-lapis-buka-langsung]'), wa: !!k.querySelector('[data-lapis-cadangan-wa]') }; });
    cek('Diblokir: ±6 detik → panel "Halaman belum tampil di sini" muncul & terlihat', !!panel && panel.terlihat && /Halaman belum tampil di sini/.test(panel.teks), JSON.stringify(panel));
    cek('Panel berisi "↗ Buka langsung" + "Bagikan ke WA"', !!panel && panel.buka && panel.wa && /↗ Buka langsung/.test(panel.teks), JSON.stringify(panel));
    cek('Bar "‹ Kembali ke aplikasi" tetap ada di atas panel', await p.locator('[data-lapis-kembali]').count() === 1);
    if (panel) {
      const minta = []; p.context().on('request', r => minta.push(decodeURIComponent(r.url())));
      const [wa] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('[data-lapis-cadangan-wa]')]);
      await p.waitForTimeout(600);
      cek('Panel: "Bagikan ke WA" membuka WhatsApp berisi link katalog', !!wa && minta.some(u => /api\.whatsapp\.com\/send\?text=.*\/katalog/.test(u)), minta.slice(-3).join(' | '));
      if (wa) await wa.close().catch(() => {});
      await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => {}), p.click('[data-lapis-buka-langsung]')]);
      await p.waitForSelector('[data-katalog-kat]', { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(800);
      cek('Panel: "↗ Buka langsung" membuka katalog penuh (bukan putih)', new URL(p.url()).pathname === '/katalog' && await p.locator('[data-katalog-kat]').count() > 0, p.url());
      cek('Sesudah "Buka langsung" ada tombol "‹ Ke aplikasi" untuk kembali', await p.locator('[data-ke-aplikasi]').count() === 1);
      await p.click('[data-ke-aplikasi]'); await p.waitForTimeout(1500);
      cek('"‹ Ke aplikasi" kembali ke aplikasi', new URL(p.url()).pathname === '/', p.url());
    }
    errsSemua.push(...errs); await b.close(); }

  // 4. Browser biasa (tidak dipasang) tetap sama: buka tab baru, tanpa lapisan
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, netlify: TOML });
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    const [pop] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), klikTeks(p, '👁 Lihat sebagai customer')]);
    cek('Browser biasa: tetap membuka tab baru tanpa lapisan', !!pop && await p.locator('[data-lapis-halaman]').count() === 0);
    errsSemua.push(...errs); await b.close(); }

  cek('Tanpa error JavaScript', errsSemua.length === 0, errsSemua.slice(0, 3).join(' | '));
  akhir();
})().catch(e => { console.error(e); try { fs.unlinkSync(TOML_DENY); } catch (x) {} process.exit(1); });
