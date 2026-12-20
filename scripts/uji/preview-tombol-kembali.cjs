// Preview (20 Des): halaman yang "buntu" (tanpa tombol kembali) bila aplikasi dipasang di layar utama iPad/iPhone,
// dan usulan perbaikannya. Aplikasi & kode TIDAK diubah: tampilan usulan ditempel ke layar aplikasi asli
// (v2026.12.20-2) dengan data contoh — garis biru putus-putus + label BARU; masalah sekarang diberi label merah.
// Hasil: scripts/uji/hasil/preview-tombol-kembali/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tombol-kembali'); fs.mkdirSync(OUT, { recursive: true });
const IPAD = { mobile: true, viewport: { width: 1180, height: 820 }, dpr: 2 };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 };
const tahan = () => { window.open = () => ({}); };
const now = new Date().toISOString();
const it = (id, name, qty, unit, price) => ({ id, name, qty, unit, price });
const purchaseNotes = [
  { id: 'PN-A', date: '2026-12-03', vendor: 'Toko Kain Contoh', items: [it('a', 'Kain Drill Navy', 60, 'Meter', 32000)], payments: [{ id: 'p1', date: '2026-12-05', amount: 1000000, method: 'Transfer' }], method: 'Transfer', _syncUpdatedAt: now },
  { id: 'PN-B', date: '2026-12-12', vendor: 'Toko Kain Contoh', items: [it('b', 'Kain Toyobo Abu', 35, 'Meter', 26000)], payments: [], method: 'Transfer', _syncUpdatedAt: now },
];

// Label merah "SEKARANG" & catatan
const labelMasalah = (p, judul, isi, posisi = 'atas') => p.evaluate(({ judul, isi, posisi }) => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:50%;transform:translateX(-50%);${posisi === 'atas' ? 'top:14px' : 'bottom:18px'};z-index:99999;max-width:92vw;background:#b91c1c;color:#fff;border-radius:14px;padding:12px 18px;font:600 14px/1.45 Inter,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);text-align:center`;
  d.innerHTML = `<div style="font-weight:900;font-size:15.5px;margin-bottom:2px">❌ ${judul}</div>${isi}`; document.body.appendChild(d);
}, { judul, isi, posisi });
const catatanBaru = (p, isi, posisi = 'bawah') => p.evaluate(({ isi, posisi }) => {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:16px;right:16px;margin:0 auto;${posisi === "atas" ? "top:84px" : "bottom:18px"};z-index:99999;max-width:900px;background:#1e3a8a;color:#fff;border-radius:14px;padding:11px 18px;font:600 13.5px/1.45 Inter,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);text-align:center`;
  d.innerHTML = isi; document.body.appendChild(d);
}, { isi, posisi });

// Bar atas usulan (dipakai jendela Katalog-dalam-aplikasi & jendela cetak)
const BAR = (judul, kanan) => `<div data-bar-kembali style="position:relative;display:flex;align-items:center;gap:12px;background:#fff;border-bottom:1px solid #e5e7eb;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top));font-family:Inter,Arial,sans-serif;outline:2.5px dashed #3b82f6;outline-offset:-4px">
  <span style="position:absolute;top:4px;right:14px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em">BARU</span>
  <span style="display:inline-flex;align-items:center;gap:6px;background:#2563eb;color:#fff;border-radius:12px;padding:11px 18px;font-size:15px;font-weight:900;white-space:nowrap">‹ Kembali ke aplikasi</span>
  <b style="flex:1;min-width:0;font-size:14.5px;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${judul}</b>
  ${kanan || ''}
</div>`;

