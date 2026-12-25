// Preview [UMSA] (25 Des): Price List harga dari invoice Simpati disalin sebagai REFERENSI (bukan invoice).
// Aplikasi UMSA asli + data contoh; tombol tab & keterangan baru ditempel (garis merah). Aplikasi tidak diubah.
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'preview-salin-pricelist'); fs.mkdirSync(OUT, { recursive: true });
const MERAH = 'outline:3px dashed #dc2626;outline-offset:3px';
const inv = (id, date, customer, jenis) => ({ id, date, customer, status: 'Lunas', invoiceItems: jenis.map(([pt, sz]) => ({ productionType: pt, sizes: sz.map(([size, qty, pricePerPcs]) => ({ size, qty, pricePerPcs })) })) });
const DATA = { templates: { companyName: 'UMSA GARMENT' }, invoices: [
  inv('I1', '2026-12-10', 'Sekolah Contoh A', [['Kemeja PDH', [['S-L', 80, 115000], ['XL-XXL', 40, 125000]]], ['Celana Bahan', [['Semua', 120, 98000]]]]),
  inv('I2', '2026-11-22', 'Kampus Contoh', [['Jas Almamater', [['S-XL', 250, 215000]]], ['Toga', [['Semua', 400, 135000]]]]),
  inv('I3', '2026-10-05', 'Klien Contoh C', [['Polo Shirt', [['S-XL', 80, 82000], ['XXL', 10, 90000]]]]),
  inv('I4', '2026-09-14', 'Instansi Contoh', [['Kemeja PDL', [['Semua', 60, 165000]]]]),
] };
(async () => {
  const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: 1250 } }); const p = r.p;
  await p.click('[data-nav="invoice"]'); await p.waitForTimeout(1000);
  await p.click('[data-inv-tab="pricelist"]'); await p.waitForTimeout(900);
  await p.evaluate((MERAH) => {
    const isi = document.querySelector('[data-pl-cari]'); if (!isi) return;
    const kartu = isi.closest('.rounded-xl, .rounded-2xl, [class*="rounded"]').parentElement.closest('[class*="rounded"]') || isi.parentElement;
    const atas = document.createElement('div'); atas.setAttribute('style', 'margin-bottom:14px;' + MERAH + ';border-radius:12px;padding:10px');
    atas.innerHTML = '<div style="display:flex;gap:6px;background:#F7EEF9;padding:4px;border-radius:10px;width:max-content">'
      + '<div style="padding:8px 14px;border-radius:8px;font-weight:800;font-size:14px;color:#5A146E">🏷️ Harga UMSA <span style="font-weight:600;color:#9ca3af">(0 invoice)</span></div>'
      + '<div style="padding:8px 14px;border-radius:8px;font-weight:800;font-size:14px;background:#fff;color:#3B0A4A;box-shadow:0 1px 3px rgba(0,0,0,.12)">📥 Harga Simpati <span style="font-weight:600;color:#8A3BA6">(referensi)</span></div></div>'
      + '<div style="margin-top:10px;background:#FBF6FC;border:1px solid #EEDDF4;border-radius:10px;padding:9px 12px;font-size:13px;color:#3B0A4A;line-height:1.5">📥 <b>Disalin dari Simpati · 25 Des 2026</b> — harga terakhir per customer, jenis &amp; ukuran dari invoice Simpati. <b>Hanya untuk dilihat / acuan harga</b>: tidak masuk invoice, piutang, Laporan Keuangan maupun Buku Kas UMSA. '
      + '<span style="color:#8A3BA6;font-weight:700;text-decoration:underline">🔄 Salin ulang (perbarui)</span></div>';
    const tujuan = document.querySelector('[data-pl-cetak]')?.closest('div[class*="flex"]')?.parentElement || isi.parentElement;
    tujuan.parentElement.insertBefore(atas, tujuan);
  }, MERAH);
  const c = await p.$$('[data-pl-cust]'); if (c[0]) { await c[0].click(); await p.waitForTimeout(500); }
  const y = await p.evaluate(() => { const t = document.querySelector('[data-inv-tab="pricelist"]'); t.scrollIntoView({ block: 'start' }); window.scrollBy(0, -20); return 0; });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(OUT, 'pricelist-simpati.png') });
  if (r.errs.length) console.log('galat', r.errs.slice(0, 3)); await r.b.close(); console.log('selesai');
})();
