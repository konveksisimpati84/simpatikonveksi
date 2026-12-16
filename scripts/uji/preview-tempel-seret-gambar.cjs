// Preview (belum dikerjakan): pasang gambar dengan 📋 Tempel (Ctrl+V setelah screenshot) atau seret & lepas (drag) di komputer,
// + daftar semua tempat gambar di aplikasi: mana yang boleh screenshot/tempel, mana yang wajib foto langsung dari kamera.
// Layar asli aplikasi + data contoh; bagian bergaris biru putus-putus = usulan yang ditempel sementara (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tempel-seret-gambar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const SO = { id: 'SO-t1', nomor: `SO-${YYMM}-0001`, tanggal: HARI_INI, deadline: '2027-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z', size: 'M', qty: 30, harga: 60000 }] }], dpMode: 'persen', dpPersen: 30, status: 'tungguDp', disetujuiAt: iso, disetujuiOleh: 'Super Admin',
  riwayat: [], isDeleted: false, _syncUpdatedAt: iso };
const DATA = { accounts: [ADMIN], salesOrders: [SO], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' }, _timestamps: { accounts: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 14) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300);
  const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  const vp = p.viewportSize(); const y = Math.max(0, r.y - pad); await foto(p, nama, { clip: { x: Math.max(0, r.x - pad), y, width: Math.min(r.w + pad * 2, vp.width), height: Math.min(r.h + pad * 2, vp.height - y) } }); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
// Kotak gambar kosong (desain) versi usulan: klik · seret · tempel
const kotakKosong = (mode) => mode === 'seret'
  ? `<div style="border:3px dashed #2563eb;background:#dbeafe;border-radius:12px;padding:26px 10px;text-align:center;color:#1d4ed8;${T}"><div style="font-size:30px">⬇️</div><div style="font-weight:900;font-size:15px">Lepaskan untuk memasang gambar</div><div style="font-size:12px;color:#1e40af">desain-sma-contoh.png</div></div>`
  : `<div style="border:2px dashed ${mode === 'aktif' ? '#2563eb' : '#cbd5e1'};background:${mode === 'aktif' ? '#eff6ff' : '#fff'};border-radius:12px;padding:16px 10px;text-align:center;${T}">
      <div style="font-size:22px">🖼️</div><div style="color:#2563eb;font-weight:800;font-size:14px">Klik untuk pilih gambar</div>
      <div style="font-size:12px;color:#64748b;margin-top:3px">atau <b>seret gambar ke sini</b> · atau <b>Ctrl+V</b> untuk tempel screenshot</div>
      <span style="display:inline-block;margin-top:8px;padding:6px 12px;border-radius:9px;background:#f1f5f9;border:1px solid #cbd5e1;font-weight:800;font-size:12.5px;color:#334155">📋 Tempel dari clipboard</span>
      ${mode === 'aktif' ? '<div style="font-size:11px;color:#1d4ed8;font-weight:800;margin-top:6px">● Kotak aktif — Ctrl+V akan masuk ke sini</div>' : ''}</div>`;

(async () => {
  const PC = { width: 1366, height: 900 };
  // 1. Input Order: kotak desain (sekarang vs usulan vs saat diseret)
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(600); await p.click('[data-io-sumber-btn="langsung"]').catch(() => {}); await p.waitForTimeout(300);
    await p.evaluate(() => { const k = [...document.querySelectorAll('[data-gambar-kotak="depan"]')].find(e => /Gambar Desain Depan/.test(e.innerText)); k.parentElement.setAttribute('data-pv-desain', ''); });
    await fotoEl(p, '[data-pv-desain]', '1a-sekarang-kotak-desain');
    const ganti = (html1, html2) => p.evaluate(([a, c]) => { const w = document.querySelector('[data-pv-desain]'); const k = w.querySelectorAll('[data-gambar-kotak]'); [a, c].forEach((h, i) => { const kotak = k[i].querySelector('.border-dashed') || k[i].lastElementChild; kotak.outerHTML = h; }); }, [html1, html2]);
    await ganti(kotakKosong('aktif'), kotakKosong('biasa')); await fotoEl(p, '[data-pv-desain]', '1b-usulan-kotak-desain');
    await p.evaluate((h) => { const w = document.querySelector('[data-pv-desain]'); const k = w.querySelectorAll('[data-gambar-kotak]')[0]; k.lastElementChild.outerHTML = h; }, kotakKosong('seret'));
    await fotoEl(p, '[data-pv-desain]', '1c-usulan-saat-diseret');
    await b.close(); }
  // 2. SO: catat pembayaran — foto bukti bayar (boleh screenshot m-banking) + peringatan foto dobel
  { const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${SO.nomor}"]`); await p.waitForTimeout(700);
    await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.click('[data-so-catat-dp]'); await p.waitForTimeout(400);
    await p.evaluate((T) => { const t = document.querySelector('[data-so-form-cek-dp="manual"] [data-foto-bayar-tambah]'); t.outerHTML = `<span style="display:inline-flex;flex-direction:column;justify-content:center;height:64px;padding:0 12px;border-radius:10px;border:2px dashed #93c5fd;background:#fff;color:#1d4ed8;font-size:12px;font-weight:800;${T}">📷 Ambil / pilih foto<span style="font-weight:600;color:#64748b;font-size:11px">atau seret · Ctrl+V tempel screenshot</span></span><span style="display:inline-flex;align-items:center;height:64px;padding:0 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;font-size:12.5px;font-weight:800;color:#334155;${T}">📋 Tempel</span>`;
      const kotak = document.querySelector('[data-so-form-cek-dp="manual"] [data-foto-bayar]'); kotak.insertAdjacentHTML('beforeend', `<div style="margin-top:8px;background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:8px 10px;font-size:12px;color:#92400e;${T}">⚠️ <b>Foto ini sudah pernah dipakai</b> untuk pembayaran SO-2612-0007 (12 Des, Rp 500.000). Pastikan ini bukti transfer yang baru. <i>(contoh peringatan — muncul hanya bila fotonya sama persis)</i></div>`); }, T);
    await fotoEl(p, '[data-so-form-cek-dp="manual"]', '2-usulan-bukti-bayar');
    await b.close(); }
  // 3. Tabel semua tempat gambar
  const B = [
    ['Input Order · Edit Order', 'Gambar desain Depan / Belakang', 'Pilih file', 'tempel', 'Desain biasanya dari WA / Canva / laptop → paling terbantu'],
    ['Sales Order (baru)', 'Gambar desain per barang', 'Pilih file', 'tempel', 'Sama seperti desain order'],
    ['Sales Order · Invoice', 'Foto bukti bayar (catat pembayaran)', 'Pilih / kamera, maks. 3', 'tempel', 'Bukti m-banking memang screenshot. + peringatan bila foto sama dipakai lagi'],
    ['Link customer (HP customer)', 'Bukti transfer DP', 'Pilih / kamera, maks. 3', 'tempel', 'Di HP tetap lewat galeri; di laptop bisa seret / tempel'],
    ['Pembelian Bahan', 'Foto nota vendor · bukti transfer bayar', 'Pilih / kamera', 'tempel', 'Nota kadang dikirim vendor lewat WA'],
    ['Biaya', 'Foto nota / struk · bukti bayar', 'Pilih / kamera', 'tempel', 'Sama'],
    ['Dana Operasional', 'Bukti transfer dana', 'Pilih / kamera', 'tempel', 'Bukti m-banking = screenshot'],
    ['Data Karyawan', 'Foto profil · foto KTP', 'Pilih file', 'tempel', 'KTP sering dikirim lewat WA'],
    ['Pengaturan · Label Maker', 'Logo kop surat · tanda tangan / stempel · logo label', 'Pilih file', 'tempel', 'File digital (PNG)'],
    ['SIJEK · Konfirmasi driver', 'Foto bukti antar / serah terima', '📷 Kamera saja (galeri ditolak)', 'kamera', 'Bukti di lokasi — tetap wajib kamera, tidak bisa tempel'],
    ['Absen selfie (belum dibuat)', 'Foto wajah saat absen', '—', 'kamera', 'Nanti wajib kamera depan langsung'],
  ];
  const baris = B.map(([m, g, s, u, k]) => `<tr><td><b>${m}</b></td><td>${g}</td><td style="color:#475569">${s}</td><td>${u === 'tempel' ? '<span class="ok">✅ Klik · Seret · 📋 Tempel</span>' : '<span class="kam">📷 Wajib kamera langsung</span>'}</td><td style="color:#475569">${k}</td></tr>`).join('');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Inter,Segoe UI,Arial,sans-serif;margin:0;padding:22px;background:#f8fafc;color:#0f172a}h2{margin:0 0 4px;font-size:20px}p{margin:0 0 14px;color:#475569;font-size:13px}
    table{border-collapse:separate;border-spacing:0;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;font-size:13px}th{background:#f1f5f9;text-align:left;padding:10px 12px;font-size:11.5px;color:#475569;text-transform:uppercase;letter-spacing:.03em}td{padding:9px 12px;border-top:1px solid #f1f5f9;vertical-align:top}
    .ok{display:inline-block;background:#dcfce7;color:#166534;border-radius:999px;padding:3px 10px;font-weight:800;white-space:nowrap}.kam{display:inline-block;background:#fee2e2;color:#991b1b;border-radius:999px;padding:3px 10px;font-weight:800;white-space:nowrap}</style></head>
    <body><h2>🖼️ Semua tempat gambar di aplikasi (11 tempat)</h2><p>Usulan: satu cara yang sama di semua kotak gambar — klik pilih file, seret &amp; lepas, atau 📋 tempel (Ctrl+V) screenshot. Kecuali bukti di lokasi: wajib kamera langsung.</p>
    <table><tr><th>Menu</th><th>Gambar</th><th>Sekarang</th><th>Usulan</th><th>Catatan</th></tr>${baris}</table></body></html>`;
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1300, height: 700 }, deviceScaleFactor: 2 }); await pg.setContent(html); await pg.waitForTimeout(300);
  await pg.screenshot({ path: `${OUT}/3-daftar-semua-gambar.jpg`, type: 'jpeg', quality: 86, fullPage: true }); await br.close(); console.log('foto 3-daftar-semua-gambar');
  console.log('selesai');
})().catch(e => { console.error(e); process.exit(1); });
