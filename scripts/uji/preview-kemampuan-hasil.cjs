// Gambar HASIL (v2026.12.20-4) Laporan Kinerja › "🧵 Kemampuan Karyawan" dari aplikasi asli + data contoh
// (6 penjahit, setoran 1–19 Des 2026 — sama dengan preview usulan). Hasil: scripts/uji/hasil/preview-kemampuan-hasil/
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-kemampuan-hasil'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();
const HARI = []; for (let d = 1; d <= 19; d++) { const t = new Date(Date.UTC(2026, 11, d)); if (t.getUTCDay() !== 0) HARI.push(`2026-12-${String(d).padStart(2, '0')}`); }
const PRODUK = { 'Celana': ['ORD-501', 'Celana Bahan Abu'], 'Jas Almamater': ['ORD-502', 'Jas Almamater Maroon'], 'Kaos': ['ORD-503', 'Kaos Olahraga'], 'Kemeja PDH': ['ORD-504', 'Kemeja PDH Lengan Panjang'], 'Jaket': ['ORD-505', 'Jaket Hoodie'], 'Rompi': ['ORD-506', 'Rompi Kerja'] };
const RENCANA = {
  Andi: [['Celana', 30, 3], ['Jas Almamater', 8, 2], ['Celana', 31, 4], ['Celana', 29, 3], ['Jas Almamater', 9, 3]],
  Budi: [['Kaos', 45, 3], ['Kaos', 47, 3], ['Celana', 25, 2], ['Kaos', 44, 4], ['Celana', 26, 3]],
  Citra: [['Jas Almamater', 10, 4], ['Kemeja PDH', 20, 3], ['Jas Almamater', 11, 4], ['Kemeja PDH', 21, 3]],
  Dewi: [['Kemeja PDH', 22, 3], ['Kaos', 40, 3], ['Kemeja PDH', 23, 4], ['Kaos', 41, 3], ['Kemeja PDH', 22, 3]],
  Eko: [['Jaket', 12, 4], ['Celana', 28, 3], ['Jaket', 13, 4], ['Celana', 27, 3]],
  Fajar: [['Kaos', 50, 4], ['Rompi', 18, 3], ['Kaos', 52, 4], ['Rompi', 19, 3], ['Kaos', 49, 2]],
};
const EMP = { salaryType: 'Produksi', salaryTypes: ['Produksi'], dailySalary: 0, dailySalaryLogs: [], cashAdvances: [], divisions: ['Jahit'] };
const employees = Object.keys(RENCANA).map((n, i) => ({ ...EMP, id: 'EJ' + (i + 1), name: n, fingerPin: String(31 + i) }));
const logs = {}; Object.values(PRODUK).forEach(([id]) => { logs[id] = []; });
const scans = []; let seq = 0;
Object.entries(RENCANA).forEach(([nama, rencana], i) => {
  let k = 0; const emp = employees[i];
  rencana.forEach(([jenis, laju, lama]) => {
    const hari = HARI.slice(k, k + lama); k += lama;
    hari.forEach(h => scans.push({ id: 'sc' + (++seq), pin: emp.fingerPin, tanggal: h, jam: '07:02', _syncUpdatedAt: now }, { id: 'sc' + (++seq), pin: emp.fingerPin, tanggal: h, jam: '16:31', _syncUpdatedAt: now }));
    const qty = laju * hari.length;
    logs[PRODUK[jenis][0]].push({ id: 'wl' + (++seq), empId: emp.id, size: 'L', qty, submittedQty: qty, checkBefore: true, checkAfter: true, isReported: false, takenAt: new Date(`${hari[0]}T08:00:00`).toISOString(), submittedAt: new Date(`${hari[hari.length - 1]}T15:30:00`).toISOString(), createdAt: now, _syncUpdatedAt: now });
  });
});
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const orders = Object.values(PRODUK).map(([id, type]) => ({ id, date: '2026-11-28', client: 'SMA Negeri 3 (contoh)', type, deadline: '2027-01-20', sizes: { L: 1500 }, total: 1500, status: 'Proses', processFlow: flow, productionPrices: { jahit: 6000 }, tahapPisah: true, materialStatus: 'Lengkap',
  progress: { cutting: { status: 'Selesai', employees: [], workLogs: [] }, sablon: { status: 'Belum', employees: [], workLogs: [] }, bordir: { status: 'Belum', employees: [], workLogs: [] }, jahit: { status: 'Proses', employees: [], workLogs: logs[id] }, kancing: { status: 'Belum', employees: [], workLogs: [] }, finishing: { status: 'Belum', employees: [], workLogs: [] } }, _syncUpdatedAt: now }));
orders.push({ ...orders[0], id: 'ORD-507', type: 'Seragam Batik Guru', progress: { ...orders[0].progress, jahit: { status: 'Belum', employees: [], workLogs: [] } } });
orders.push({ ...orders[0], id: 'ORD-508', type: 'Tas Seminar Kit', progress: { ...orders[0].progress, jahit: { status: 'Belum', employees: [], workLogs: [] } } });
const DATA = { orders, employees, absensiRawLogs: scans, absensiEdits: [], templates: { companyName: 'SIMPATI KONVEKSI' } };
const keTab = async (p) => { await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => /^Laporan( Kinerja)?$/.test(e.innerText.trim())).click()); await p.waitForTimeout(1500); await p.click('[data-tab-kemampuan]'); await p.waitForTimeout(600); };
(async () => {
  const errs = [];
  { const r = await buka({ data: DATA, viewport: { width: 1440, height: 1000 }, dpr: 1.5 }); const p = r.p;
    await keTab(p);
    await p.evaluate(() => { document.querySelector('[data-km]').scrollIntoView({ block: 'start' }); const m = document.querySelector('main'); if (m) m.scrollTop -= 150; });
    await p.screenshot({ path: OUT + '/1-komputer-bulan-ini.png' });
    await p.click('[data-km-nama="EJ1"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: OUT + '/2-rincian-andi.png' });
    await p.click('[data-km-detail-tutup]');
    await p.click('[data-km-atur]'); await p.waitForTimeout(400);
    await p.screenshot({ path: OUT + '/4-atur-jenis-produk.png' });
    await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('[data-km-atur-modal]').parentElement.click());
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-km-cetak]')]);
    await pop.setViewportSize({ width: 1240, height: 860 }); await pop.waitForTimeout(500);
    await pop.screenshot({ path: OUT + '/5-cetak-pdf.png' });
    errs.push(...r.errs); await r.b.close(); }
  { const r = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 }); const p = r.p;
    await keTab(p); await p.click('[data-km-periode="minggu"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { document.querySelector('[data-km]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -70); });
    await p.screenshot({ path: OUT + '/3-hp-minggu-ini.png' });
    errs.push(...r.errs); await r.b.close(); }
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
