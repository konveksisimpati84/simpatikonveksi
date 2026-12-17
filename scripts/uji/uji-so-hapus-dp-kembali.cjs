// Uji: DP dihapus di Sales Order (mis. ternyata belum masuk) → alur kembali.
// - Popup hapus DP menjelaskan akibatnya & alasan WAJIB.
// - SO belum punya order: status kembali ⏳ Menunggu DP, Saldo DP klien dikoreksi, riwayat & kotak keterangan, SO terkunci lagi di Input Order.
// - SO sudah punya order produksi (pilihan A): produksi tetap jalan, SO diberi tanda ⚠️ DP belum masuk (detail & daftar).
// - Tanda hilang otomatis setelah ada DP diterima lagi. Link customer: kembali menagih DP + alasan (bila dicentang).
// Versi lama: status tetap "Siap produksi" & tidak ada alasan → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const no = (n) => `SO-${YYMM}-000${n}`;
const kep = (id, dpId, extra = {}) => ({ id, status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', dpId, bayarId: 'BY' + id, alokasi: [], clientId: 'C1', oleh: 'Budi (contoh)', at: iso, ...extra });
const SO = (n, extra = {}) => ({ id: 'SO-h' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-02-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [{ id: 'z1', size: 'M', qty: 20, harga: 60000 }] }],
  dpMode: 'persen', dpPersen: 30, status: 'siap', siapAt: iso, disetujuiAt: iso, disetujuiOleh: 'Super Admin', riwayat: [], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const salesOrders = [
  SO(1, { dpDiterima: 1000000, dpKeputusan: [kep('K1', 'DP1', { buktiId: 'B1' })], shareToken: 'SOL-11111111111111111111' }),   // belum ada order
  SO(2, { status: 'produksi', dpDiterima: 1000000, dpKeputusan: [kep('K2', 'DP2')] }),                                          // order sudah dibuat
  SO(3, { status: 'tungguDp', siapAt: '', dpDiterima: 0, shareToken: 'SOL-33333333333333333333', dpKeputusan: [{ ...kep('K3', 'DP3'), status: 'dihapus' }],
    dpDihapus: { at: iso, oleh: 'Super Admin', nominal: 1000000, alasan: 'DP belum masuk rekening', keCustomer: true, kembali: true } }),
  SO(4, { status: 'produksi', dpDiterima: 500000, dpKeputusan: [{ ...kep('K4', 'DP4'), status: 'dihapus' }, kep('K5', 'DP5', { nominal: 500000 })],   // DP baru sudah masuk lagi
    dpDihapus: { at: iso, oleh: 'Super Admin', nominal: 1000000, alasan: 'x', keCustomer: false, kembali: false } }),
  SO(5, { status: 'tungguDp', siapAt: '', dpDiterima: 0, shareToken: 'SOL-55555555555555555555', dpKeputusan: [{ ...kep('K6', 'DP6'), status: 'dihapus' }],
    dpDihapus: { at: iso, oleh: 'Super Admin', nominal: 1000000, alasan: 'rahasia internal', keCustomer: false, kembali: true } }),
];
const dpRow = (id, so) => ({ id, date: HARI_INI, amount: 1000000, method: 'Transfer', note: 'DP ' + so, orderId: so, soId: so, _syncUpdatedAt: iso });
const clients = [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [dpRow('DP1', 'SO-h1'), dpRow('DP2', 'SO-h2')], _syncUpdatedAt: iso }];
const flow = { materials: false, cutting: false, sablon: false, bordir: false, jahit: false, kancing: false, finishing: true };
const orders = [{ id: `ORD-${YYMM}-0002-A`, soId: 'SO-h2', soNomor: no(2), soItemId: 'k', soIsiId: '', date: HARI_INI, client: 'SMA Contoh Sepanjang', type: 'Kaos Olahraga', deadline: '2099-02-20', sizes: { M: 20 }, total: 20,
  status: 'Pending', processFlow: flow, tahapPisah: true, materialStatus: 'Tidak Perlu', shipped: {}, progress: { finishing: { status: 'Belum', workLogs: [] } }, _syncUpdatedAt: iso }];
const soBukti = [{ id: 'B1', soId: 'SO-h1', nominal: 1000000, foto: [], at: iso, _syncUpdatedAt: iso }];
const DATA = { accounts: [ADMIN], salesOrders, clients, orders, soBukti, templates: { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111', paymentBank1Name: 'Simpati' },
  _timestamps: { accounts: iso, salesOrders: iso, clients: iso, orders: iso, soBukti: iso } };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + String(info).slice(0, 300))); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, l);
