// Uji: Bagian A "Nama tidak dobel"
// - Data Master → tab 📣 Marketing: daftar dari Data Karyawan divisi Marketing, nama marketing di order/invoice/SO yang belum
//   terdaftar + saran mirip, Gabungkan (tulisan lama diganti ke nama resmi, invoice yang sudah direkap komisi tidak diubah,
//   nama lama jadi "nama lain"), Batalkan, ＋ Tambah.
// - Klien & Instansi: filter Semua | 🏫 Instansi | 👤 Pemesan + kotak nama ganda (hapus / nama lain / 🔒 terkunci).
// - Kolom Marketing di Input Order, Invoice, Sales Order dipilih dari daftar (marketing aktif saja).
// - Form SO: pemesan / instansi MIRIP diperingatkan & tidak bisa disimpan sebelum dijawab; nama baru masuk Data Master.
// Versi lama: tab Marketing tidak ada → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date();
const iso = now.toISOString();
const HARI_INI = iso.slice(0, 10);

const employees = [
  { id: 'E1', name: 'Rina Lestari', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif', commissionType: 'Persen', commissionValue: '5' },
  { id: 'E2', name: 'Budi Santoso', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif' },
  { id: 'E3', name: 'Doni Lama', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Nonaktif' },
  { id: 'E4', name: 'Joko Penjahit', divisions: ['Jahit'], salaryTypes: ['Produksi'], status: 'Aktif' },
];
const ORD = (id, marketing, client) => ({ id, date: HARI_INI, client, type: 'Kaos', qty: 10, status: 'Menunggu', marketing, _syncUpdatedAt: iso });
const orders = [ORD('ORD-1', 'Rina Lestari, S.Pd', 'SMA Negeri 1'), ORD('ORD-2', 'Rina Lestari, S.Pd', 'SMP Negeri 2'), ORD('ORD-3', 'Budi Santoso', 'SMPN 2'), ORD('ORD-4', 'Andi Baru', 'SMA Negeri 1')];
const INV = (id, extra) => ({ id, date: HARI_INI, customer: 'SMA Negeri 1', invoiceItems: [{ productionType: 'Kaos', sizes: [{ size: 'M', qty: 10, pricePerPcs: 50000 }] }], _syncUpdatedAt: iso, ...extra });
const invoices = [INV('INV-1', { marketing: 'Rina Lestari, S.Pd' }), INV('INV-2', { marketing: 'Rina Lestari, S.Pd', commissionRekapId: 'REK-1' }), INV('INV-3', { customer: 'SDN 5', marketing: 'Budi Santoso' })];
const salesOrders = [{ id: 'SO-a', nomor: 'SO-2612-0001', tanggal: HARI_INI, deadline: '2099-01-01', pemesan: 'Pak Andris', clientId: 'C7', instansi: 'SMA Negeri 1', marketing: 'Rina Lestari, S.Pd', hpCustomer: '',
  items: [{ id: 'i1', tipe: 'satuan', jenis: 'Topi', sizes: [{ id: 'z', size: 'All size', qty: 10, harga: 20000 }] }], dpMode: '', status: 'draf', riwayat: [], _syncUpdatedAt: iso }];
const clients = [
  { id: 'C1', name: 'SMA Negeri 1', _syncUpdatedAt: iso },
  { id: 'C2', name: 'SMAN 1', phone: '', address: 'Jl. Contoh 1', _syncUpdatedAt: iso },
  { id: 'C3', name: 'SMP Negeri 2', _syncUpdatedAt: iso },
  { id: 'C4', name: 'SMPN 2', _syncUpdatedAt: iso },
  { id: 'C5', name: 'SD Negeri 5', clientDpPayments: [{ id: 'DP-1', date: HARI_INI, amount: 100000, method: 'Transfer' }], _syncUpdatedAt: iso },
  { id: 'C6', name: 'SDN 5', _syncUpdatedAt: iso },
  { id: 'C7', name: 'Pak Andris', phone: '081234567890', _syncUpdatedAt: iso },
];
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }];
const DATA = { accounts, employees, orders, invoices, salesOrders, clients, _timestamps: { accounts: iso, employees: iso, orders: iso, invoices: iso, salesOrders: iso, clients: iso } };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const keMenu = (p, label) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, label);
const lokal = (p, key) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || '[]') : (v || []); } catch (e) { return []; } }, key);
const teks = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
const selesai = async (b) => { if (b) await b.close(); const n = hasil.filter(Boolean).length; console.log(`\n${n}/${hasil.length} lulus`); process.exit(n === hasil.length ? 0 : 1); };

