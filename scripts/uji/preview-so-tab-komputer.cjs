// Preview (belum dikerjakan): detail SO di komputer memakai TAB seperti iPad, menggantikan baris dropdown kolom kanan.
// Sekarang  : kiri Pesanan, kanan 4 baris dropdown (Pembayaran / Kirim & tagih / Link / Riwayat).
// Usulan A  : tab penuh seperti iPad (📋 Pesanan · 💰 Bayar · 🚚 Kirim & tagih · 🔗 Link · 🕘 Riwayat), 1 isi tampil.
// Usulan B  : Pesanan tetap di kiri, tab hanya di kolom kanan (Bayar · Kirim · Link · Riwayat).
// Hanya menempel gaya di layar aplikasi asli; kode aplikasi tidak diubah.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-tab-komputer'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO = `SO-${YYMM}-0001`; const ORD = (h) => `ORD-${YYMM}-0001-${h}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO = { id: 'SO-a1', nomor: NO, tanggal: HARI_INI, deadline: '2027-01-10', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kemeja HW', sizes: sz({ S: 10, M: 20, L: 15 }, 95000) }, { id: 'c', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: sz({ S: 10, M: 10, L: 10 }, 85000) }],
  dpMode: 'persen', dpPersen: 30, status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 1500000, shareToken: 'SOL-contoh1',
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1500000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Dewi (contoh)', at: iso }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Super Admin', aksi: 'Disetujui' }, { at: iso, oleh: 'Dewi (contoh)', aksi: 'DP diterima Rp 1.500.000' }], isDeleted: false, _syncUpdatedAt: iso };
const flow = { materials: false, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const ord = (h, item, jenis, sizes) => ({ id: ORD(h), soId: 'SO-a1', soNomor: NO, soItemId: item, soIsiId: '', soBarang: '👕 ' + jenis, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: jenis, deadline: '2027-01-10',
  sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), status: 'Proses Cutting', processFlow: flow, materialStatus: 'Sudah', shipped: {}, progress: {}, _syncUpdatedAt: iso });
const DATA = { accounts: [SA], orders: [ord('A', 'k', 'Kemeja HW', { S: 10, M: 20, L: 15 })], salesOrders: [SO], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' },
  _timestamps: { accounts: iso, orders: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const PC = { width: 1366, height: 900 };
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 85, fullPage: false }); console.log('foto', nama); };
const LABEL = (teks) => `<div data-pv-label style="position:fixed;top:8px;right:12px;z-index:9999;background:#1d4ed8;color:#fff;font:800 13px sans-serif;padding:6px 12px;border-radius:10px;box-shadow:0 2px 8px #0003">${teks}</div>`;

// Terapkan gaya tab di komputer. mode 'A' = semua tab penuh; 'B' = Pesanan kiri tetap, tab di kanan.
const pasangTab = (p, mode, aktif) => p.evaluate(([mode, aktif, LABEL]) => {
  document.querySelectorAll('[data-pv-label],[data-pv-tabkanan]').forEach(e => e.remove());
  document.body.insertAdjacentHTML('beforeend', LABEL);
  document.querySelectorAll('[data-so-ringkas]').forEach(e => { e.style.display = 'none'; });
  document.querySelectorAll('[data-so-isi-kanan]').forEach(e => { e.style.display = 'block'; });
  const tabs = document.querySelector('[data-so-tabs]'); const grid = document.querySelector('[data-so-bagian="pesanan"]').parentElement.parentElement;
  const tandai = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
  if (mode === 'A') {
    tabs.style.cssText = 'display:flex;' + tandai;
    tabs.querySelectorAll('[data-so-tab]').forEach(t => { const on = t.dataset.soTab === aktif; t.style.background = on ? '#fff' : 'transparent'; t.style.color = on ? '#1d4ed8' : ''; t.style.boxShadow = on ? '0 1px 3px #0002' : 'none'; t.querySelectorAll('.hidden').forEach(x => { x.style.display = 'inline'; }); t.querySelectorAll('.sm\\:hidden').forEach(x => { x.style.display = 'none'; }); });
    grid.style.gridTemplateColumns = 'minmax(0,1fr)';
    document.querySelectorAll('[data-so-bagian]').forEach(e => { e.style.display = e.dataset.soBagian === aktif ? 'block' : 'none'; e.style.marginTop = '0'; });
  } else {
    tabs.style.display = 'none'; grid.style.gridTemplateColumns = ''; document.querySelector('[data-so-bagian="pesanan"]').style.display = '';
    document.querySelectorAll('[data-so-bagian]').forEach(e => { if (e.dataset.soBagian !== 'pesanan') { e.style.display = e.dataset.soBagian === aktif ? 'block' : 'none'; e.style.marginTop = '16px'; } });
    const kanan = document.querySelector('[data-so-bagian="bayar"]').parentElement;
    const lb = { bayar: '💰 Bayar', kirim: '🚚 Kirim & tagih', link: '🔗 Link', riwayat: '🕘 Riwayat' };
    kanan.insertAdjacentHTML('afterbegin', `<div data-pv-tabkanan style="display:flex;gap:4px;background:#e2e8f0;border-radius:16px;padding:4px;${tandai}">${Object.entries(lb).map(([k, v]) => `<span style="flex:1;text-align:center;padding:8px 2px;border-radius:12px;font:800 13px sans-serif;white-space:nowrap;${k === aktif ? 'background:#fff;color:#1d4ed8;box-shadow:0 1px 3px #0002' : 'color:#475569'}">${v}</span>`).join('')}</div>`);
  }
  document.querySelector('main').scrollTo(0, 0); window.scrollTo(0, 0);
}, [mode, aktif, LABEL(mode === 'A' ? 'USULAN A · tab seperti iPad' : 'USULAN B · Pesanan kiri, tab kanan')]);

(async () => {
  const { b, p, errs } = await buka({ data: DATA, user: SA, viewport: PC, dpr: 1.5 });
  await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(900);
  await p.evaluate((L) => { document.body.insertAdjacentHTML('beforeend', L); document.querySelector('main').scrollTo(0, 0); }, LABEL('SEKARANG · dropdown kolom kanan'));
  await foto(p, '0-sekarang-dropdown');
  for (const t of ['pesanan', 'bayar', 'riwayat']) { await pasangTab(p, 'A', t); await foto(p, `a-${t}`); }
  for (const t of ['bayar', 'kirim']) { await pasangTab(p, 'B', t); await foto(p, `b-${t}`); }
  if (errs.length) console.log('ERROR halaman:', errs);
  await b.close();
})();