const lokal = (p, key) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || '[]') : (v || []); } catch (e) { return []; } }, key);
const selesai = async (b) => { if (b) await b.close(); const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length ? 0 : 1); };
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, n) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(600); };
const mulaiHapus = async (p) => { await p.click('[data-so-tab="bayar"]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-so-keputusan="diterima"] [data-so-bayar-lain]'); await p.waitForTimeout(150); await p.click('[data-so-bayar-hapus]'); await p.waitForTimeout(250); };

(async () => {
  let b0;
  { const { b, p, errs } = await buka({ data: DATA, user: ADMIN }); b0 = b;
    // ---- SO 1: belum ada order → kembali Menunggu DP ----
    await bukaSO(p, 1); await mulaiHapus(p);
    const akibat = await p.getAttribute('[data-so-bayar-hapus-tanya]', 'data-so-hapus-akibat').catch(() => null);
    cek('Popup hapus DP menjelaskan: status kembali ⏳ Menunggu DP', akibat === 'kembali' && /Menunggu DP/.test(await p.innerText('[data-so-bayar-hapus-tanya]')), akibat);
    if (akibat === null) await selesai(b);
    await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(400);
    let s1 = (await lokal(p, 'simpati_sales_orders_sync')).find(x => x.id === 'SO-h1');
    cek('Tanpa alasan: DP tidak dihapus', s1 && s1.status === 'siap' && s1.dpKeputusan[0].status === 'diterima', s1 && s1.status);
    await p.fill('[data-so-bayar-hapus-alasan]', 'DP belum masuk rekening'); await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(700);
    s1 = (await lokal(p, 'simpati_sales_orders_sync')).find(x => x.id === 'SO-h1');
    cek('Sesudah hapus: status kembali tungguDp, DP diterima 0', s1.status === 'tungguDp' && s1.dpDiterima === 0 && !s1.siapAt, JSON.stringify({ st: s1.status, dp: s1.dpDiterima }));
    cek('Alasan & tampil ke customer tersimpan (dpDihapus + keputusan)', s1.dpDihapus && s1.dpDihapus.alasan === 'DP belum masuk rekening' && s1.dpDihapus.keCustomer === true && s1.dpKeputusan[0].alasanHapus === 'DP belum masuk rekening', JSON.stringify(s1.dpDihapus));
    cek('Riwayat: Pembayaran dihapus + Status kembali ke Menunggu DP', s1.riwayat.some(r => r.aksi === 'Pembayaran dihapus' && /DP belum masuk/.test(r.ket)) && s1.riwayat.some(r => r.aksi === 'Status kembali ke Menunggu DP'), JSON.stringify(s1.riwayat));
    const kl = (await lokal(p, 'simpati_clients_sync')).find(c => c.id === 'C1');
    cek('Saldo DP klien dikoreksi (baris DP dihapus)', kl && kl.clientDpPayments.find(d => d.id === 'DP1').isDeleted === true, JSON.stringify(kl && kl.clientDpPayments));
    cek('Kotak keterangan "kembali ⏳ Menunggu DP" tampil di detail', await p.locator('[data-so-dp-dihapus="kembali"]').count() === 1 && /DP belum masuk rekening/.test(await p.innerText('[data-so-dp-dihapus]')));
    cek('Bukti customer yang sudah diputus tidak muncul lagi sebagai "perlu dicek"', !/Cek bukti/i.test(await p.innerText('main')) || await p.locator('[data-so-form-cek-dp]:not([data-so-form-cek-dp="manual"])').count() === 0);
    // ---- Input Order: SO 1 terkunci lagi ----
    await keMenu(p, 'Input Order'); await p.waitForTimeout(500); await p.click('[data-io-sumber-btn="so"]').catch(() => {}); await p.waitForTimeout(200);
    const opsi = await p.$$eval('[data-io-pilih-so] option', os => os.map(o => o.value).filter(Boolean));
    cek('Input Order: SO yang DP-nya dihapus tidak bisa dipilih (terkunci)', !opsi.includes('SO-h1') && (await p.innerText('[data-io-so-kunci]')).includes(no(1)), JSON.stringify(opsi));
    // ---- SO 2: order sudah dibuat → produksi tetap jalan, tanda DP belum masuk ----
    await bukaSO(p, 2); await mulaiHapus(p);
    cek('Popup SO yang sudah punya order: "produksi tetap jalan" + tanda DP belum masuk', await p.getAttribute('[data-so-bayar-hapus-tanya]', 'data-so-hapus-akibat') === 'tandai' && /produksi tetap jalan/.test(await p.innerText('[data-so-bayar-hapus-tanya]')));
    await p.fill('[data-so-bayar-hapus-alasan]', 'Salah konfirmasi'); await p.click('[data-so-bayar-hapus-ya]'); await p.waitForTimeout(700);
    const s2 = (await lokal(p, 'simpati_sales_orders_sync')).find(x => x.id === 'SO-h2');
    cek('SO 2 tetap status produksi + dpDihapus (tanda)', s2.status === 'produksi' && s2.dpDiterima === 0 && s2.dpDihapus && s2.dpDihapus.kembali === false && s2.riwayat.some(r => /DP belum masuk/.test(r.aksi)), JSON.stringify({ st: s2.status, d: s2.dpDihapus }));
    cek('Detail SO 2: kotak ⚠️ DP belum masuk', await p.locator('[data-so-dp-dihapus="belum-masuk"]').count() === 1);
    const ord = await lokal(p, 'simpati_orders_sync');
    cek('Order produksi SO 2 tidak berubah', ord.some(o => o.id === `ORD-${YYMM}-0002-A` && !o.isDeleted));
    await keDaftar(p); await p.waitForTimeout(500); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.waitForTimeout(300);
    const tanda = await p.$$eval('[data-so-tanda-dp-belum]', es => es.map(e => e.closest('[data-so-baris]').dataset.soBaris));
    cek('Daftar SO: tanda ⚠️ DP belum masuk hanya di SO 2 (SO 4 sudah ada DP baru)', tanda.length === 1 && tanda[0] === no(2), JSON.stringify(tanda));
    await p.click(`[data-so-baris="${no(4)}"]`); await p.waitForTimeout(500);
    cek('Tanda hilang otomatis setelah ada DP diterima lagi (SO 4)', await p.locator('[data-so-dp-dihapus]').count() === 0);
    cek('Tidak ada error di halaman', !errs.length, errs.join(' | '));
    await b.close(); }
  // ---- Link customer ----
  for (const [tok, harusAda] of [['SOL-33333333333333333333', true], ['SOL-55555555555555555555', false]]) {
    const { b, p, errs } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + tok, data: DATA });
    await p.waitForTimeout(1200);
    const ada = await p.locator('[data-sos-dp-dihapus]').count();
    const pill = await p.innerText('[data-sos-pill]').catch(() => '');
    if (harusAda) cek('Link customer: kembali MENUNGGU DP + "DP sebelumnya belum kami terima: …" + form upload', ada === 1 && /MENUNGGU DP/.test(pill) && /DP belum masuk rekening/.test(await p.innerText('[data-sos-dp-dihapus]')) && await p.locator('[data-sos-bayar]').count() === 1, pill);
    else cek('Link customer: alasan tidak ditampilkan bila tidak dicentang', ada === 0 && /MENUNGGU DP/.test(pill) && !/rahasia/.test(await p.innerText('body')), pill);
    await b.close();
  }
  await selesai(null);
})().catch(e => { console.error(e); process.exit(1); });
