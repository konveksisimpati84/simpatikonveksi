// Uji: Bagian B (Tahap 4) — Input Order dari Sales Order & order langsung.
// - Input Order: pilihan 📄 Dari Sales Order / ✍️ Langsung. Hanya SO yang DP-nya diterima (atau diizinkan tanpa DP) bisa dipilih.
//   Barang SO (satuan; paket per isi) mengisi form otomatis. Nomor ORD-YYMM-NNNN-A/B mengikuti nomor SO. SO → status Produksi.
// - Order langsung oleh akun selain Super Admin: nomor ORD-YYMM-NNNN (urutan bersama SO), status menunggu approval,
//   tidak tampil di Proses Produksi, SPK ditolak, Super Admin menyetujui di Dashboard.
// - Urutan nomor: ORD-YYMM-… tidak lagi terbaca 2612 (nomor duplikat berikutnya tidak jadi ORD-2613).
// - Detail SO: kartu Order produksi + "＋ Buat order"; Super Admin "Izinkan produksi tanpa DP" (alasan wajib).
// - Pengiriman: order dari SO dengan DP 2 "sebelum kirim" belum masuk → kirim ditahan; Super Admin bisa mengizinkan dengan alasan.
// Versi lama: Input Order tidak punya pilihan "Dari Sales Order" → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const ADMIN2 = { id: 'u2', username: 'admin2', name: 'Dewi Admin', role: 'Admin', _syncUpdatedAt: iso };
const accounts = [ADMIN, ADMIN2];
const employees = [{ id: 'E1', name: 'Rina', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif' }, { id: 'E2', name: 'Karyawan Contoh', divisions: ['Jahit'] }];
const no = (n) => `SO-${YYMM}-000${n}`;
const SO = (n, extra = {}) => ({ id: 'SO-b' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-02-20', pemesan: 'Koperasi Guru', clientId: 'C1', instansi: 'SMA Contoh', marketing: 'Rina', hpCustomer: '',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z1', size: 'S', qty: 10, harga: 50000 }, { id: 'z2', size: 'M', qty: 5, harga: 50000 }] },
    { id: 'p', tipe: 'paket', judul: 'Setelan PDH Guru', satuan: 'setel', jumlahSetel: 10, hargaSetel: 200000, isi: [
      { id: 'i1', jenis: 'Kemeja PDH', perSetel: 1, harga: 120000, sizes: [{ id: 'a', size: 'M', qty: 6 }, { id: 'b', size: 'L', qty: 4 }] },
      { id: 'i2', jenis: 'Celana PDH', perSetel: 1, harga: 80000, sizes: [{ id: 'c', size: '30', qty: 5 }, { id: 'd', size: '32', qty: 5 }] }] }],
  dpMode: 'persen', dpPersen: 30, status: 'siap', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 500000, riwayat: [], isDeleted: false, _syncUpdatedAt: iso, ...extra });
// SO 3: DP bertahap, DP 1 sudah, DP 2 "sebelum kirim" belum → order siap kirim ditahan di Pengiriman
const SO3 = SO(3, { status: 'produksi', items: [{ id: 't', tipe: 'satuan', jenis: 'Topi', sizes: [{ id: 'z', size: 'All size', qty: 10, harga: 20000 }] }],
  dpMode: 'bertahap', dpTahap: [{ id: 't1', mode: 'persen', persen: 30, kapan: 'produksi' }, { id: 't2', mode: 'persen', persen: 40, kapan: 'kirim' }],
  dpDiterima: 60000, dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 60000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Sari', at: iso }] });
const salesOrders = [SO(1), SO(2, { status: 'tungguDp', dpDiterima: 0 }), SO3];
const log = (size, qty, i) => ({ id: 'wl-' + size + i, empId: 'E2', size, qty, isReported: false, checkBefore: true, checkAfter: true, createdAt: iso, _syncUpdatedAt: iso });
const flow = { materials: false, cutting: false, sablon: false, bordir: false, jahit: false, kancing: false, finishing: true };
const orders = [
  { id: 'ORD-414', date: '2026-11-01', client: 'SD Lama', type: 'Kemeja', deadline: '2099-01-01', sizes: { M: 5 }, total: 5, status: 'Pending', processFlow: flow, tahapPisah: true, materialStatus: 'Tidak Perlu', shipped: {}, progress: { finishing: { status: 'Belum', workLogs: [] } }, _syncUpdatedAt: iso },
  { id: `ORD-${YYMM}-0003-A`, soId: 'SO-b3', soNomor: no(3), soItemId: 't', soIsiId: '', soBarang: '👕 Topi', date: HARI_INI, client: 'SMA Contoh', type: 'Topi', deadline: '2099-02-20', sizes: { 'All size': 10 }, total: 10,
    status: 'Siap Kirim', processFlow: flow, tahapPisah: true, materialStatus: 'Tidak Perlu', shipped: {}, progress: { finishing: { status: 'Selesai', workLogs: [log('All size', 10, 0)] } }, _syncUpdatedAt: iso },
];
const clients = [{ id: 'C1', name: 'Koperasi Guru', _syncUpdatedAt: iso }];
const DATA = { accounts, employees, salesOrders, orders, clients, _timestamps: { accounts: iso, employees: iso, salesOrders: iso, orders: iso, clients: iso } };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + String(info).slice(0, 300))); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, l);
const lokal = (p, key) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || '[]') : (v || []); } catch (e) { return []; } }, key);
const body = (p) => p.evaluate(() => document.body.innerText);
const selesai = async (b) => { if (b) await b.close(); const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length ? 0 : 1); };
const isiField = async (p, placeholder, v) => p.fill(`main input[placeholder="${placeholder}"]`, v);

