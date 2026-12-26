// Preview [UMSA] (26 Des): warna hasil cetak (invoice, kwitansi) dari biru Simpati → ungu UMSA (+ garis emas).
// Cetakan ASLI aplikasi UMSA sekarang ditangkap (data contoh), lalu warnanya ditukar di preview saja. Aplikasi tidak diubah.
// Hasil: scripts/uji/hasil/preview-warna-cetak/ + docs/preview-warna-cetak.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'preview-warna-cetak'); fs.mkdirSync(OUT, { recursive: true });
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '..', '..', 'logo-umsa.png')).toString('base64');
// Usulan peta warna: biru/navy → ungu UMSA (warna logo). Abu-abu, hijau, merah, kuning tidak diubah.
const PETA = {
  '#1e3a5f': '#4A0E5C', '#10264a': '#3B0A4A', '#0f2744': '#2A0636', '#15315e': '#3B0A4A', '#1e3a8a': '#3B0A4A', '#1e40af': '#4A0E5C',
  '#1d4ed8': '#5A146E', '#2563eb': '#6B1A82', '#3b82f6': '#8A3BA6', '#60a5fa': '#A961C2', '#93c5fd': '#C792D9', '#bfdbfe': '#DDBBE9',
  '#dbeafe': '#EEDDF4', '#eff6ff': '#F7EEF9', '#0369a1': '#6B1A82', '#0c4a6e': '#4A0E5C', '#f0f9ff': '#FBF6FC', '#e0f2fe': '#F7EEF9', '#bae6fd': '#DDBBE9',
  '#1b4f72': '#4A0E5C', '#2d5a8e': '#6B1A82', '#d0d8e6': '#EEDDF4',
};
const ungu = (h) => h.replace(/#[0-9a-fA-F]{6}\b/g, (m) => PETA[m.toLowerCase()] || m);
const emas = (h) => ungu(h).replace(/border-bottom:3px solid #4A0E5C/g, 'border-bottom:3px solid #C9A04A').replace(/border-bottom:3px solid #3B0A4A/g, 'border-bottom:3px solid #C9A04A');
const iso = new Date().toISOString();
const inv = { id: 'INV-2612-0007', date: '2026-12-20', customer: 'Sekolah Contoh A', clientId: 'C1', status: 'Lunas', dueDate: '2027-01-05', _syncUpdatedAt: iso,
  invoiceItems: [{ productionType: 'Kemeja PDH', sizes: [{ size: 'S-L', qty: 80, pricePerPcs: 115000 }, { size: 'XL-XXL', qty: 40, pricePerPcs: 125000 }] }, { productionType: 'Celana Bahan', sizes: [{ size: 'Semua', qty: 120, pricePerPcs: 98000 }] }],
  payments: [{ id: 'PAY-1', date: '2026-12-22', amount: 25960000, method: 'Transfer', note: 'Pelunasan', cek: { status: 'setuju' } }] };
const DATA = { invoices: [inv], clients: [{ id: 'C1', name: 'Sekolah Contoh A', address: 'Jl. Contoh No. 1' }],
  templates: { companyName: 'UMSA GARMENT', companyLogo: LOGO, companyAddress: 'Alamat UMSA Garment (contoh)', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111 222', paymentBank1Name: 'UMSA Garment' } };
const tangkap = (p) => p.evaluate(() => { window.__cetak = []; window.open = () => ({ document: { open() {}, write(h) { window.__cetak.push(h); }, close() {} }, focus() {}, print() {}, close() {}, addEventListener() {} }); });
const ambil = (p) => p.evaluate(() => { const h = (window.__cetak || []).join(''); window.__cetak = []; return h; });

(async () => {
  const r = await buka({ data: DATA }); const p = r.p;
  await p.click('[data-nav="invoice"]'); await p.waitForTimeout(900); await tangkap(p);
  await p.click('[data-inv-cetak="INV-2612-0007"]'); await p.waitForTimeout(500); const hInv = await ambil(p);
  await p.click('button[title="Cetak Kwitansi Pelunasan"]'); await p.waitForTimeout(500); const hKw = await ambil(p);
  if (r.errs.length) console.log('galat', r.errs.slice(0, 2)); await r.b.close();
  if (!hInv || !hKw) { console.log('cetakan tidak tertangkap', hInv.length, hKw.length); process.exit(1); }

  const b = await chromium.launch();
  const foto = async (html, nama, w, h) => {
    const q = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await q.setContent(html.replace(/window\.print\(\)/g, '0').replace(/<script[\s\S]*?<\/script>/g, ''), { waitUntil: 'load' }); await q.waitForTimeout(300);
    await q.screenshot({ path: path.join(OUT, nama + '.png'), fullPage: false }); await q.close();
  };
  await foto(hInv, 'invoice-sekarang', 800, 1000); await foto(emas(hInv), 'invoice-usulan', 800, 1000);
  await foto(hKw, 'kwitansi-sekarang', 800, 560); await foto(emas(hKw), 'kwitansi-usulan', 800, 560);

  const q = await b.newPage({ viewport: { width: 1320, height: 800 } });
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f + '.png')).toString('base64');
  const kol = (f, t, warna) => `<div style="background:#fff;border-radius:12px;padding:10px;box-shadow:0 2px 8px rgba(0,0,0,.12)"><div style="font-weight:800;margin:0 4px 8px;font-size:16px;color:${warna}">${t}</div><img src="${img(f)}" style="width:100%;display:block;border:1px solid #e5e7eb;border-radius:6px"></div>`;
  const PAL = [['#4A0E5C', 'Ungu tua — judul, garis, kepala tabel'], ['#6B1A82', 'Ungu — tautan, tanda'], ['#F7EEF9', 'Ungu muda — latar kotak'], ['#C9A04A', 'Emas — garis bawah kop']];
  await q.setContent(`<body style="margin:0;background:#F7EEF9;font-family:Inter,system-ui,sans-serif;padding:18px;width:1284px">
  <div style="background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;border-radius:14px;padding:14px 18px;border-bottom:4px solid #C9A04A;margin-bottom:14px"><div style="font-size:22px;font-weight:800">[UMSA] PREVIEW — Warna hasil cetak: biru → ungu UMSA</div><div style="color:#F2D98B">Kiri = cetakan UMSA sekarang (masih biru Simpati). Kanan = usulan. Data contoh. Aplikasi belum diubah.</div></div>
  <div style="display:flex;gap:10px;margin-bottom:14px">${PAL.map(([c, t]) => `<div style="flex:1;background:#fff;border-radius:10px;padding:8px 10px;display:flex;gap:8px;align-items:center;font-size:13px"><span style="width:26px;height:26px;border-radius:6px;background:${c};border:1px solid #ddd;flex:none"></span><span><b>${c}</b><br>${t}</span></div>`).join('')}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${kol('invoice-sekarang', '① Invoice — SEKARANG (biru)', '#1e3a5f')}${kol('invoice-usulan', '① Invoice — USULAN (ungu + garis emas)', '#4A0E5C')}
  ${kol('kwitansi-sekarang', '② Kwitansi — SEKARANG (biru)', '#1e3a5f')}${kol('kwitansi-usulan', '② Kwitansi — USULAN (ungu + garis emas)', '#4A0E5C')}</div></body>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'preview-warna-cetak.jpg'), type: 'jpeg', quality: 82, fullPage: true });
  await b.close(); console.log('selesai');
})();