(async () => {
  // ===== 1. Tab Marketing =====
  { const { b, p, errs } = await buka({ data: DATA });
    await keMenu(p, 'Data Master'); await p.waitForTimeout(500);
    const adaTab = await p.locator('[data-dm-tab="marketing"]').count();
    cek('Data Master punya tab 📣 Marketing', adaTab === 1, 'tab tidak ada');
    if (!adaTab) await selesai(b);
    await p.click('[data-dm-tab="marketing"]'); await p.waitForTimeout(400);
    const resmi = await p.evaluate(() => [...document.querySelectorAll('[data-mkt-resmi]')].map(e => e.dataset.mktResmi));
    cek('Daftar resmi = karyawan divisi Marketing (bukan penjahit)', resmi.join('|') === 'Budi Santoso|Doni Lama|Rina Lestari', JSON.stringify(resmi));
    cek('Marketing nonaktif diberi tanda', /Nonaktif/.test(await teks(p, '[data-mkt-resmi="Doni Lama"]')));
    const belum = await p.evaluate(() => [...document.querySelectorAll('[data-mkt-belum]')].map(e => e.dataset.mktBelum));
    cek('Nama belum terdaftar: "Rina Lestari, S.Pd" dan "Andi Baru"', belum.length === 2 && belum.includes('Rina Lestari, S.Pd') && belum.includes('Andi Baru'), JSON.stringify(belum));
    const tRina = await teks(p, '[data-mkt-belum="Rina Lestari, S.Pd"]');
    cek('Pemakaian & saran mirip tampil (2 order · 2 invoice · 1 SO · mirip Rina Lestari)', /2 order/.test(tRina) && /2 invoice/.test(tRina) && /1 SO/.test(tRina) && /mirip\s*Rina Lestari/.test(tRina), tRina);

    await p.click('[data-mkt-gabung="Rina Lestari, S.Pd"]'); await p.waitForTimeout(200);
    const tujuan = await p.$eval('[data-mkt-tujuan]', s => s.options[s.selectedIndex].text);
    const rencana = await teks(p, '[data-mkt-rencana]');
    cek('Popup Gabungkan: tujuan otomatis Rina Lestari, isi 2 order · 1 invoice · 1 SO, 1 invoice direkap tidak diubah', tujuan === 'Rina Lestari' && /2 order/.test(rencana) && /1 invoice/.test(rencana) && /1 Sales Order/.test(rencana) && /1 invoice yang komisinya sudah direkap tidak diubah/.test(rencana), tujuan + ' | ' + rencana);
    await p.click('[data-mkt-gabung-ya]'); await p.waitForTimeout(500);
    let ord = await lokal(p, 'simpati_orders_sync'), inv = await lokal(p, 'simpati_invoices_sync'), so = await lokal(p, 'simpati_sales_orders_sync'), emp = await lokal(p, 'simpati_employees_sync');
    const o1 = ord.find(o => o.id === 'ORD-1'), o2 = ord.find(o => o.id === 'ORD-2');
    cek('Order lama diganti ke nama resmi (nama lama dicatat)', o1 && o1.marketing === 'Rina Lestari' && o1.marketingLama === 'Rina Lestari, S.Pd' && o2.marketing === 'Rina Lestari', JSON.stringify(o1));
    cek('Invoice belum direkap ikut diganti, yang sudah direkap komisi TIDAK diubah', inv.find(i => i.id === 'INV-1').marketing === 'Rina Lestari' && inv.find(i => i.id === 'INV-2').marketing === 'Rina Lestari, S.Pd', JSON.stringify(inv.map(i => i.marketing)));
    cek('SO ikut diganti', so.find(x => x.id === 'SO-a').marketing === 'Rina Lestari');
    cek('Nama lama jadi "nama lain" Rina Lestari', (emp.find(e => e.id === 'E1').namaLain || []).includes('Rina Lestari, S.Pd'));
    const belum2 = await p.evaluate(() => [...document.querySelectorAll('[data-mkt-belum]')].map(e => e.dataset.mktBelum));
    cek('Sesudah digabung: tidak lagi di daftar belum terdaftar', belum2.join('|') === 'Andi Baru', JSON.stringify(belum2));

    // Batalkan
    await p.click('[data-mkt-batal="Rina Lestari, S.Pd"]'); await p.waitForTimeout(150);
    await p.click('[data-mkt-batal-ya]'); await p.waitForTimeout(500);
    ord = await lokal(p, 'simpati_orders_sync'); inv = await lokal(p, 'simpati_invoices_sync'); so = await lokal(p, 'simpati_sales_orders_sync'); emp = await lokal(p, 'simpati_employees_sync');
    cek('Batalkan: tulisan lama kembali di order, invoice, SO; nama lain dihapus',
      ord.find(o => o.id === 'ORD-1').marketing === 'Rina Lestari, S.Pd' && !('marketingLama' in ord.find(o => o.id === 'ORD-1')) && inv.find(i => i.id === 'INV-1').marketing === 'Rina Lestari, S.Pd' && so.find(x => x.id === 'SO-a').marketing === 'Rina Lestari, S.Pd' && !(emp.find(e => e.id === 'E1').namaLain || []).length,
      JSON.stringify([ord.find(o => o.id === 'ORD-1'), emp.find(e => e.id === 'E1').namaLain]));

    // ＋ Tambah
    await p.click('[data-mkt-tambah="Andi Baru"]'); await p.waitForTimeout(400);
    emp = await lokal(p, 'simpati_employees_sync');
    const andi = emp.find(e => e.name === 'Andi Baru');
    cek('＋ Tambah: jadi karyawan divisi Marketing (aktif)', andi && (andi.divisions || []).includes('Marketing') && andi.status === 'Aktif', JSON.stringify(andi));
    cek('Tidak ada error di halaman (tab Marketing)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2. Klien & Instansi: filter + nama ganda =====
  { const { b, p, errs } = await buka({ data: DATA });
    await keMenu(p, 'Data Master'); await p.waitForTimeout(500);
    await p.click('[data-dm-tab="klien"]'); await p.waitForTimeout(400);
    cek('Filter Semua | 🏫 Instansi | 👤 Pemesan ada', await p.locator('[data-klien-filter-btn]').count() === 3);
    const jenisAndris = await p.evaluate(() => { const r = [...document.querySelectorAll('[data-hp-kartu="klien"], .md\\:grid')].find(e => /Pak Andris/.test(e.innerText)); const j = r && r.querySelector('[data-klien-jenis]'); return j ? j.dataset.klienJenis : ''; });
    cek('Pemesan dari SO ditandai 👤 Pemesan', jenisAndris === 'pemesan', jenisAndris);
    await p.click('[data-klien-filter-btn="pemesan"]'); await p.waitForTimeout(200);
    const isiPemesan = await p.evaluate(() => [...document.querySelectorAll('[data-klien-jenis]')].filter(e => !e.closest('[data-klien-ganda]')).map(e => e.dataset.klienJenis));
    cek('Filter Pemesan hanya menampilkan pemesan', isiPemesan.length > 0 && isiPemesan.every(j => j === 'pemesan'), JSON.stringify(isiPemesan));
    await p.click('[data-klien-filter-btn="semua"]'); await p.waitForTimeout(200);
    const ganda = await p.evaluate(() => [...document.querySelectorAll('[data-klien-ganda]')].map(e => ({ id: e.dataset.klienGanda, hasil: e.dataset.hasil, dobel: e.querySelector('[data-klien-ganda-dobel]').innerText, gabung: !!e.querySelector('[data-klien-gabung]') })));
    const g = (re) => ganda.find(x => re.test(x.id)) || {};
    cek('Nama ganda terdeteksi: SMA 1, SMP 2, SD 5', ganda.length === 3, JSON.stringify(ganda));
    cek('SMAN 1 belum pernah dipakai → dihapus', g(/C1\|C2/).hasil === 'hapus' && g(/C1\|C2/).dobel === 'SMAN 1', JSON.stringify(g(/C1\|C2/)));
    cek('SMP Negeri 2 / SMPN 2 dipakai di order → jadi nama lain', g(/C3\|C4/).hasil === 'namaLain', JSON.stringify(g(/C3\|C4/)));
    cek('SD Negeri 5 (Saldo DP) & SDN 5 (invoice) → 🔒 terkunci, tanpa tombol Gabungkan', g(/C5\|C6/).hasil === 'kunci' && g(/C5\|C6/).gabung === false, JSON.stringify(g(/C5\|C6/)));

    await p.click('[data-klien-gabung="C1|C2"]'); await p.waitForTimeout(150);
    cek('Popup konfirmasi muncul sebelum digabung', /dihapus/.test(await teks(p, '[data-klien-popup-gabung]')));
    await p.click('[data-klien-gabung-ya]'); await p.waitForTimeout(400);
    let kl = await lokal(p, 'simpati_clients_sync');
    cek('SMAN 1 dihapus (alamat kosong di SMA Negeri 1 diisi)', kl.find(c => c.id === 'C2').isDeleted === true && kl.find(c => c.id === 'C1').address === 'Jl. Contoh 1', JSON.stringify(kl.find(c => c.id === 'C1')));
    const smp = g(/C3\|C4/);
    await p.click(`[data-klien-gabung="${smp.id}"]`); await p.waitForTimeout(150);
    await p.click('[data-klien-gabung-ya]'); await p.waitForTimeout(400);
    kl = await lokal(p, 'simpati_clients_sync');
    const dobelSmp = kl.find(c => c.name === smp.dobel), utamaSmp = kl.find(c => (c.id === 'C3' || c.id === 'C4') && c.name !== smp.dobel);
    cek('SMP: nama dobel jadi "nama lain" di nama utama', dobelSmp.isDeleted === true && (utamaSmp.namaLain || []).includes(smp.dobel), JSON.stringify([dobelSmp, utamaSmp]));
    const sisa = await p.evaluate(() => [...document.querySelectorAll('[data-klien-ganda]')].map(e => e.dataset.klienGanda));
    cek('Sesudah digabung tinggal yang terkunci', sisa.join() === 'C5|C6', JSON.stringify(sisa));
    cek('Tidak ada error di halaman (Klien)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 3. Kolom Marketing dipilih dari daftar =====
  { const { b, p, errs } = await buka({ data: DATA });
    const opsi = (sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? { tag: e.tagName, opsi: [...e.options].map(o => o.value).filter(Boolean) } : null; }, sel);
    await keMenu(p, 'Input Order'); await p.waitForTimeout(500);
    const io = await opsi('[data-order-marketing]');
    cek('Input Order: Marketing dipilih (hanya marketing aktif)', io && io.tag === 'SELECT' && io.opsi.join('|') === 'Budi Santoso|Rina Lestari', JSON.stringify(io));
    await keMenu(p, 'Invoice'); await p.waitForTimeout(600);
    const btnBaru = await p.evaluate(() => { const b = [...document.querySelectorAll('main button')].find(e => /Buat Invoice|Invoice Baru|Tambah Invoice/i.test(e.innerText)); if (b) b.click(); return !!b; });
    await p.waitForTimeout(400);
    const iv = await opsi('[data-inv-marketing]');
    cek('Invoice: Marketing dipilih dari daftar', iv && iv.tag === 'SELECT' && iv.opsi.includes('Rina Lestari') && !iv.opsi.includes('Doni Lama'), JSON.stringify(iv) + ' tombol=' + btnBaru);
    if (iv) {
      await p.selectOption('[data-inv-marketing]', 'Rina Lestari'); await p.waitForTimeout(150);
      cek('Invoice: marketing terpilih tersimpan di form', (await p.inputValue('[data-inv-marketing]')) === 'Rina Lestari');
    }

    // Sales Order: marketing dipilih + MIRIP
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(500);
    await p.click('[data-so-baru]'); await p.waitForTimeout(300);
    const sm = await opsi('[data-so-marketing]');
    cek('Sales Order: Marketing dipilih dari daftar', sm && sm.tag === 'SELECT' && sm.opsi.join('|') === 'Budi Santoso|Rina Lestari', JSON.stringify(sm));
    await p.fill('[data-so-pemesan]', 'andris'); await p.waitForTimeout(150);
    const stP = await p.$eval('[data-so-klien-cek="pemesan"]', e => e.dataset.st).catch(() => '');
    cek('Pemesan "andris" → peringatan MIRIP "Pak Andris"', stP === 'mirip' && /Pak Andris/.test(await teks(p, '[data-so-klien-cek="pemesan"]')), stP);
    await p.fill('[data-so-instansi]', 'SMK Baru Contoh');
    await p.selectOption('[data-so-marketing]', 'Budi Santoso');
    await p.fill('[data-so-deadline]', '2099-01-20');
    await p.fill('[data-so-jenis]', 'Topi'); await p.waitForTimeout(150);
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]').nth(0).fill('10');
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-harga]').nth(0).fill('20000'); await p.waitForTimeout(100);
    await p.click('[data-so-simpan]'); await p.waitForTimeout(400);
    cek('Simpan ditolak selama MIRIP belum dijawab', await p.locator('[data-so-form]').count() === 1 && /MIRIP/.test(await p.evaluate(() => document.body.innerText)));
    await p.click('[data-so-mirip-pakai="pemesan"]'); await p.waitForTimeout(150);
    cek('Pakai "Pak Andris" → tersambung ke Data Master', (await p.inputValue('[data-so-pemesan]')) === 'Pak Andris' && await p.$eval('[data-so-klien-cek="pemesan"]', e => e.dataset.st) === 'ada');
    cek('Instansi baru diberi tanda "＋ Instansi baru"', await p.$eval('[data-so-klien-cek="instansi"]', e => e.dataset.st).catch(() => '') === 'baru');
    await p.click('[data-so-simpan]'); await p.waitForTimeout(600);
    const so = await lokal(p, 'simpati_sales_orders_sync'), kl = await lokal(p, 'simpati_clients_sync');
    const baru = so.find(x => x.id !== 'SO-a');
    cek('SO tersimpan dengan pemesan tersambung (clientId C7) & marketing pilihan', baru && baru.clientId === 'C7' && baru.marketing === 'Budi Santoso', JSON.stringify(baru && { clientId: baru.clientId, marketing: baru.marketing }));
    const smk = kl.find(c => c.name === 'SMK Baru Contoh');
    cek('Instansi baru otomatis masuk Data Master sebagai 🏫 Instansi', smk && smk.jenis === 'instansi', JSON.stringify(smk));
    cek('Tidak ada error di halaman (form)', errs.length === 0, errs.join(' | '));
    await selesai(b); }
})().catch(e => { console.error(e); process.exit(1); });