(async () => {
  // ===== 1. Super Admin: Input Order dari SO =====
  { const { b, p, errs } = await buka({ data: DATA, user: ADMIN });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(500);
    const ada = await p.locator('[data-io-sumber-btn="so"]').count();
    cek('Input Order punya pilihan 📄 Dari Sales Order / ✍️ Langsung', ada === 1 && await p.locator('[data-io-sumber-btn="langsung"]').count() === 1, 'tidak ada');
    if (!ada) await selesai(b);
    const opsi = await p.$$eval('[data-io-pilih-so] option', os => os.map(o => o.value).filter(Boolean));
    cek('Hanya SO siap produksi yang bisa dipilih (SO 2 menunggu DP terkunci)', opsi.includes('SO-b1') && !opsi.includes('SO-b2') && /🔒/.test(await p.innerText('[data-io-so-kunci]')) && (await p.innerText('[data-io-so-kunci]')).includes(no(2)), JSON.stringify(opsi));
    await p.selectOption('[data-io-pilih-so]', 'SO-b1'); await p.waitForTimeout(200);
    const barang = await p.$$eval('[data-io-barang]', es => es.map(e => e.dataset.ioBarang));
    cek('Barang SO: satuan 1 baris, paket per isi (Kemeja & Celana)', barang.join(',') === 'k|,p|i1,p|i2', JSON.stringify(barang));
    await p.click('[data-io-pakai="k|"]'); await p.waitForTimeout(200);
    const isian = await p.evaluate(() => ({ client: document.querySelector('main input[placeholder="Misal: SMP 1 Harapan"]').value, type: document.querySelector('main input[placeholder="Pilih atau ketik jenis produksi..."]').value,
      mkt: document.querySelector('[data-order-marketing]').value, dl: [...document.querySelectorAll('main input[type=date]')][1].value }));
    cek('Isian terisi dari SO (instansi, jenis, marketing, deadline)', isian.client === 'SMA Contoh' && isian.type === 'Kaos Olahraga' && isian.mkt === 'Rina' && isian.dl === '2099-02-20', JSON.stringify(isian));
    const qty = await p.$$eval('main input[type=number][placeholder="0"]', es => es.slice(0, 3).map(e => e.value));
    cek('Ukuran terisi dari SO (S 10, M 5)', qty[0] === '10' && qty[1] === '5', JSON.stringify(qty));
    cek('Harga jual tidak tampil di Input Order', !/50\.000|Rp\s?50/.test(await p.innerText('[data-io-barang-so]')));
    await p.click('main button[type=submit]'); await p.waitForTimeout(600);
    let ord = await lokal(p, 'simpati_orders_sync');
    const oA = ord.find(o => o.id === `ORD-${YYMM}-0001-A`);
    cek(`Order tersimpan dengan nomor ORD-${YYMM}-0001-A & kaitan SO`, oA && oA.soId === 'SO-b1' && oA.soItemId === 'k' && oA.total === 15 && !oA.approval, JSON.stringify(oA && { id: oA.id, soId: oA.soId, total: oA.total, approval: oA.approval }));
    let sos = await lokal(p, 'simpati_sales_orders_sync');
    const s1 = sos.find(x => x.id === 'SO-b1');
    cek('SO berubah jadi Produksi + riwayat "Order dibuat"', s1 && s1.status === 'produksi' && (s1.riwayat || []).some(r => r.aksi === 'Order dibuat' && r.ket.includes(oA && oA.id)), JSON.stringify(s1 && s1.status));

    // Detail SO: kartu order produksi + Buat order
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(400);
    await p.click(`[data-so-baris="${no(1)}"]`); await p.waitForTimeout(300);
    const st = await p.$$eval('[data-so-order-barang]', es => es.map(e => e.dataset.soOrderBarang + ':' + (e.querySelector('[data-so-order-sudah]') ? 'sudah' : 'belum')));
    cek('Detail SO: kartu Order produksi (Kaos sudah, Kemeja & Celana belum)', st.join(',') === 'k|:sudah,p|i1:belum,p|i2:belum', JSON.stringify(st));
    await p.click('[data-so-buat-order="p|i2"]'); await p.waitForTimeout(600);
    const dari = await p.locator('[data-io-dari-so]').count() ? await p.innerText('[data-io-dari-so]') : '';
    cek('"＋ Buat order" membuka Input Order dengan Celana PDH terisi', /Celana PDH/.test(dari) && (await p.inputValue('main input[placeholder="Pilih atau ketik jenis produksi..."]')) === 'Celana PDH', dari);
    await p.click('main button[type=submit]'); await p.waitForTimeout(600);
    ord = await lokal(p, 'simpati_orders_sync');
    const oB = ord.find(o => o.id === `ORD-${YYMM}-0001-B`);
    cek(`Order kedua dari SO yang sama: ORD-${YYMM}-0001-B (isi paket)`, oB && oB.soIsiId === 'i2' && oB.paketJudul === 'Setelan PDH Guru' && oB.total === 10, JSON.stringify(oB && { id: oB.id, isi: oB.soIsiId, total: oB.total }));

    // Izinkan produksi tanpa DP (SO 2)
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '← Daftar SO'); if (b) b.click(); }); await p.waitForTimeout(200);
    await p.click(`[data-so-baris="${no(2)}"]`); await p.waitForTimeout(300);
    await p.click('[data-so-izin-tanpa-dp]'); await p.waitForTimeout(100);
    await p.click('[data-so-izin-tanpa-dp-ya]'); await p.waitForTimeout(300);
    sos = await lokal(p, 'simpati_sales_orders_sync');
    cek('Izinkan tanpa DP: alasan wajib', (sos.find(x => x.id === 'SO-b2') || {}).status === 'tungguDp', '');
    await p.fill('[data-so-alasan-tanpa-dp]', 'Sekolah langganan, bayar setelah barang diterima');
    await p.click('[data-so-izin-tanpa-dp-ya]'); await p.waitForTimeout(400);
    sos = await lokal(p, 'simpati_sales_orders_sync');
    const s2 = sos.find(x => x.id === 'SO-b2');
    cek('Super Admin mengizinkan produksi tanpa DP → Siap produksi, alasan tercatat', s2.status === 'siap' && s2.izinTanpaDp && /langganan/.test(s2.izinTanpaDp.alasan) && (s2.riwayat || []).some(r => r.aksi === 'Izin produksi tanpa DP'), JSON.stringify(s2.izinTanpaDp));
    await keMenu(p, 'Input Order'); await p.waitForTimeout(400);
    const opsi2 = await p.$$eval('[data-io-pilih-so] option', os => os.map(o => o.value).filter(Boolean));
    cek('SO yang diizinkan tanpa DP bisa dipilih di Input Order', opsi2.includes('SO-b2'), JSON.stringify(opsi2));

    // Order langsung oleh Super Admin langsung masuk produksi + nomor urutan bersama SO
    await p.click('[data-io-sumber-btn="langsung"]'); await p.waitForTimeout(150);
    await p.locator('main input[type=date]').nth(1).fill('2099-03-01');
    await isiField(p, 'Misal: SMP 1 Harapan', 'SD Langsung'); await isiField(p, 'Pilih atau ketik jenis produksi...', 'Rompi');
    await p.locator('main input[type=number][placeholder="0"]').first().fill('7');
    await p.click('main button[type=submit]'); await p.waitForTimeout(600);
    ord = await lokal(p, 'simpati_orders_sync');
    const oL = ord.find(o => o.client === 'SD Langsung');
    cek(`Order langsung Super Admin: nomor ORD-${YYMM}-0004 (lanjut dari SO-${YYMM}-0003), langsung disetujui`, oL && oL.id === `ORD-${YYMM}-0004` && oL.approval === 'disetujui', JSON.stringify(oL && { id: oL.id, approval: oL.approval }));
    cek('Tidak ada error di halaman (Super Admin)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2. Akun Admin biasa: order langsung menunggu approval =====
  let simpan = null;
  { const { b, p, errs } = await buka({ data: DATA, user: ADMIN2 });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(500);
    await p.click('[data-io-sumber-btn="langsung"]'); await p.waitForTimeout(150);
    cek('Info: order langsung menunggu approval Super Admin', /menunggu approval Super Admin/.test(await p.innerText('[data-io-info-langsung]')));
    await p.locator('main input[type=date]').nth(1).fill('2099-03-01');
    await isiField(p, 'Misal: SMP 1 Harapan', 'SMP Tanpa SO'); await isiField(p, 'Pilih atau ketik jenis produksi...', 'Jaket');
    await p.locator('main input[type=number][placeholder="0"]').first().fill('12');
    await p.click('main button[type=submit]'); await p.waitForTimeout(700);
    const ord = await lokal(p, 'simpati_orders_sync');
    const oM = ord.find(o => o.client === 'SMP Tanpa SO');
    cek(`Order langsung: nomor ORD-${YYMM}-0004, status menunggu approval`, oM && oM.id === `ORD-${YYMM}-0004` && oM.approval === 'menunggu' && oM.diajukanOleh === 'Dewi Admin', JSON.stringify(oM && { id: oM.id, approval: oM.approval }));
    cek('Sesudah simpan pindah ke Dashboard: panel approval tampil (tanpa tombol Setujui untuk akun ini)', await p.locator(`[data-approval-order="${oM && oM.id}"]`).count() === 1 && await p.locator('[data-approval-setujui]').count() === 0, '');
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(500);
    await p.waitForTimeout(3500); // tunggu pesan toast (berisi nomor order) hilang
    cek('Order menunggu approval tidak tampil di Proses Produksi', !(await p.innerText('main')).includes(oM.id) && (await p.innerText('main')).includes('ORD-414'), '');
    // Duplikat order lama: nomor baru tidak jadi ORD-2613 / ORD-415 dari nomor 2612
    await keMenu(p, 'Dashboard'); await p.waitForTimeout(400);
    await p.locator('[data-dash-dup="ORD-414"]:visible').first().click(); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Ya, Duplikat/i.test(e.innerText.trim())); if (b) b.click(); });
    await p.waitForTimeout(800);
    const ord2 = await lokal(p, 'simpati_orders_sync');
    const dup = ord2.find(o => o.id !== 'ORD-414' && o.client === 'SD Lama');
    cek(`Duplikat: nomor ORD-${YYMM}-0005 (bukan ORD-${Number(YYMM) + 1}), tanpa kaitan SO, menunggu approval`, dup && dup.id === `ORD-${YYMM}-0005` && !dup.soId && dup.approval === 'menunggu', JSON.stringify(dup && { id: dup.id, approval: dup.approval }));
    simpan = ord2;
    cek('Tidak ada error di halaman (Admin biasa)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 3. Super Admin menyetujui; SPK ditolak sebelum disetujui =====
  { const { b, p, errs } = await buka({ data: { ...DATA, orders: simpan }, user: ADMIN });
    await keMenu(p, 'Dashboard'); await p.waitForTimeout(500);
    const id = `ORD-${YYMM}-0004`;
    cek('Super Admin melihat panel approval dengan tombol Setujui', await p.locator(`[data-approval-setujui="${id}"]`).count() === 1);
    const rowPrint = p.locator('tr', { hasText: id }).locator('button[title^="Cetak SP"]');
    if (await rowPrint.count()) { await rowPrint.first().click(); await p.waitForTimeout(300); }
    cek('SPK order yang belum disetujui ditolak', /menunggu approval Super Admin\. SPK/.test(await body(p)), '');
    await p.click(`[data-approval-setujui="${id}"]`); await p.waitForTimeout(400);
    const ord = await lokal(p, 'simpati_orders_sync');
    cek('Setujui → approval disetujui', (ord.find(o => o.id === id) || {}).approval === 'disetujui');
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(500);
    cek('Sesudah disetujui masuk Proses Produksi', (await body(p)).includes(id));
    cek('Tidak ada error di halaman (approval)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 4. Pengiriman: DP 2 sebelum kirim belum masuk =====
  for (const user of [ADMIN2, ADMIN]) {
    const { b, p, errs } = await buka({ data: DATA, user });
    await keMenu(p, 'Pengiriman'); await p.waitForTimeout(500);
    await p.evaluate(() => { const e = [...document.querySelectorAll('div')].find(d => d.className.includes('cursor-pointer') && /SMA Contoh/.test(d.innerText)); if (e) e.click(); });
    await p.waitForTimeout(200);
    await p.evaluate((id) => { const r = [...document.querySelectorAll('input[type=checkbox]')].find(c => c.parentElement && c.parentElement.innerText.includes(id)); if (r) r.click(); }, `ORD-${YYMM}-0003-A`);
    await p.waitForTimeout(150);
    await p.evaluate(() => { const k = [...document.querySelectorAll('button')].find(e => /^Kirim \(1 Order\)/.test(e.innerText.trim())); if (k) k.click(); });
    await p.waitForTimeout(300);
    const warn = await p.locator('[data-kirim-dp-kurang]').count() ? await p.innerText('[data-kirim-dp-kurang]') : '';
    const sa = user === ADMIN;
    cek(`${sa ? 'Super Admin' : 'Admin biasa'}: peringatan "DP 2 belum masuk" di jendela kirim`, /DP 2 belum masuk/.test(warn) && warn.includes(no(3)), warn);
    await p.fill('[data-kirim-dp-kurang] ~ * input[type=number], .p-3 input[type=number]', '10').catch(async () => { await p.locator('input[type=number][max]').first().fill('10'); });
    if (!sa) {
      cek('Admin biasa: tidak ada pilihan izinkan kirim', await p.locator('[data-kirim-izin]').count() === 0);
      await p.click('[data-kirim-proses]'); await p.waitForTimeout(400);
      const ord = await lokal(p, 'simpati_orders_sync');
      const o = ord.find(x => x.id === `ORD-${YYMM}-0003-A`);
      cek('Admin biasa: kirim ditolak, barang belum tercatat terkirim', (!o || !o.shipped || !o.shipped['All size']) && /DP 2 .* belum masuk/.test(await body(p)), JSON.stringify(o && o.shipped));
    } else {
      await p.check('[data-kirim-izin]'); await p.waitForTimeout(100);
      await p.click('[data-kirim-proses]'); await p.waitForTimeout(300);
      let ord = await lokal(p, 'simpati_orders_sync');
      cek('Super Admin: centang izin tanpa alasan → masih ditolak', !((ord.find(x => x.id === `ORD-${YYMM}-0003-A`) || {}).shipped || {})['All size']);
      await p.fill('[data-kirim-izin-alasan]', 'Customer janji transfer besok');
      const popup = b.contexts()[0].waitForEvent('page', { timeout: 3000 }).catch(() => null);
      await p.click('[data-kirim-proses]'); await p.waitForTimeout(600); await popup;
      ord = await lokal(p, 'simpati_orders_sync');
      const o = ord.find(x => x.id === `ORD-${YYMM}-0003-A`) || {};
      const rp = await lokal(p, 'simpati_riwayat_sj_sync');
      cek('Super Admin dengan alasan: barang terkirim & alasan tercatat di surat jalan', (o.shipped || {})['All size'] === 10 && JSON.stringify(rp).includes('izin Super Admin: Customer janji transfer besok'), JSON.stringify(o.shipped) + ' ' + JSON.stringify(rp).slice(0, 200));
    }
    cek(`Tidak ada error di halaman (Pengiriman ${sa ? 'Super Admin' : 'Admin'})`, errs.length === 0, errs.join(' | '));
    await b.close();
  }
  await selesai(null);
})().catch(e => { console.error(e); process.exit(1); });
