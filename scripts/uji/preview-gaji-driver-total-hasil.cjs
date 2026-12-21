// Gambar HASIL (v2026.12.21-2): link Rekap Gaji Driver dengan Total Gaji sebelum potongan + nota cetak/PDF.
// Data contoh (angka sama dengan foto pemilik). Hasil: docs/hasil-gaji-driver-total.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'preview-gaji-driver-total-hasil'); fs.mkdirSync(OUT, { recursive: true });
const REKAP = { id: 'DRG-CONTOH-01', driverId: 'D1', driverName: 'Budi (contoh)', tanggalRekap: '2026-12-20', periodeDari: '2026-12-08', periodeSampai: '2026-12-20', tripIds: ['T1', 'T2'], jumlahTrip: 2, totalOngkir: 123250, totalTips: 35500, tipsPerTrip: { T1: 20000, T2: 15500 }, pekerjaanLain: [{ id: 'K1', tanggal: '2026-12-18', uraian: 'Driver', nominal: 90000 }, { id: 'K2', tanggal: '2026-12-12', uraian: 'Driver', nominal: 90000 }], totalPekerjaanLain: 180000, apresiasi: 11250, potonganKasbon: 175000, gajiDiterima: 175000, sisaKasbonSebelum: 1405000, sisaKasbonSesudah: 1230000, payments: [], createdAt: '2026-12-20T09:00:00.000Z' };
const DATA = { driverRekapGaji: [REKAP], driverTransactions: [{ id: 'T1', date: '2026-12-10', driverId: 'D1', tarifId: 'TR1', ongkir: 61625 }, { id: 'T2', date: '2026-12-17', driverId: 'D1', tarifId: 'TR1', ongkir: 61625 }], driverTarifs: [{ id: 'TR1', dari: 'Konveksi', ke: 'Pelanggan (contoh)', ongkir: 61625 }], drivers: [{ id: 'D1', name: 'Budi (contoh)', vehicle: 'Motor' }], driverKasbon: [], templates: { companyName: 'SIMPATI KONVEKSI' } };
const TANGKAP = `(() => { window.__nota = ''; Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', { configurable: true, set(v) { window.__nota = String(v); this.setAttribute('srcdoc', v); }, get() { return this.getAttribute('srcdoc'); } }); window.jspdf = { jsPDF: function () { throw new Error('uji'); } }; window.html2canvas = async () => document.createElement('canvas'); })();`;
(async () => {
  const r = await buka({ data: DATA, hash: '#driver-rekap-gaji=' + REKAP.id, init: TANGKAP, mobile: true, viewport: { width: 400, height: 860 }, dpr: 2, tamu: true, tunggu: 5000 }); const p = r.p;
  const a = await p.evaluate(() => { const t = document.querySelector('[data-rg-apresiasi]').getBoundingClientRect(); const k = document.querySelector('[data-rg-kasbon]').getBoundingClientRect(); return { y: t.top + scrollY - 12, h: k.bottom - t.top + 24 }; });
  await p.screenshot({ path: path.join(OUT, '1-link.png'), clip: { x: 0, y: a.y, width: 400, height: a.h }, fullPage: true });
  await p.evaluate(() => document.querySelector('[data-rg-pdf-wadah] button').click());
  await p.waitForFunction(() => window.__nota.length > 200, null, { timeout: 15000 });
  const nota = await p.evaluate(() => window.__nota); const errs = r.errs; await r.b.close();
  const { chromium } = require('playwright'); const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: 330, height: 900 }, deviceScaleFactor: 2 });
  await q.setContent(nota.replace(/<img[^>]*>/g, '')); await q.waitForTimeout(300);
  const box = await q.evaluate(() => { const e = document.querySelector('.total-box').getBoundingClientRect(); return { y: e.top - 8, h: e.height + 16 }; });
  await q.screenshot({ path: path.join(OUT, '2-nota.png'), clip: { x: 0, y: box.y, width: 330, height: box.h } });
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  await q.setViewportSize({ width: 860, height: 900 });
  await q.setContent(`<html><body style="margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a"><div style="padding:16px 14px;max-width:830px;margin:auto"><h1 style="font-size:19px;margin:0 0 4px">✅ Hasil: Total Gaji sebelum potongan (v2026.12.21-2)</h1><p style="margin:0 0 12px;color:#475569;font-size:13.5px">Tampilan asli aplikasi dengan data contoh (angka sama dengan foto, nama contoh).</p><div style="display:grid;grid-template-columns:400px 1fr;gap:16px;align-items:start"><div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px"><b style="font-size:14px">Link gaji driver (HP)</b><img src="${img('1-link.png')}" style="width:100%;margin-top:6px;border-radius:8px;border:1px solid #e2e8f0"></div><div><div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px"><b style="font-size:14px">Cetak / Simpan PDF (struk)</b><img src="${img('2-nota.png')}" style="width:330px;max-width:100%;display:block;margin-top:6px;border:1px solid #e2e8f0"></div><div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin-top:12px"><b style="font-size:14px">Pesan WA (Kirim slip)</b><pre style="background:#dcfce7;border-radius:8px;padding:10px;font-size:12.5px;white-space:pre-wrap;margin:6px 0 0">• Total ongkir: Rp 123.250
• Pekerjaan lain: Rp 180.000
• Tip: Rp 35.500
• Apresiasi: Rp 11.250
💵 *Total gaji: Rp 350.000*
• Potong kasbon: −Rp 175.000

💰 *Gaji diterima: Rp 175.000*</pre></div></div></div></div></body></html>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'hasil-gaji-driver-total.jpg'), fullPage: true, type: 'jpeg', quality: 82 });
  await b.close();
  console.log('selesai', errs.length ? errs : 'tanpa error');
})();