(async () => {
  const c = await siapkanContoh();
  const DATA = { katalog: c.katalog, employees: c.employees, purchaseNotes, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' } };
  const errs = [];

  // 1. SEKARANG: "👁 Lihat sebagai customer" → katalog memenuhi layar aplikasi, tidak ada jalan kembali
  { const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: tahan, ...IPAD });
    await labelMasalah(r.p, 'SEKARANG: tidak ada tombol kembali', 'Dibuka dari Katalog › "👁 Lihat sebagai customer". Di aplikasi iPad/iPhone halaman ini menutupi aplikasi → harus menutup aplikasi.');
    await r.p.screenshot({ path: OUT + '/1-sekarang-katalog-buntu.png' }); errs.push(...r.errs); await r.b.close(); }

  // 2. USULAN A: halaman link milik aplikasi dibuka di dalam aplikasi, dengan bar "‹ Kembali ke aplikasi"
  { const r = await buka({ data: DATA, storage: c.storage, ...IPAD }); const p = r.p;
    await p.addScriptTag({ content: HELP });
    await p.evaluate(() => __menu('Katalog').click()); await p.waitForTimeout(1500);
    await p.evaluate((bar) => {
      const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#fff;display:flex;flex-direction:column';
      d.innerHTML = bar + '<iframe src="/katalog" style="flex:1;border:0;width:100%"></iframe>'; document.body.appendChild(d);
    }, BAR('Katalog — tampilan customer', '<span style="display:inline-flex;gap:6px;background:#16a34a;color:#fff;border-radius:10px;padding:9px 14px;font:800 13px Inter,sans-serif">🟢 Bagikan ke WA</span>'));
    await p.waitForTimeout(3500);
    await catatanBaru(p, '<b>USULAN A</b> — halaman link (katalog, tagihan, nota vendor, biaya, slip gaji, tracking) dibuka <u>di dalam aplikasi</u>.<br>Tekan <b>‹ Kembali ke aplikasi</b> → langsung kembali ke menu tadi, tanpa menutup aplikasi.');
    await p.screenshot({ path: OUT + '/2-usulan-katalog-dalam-aplikasi.png' }); errs.push(...r.errs); await r.b.close(); }

  // 3. SEKARANG & USULAN B: jendela cetak (contoh: Pembelian Bahan › Rekap Vendor › Cetak)
  { const r = await buka({ data: DATA, ...IPAD }); const p = r.p;
    await p.addScriptTag({ content: HELP });
    await p.evaluate(() => __menu('Pembelian Bahan').click()); await p.waitForTimeout(1200);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(600);
    p.on('dialog', d => d.accept());
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rekap-cetak]')]);
    await pop.waitForLoadState().catch(() => {}); await pop.waitForTimeout(500);
    let html = await pop.content(); await pop.close();
    html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    const halaman = await r.b.newPage({ viewport: IPAD.viewport, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await halaman.setContent(html); await halaman.waitForTimeout(400);
    await labelMasalah(halaman, 'SEKARANG: jendela cetak tanpa tombol kembali', 'Semua tombol 🖨 Cetak / PDF membuka halaman seperti ini. Sesudah mencetak / batal, tidak ada jalan kembali ke aplikasi.', 'bawah');
    await halaman.screenshot({ path: OUT + '/3-sekarang-jendela-cetak.png' });
    await halaman.setContent(html); await halaman.waitForTimeout(300);
    await halaman.evaluate((bar) => {
      const d = document.createElement('div'); d.style.cssText = 'position:sticky;top:0;z-index:9999'; d.innerHTML = bar; document.body.insertBefore(d, document.body.firstChild);
    }, BAR('Rekap Tagihan — Toko Kain Contoh', '<span style="display:inline-flex;gap:6px;background:#0f172a;color:#fff;border-radius:10px;padding:10px 16px;font:800 13.5px Inter,sans-serif;white-space:nowrap">🖨 Cetak / Simpan PDF</span>'));
    await catatanBaru(halaman, '<b>USULAN B</b> — bar ini ada di <u>semua</u> jendela cetak (nota, invoice, kwitansi, surat jalan, SPK, stiker, label, laporan, slip, struk).<br>Bar <b>tidak ikut tercetak</b> di kertas / PDF.');
    await halaman.screenshot({ path: OUT + '/4-usulan-jendela-cetak.png' });
    await halaman.close(); errs.push(...r.errs); await r.b.close(); }

  // 4. Jaring pengaman di halaman link (HP): tombol kecil hanya muncul bila dibuka di aplikasi terpasang
  { const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: tahan, ...HP }); const p = r.p;
    await p.evaluate(() => {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:12px;bottom:18px;z-index:99998;outline:2.5px dashed #3b82f6;outline-offset:4px;border-radius:999px';
      d.innerHTML = '<span style="position:absolute;top:-22px;left:0;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em">BARU</span><span style="display:inline-flex;align-items:center;gap:6px;background:rgba(15,23,42,.88);color:#fff;border-radius:999px;padding:11px 16px;font:800 14px Inter,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.3)">‹ Ke aplikasi</span>';
      document.body.appendChild(d);
    });
    await catatanBaru(p, '<b>USULAN C (jaring pengaman)</b><br>Tombol <b>‹ Ke aplikasi</b> hanya muncul bila halaman link terbuka di aplikasi terpasang. <u>Customer yang membuka dari WA / browser tidak melihatnya.</u>', 'atas');
    await p.screenshot({ path: OUT + '/5-usulan-jaring-pengaman-hp.png' }); errs.push(...r.errs); await r.b.close(); }

  // 5. Unduh QR / PDF: tombol berubah jadi "Simpan / Bagikan" (lembar bagikan iPad/iPhone, bukan buka layar penuh)
  { const r = await buka({ data: DATA, storage: c.storage, ...IPAD }); const p = r.p;
    await p.addScriptTag({ content: HELP });
    await p.evaluate(() => __menu('Katalog').click()); await p.waitForTimeout(1500);
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }); await p.waitForTimeout(400);
    await p.evaluate(() => {
      const a = document.querySelector('[data-katalog-qr-unduh]');
      const s = document.createElement('span'); s.style.cssText = 'position:relative;display:block;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:10px';
      s.innerHTML = __st.tag.replace('top:-11px;left:12px', 'top:-12px;right:6px') + '<span style="display:block;background:#2563eb;color:#fff;border-radius:8px;padding:8px;font:800 14px Inter,sans-serif;text-align:center">📤 Simpan / Bagikan</span>';
      a.replaceWith(s);
    });
    await catatanBaru(p, '<b>USULAN D</b> — di iPad/iPhone, <b>⬇ Unduh QR</b> dan <b>PDF</b> (nota driver, label, backup) membuka lembar <b>Bagikan</b> bawaan:<br>Simpan ke Foto / File / kirim WA, lalu otomatis kembali ke aplikasi. Tidak lagi membuka gambar layar penuh tanpa tombol kembali.');
    await p.screenshot({ path: OUT + '/6-usulan-unduh-qr-bagikan.png' }); errs.push(...r.errs); await r.b.close(); }

  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
