// Preview penomoran dokumen satu induk: SO-2612-0001 -> ORD-2612-0001-A/B -> SJ-2612-0001-1/2 -> INV-2612-0001.
// Data lama tidak diubah (contoh baris lama tetap nomor lama). Layar asli + bagian BARU (garis biru putus-putus).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-nomor-dokumen'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const ord = (id, type, sizes, status) => ({ id, date: '2026-12-14', client: 'SMA Negeri 3 (contoh)', type, deadline: '2027-01-20', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina', processFlow: flow, status, materialStatus: 'Sudah Ada', createdAt: now, _syncUpdatedAt: now });
const DATA = {
  orders: [ord('ORD-2612-0001-A', 'Kemeja PDH', { S: 10, M: 20, L: 10 }, 'Proses Jahit'), ord('ORD-2612-0001-B', 'Celana Bahan', { '30': 20, '32': 20 }, 'Proses Jahit'), { ...ord('ORD-415', 'Kaos Olahraga', { M: 30, L: 30 }, 'Proses Jahit'), client: 'Klien Lama (contoh)', date: '2026-12-01' }],
  employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'] }],
  riwayatPengiriman: [
    { id: 'SJ-1765180000000-k3m9qa', date: '2026-12-08', client: 'Klien Lama (contoh)', items: [{ orderId: 'ORD-410', type: 'Kaos', details: 'M (30), L (30)', total: 60 }], total: 60, note: '' },
    { id: 'SJ-2612-0001-1', date: '2026-12-20', client: 'SMA Negeri 3 (contoh)', items: [{ orderId: 'ORD-2612-0001-A', type: 'Kemeja PDH', details: 'S (10), M (10)', total: 20 }, { orderId: 'ORD-2612-0001-B', type: 'Celana Bahan', details: '30 (10), 32 (10)', total: 20 }], total: 40, note: '20 setel' },
    { id: 'SJ-2612-0001-2', date: '2026-12-27', client: 'SMA Negeri 3 (contoh)', items: [{ orderId: 'ORD-2612-0001-A', type: 'Kemeja PDH', details: 'M (10), L (10)', total: 20 }, { orderId: 'ORD-2612-0001-B', type: 'Celana Bahan', details: '30 (10), 32 (10)', total: 20 }], total: 40, note: '20 setel' }],
  invoices: [
    { id: 'INV-1765190000000-p8x2td', date: '2026-12-08', customer: 'Klien Lama (contoh)', marketing: 'Rina', invoiceItems: [{ id: 'a', productionType: 'Kaos', sizes: [{ size: 'M', qty: 30, pricePerPcs: 45000 }, { size: 'L', qty: 30, pricePerPcs: 45000 }] }], payments: [] },
    { id: 'INV-2612-0001', date: '2026-12-27', customer: 'SMA Negeri 3 (contoh)', marketing: 'Rina', invoiceItems: [{ id: 'b', productionType: 'Setelan PDH (Kemeja + Celana)', sizes: [{ size: 'Setel', qty: 40, pricePerPcs: 285000 }] }], payments: [] }],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const siap = async (p) => { await p.addScriptTag({ content: HELP + `window.__baru='position:relative;outline:2.5px dashed #3b82f6;outline-offset:2px;border-radius:6px;';
window.__tandai = (re, chip) => { [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()) && e.getClientRects().length).forEach(e => { e.style.cssText += __baru + 'font-weight:800;color:#1d4ed8;padding:0 3px'; if (chip && !e.parentElement.querySelector('[data-chip]')) e.insertAdjacentHTML(e.tagName === 'TD' ? 'beforeend' : 'afterend', '<span data-chip style="display:inline-block;margin-left:6px;font:700 10.5px Inter;background:#ede9fe;color:#5b21b6;border-radius:999px;padding:1px 8px;white-space:nowrap">📄 SO-2612-0001</span>'); }); };
window.__lama = (re) => { [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()) && e.getClientRects().length).forEach(e => { if (!e.parentElement.querySelector('[data-lama]')) e.insertAdjacentHTML(e.tagName === 'TD' ? 'beforeend' : 'afterend', '<span data-lama style="display:inline-block;margin-left:6px;font:700 10.5px Inter;background:#f1f5f9;color:#64748b;border-radius:999px;padding:1px 8px;white-space:nowrap">nomor lama, tidak diubah</span>'); }); };` }); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); await b.close(); };

(async () => {
  // 1. Invoice
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } }); await siap(p); await go(p, 'Invoice'); await p.waitForTimeout(1200);
    await p.evaluate(() => {
      const isi = { '2026-12-27': ['INV-2612-0001', true], '2026-12-08': ['INV-1765190000000-p8x2td', false] };
      Object.entries(isi).forEach(([tgl, [no, baru]]) => { const e = [...document.querySelectorAll('main *')].find(x => x.children.length === 0 && x.textContent.trim() === tgl && x.getClientRects().length); if (!e) return;
        e.insertAdjacentHTML('afterend', baru ? ' <b style="' + __baru + 'color:#1d4ed8;padding:0 3px;font:800 12px Inter">' + no + '</b> <span style="display:inline-block;font:700 10.5px Inter;background:#ede9fe;color:#5b21b6;border-radius:999px;padding:1px 8px">📄 SO-2612-0001</span>'
          : ' <span style="font:700 12px Inter;color:#64748b">' + no + '</span> <span style="display:inline-block;font:700 10.5px Inter;background:#f1f5f9;color:#64748b;border-radius:999px;padding:1px 8px">nomor lama, tidak diubah</span>'); });
      const d = [...document.querySelectorAll('main *')].filter(x => x.children.length === 0 && x.textContent.trim() === 'Daftar Invoice' && x.getClientRects().length).pop(); if (d) { d.scrollIntoView({ block: 'center' }); } });
    await foto(p, b, '1-invoice'); }
  // 2. Pengiriman -> riwayat SJ
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } }); await siap(p); await go(p, 'Pengiriman'); await p.waitForTimeout(1000);
    const tabs = await p.evaluate(() => [...document.querySelectorAll('main button')].map(e => e.innerText.trim()).filter(t => /riwayat/i.test(t)));
    if (tabs.length) await p.evaluate((t) => [...document.querySelectorAll('main button')].find(e => e.innerText.trim() === t).click(), tabs[0]);
    await p.waitForTimeout(800);
    await p.evaluate(() => { __tandai(/^SJ-2612-0001-\d$/, true); __tandai(/^ORD-2612-0001-[AB]/, false); __lama(/^SJ-1765180000000/); const e = [...document.querySelectorAll('main *')].find(e => e.children.length === 0 && /^SJ-2612-0001-1$/.test(e.textContent.trim()) && e.getClientRects().length); if (e) e.scrollIntoView({ block: 'center' }); });
    console.log('tab riwayat:', tabs);
    await foto(p, b, '2-pengiriman'); }
  // 3. Proses Produksi
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } }); await siap(p); await go(p, 'Proses Produksi'); await p.waitForTimeout(1200);
    await p.evaluate(() => { __tandai(/^ORD-2612-0001-[AB]$/, true); __lama(/^ORD-415$/); });
    await foto(p, b, '3-produksi'); }
  console.log('selesai', OUT);
})();
