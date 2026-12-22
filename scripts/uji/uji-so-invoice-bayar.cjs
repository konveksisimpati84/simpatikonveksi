// Uji: Paket 1 C/D/E — 1 SO = 1 invoice berjalan + 1 daftar pembayaran + detail SO & link customer + kotak "Pesanan berjalan".
// - Invoice → tab "Siap Ditagih": kiriman SO ditagih berurutan → catatan INV-…-K1, -K2 (harga SO, uang muka SO dipotong otomatis)
// - Cetak invoice SO: 1 nomor INV, dikelompokkan per kiriman, barang belum dikirim abu-abu "belum ditagih"
// - Bayar dari Invoice = dicatat di SO (DP 2), dibagi ke kiriman paling lama dulu; hapus invoice: hanya kiriman terakhir & tanpa pembayaran
// - Detail SO: 5 angka, daftar kiriman, catat pembayaran → "Pelunasan", ubah sebutan, hapus pembayaran hanya Super Admin
// - Link customer: 5 angka + form upload tagihan kiriman (fungsi so_kirim_bukti versi Paket 1)
// - Laporan Keuangan → Ringkasan: "Pesanan berjalan (belum dikirim)" (bukan laba)
// Versi sebelum Paket 1 C/D/E: tidak ada tab Siap Ditagih → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-so-invoice-bayar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SO_NO = `SO-${YYMM}-0001`, INV = `INV-${YYMM}-0001`, SJ = (n) => `SJ-${YYMM}-0001-${n}`;
// SO: Kaos M 10 × 100.000 = 1.000.000. DP 1 300.000 sudah diterima (uang muka di Saldo DP klien).
// Kiriman 1: 4 pcs (400.000), kiriman 2: 3 pcs (300.000) → belum dikirim 3 pcs.
const kirim = (n, pcs) => ({ id: SJ(n), date: HARI_INI, client: 'SMA Contoh Bayar', items: [{ orderId: 'ORD-x', type: 'Kaos', details: `M: ${pcs}`, total: pcs }], total: pcs, note: '', soId: 'SO-i1', soNomor: SO_NO, kirimanKe: n,
  soKirim: [{ itemId: 'K', tipe: 'satuan', jenis: 'Kaos', orderIds: ['ORD-x'], sizes: { M: pcs } }], nilai: pcs * 100000, _syncUpdatedAt: iso });
const so = { id: 'SO-i1', nomor: SO_NO, tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Pak Bayar', clientId: 'C1', instansi: 'SMA Contoh Bayar', marketing: 'Rina', status: 'sebagian', dpMode: 'persen', dpPersen: 30,
  shareToken: 'SOL-' + 'b'.repeat(20), disetujuiAt: iso, isDeleted: false, riwayat: [], _syncUpdatedAt: iso,
  items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }],
  dpDiterima: 300000, dpKeputusan: [{ id: 'SOK-1', buktiId: '', status: 'diterima', nominal: 300000, tanggal: HARI_INI, metode: 'Transfer', catatan: '', dpId: 'DP-1', oleh: 'Sari', at: iso }],
  kirimRekap: [{ sjId: SJ(1), ke: 1, date: HARI_INI, pcs: 4, nilai: 400000 }, { sjId: SJ(2), ke: 2, date: HARI_INI, pcs: 3, nilai: 300000 }] };
