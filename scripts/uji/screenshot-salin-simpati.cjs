// Screenshot [UMSA] fitur Salin dari Simpati (aplikasi asli, Simpati & UMSA tiruan dengan data contoh).
// Hasil: scripts/uji/hasil/salin-simpati/ + docs/hasil-salin-dari-simpati.jpg   — node scripts/uji/screenshot-salin-simpati.cjs
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'salin-simpati'); fs.mkdirSync(OUT, { recursive: true });
const nama = (i) => `Karyawan Contoh ${String(i).padStart(2, '0')}`;
const div = ['Cutting', 'Jahit', 'Jahit', 'Sablon', 'Finishing', 'Jahit', 'Kancing', 'Jahit'];
const SIMPATI = {
  employees: [...Array.from({ length: 14 }, (_, i) => ({ id: 'S' + i, name: i === 3 ? 'Karyawan UMSA Contoh' : nama(i + 1), divisions: [div[i % 8]], salaryTypes: [i % 5 === 4 ? 'Harian' : 'Produksi'], status: i === 6 ? 'Nonaktif' : 'Aktif', fingerPin: String(10 + i) })),
    { id: 'M1', name: 'Marketing Contoh A', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif' }, { id: 'M2', name: 'Marketing Contoh B', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif' }],
  clients: Array.from({ length: 9 }, (_, i) => ({ id: 'C' + i, name: `Sekolah Contoh ${String.fromCharCode(65 + i)}`, address: `Jl. Contoh ${i + 1}` })),
  masterBahan: [{ id: 'MB1', name: 'Drill', code: 'D-01', color: 'Hitam', vendor: 'Toko Kain Contoh', unit: 'meter' }],
  purchaseNotes: [{ id: 'PN1', date: '2026-12-01', vendor: 'Vendor Contoh B', items: [{ name: 'Katun Combed', code: '30s', color: 'Putih', unit: 'kg', price: 1 }, { name: 'American Drill', code: '', color: 'Navy', unit: 'meter', price: 1 }] }],
};
const UMSA = { employees: [{ id: 'E1', name: 'Karyawan UMSA Contoh', divisions: ['Jahit'], salaryTypes: ['Produksi'], status: 'Aktif' }], clients: [], masterBahan: [], templates: { companyName: 'UMSA GARMENT' } };
(async () => {
  const r = await buka({ data: UMSA, simpan: true, simpati: SIMPATI, dpr: 2, viewport: { width: 1280, height: 900 } }); const p = r.p;
  await p.click('[data-nav="data_master"]'); await p.waitForTimeout(800);
  await p.screenshot({ path: OUT + '/1-tombol.png', clip: { x: 256, y: 64, width: 1024, height: 360 } });
  await p.click('[data-salin-simpati-buka]'); await p.waitForSelector('[data-salin-jumlah="karyawan"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + '/2-pilih-data.png' });
  await p.click('[data-salin-lanjut]'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/3-pilih-isi.png' });
  await p.click('[data-salin-simpan]'); await p.waitForSelector('[data-salin-hasil]'); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '/4-selesai.png' });
  await p.click('[data-salin-selesai]'); await p.click('[data-dm-tab="karyawan"]'); await p.waitForTimeout(600); await p.screenshot({ path: OUT + '/5-data-karyawan.png' });
  if (r.errs.length) console.log('galat', r.errs); await r.b.close();
  const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: 1320, height: 800 } });
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f + '.png')).toString('base64');
  const kartu = (f, t) => `<div style="background:#fff;border-radius:14px;padding:10px;box-shadow:0 2px 8px rgba(0,0,0,.1)"><div style="font-weight:800;color:#3B0A4A;margin:2px 4px 8px;font-size:17px">${t}</div><img src="${img(f)}" style="width:100%;border-radius:8px;display:block"></div>`;
  await q.setContent(`<body style="margin:0;background:#F7EEF9;font-family:Inter,system-ui,sans-serif;padding:18px;width:1284px"><div style="background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;border-radius:14px;padding:14px 18px;border-bottom:4px solid #C9A04A;margin-bottom:14px"><div style="font-size:22px;font-weight:800">[UMSA] HASIL — Salin Data dari Simpati</div><div style="color:#F2D98B">Aplikasi asli, data contoh.</div></div><div style="display:grid;gap:14px">${kartu('2-pilih-data', '① Pilih data')}${kartu('3-pilih-isi', '② Centang isinya')}${kartu('4-selesai', '③ Selesai')}${kartu('5-data-karyawan', '④ Langsung masuk Data Karyawan UMSA')}</div></body>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'hasil-salin-dari-simpati.jpg'), type: 'jpeg', quality: 80, fullPage: true });
  await b.close(); console.log('selesai');
})();
