// Uji [UMSA]: aplikasi UMSA Garment — nama, logo, warna ungu-emas, ikon, dan tersambung ke database UMSA (bukan Simpati).
// Data contoh; semua permintaan ke Supabase dicegat app.cjs (tidak menyentuh database asli).
// Jalankan: node scripts/uji/uji-umsa-merek.cjs   (UJI_APP=/path/index.html untuk menguji build lain)
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path');
const AKAR = path.join(__dirname, '..', '..');
const APP = process.env.UJI_APP || path.join(AKAR, 'index.html');
const html = fs.readFileSync(APP, 'utf8');
const URL_UMSA = 'rwxfupwpbrzzjqutdexx.supabase.co', URL_SIMPATI = 'rnmbsjntfdamuhkejpxx';
const KUNCI_UMSA = 'sb_publishable__nBcMFrsHtHx0fgAjM-kbA_SmzIrW37';

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const coba = async (nama, fn) => { try { await fn(); } catch (e) { cek(nama, false, String(e.message || e).split('\n')[0]); } };
const teksSimpati = (p) => p.evaluate(() => (document.body.innerText.match(/.{0,30}simpati.{0,30}/gi) || []).slice(0, 3));
const ukuran = (f) => { const b = fs.readFileSync(path.join(AKAR, f)); return b.slice(0, 8).toString('hex') === '89504e470d0a1a0a' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };

(async () => {
  // ===== File hasil build & file deploy =====
  cek('index.html tersambung ke database UMSA', html.includes(URL_UMSA) && html.includes(KUNCI_UMSA));
  cek('index.html: alamat Simpati hanya 1x (sumber baca fitur Salin dari Simpati), aplikasi tersambung ke UMSA', html.split(URL_SIMPATI).length - 1 <= 1 && /createClient\([^)]*rwxfupwpbrzzjqutdexx|rwxfupwpbrzzjqutdexx/.test(html));
  cek('Judul tab "UMSA Garment - Manajemen Produksi" & nama di HP "UMSA"', /<title>UMSA Garment - Manajemen Produksi<\/title>/.test(html) && /apple-mobile-web-app-title" content="UMSA"/.test(html));
  cek('Tidak ada tulisan "Simpati Konveksi" / "SIMPATI KONVEKSI" (cetak, WA, layar)', !/simpati konveksi/i.test(html));
  cek('Pemuatan awal & unggah foto: kunci baru tidak dikirim sebagai "Authorization: Bearer"', !/Authorization: 'Bearer ' \+ K[,}]/.test(html) && !/Authorization:\s*`Bearer \$\{[A-Za-z_]+\}`,\s*'Content-Type': 'image\/jpeg'/.test(html));
  let man = {}; try { man = JSON.parse(fs.readFileSync(path.join(AKAR, 'manifest.webmanifest'), 'utf8')); } catch (e) {}
  cek('manifest: nama "UMSA Garment", singkat "UMSA", warna ungu', man.name === 'UMSA Garment' && man.short_name === 'UMSA' && man.theme_color === '#3B0A4A', JSON.stringify(man).slice(0, 120));
  cek('sw.js: tempat simpan sendiri (umsa-halaman)', /const CACHE = 'umsa-halaman-v1'/.test(fs.readFileSync(path.join(AKAR, 'sw.js'), 'utf8')));
  const ik = [['icon-192.png', 192], ['icon-512.png', 512], ['icon-maskable-192.png', 192], ['icon-maskable-512.png', 512], ['apple-touch-icon.png', 180], ['favicon-32.png', 32]];
  cek('Ikon UMSA lengkap dengan ukuran benar', ik.every(([f, s]) => { const u = ukuran(f); return u && u[0] === s && u[1] === s; }), JSON.stringify(ik.map(([f]) => [f, ukuran(f)])));
  const logo = ukuran('logo-umsa.png');
  cek('logo-umsa.png ada (lebar 640) & ikut zip deploy', !!logo && logo[0] === 640 && /logo-umsa\.png/.test(fs.readFileSync(path.join(AKAR, 'scripts', 'buat-zip-deploy.sh'), 'utf8')));
  const srv = fs.readFileSync(path.join(AKAR, 'server-absensi', 'backend_terpadu_absensi_konveksi.js'), 'utf8');
  cek('Server absensi: kirim ke database UMSA dengan kunci UMSA, tanpa Bearer untuk kunci baru', srv.includes(URL_UMSA) && srv.includes(KUNCI_UMSA) && !srv.includes(URL_SIMPATI) && /\^eyJ\/\.test\(SUPABASE_ANON_KEY\)/.test(srv));

  // ===== Login =====
  { const r = await buka({ tamu: true, viewport: { width: 1280, height: 760 } }); const p = r.p;
    await coba('Login', async () => {
      const src = await p.evaluate(() => { const i = document.querySelector('[data-login-logo]'); return i ? i.getAttribute('src') : ''; });
      cek('Login: logo UMSA bawaan tampil (logo di Pengaturan Cetak belum diisi)', src === '/logo-umsa.png', src);
      cek('Login: tidak ada tulisan "Simpati"', (await teksSimpati(p)).length === 0, JSON.stringify(await teksSimpati(p)));
      const latar = await p.evaluate(() => getComputedStyle(document.querySelector('[data-login-logo]').closest('.min-h-screen')).backgroundImage);
      cek('Login: latar ungu UMSA', /107, 26, 130|42, 6, 54/.test(latar), latar);
      cek('Judul tab berisi UMSA Garment', /UMSA Garment/.test(await p.title()));
    });
    await r.b.close(); }

  // ===== Komputer: menu samping, warna, permintaan ke database =====
  { const r = await buka({ viewport: { width: 1366, height: 820 } }); const p = r.p;
    await coba('Komputer', async () => {
      const permintaan = [];
      p.on('request', (q) => { const u = q.url(); if (/supabase\.co/.test(u)) permintaan.push({ u, h: q.headers() }); });
      await p.reload(); await p.waitForTimeout(4500);
      cek('Semua permintaan data ke database UMSA (tidak ada ke Simpati)', permintaan.length > 0 && permintaan.every(x => x.u.includes(URL_UMSA)), JSON.stringify(permintaan.map(x => x.u.slice(0, 60)).slice(0, 3)));
      // Pustaka Supabase (2.117.3) menyalin kunci ke Authorization untuk data — diterima Supabase karena sama persis dengan apikey
      cek('Permintaan memakai kunci UMSA di apikey (Authorization kosong atau sama persis)', permintaan.length > 0 && permintaan.every(x => x.h.apikey === KUNCI_UMSA && (!x.h.authorization || x.h.authorization === 'Bearer ' + KUNCI_UMSA)), JSON.stringify(permintaan.slice(0, 2).map(x => [x.h.apikey, x.h.authorization])));
      const kepala = await p.evaluate(() => { const k = document.querySelector('[data-merek-kepala]'); const i = k && k.querySelector('img'); return k ? { bg: getComputedStyle(k).backgroundColor, garis: getComputedStyle(k).borderBottomColor, img: i ? i.getAttribute('src') : '' } : null; });
      cek('Menu samping: kepala putih + garis emas + logo UMSA', kepala && kepala.bg === 'rgb(255, 255, 255)' && kepala.garis === 'rgb(201, 160, 74)' && kepala.img === '/logo-umsa.png', JSON.stringify(kepala));
      const sisi = await p.evaluate(() => getComputedStyle(document.querySelector('[data-merek-kepala]').parentElement).backgroundImage);
      cek('Menu samping: latar ungu tua', /59, 10, 74/.test(sisi), sisi);
      const aktif = await p.evaluate(() => { const b = document.querySelector('[data-nav="dashboard"]'); return b ? getComputedStyle(b).backgroundImage : ''; });
      cek('Menu aktif: ungu', /107, 26, 130/.test(aktif), aktif);
      const biru = await p.evaluate(() => { const d = document.createElement('div'); d.className = 'bg-blue-600 text-blue-700'; document.body.appendChild(d); const s = getComputedStyle(d); const o = [s.backgroundColor, s.color]; d.remove(); return o; });
      cek('Warna "biru" aplikasi (tombol, tautan) menjadi ungu UMSA', biru[0] === 'rgb(107, 26, 130)' && biru[1] === 'rgb(90, 20, 110)', JSON.stringify(biru));
      cek('Komputer: tidak ada tulisan "Simpati"', (await teksSimpati(p)).length === 0, JSON.stringify(await teksSimpati(p)));
      await p.click('[data-nav="sales_order"]'); await p.waitForTimeout(800);
      cek('Menu Sales Order ada & terbuka', /Sales Order/.test(await p.evaluate(() => document.body.innerText)));
      const kaki = await p.evaluate(() => { const v = document.querySelector('[data-versi-menu]'); return v ? v.parentElement.innerText : ''; });
      cek('Kaki menu: "UMSA Garment ©" + versi', /UMSA Garment ©/.test(kaki), kaki);
    });
    cek('Komputer: tanpa error halaman', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
    await r.b.close(); }

  // ===== Logo dari Pengaturan Cetak tetap dipakai bila diisi =====
  { const LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const r = await buka({ data: { templates: { companyName: 'UMSA GARMENT', companyLogo: LOGO } }, viewport: { width: 1366, height: 820 } }); const p = r.p;
    await coba('Logo pengaturan', async () => {
      const src = await p.evaluate(() => { const i = document.querySelector('[data-merek-kepala] img'); return i ? i.getAttribute('src') : ''; });
      cek('Logo di Pengaturan Cetak diisi → logo itu yang tampil', src && src !== '/logo-umsa.png', src.slice(0, 30));
    });
    await r.b.close(); }

  // ===== HP =====
  { const r = await buka({ mobile: true, viewport: { width: 390, height: 844 } }); const p = r.p;
    await coba('HP', async () => {
      const src = await p.evaluate(() => { const i = document.querySelector('[data-judul-atas]'); return i ? i.getAttribute('src') : ''; });
      cek('HP: logo UMSA di bagian atas', src === '/logo-umsa.png', src);
      const bawah = await p.evaluate(() => { const n = document.querySelector('.app-bottom-nav'); return n ? [getComputedStyle(n).backgroundColor, getComputedStyle(n).borderTopColor] : []; });
      cek('HP: bilah bawah ungu tua + garis emas', bawah[0] === 'rgb(42, 6, 54)' && bawah[1] === 'rgb(201, 160, 74)', JSON.stringify(bawah));
      cek('HP: tidak ada tulisan "Simpati"', (await teksSimpati(p)).length === 0, JSON.stringify(await teksSimpati(p)));
    });
    cek('HP: tanpa error halaman', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
    await r.b.close(); }

  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus === hasil.length ? 'SEMUA LULUS' : 'ADA YANG GAGAL'}: ${lulus}/${hasil.length}`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
