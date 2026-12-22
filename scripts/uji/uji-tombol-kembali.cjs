// Uji: tombol kembali di aplikasi terpasang (iPad/iPhone "Tambahkan ke Layar Utama").
// A. link milik aplikasi dibuka di lapisan dalam aplikasi + "‹ Kembali ke aplikasi" · B. bar kembali di jendela cetak
// C. "‹ Ke aplikasi" di halaman link yang terbuka penuh · D. unduhan lewat lembar Bagikan (iPad/iPhone)
// Di browser biasa semuanya tetap seperti sebelumnya. Gagal di v2026.12.20-2 (belum ada), lulus mulai v2026.12.20-3.
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const now = new Date().toISOString();
const it = (id, name, qty, unit, price) => ({ id, name, qty, unit, price });
const purchaseNotes = [
  { id: 'PN-A', date: '2026-12-03', vendor: 'Toko Kain Contoh', items: [it('a', 'Kain Drill Navy', 60, 'Meter', 32000)], payments: [], method: 'Transfer', _syncUpdatedAt: now },
];
// Meniru aplikasi terpasang (display-mode: standalone); ios: juga iPad + lembar Bagikan (dicatat, tidak sungguhan)
const terpasang = (ios) => {
  const asli = window.matchMedia.bind(window);
  window.matchMedia = (q) => /display-mode:\s*standalone/.test(q) ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } : asli(q);
  if (ios) {
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
    window.__dibagikan = []; window.__tolakBagikan = false;
    navigator.share = async (d) => {
      if (window.__tolakBagikan) { window.__tolakBagikan = false; const e = new Error('perlu ketukan'); e.name = 'NotAllowedError'; throw e; }
      const f = d.files && d.files[0]; window.__dibagikan.push({ nama: f && f.name, tipe: f && f.type, ukuran: f && f.size });
    };
    navigator.canShare = () => true;
  }
};
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 } };
const keMenu = (p, label) => p.evaluate((l) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const klikTeks = (p, teks) => p.evaluate((t) => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === t).click(), teks);
const terlihat = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; }, sel);

