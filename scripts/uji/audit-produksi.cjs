// Audit tampilan Proses Produksi sekarang (komputer + HP) + popup pilih karyawan + karyawan nonaktif.
// Hanya memotret aplikasi asli dengan data contoh; tidak mengubah apa pun.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'audit-produksi'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const tgl = (d) => { const x = new Date(now); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const flow = { materials: false, cutting: true, sablon: true, bordir: false, jahit: true, kancing: false, finishing: true };
const lg = (id, emp, size, qty, cb, ca) => ({ id, empId: emp, size, qty, ...(ca ? { submittedQty: qty } : {}), isReported: false, checkBefore: cb, checkAfter: ca, createdAt: iso, _syncUpdatedAt: iso });
const penuh = (sizes, emp, pre) => Object.entries(sizes).map(([z, q], i) => lg(pre + i, emp, z, q, true, true));
const E = (id, name, div, status = 'Aktif') => ({ id, name, divisions: [div], status, _syncUpdatedAt: iso });
const employees = [E('E1', 'Budi (contoh)', 'Cutting'), E('E2', 'Sari (contoh)', 'Cutting'), E('E3', 'Bayu (contoh)', 'Cutting'), E('E9', 'Joko (contoh, sudah keluar)', 'Cutting', 'Nonaktif'),
  E('E4', 'Dewi (contoh)', 'Jahit'), E('E5', 'Rina (contoh)', 'Jahit'), E('E6', 'Tono (contoh)', 'Sablon'), E('E7', 'Lina (contoh)', 'Finishing')];
const ord = (n, client, type, sizes, status, deadline, progress, extra = {}) => ({ id: `ORD-${YYMM}-01${String(n).padStart(2, '0')}`, date: tgl(-5), client, type, deadline, sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0),
  status, processFlow: flow, materialStatus: 'Sudah', shipped: {}, progress, _syncUpdatedAt: iso, ...extra });
const orders = [
  ord(1, 'SMA Contoh Sepanjang', 'Kemeja HW', { S: 10, M: 20, L: 15 }, 'Proses Cutting', tgl(4), { cutting: { status: 'Proses', employees: ['E1', 'E2'], workLogs: [lg('w1', 'E1', 'M', 8, true, false), lg('w2', 'E2', 'S', 4, true, true)] } }),
  ord(2, 'SMP Contoh Waru', 'Kaos Olahraga', { S: 30, M: 40, L: 30 }, 'Proses Sablon', tgl(9), { cutting: { status: 'Selesai', employees: ['E3'], workLogs: penuh({ S: 30, M: 40, L: 30 }, 'E3', 'c2') }, sablon: { status: 'Proses', employees: ['E6'], workLogs: [lg('s2', 'E6', 'S', 30, true, true), lg('s3', 'E6', 'M', 20, true, false)] } }),
  ord(3, 'PT Contoh Makmur', 'Kemeja PDH', { M: 25, L: 25, XL: 10 }, 'Proses Jahit', tgl(14), { cutting: { status: 'Selesai', employees: ['E1'], workLogs: penuh({ M: 25, L: 25, XL: 10 }, 'E1', 'c3') }, sablon: { status: 'Selesai', employees: ['E6'], workLogs: penuh({ M: 25, L: 25, XL: 10 }, 'E6', 's3') }, jahit: { status: 'Proses', employees: ['E4', 'E5'], workLogs: [lg('w4', 'E4', 'M', 20, true, true), lg('w5', 'E5', 'L', 15, true, false)] } }),
  ord(4, 'TK Contoh Ceria', 'Kaos Anak', { S: 20, M: 20 }, 'Proses Finishing', tgl(2), { cutting: { status: 'Selesai', employees: ['E2'], workLogs: penuh({ S: 20, M: 20 }, 'E2', 'c4') }, sablon: { status: 'Selesai', employees: ['E6'], workLogs: penuh({ S: 20, M: 20 }, 'E6', 's4') }, jahit: { status: 'Selesai', employees: ['E4'], workLogs: penuh({ S: 20, M: 20 }, 'E4', 'j4') }, finishing: { status: 'Proses', employees: ['E7'], workLogs: [lg('f4', 'E7', 'S', 20, true, true), lg('f5', 'E7', 'M', 5, true, true)] } }),
  ord(5, 'Klinik Contoh Sehat', 'Jas Lab', { M: 12, L: 8 }, 'Antrean', tgl(20), {}),
];
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }], employees, orders, templates: { companyName: 'Simpati Konveksi' }, _timestamps: { accounts: iso, employees: iso, orders: iso } };
module.exports = { DATA, ORD1: orders[0].id };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => e.innerText.trim().startsWith(l) && e.offsetParent); if (b) b.click(); return !!b; }, l);
const foto = async (p, nama, full = false) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82, fullPage: full }); console.log('foto', nama); };
if (require.main === module) (async () => {
  { const { b, p, errs } = await buka({ data: DATA, viewport: { width: 1366, height: 900 }, dpr: 1 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(900);
    await foto(p, 'pc-1-daftar'); await foto(p, 'pc-1-daftar-penuh', true);
    await p.locator('button', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(800);
    await foto(p, 'pc-2-detail'); await foto(p, 'pc-2-detail-penuh', true);
    const lb = await p.$$eval('main label', ls => ls.map(l => l.innerText.trim()).filter(Boolean).slice(0, 40)); console.log('label:', lb.join(' | '));
    await p.evaluate(() => { const l = [...document.querySelectorAll('main label')].find(x => /Bayu/.test(x.innerText)); l && l.querySelector('input').click(); }); await p.waitForTimeout(400);
    await foto(p, 'pc-3-popup-pilih-karyawan');
    if (errs.length) console.log('ERR', errs); await b.close(); }
  { const { b, p } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(300);
    if (!(await p.locator('button', { hasText: 'Update Pengerjaan' }).count())) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await keMenu(p, 'Proses Produksi'); }
    await p.waitForTimeout(900); await foto(p, 'hp-1-daftar'); await foto(p, 'hp-1-daftar-penuh', true);
    await p.locator('button', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(800); await foto(p, 'hp-2-detail-penuh', true);
    await b.close(); }
})();