// SO lain: Siap produksi, belum ada kiriman (2 × 250.000 = 500.000) → ikut "Pesanan berjalan"
const so2 = { id: 'SO-i2', nomor: `SO-${YYMM}-0002`, tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Bu Lain', instansi: 'TK Lain', marketing: 'Rina', status: 'siap', isDeleted: false, riwayat: [], _syncUpdatedAt: iso,
  items: [{ id: 'J', tipe: 'satuan', jenis: 'Jaket', sizes: [{ id: 'l', size: 'L', qty: 2, harga: 250000 }] }] };
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }, { id: 'u2', username: 'kasir', name: 'Sari', role: 'Kasir', _syncUpdatedAt: iso }];
const clients = [{ id: 'C1', name: 'Pak Bayar', clientDpPayments: [{ id: 'DP-1', date: HARI_INI, amount: 300000, method: 'Transfer', note: `DP ${SO_NO}`, orderId: SO_NO, soId: 'SO-i1' }], _syncUpdatedAt: iso }];
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111', paymentBank1Name: 'Simpati Konveksi' };
let data = { accounts, clients, templates, salesOrders: [so, so2], riwayatPengiriman: [kirim(1, 4), kirim(2, 3)], invoices: [], employees: [{ id: 'E9', name: 'Rina', divisions: ['Marketing'], commissionType: 'Persen', commissionValue: 5 }],
  _timestamps: { salesOrders: iso, riwayatPengiriman: iso, accounts: iso, clients: iso, invoices: iso, employees: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + String(info).slice(0, 300)}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const tangkapCetak = (p) => p.evaluate(() => { window.__cetak = []; window.open = () => ({ document: { open() {}, write(h) { window.__cetak.push(h); }, close() {} }, focus() {}, print() {}, close() {} }); });
const adaTeks = (p, t) => p.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: 2500 }).then(() => true).catch(() => false);
const lanjut = async (p) => {
  const inv = await ls(p, 'simpati_invoices_sync'); const s = await ls(p, 'simpati_sales_orders_sync'); const c = await ls(p, 'simpati_clients_sync');
  data = { ...data, invoices: inv || data.invoices, salesOrders: s || data.salesOrders, clients: c || data.clients, _timestamps: { ...data._timestamps, invoices: new Date().toISOString(), salesOrders: new Date().toISOString(), clients: new Date().toISOString() } };
};
const angka = (p, sel) => p.evaluate((sel) => Object.fromEntries([...document.querySelectorAll(sel)].map(e => [e.dataset.soAngka || e.dataset.sosAngka, Number(e.dataset.nilai || String(e.innerText).replace(/[^\d]/g, '').replace(/^.*?(\d+)$/, '$1'))])), sel);
const angkaTeks = (p, sel) => p.evaluate((sel) => Object.fromEntries([...document.querySelectorAll(sel)].map(e => [e.dataset.sosAngka, Number(((e.querySelector('b') || e).innerText).replace(/[^\d]/g, ''))])), sel);
const bukaSO = async (p) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${SO_NO}"]`); await p.waitForTimeout(500); };
(async () => {
  // ===== 1. Invoice: Siap Ditagih → K1, K2; cetak gabungan; bayar dari invoice; aturan hapus =====
  {
    const { b, p, errs } = await buka({ data });
    await keMenu(p, 'Invoice'); await p.waitForTimeout(800); await tangkapCetak(p);
    cek('Tab "Siap Ditagih" ada (2 kiriman)', !!(await p.$('[data-inv-tab="siap_tagih"]')) && /2/.test(await p.locator('[data-inv-tab="siap_tagih"]').innerText()));
    await p.click('[data-inv-tab="siap_tagih"]'); await p.waitForTimeout(300);
    cek('Daftar Siap Ditagih: SJ-…-1 dan SJ-…-2', !!(await p.$(`[data-inv-siap="${SJ(1)}"]`)) && !!(await p.$(`[data-inv-siap="${SJ(2)}"]`)));
    await p.screenshot({ path: `${OUT}/1-siap-ditagih.jpg`, type: 'jpeg', quality: 80 });
    await p.click(`[data-inv-tagihkan="${SJ(2)}"]`); await p.waitForTimeout(200);
    cek('Kiriman ke-2 sebelum ke-1 → ditolak', await adaTeks(p, `Tagihkan dulu ${SJ(1)}`) && !((await ls(p, 'simpati_invoices_sync')) || []).length);
    await p.click(`[data-inv-tagihkan="${SJ(1)}"]`); await p.waitForTimeout(400);
    await p.click('[data-inv-tab="siap_tagih"]').catch(() => {}); await p.waitForTimeout(200);
    await p.click(`[data-inv-tagihkan="${SJ(2)}"]`); await p.waitForTimeout(500);
    const inv = (await ls(p, 'simpati_invoices_sync')) || [];
    const k1 = inv.find(i => i.id === `${INV}-K1`), k2 = inv.find(i => i.id === `${INV}-K2`);
    cek('Catatan INV-…-K1 (kiriman ke-1, harga SO 4 × 100.000, uang muka 300.000 dipotong)', k1 && k1.invGrup === INV && k1.kirimanKe === 1 && k1.sjId === SJ(1) && k1.soId === 'SO-i1' && k1.linkedDpAmount === 300000
      && k1.invoiceItems.reduce((t, x) => t + (x.sizes || []).reduce((u, z) => u + Number(z.qty || 0) * Number(z.pricePerPcs || 0), 0), 0) === 400000, JSON.stringify(k1));
    cek('Catatan INV-…-K2 (kiriman ke-2, uang muka sudah habis → 0)', k2 && k2.kirimanKe === 2 && !(k2.linkedDpAmount > 0), JSON.stringify(k2 && { l: k2.linkedDpAmount }));
    cek('Komisi ikut marketing SO (Rina 5%)', k1 && k1.marketing === 'Rina' && Number(k1.commissionValue) === 5, k1 && k1.commissionValue);
    await p.click('[data-inv-tab="invoice"]').catch(() => {}); await p.evaluate(() => { const t = [...document.querySelectorAll('main button')].find(x => x.textContent.trim().startsWith('Daftar Invoice')); if (t) t.click(); }); await p.waitForTimeout(400);
    cek('Daftar invoice: tanda "📋 INV-… · kiriman ke-n"', await p.locator(`[data-inv-grup="${INV}"]`).count() === 2);
    await p.click(`[data-inv-cetak="${INV}-K1"]`);
    await p.waitForTimeout(300);
    const cetak = await p.evaluate(() => (window.__cetak || []).join(''));
    cek('Cetak invoice SO: 1 nomor INV + "Kiriman ke-1" & "Kiriman ke-2"', cetak.includes(INV) && !cetak.includes(`${INV}-K1`) && cetak.includes('Kiriman ke-1') && cetak.includes('Kiriman ke-2'), cetak.slice(0, 200));
    cek('Cetak: barang belum dikirim abu-abu "belum ditagih" + DP 1', cetak.includes('Belum dikirim · belum ditagih') && cetak.includes('DP 1'));
    fs.writeFileSync(`${OUT}/cetak-invoice-so.html`, cetak);
    // Bayar dari invoice K2: 250.000 → K1 kurang 100.000 dulu, lalu K2 150.000
    await p.click(`[data-inv-bayar-buka="${INV}-K2"]`); await p.waitForTimeout(300);
    cek('Jendela bayar: info "1 daftar pembayaran SO"', !!(await p.$('[data-inv-bayar-so]')));
    await p.fill('[data-inv-bayar-nominal]', '250000'); await p.setInputFiles('[data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]'); await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(600);
    const inv2 = (await ls(p, 'simpati_invoices_sync')) || [];
    const bayar = (id) => (inv2.find(i => i.id === id) || {}).payments || [];
    cek('Pembayaran 250.000 dibagi: K1 100.000 (lunas) + K2 150.000', bayar(`${INV}-K1`).reduce((t, x) => t + x.amount, 0) === 100000 && bayar(`${INV}-K2`).reduce((t, x) => t + x.amount, 0) === 150000
      && bayar(`${INV}-K1`)[0].bayarId && bayar(`${INV}-K1`)[0].bayarId === bayar(`${INV}-K2`)[0].bayarId, JSON.stringify(inv2.map(i => [i.id, i.payments])));
    cek('Dicatat Super Admin dari menu Invoice: kedua bagian langsung ✅ disetujui (cek otomatis)', [...bayar(`${INV}-K1`), ...bayar(`${INV}-K2`)].every(x => x.cek && x.cek.status === 'setuju' && x.cek.otomatis === true), JSON.stringify(bayar(`${INV}-K1`).map(x => x.cek)));
    const s1 = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-i1');
    const kep = s1 && s1.dpKeputusan.find(k => k.id !== 'SOK-1');
    cek('Tercatat di SO (1 daftar): pembayaran ke-2 + alokasi K1/K2', kep && kep.status === 'diterima' && kep.nominal === 250000 && kep.alokasi.length === 2 && s1.dpDiterima === 550000, JSON.stringify(s1 && s1.dpKeputusan));
    // Hapus K1 (bukan terakhir) & K2 (ada pembayaran) → ditolak
    await p.click(`[data-inv-hapus="${INV}-K1"]`).catch(() => {}); await p.waitForTimeout(200);
    cek('Hapus K1: ada pembayaran → tidak bisa', !!(await p.$('[data-inv-hapus-blokir]')) || await adaTeks(p, 'Hanya tagihan kiriman terakhir'));
    await p.keyboard.press('Escape'); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => ['Tutup', 'Batal'].includes(x.innerText.trim())); if (b) b.click(); });
    cek('Tidak ada error (Invoice)', errs.length === 0, errs.join(' | '));
    await lanjut(p); await b.close();
  }
  // ===== 2. Detail SO (Super Admin): 5 angka, kiriman, catat pelunasan, ubah sebutan, hapus =====
  {
    const { b, p, errs } = await buka({ data });
    await bukaSO(p); await tangkapCetak(p);
    cek('Detail SO: kartu "Pengiriman & tagihan"', !!(await p.$('[data-so-tagihan]')));
    const a = await angka(p, '[data-so-angka]');
    cek('5 angka: total 1.000.000 · dikirim 700.000 · dibayar 550.000 · tagihan 150.000 · sisa 450.000', a.total === 1000000 && a.dikirim === 700000 && a.dibayar === 550000 && a.tagihan === 150000 && a.sisa === 450000, JSON.stringify(a));
    cek('Daftar kiriman: 2 kiriman "Ditagih · INV-…-K1/K2"', await p.locator('[data-so-kiriman-status="ditagih"]').count() === 2);
    const seb = await p.evaluate(() => [...document.querySelectorAll('[data-so-bayar-sebutan]')].map(e => e.dataset.soBayarSebutan));
    cek('Sebutan otomatis: DP 1, DP 2', seb.join(',') === 'DP 1,DP 2', seb.join(','));
    await p.screenshot({ path: `${OUT}/2-detail-so.jpg`, type: 'jpeg', quality: 80, fullPage: true });
    await p.click('[data-so-cetak-invoice]'); await p.waitForTimeout(300);
    cek('Tombol "Cetak invoice SO" di detail SO', (await p.evaluate(() => (window.__cetak || []).join(''))).includes('Kiriman ke-2'));
    // Catat pembayaran 450.000 → K2 150.000 + uang muka 300.000; total dibayar = total SO → "Pelunasan"
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(200);
    const awal = await p.inputValue('[data-so-dp-terima-nominal]').catch(() => '');
    cek('Isian nominal otomatis = tagihan sekarang (150.000)', String(awal) === '150000', awal);
    await p.fill('[data-so-dp-terima-nominal]', '450000'); await p.setInputFiles('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]'); await p.click('[data-so-terima-dp]'); await p.waitForTimeout(700);
    let s = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-i1');
    const seb2 = await p.evaluate(() => [...document.querySelectorAll('[data-so-bayar-sebutan]')].map(e => e.dataset.soBayarSebutan));
    cek('Pembayaran ke-3 = "Pelunasan" (dibayar 1.000.000)', seb2.join(',') === 'DP 1,DP 2,Pelunasan' && s.dpDiterima === 1000000, seb2.join(',') + ' ' + (s && s.dpDiterima));
    const a2 = await angka(p, '[data-so-angka]');
    cek('Sesudah pelunasan: tagihan 0, sisa 0', a2.tagihan === 0 && a2.sisa === 0, JSON.stringify(a2));
    const inv = (await ls(p, 'simpati_invoices_sync')) || [];
    const cl = ((await ls(p, 'simpati_clients_sync')) || []).find(c => c.id === 'C1');
    cek('K2 lunas (150.000 masuk K2) + uang muka 300.000 di Saldo DP klien (soId)', (inv.find(i => i.id === `${INV}-K2`).payments || []).filter(x => !x.isDeleted).reduce((t, x) => t + x.amount, 0) === 300000
      && cl.clientDpPayments.filter(d => !d.isDeleted && d.soId === 'SO-i1').reduce((t, d) => t + d.amount, 0) === 600000, JSON.stringify(cl && cl.clientDpPayments));
    // Ubah sebutan DP 2 → "DP Kain"
    await p.evaluate(() => { const r = [...document.querySelectorAll('[data-so-bayar-sebutan="DP 2"]')][0]; r.querySelector('[data-so-sebutan-ubah]').click(); }); await p.waitForTimeout(150);
    await p.fill('[data-so-sebutan-input]', 'DP Kain'); await p.click('[data-so-sebutan-simpan]'); await p.waitForTimeout(300);
    s = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-i1');
    cek('Sebutan bisa diubah ("DP Kain")', s.dpKeputusan.some(k => k.sebutan === 'DP Kain') && !!(await p.$('[data-so-bayar-sebutan="DP Kain"]')));
    // Hapus Pelunasan (Super Admin)
    await p.evaluate(() => document.querySelector('[data-so-bayar-sebutan="Pelunasan"] [data-so-bayar-hapus]').click()); await p.waitForTimeout(150);
    await p.fill('[data-so-bayar-hapus-alasan]', 'Salah catat (uji)'); await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(600);
    s = ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-i1');
    const inv3 = (await ls(p, 'simpati_invoices_sync')) || [];
    const cl3 = ((await ls(p, 'simpati_clients_sync')) || []).find(c => c.id === 'C1');
    cek('Hapus pembayaran: status "dihapus", invoice & Saldo DP ikut dikoreksi', s.dpDiterima === 550000 && s.dpKeputusan.some(k => k.status === 'dihapus')
      && (inv3.find(i => i.id === `${INV}-K2`).payments || []).filter(x => !x.isDeleted).reduce((t, x) => t + x.amount, 0) === 150000
      && cl3.clientDpPayments.filter(d => !d.isDeleted && d.soId === 'SO-i1').reduce((t, d) => t + d.amount, 0) === 300000 && !!(await p.$('[data-so-keputusan="dihapus"]')), JSON.stringify(s.dpKeputusan.map(k => [k.status, k.nominal])));
    await p.screenshot({ path: `${OUT}/3-detail-so-bayar.jpg`, type: 'jpeg', quality: 80, fullPage: true });
    cek('Tidak ada error (detail SO)', errs.length === 0, errs.join(' | '));
    await lanjut(p); await b.close();
  }
  // ===== 3. Kasir: tidak ada tombol hapus pembayaran =====
  {
    const { b, p, errs } = await buka({ data, user: accounts[1] });
    await bukaSO(p);
    cek('Kasir: daftar pembayaran tampil, tanpa tombol Hapus', await p.locator('[data-so-bayar-sebutan]').count() === 2 && !(await p.$('[data-so-bayar-hapus]')) && !!(await p.$('[data-so-kwitansi]')));
    cek('Tidak ada error (Kasir)', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  // ===== 4. Link customer: 5 angka + upload bukti tagihan kiriman =====
  {
    const cloudBukti = [];
    const soKirimBukti = (a) => {
      const s = data.salesOrders.find(x => x.shareToken === a.token);
      if (!s || !['tungguDp', 'siap', 'produksi', 'sebagian', 'selesai'].includes(s.status)) return { ok: false, alasan: 'status' };
      const id = 'SOB-' + Date.now(); cloudBukti.push({ id, soId: s.id, nominal: a.nominal }); return { ok: true, id, at: new Date().toISOString() };
    };
    const { b, p, errs } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + so.shareToken, data: { ...data, soBukti: [] }, rpc: { so_kirim_bukti: soKirimBukti } });
    await p.waitForTimeout(1200);
    const a = await angkaTeks(p, '[data-sos-angka]');
    cek('Link customer: total 1.000.000 · dikirim 700.000 · dibayar 550.000 · tagihan 150.000', a.total === 1000000 && a.dikirim === 700000 && a.dibayar === 550000 && a.tagihan === 150000, JSON.stringify(a));
    cek('Link customer: daftar kiriman & pembayaran (DP 1, DP Kain)', await p.locator('[data-sos-bayar-no]').count() === 2 && /DP Kain/.test(await p.locator('[data-sos-rekap]').innerText()));
    cek('Form upload bukti tagihan kiriman tampil', !!(await p.$('[data-sos-input-foto]')) && await adaTeks(p, 'Transfer tagihan barang yang sudah dikirim'));
    await p.screenshot({ path: `${OUT}/4-link-customer.jpg`, type: 'jpeg', quality: 80, fullPage: true });
    await p.setInputFiles('[data-sos-input-foto]', [{ name: 'bukti.png', mimeType: 'image/png', buffer: await p.screenshot() }]); await p.waitForTimeout(1200);
    await p.fill('[data-sos-nominal]', '150000').catch(() => {}); await p.click('[data-sos-kirim]'); await p.waitForTimeout(1200);
    cek('Bukti tagihan terkirim (so_kirim_bukti, status Sebagian dikirim)', cloudBukti.length === 1 && cloudBukti[0].nominal === 150000, JSON.stringify(cloudBukti));
    cek('Tidak ada error (link customer)', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  // ===== 5. Laporan Keuangan: kotak Pesanan berjalan =====
  {
    const { b, p, errs } = await buka({ data });
    await keMenu(p, 'Laporan Keuangan'); await p.waitForTimeout(900);
    const v = await p.evaluate(() => { const e = document.querySelector('[data-keu-pesanan-berjalan]'); return e ? Number(e.dataset.keuPesananBerjalan) : null; });
    cek('Ringkasan: "Pesanan berjalan (belum dikirim)" = 300.000 + 500.000 = 800.000', v === 800000, v);
    cek('Kotak menyebut "belum termasuk pendapatan & laba"', await adaTeks(p, 'belum termasuk pendapatan & laba'));
    await p.evaluate(() => document.querySelector('[data-keu-pesanan-berjalan]').scrollIntoView({ block: 'center' })).catch(() => {});
    await p.screenshot({ path: `${OUT}/5-laporan-pesanan-berjalan.jpg`, type: 'jpeg', quality: 80 });
    cek('Tidak ada error (Laporan)', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus}/${hasil.length} lulus`);
  process.exit(lulus === hasil.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
