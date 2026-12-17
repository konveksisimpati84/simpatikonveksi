// Foto hasil jadi: Hapus SO permanen (v2026.12.16-7) → scripts/uji/hasil/hapus-so-permanen-jadi/
// Memakai data contoh yang sama dengan preview (SO-…-0007 tersambung, SO-…-0008 bersih).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'hapus-so-permanen-jadi'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO1 = `SO-${YYMM}-0007`, NO2 = `SO-${YYMM}-0008`;
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const dasar = (id, nomor, extra) => ({ id, nomor, tanggal: HARI_INI, deadline: '2027-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: sz({ S: 10, M: 20, L: 15 }, 60000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 45 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, _syncUpdatedAt: iso, riwayat: [], ...extra });
const SO1 = dasar('SO-h1', NO1, { status: 'produksi', siapAt: iso, dpDiterima: 1000000, dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', dpId: 'DP-1', oleh: 'Budi (contoh)', at: iso }] });
const SO2 = dasar('SO-h2', NO2, { status: 'tungguDp', dpDiterima: 0, dpKeputusan: [], shareToken: 'SOL-' + '8'.repeat(20) });
const SO3 = dasar('SO-h3', `SO-${YYMM}-0006`, { status: 'tungguDp', isDeleted: true, shareToken: '', dihapusPermanen: { oleh: 'Super Admin', at: iso, alasan: 'Percobaan input', statusSebelum: 'draf', total: 3825000 } });
const ord = (id, type, sizes, extra) => ({ id, date: HARI_INI, client: 'SMA Contoh Sepanjang', type, deadline: '2027-01-20', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina (contoh)', processFlow: flow, status: 'Produksi', materialStatus: 'Sudah', shipped: {}, progress: {}, _syncUpdatedAt: iso, ...extra });
const DATA = { accounts: [SA], salesOrders: [SO1, SO2, SO3], templates: { companyName: 'Simpati Konveksi' },
  orders: [ord(`ORD-${YYMM}-0007-A`, 'Kaos Olahraga', { S: 10, M: 20, L: 15 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 'k', soIsiId: '' }), ord(`ORD-${YYMM}-0007-B`, 'Topi', { 'All size': 45 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 't', soIsiId: '' })],
  riwayatPengiriman: [{ id: `SJ-${YYMM}-0007-1`, date: HARI_INI, client: 'SMA Contoh Sepanjang', soId: 'SO-h1', soNomor: NO1, kirimanKe: 1, items: [], _syncUpdatedAt: iso }],
  clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [{ id: 'DP-1', date: HARI_INI, amount: 1000000, method: 'Transfer', note: `DP ${NO1}`, soId: 'SO-h1' }], _syncUpdatedAt: iso }],
  _timestamps: { accounts: iso, salesOrders: iso, clients: iso, orders: iso, riwayatPengiriman: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, no) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no}"]`); await p.waitForTimeout(800); };
(async () => {
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: { width: 1366, height: 1000 }, dpr: 2 });
    await bukaSO(p, NO1); await p.screenshot({ path: `${OUT}/1-tombol.jpg`, type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 1366, height: 330 } });
    await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/2-masih-tersambung.jpg`, type: 'jpeg', quality: 84 });
    await p.evaluate(() => document.querySelector('[data-so-modal-hapus]').parentElement.click());
    await bukaSO(p, NO2); await p.click('[data-so-hapus-permanen]'); await p.waitForTimeout(300);
    await p.fill('[data-so-hapus-alasan]', 'Salah input, dobel dengan SO lain'); await p.fill('[data-so-hapus-ketik]', NO2);
    await p.screenshot({ path: `${OUT}/3-bersih-konfirmasi.jpg`, type: 'jpeg', quality: 84 });
    await p.click('[data-so-hapus-ya]'); await p.waitForTimeout(900);
    await p.click('[data-so-catatan-hapus-buka]'); await p.waitForTimeout(300);
    await p.locator('[data-so-catatan-hapus]').screenshot({ path: `${OUT}/4-catatan-so-dihapus.jpg`, type: 'jpeg', quality: 84 });
    await b.close(); }
  { const { b, p } = await buka({ data: DATA, user: SA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await bukaSO(p, NO1); await p.locator('[data-so-aksi-lain]:visible').first().click(); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/5-hp-menu.jpg`, type: 'jpeg', quality: 84 });
    await p.locator('[data-so-hapus-permanen]:visible').first().click(); await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/6-hp-popup.jpg`, type: 'jpeg', quality: 84 });
    await b.close(); }
  console.log('selesai');
})().catch(e => { console.error(e); process.exit(1); });