(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, purchaseNotes, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errsSemua = [];

  // ===== A. Aplikasi terpasang: "👁 Lihat sebagai customer" dibuka di dalam aplikasi =====
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, init: terpasang, ...IPAD });
    const halamanBaru = []; p.context().on('page', (x) => halamanBaru.push(x));
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    await klikTeks(p, '👁 Lihat sebagai customer'); await p.waitForTimeout(400);
    const ada = await p.locator('[data-lapis-halaman]').count();
    cek('A: katalog terbuka di lapisan dalam aplikasi (bukan halaman baru)', ada === 1 && halamanBaru.length === 0, `lapisan ${ada}, halaman baru ${halamanBaru.length}`);
    if (!ada) { await b.close(); console.log(`\nGAGAL: ${hasil.filter(x => !x).length} dari ${hasil.length} cek`); process.exit(1); }
    const info = await p.evaluate(() => ({ src: document.querySelector('[data-lapis-bingkai]').getAttribute('src'), judul: document.querySelector('[data-lapis-halaman] b').textContent, kembali: document.querySelector('[data-lapis-kembali]').textContent, of: document.documentElement.style.overflow }));
    cek('A: bar berisi "‹ Kembali ke aplikasi" + judul katalog', info.kembali === '‹ Kembali ke aplikasi' && info.judul === 'Katalog — tampilan customer', JSON.stringify(info));
    cek('A: bingkai memuat /katalog', /\/katalog$/.test(info.src), info.src);
    const fr = p.frames().find(f => /\/katalog$/.test(f.url()));
    await fr.waitForSelector('[data-katalog-kat]', { timeout: 15000 }).catch(() => {});
    const isiFrame = await fr.evaluate(() => ({ kat: document.querySelectorAll('[data-katalog-kat]').length, keApp: document.querySelectorAll('[data-ke-aplikasi]').length }));
    cek('A: katalog customer tampil di dalam lapisan', isiFrame.kat > 0, JSON.stringify(isiFrame));
    cek('C: tombol "‹ Ke aplikasi" TIDAK dobel di dalam lapisan', isiFrame.keApp === 0, JSON.stringify(isiFrame));
    cek('A: halaman aplikasi di belakang tidak ikut tergulir', info.of === 'hidden', info.of);
    // Bagikan ke WA dari bar → keluar ke WhatsApp seperti biasa
    const minta = []; p.context().on('request', r => minta.push(decodeURIComponent(r.url())));
    const [wa] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('[data-lapis-wa]')]);
    await p.waitForTimeout(600);
    cek('A: "Bagikan ke WA" membuka WhatsApp berisi link katalog', !!wa && minta.some(u => /api\.whatsapp\.com\/send\?text=.*\/katalog/.test(u)), minta.slice(-3).join(' | '));
    if (wa) await wa.close().catch(() => {});
    await p.click('[data-lapis-kembali]'); await p.waitForTimeout(400);
    const sesudah = await p.evaluate(() => ({ lapis: document.querySelectorAll('[data-lapis-halaman]').length, judul: !!document.querySelector('[data-katalog-unduh-qr]'), of: document.documentElement.style.overflow }));
    cek('A: "‹ Kembali ke aplikasi" menutup lapisan, kembali ke menu Katalog', sesudah.lapis === 0 && sesudah.judul && sesudah.of === '', JSON.stringify(sesudah));
    // Tombol kembali HP (riwayat) juga menutup lapisan
    await klikTeks(p, '👁 Lihat sebagai customer'); await p.waitForTimeout(300);
    await p.evaluate(() => history.back()); await p.waitForTimeout(500);
    cek('A: tombol kembali HP/riwayat menutup lapisan', await p.locator('[data-lapis-halaman]').count() === 0);
    // Link milik aplikasi dengan target _blank (mis. "👁 Lihat halaman" Biaya / nota vendor / Lihat tagihan / Link Customer)
    await p.evaluate(() => { const a = document.createElement('a'); a.href = '/#biaya=contoh'; a.target = '_blank'; a.id = 'uji-a'; a.textContent = 'Lihat halaman'; document.body.appendChild(a); const w = document.createElement('a'); w.href = 'https://api.whatsapp.com/send?text=halo'; w.target = '_blank'; w.id = 'uji-wa'; w.textContent = 'WA'; document.body.appendChild(w); });
    await p.click('#uji-a'); await p.waitForTimeout(400);
    const j2 = await p.evaluate(() => { const l = document.querySelector('[data-lapis-halaman]'); return l ? { judul: l.querySelector('b').textContent, src: l.querySelector('iframe').getAttribute('src') } : null; });
    cek('A: link "Lihat halaman" (target baru) dibuka di lapisan dalam aplikasi', !!j2 && j2.judul === 'Biaya — tampilan link' && /#biaya=contoh$/.test(j2.src), JSON.stringify(j2));
    await p.click('[data-lapis-kembali]'); await p.waitForTimeout(300);
    minta.length = 0;
    const [wa2] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), p.click('#uji-wa')]);
    await p.waitForTimeout(600);
    cek('A: link WhatsApp tetap keluar ke WhatsApp (tidak ditahan)', !!wa2 && minta.some(u => /api\.whatsapp\.com\/send\?text=halo/.test(u)) && await p.locator('[data-lapis-halaman]').count() === 0, minta.join(' | '));
    if (wa2) await wa2.close().catch(() => {});

    // ===== B. Jendela cetak: bar kembali =====
    await keMenu(p, 'Pembelian Bahan'); await p.waitForTimeout(1200);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(600);
    p.on('dialog', d => d.accept());
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rekap-cetak]')]);
    await pop.waitForSelector('[data-cetak-bar-kembali]', { timeout: 5000 }).catch(() => {});
    const bar = await pop.evaluate(() => { const b = document.querySelector('[data-cetak-bar-kembali]'); return b ? { jml: document.querySelectorAll('[data-cetak-bar-kembali]').length, teks: b.innerText, isi: /REKAP TAGIHAN/.test(document.body.innerText) } : null; });
    cek('B: jendela cetak punya bar "‹ Kembali ke aplikasi" + "🖨 Cetak / Simpan PDF"', !!bar && bar.jml === 1 && /Kembali ke aplikasi/.test(bar.teks) && /Cetak \/ Simpan PDF/.test(bar.teks), JSON.stringify(bar));
    cek('B: isi cetakan tetap utuh', !!bar && bar.isi);
    await pop.emulateMedia({ media: 'print' });
    const cetakan = await pop.evaluate(() => ({ bar: getComputedStyle(document.querySelector('[data-cetak-bar-kembali]')).display, pad: getComputedStyle(document.documentElement).paddingTop }));
    cek('B: bar TIDAK ikut tercetak (kertas / PDF)', cetakan.bar === 'none' && cetakan.pad === '0px', JSON.stringify(cetakan));
    await pop.emulateMedia({ media: 'screen' });
    const tutup = pop.waitForEvent('close', { timeout: 5000 }).then(() => true).catch(() => false);
    await pop.click('[data-cetak-kembali]').catch(() => {}); // jendela bisa sudah tertutup sebelum klik selesai (= berhasil)
    cek('B: "‹ Kembali ke aplikasi" menutup jendela cetak', await tutup);
    // Cetakan yang menulis "Memuat…" dulu lalu isi akhir (jendela disiapkan saat tombol ditekan)
    const [pop2] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => {
      const w = window.open('', '_blank'); w.document.open(); w.document.write('<p>Memeriksa data terbaru…</p>');
      setTimeout(() => { w.document.open(); w.document.write('<!DOCTYPE html><html><head><title>Uji Struk</title><style>@page{size:80mm auto}body{width:72mm}</style></head><body><div class="receipt">Isi struk</div></body></html>'); w.document.close(); }, 300);
    })]);
    await pop2.waitForTimeout(1500);
    const b2 = await pop2.evaluate(() => ({ jml: document.querySelectorAll('[data-cetak-bar-kembali]').length, judul: (document.querySelector('[data-cetak-bar-kembali] b') || {}).textContent, isi: document.body.innerText.includes('Isi struk'), tinggi: document.body.scrollHeight }));
    cek('B: cetakan bertahap (memuat → isi) tetap dapat 1 bar, judul dari dokumen', b2.jml === 1 && b2.judul === 'Uji Struk' && b2.isi, JSON.stringify(b2));
    const tinggiTanpaBar = await pop2.evaluate(() => { const b = document.querySelector('[data-cetak-bar-kembali]'); b.style.display = 'none'; const h = document.body.scrollHeight; b.style.display = ''; return h; });
    cek('B: bar tidak menambah tinggi struk thermal (ukuran kertas struk tetap)', tinggiTanpaBar === b2.tinggi, `${tinggiTanpaBar} vs ${b2.tinggi}`);
    await pop2.close();
    errsSemua.push(...errs); await b.close(); }

  // ===== Browser biasa: tetap seperti sebelumnya =====
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, ...IPAD });
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    const minta = []; p.context().on('request', r => minta.push(r.url()));
    const [pop] = await Promise.all([p.context().waitForEvent('page', { timeout: 5000 }).catch(() => null), klikTeks(p, '👁 Lihat sebagai customer')]);
    await p.waitForTimeout(800);
    cek('Browser biasa: "Lihat sebagai customer" tetap membuka tab baru (tanpa lapisan)', !!pop && minta.some(u => /\/katalog$/.test(u)) && await p.locator('[data-lapis-halaman]').count() === 0, minta.slice(-3).join(' | '));
    if (pop) await pop.close();
    await p.click('[data-katalog-unduh-qr]');
    await p.waitForSelector('[data-katalog-qr-unduh]', { timeout: 10000 });
    cek('Browser biasa: tombol QR tetap "⬇ Unduh QR"', (await p.textContent('[data-katalog-qr-unduh]')).trim() === '⬇ Unduh QR');
    await p.evaluate(() => [...document.querySelectorAll('[data-katalog-qr] button')].find(e => e.innerText.trim() === '×').click());
    await keMenu(p, 'Pembelian Bahan'); await p.waitForTimeout(1200);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(600);
    p.on('dialog', d => d.accept());
    const [pc] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rekap-cetak]')]);
    await pc.waitForTimeout(1500);
    cek('Browser biasa: jendela cetak tanpa bar (sama seperti sebelumnya)', await pc.locator('[data-cetak-bar-kembali]').count() === 0 && /REKAP TAGIHAN/.test(await pc.content()));
    await pc.close();
    errsSemua.push(...errs); await b.close(); }

  // ===== C. Halaman link yang terbuka penuh di aplikasi terpasang =====
  { const { b, p, errs } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: terpasang, mobile: true, viewport: { width: 390, height: 844 } });
    cek('C: katalog terbuka penuh di aplikasi terpasang → ada tombol "‹ Ke aplikasi"', await terlihat(p, '[data-ke-aplikasi]') && (await p.textContent('[data-ke-aplikasi]')) === '‹ Ke aplikasi');
    await p.click('[data-ke-aplikasi]'); await p.waitForTimeout(1500);
    cek('C: "‹ Ke aplikasi" membuka aplikasi (halaman utama)', new URL(p.url()).pathname === '/', p.url());
    errsSemua.push(...errs); await b.close(); }
  { const { b, p, errs } = await buka({ tamu: true, hash: '#biaya=contoh-tidak-ada', data: DATA, init: terpasang, mobile: true, viewport: { width: 390, height: 844 } });
    cek('C: halaman link (#biaya=) di aplikasi terpasang → ada tombol "‹ Ke aplikasi"', await p.locator('[data-ke-aplikasi]').count() === 1);
    errsSemua.push(...errs); await b.close(); }
  { const { b, p, errs } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, mobile: true, viewport: { width: 390, height: 844 } });
    cek('C: customer di browser (WA / Safari) TIDAK melihat tombol "‹ Ke aplikasi"', await p.locator('[data-ke-aplikasi]').count() === 0);
    errsSemua.push(...errs); await b.close(); }
  { const { b, p, errs } = await buka({ data: DATA, init: terpasang, ...IPAD });
    cek('C: halaman aplikasi biasa (bukan link) tanpa tombol "‹ Ke aplikasi"', await p.locator('[data-ke-aplikasi]').count() === 0);
    errsSemua.push(...errs); await b.close(); }

  // ===== D. iPad/iPhone terpasang: unduhan lewat lembar Bagikan =====
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, init: `(${terpasang.toString()})(true)`, ...IPAD });
    const unduhan = []; p.on('download', d => unduhan.push(d.suggestedFilename()));
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-unduh]', { timeout: 10000 }); await p.waitForTimeout(300);
    cek('D: tombol QR menjadi "📤 Simpan / Bagikan"', (await p.textContent('[data-katalog-qr-unduh]')).trim() === '📤 Simpan / Bagikan');
    await p.click('[data-katalog-qr-unduh]'); await p.waitForTimeout(500);
    let dib = await p.evaluate(() => window.__dibagikan);
    cek('D: QR dikirim ke lembar Bagikan sebagai gambar PNG (bukan layar penuh)', dib.length === 1 && dib[0].nama === 'qr-katalog.png' && dib[0].tipe === 'image/png' && dib[0].ukuran > 2000 && unduhan.length === 0 && p.context().pages().length === 1, JSON.stringify({ dib, unduhan }));
    // Ketukan kedaluwarsa (mis. menunggu berkas dibuat): muncul tombol "📤 Simpan / Bagikan"
    await p.evaluate(() => { window.__tolakBagikan = true; });
    await p.click('[data-katalog-qr-unduh]'); await p.waitForTimeout(400);
    cek('D: bila lembar Bagikan perlu ketukan ulang → muncul panel "📤 Simpan / Bagikan"', await p.locator('[data-panel-bagikan-berkas]').count() === 1);
    await p.click('[data-panel-bagikan]'); await p.waitForTimeout(300);
    dib = await p.evaluate(() => window.__dibagikan);
    cek('D: ketuk panel → berkas dibagikan, panel tertutup', dib.length === 2 && await p.locator('[data-panel-bagikan-berkas]').count() === 0, JSON.stringify(dib));
    // Berkas lain (backup data, PDF slip/nota) yang diunduh lewat link berkas
    await p.evaluate(() => { const blob = new Blob(['{"uji":1}'], { type: 'application/json' }); const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = 'backup-simpati-uji.json'; document.body.appendChild(a); a.click(); a.remove(); });
    await p.waitForTimeout(400);
    dib = await p.evaluate(() => window.__dibagikan);
    cek('D: unduhan berkas (backup / PDF) juga lewat lembar Bagikan', dib.length === 3 && dib[2].nama === 'backup-simpati-uji.json' && unduhan.length === 0, JSON.stringify({ dib, unduhan }));
    errsSemua.push(...errs); await b.close(); }
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, init: terpasang, ...IPAD }); // terpasang, bukan iPad/iPhone (mis. Android)
    await keMenu(p, 'Katalog'); await p.waitForTimeout(1200);
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-unduh]', { timeout: 10000 }); await p.waitForTimeout(300);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.click('[data-katalog-qr-unduh]')]);
    cek('D: selain iPad/iPhone, Unduh QR tetap mengunduh biasa', !!dl && dl.suggestedFilename() === 'qr-katalog.png', dl && dl.suggestedFilename());
    errsSemua.push(...errs); await b.close(); }

  const err = errsSemua.filter(e => !/Failed to load resource|net::ERR|favicon/i.test(e));
  cek('Tanpa error halaman', err.length === 0, err.slice(0, 3).join(' | '));
  const gagal = hasil.filter(x => !x).length;
  console.log(gagal ? `\nGAGAL: ${gagal} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(gagal ? 1 : 0);
})();
