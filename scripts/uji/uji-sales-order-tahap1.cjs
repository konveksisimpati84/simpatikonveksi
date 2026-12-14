// Uji: Sales Order Tahap 1 — menu SO (di atas Input Order), nomor SO-YYMM-NNNN (urutan per bulan, nomor lama tidak dipakai ulang),
// form barang satuan + paket, DP (kosong / % / nominal), simpan ke data 'salesOrders', daftar + filter + cari, detail, Ubah, Batalkan
// (tidak menghapus), saran harga dari Price List customer, dan hak akses (Admin, Kasir, akun Marketing, Cek bukti DP).
// Versi lama: menu Sales Order tidak ada → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const iso = now.toISOString();

const SO_LAMA = (nomor, extra = {}) => ({ id: 'SO-lama-' + nomor, nomor, tanggal: HARI_INI, deadline: '2099-01-01', pemesan: 'Toko Lama', instansi: 'SD Lama', marketing: '', hpCustomer: '',
  items: [{ id: 'i1', tipe: 'satuan', jenis: 'Topi', sizes: [{ id: 'z', size: 'All size', qty: 10, harga: 20000 }] }], dpMode: '', status: 'draf', riwayat: [], _syncUpdatedAt: iso, ...extra });
const accounts = [
  { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso },
  { id: 'u2', username: 'kasir', name: 'Sari', role: 'Kasir', menuAccess: ['dashboard', 'invoice', 'biaya'], _syncUpdatedAt: iso },
  { id: 'u3', username: 'rina', name: 'Rina', role: 'Karyawan', linkedEmpId: 'E2', menuAccess: ['produksi', 'laporan'], _syncUpdatedAt: iso },
  { id: 'u4', username: 'mandor', name: 'Budi', role: 'Mandor', _syncUpdatedAt: iso },
  { id: 'u5', username: 'kasir2', name: 'Dewi', role: 'Kasir', menuAccess: ['dashboard', 'invoice'], soMenuDiatur: true, _syncUpdatedAt: iso },
];
const employees = [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'] }, { id: 'E2', name: 'Rina', divisions: ['Marketing'], isActive: true }];
const invoices = [{ id: 'INV-1', customer: 'Koperasi Guru', date: '2026-10-01', invoiceItems: [{ productionType: 'Kaos Olahraga', sizes: [{ size: 'M', qty: 20, pricePerPcs: 65000 }, { size: 'XL', qty: 5, pricePerPcs: 70000 }] }], _syncUpdatedAt: iso }];
const DATA = { accounts, employees, invoices, clients: [{ id: 'C1', name: 'Koperasi Guru', phone: '081200000000' }],
  salesOrders: [SO_LAMA(`SO-${YYMM}-0005`, { isDeleted: true }), SO_LAMA(`SO-${YYMM}-0003`), SO_LAMA(`SO-${YYMM}-0004`, { status: 'batal', batalAlasan: 'contoh' }), SO_LAMA('SO-2001-0099')],
  _timestamps: { salesOrders: iso, accounts: iso, employees: iso, invoices: iso, clients: iso } };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const menuList = (p) => p.evaluate(() => [...document.querySelectorAll('nav button')].map(e => e.innerText.trim()).filter(Boolean));
const keMenu = (p, label) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l); if (b) b.click(); return !!b; }, label);
const simpanan = (reqs) => { const r = reqs.filter(x => x.id === 'salesOrders'); return r.length ? r[r.length - 1].data : null; };

(async () => {
  // ===== 1. Super Admin: menu, buat SO, nomor, total, DP, simpan, detail, ubah, batalkan, filter =====
  { const { b, p, errs } = await buka({ data: DATA });
    const reqs = [];
    p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const body = JSON.parse(r.postData() || '{}'); (Array.isArray(body) ? body : [body]).forEach(x => reqs.push(x)); } catch (e) {} } });
    const m = await menuList(p);
    cek('Menu Sales Order ada, tepat di atas Input Order', m.indexOf('Sales Order') >= 0 && m.indexOf('Sales Order') === m.indexOf('Input Order') - 1, JSON.stringify(m.slice(0, 4)));
    if (!(await keMenu(p, 'Sales Order'))) { cek('Buka menu Sales Order', false, 'menu tidak ada'); await b.close(); console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(1); }
    await p.waitForTimeout(600);
    let daftar = await p.evaluate(() => [...document.querySelectorAll('[data-so-baris]')].map(e => e.dataset.soBaris));
    cek('Daftar SO memuat data cloud: filter Aktif menyembunyikan SO batal & yang dihapus', daftar.length === 2 && !daftar.some(n => /-0004|-0005/.test(n)), JSON.stringify(daftar));
    await p.click('[data-so-filter="semua"]'); await p.waitForTimeout(200);
    daftar = await p.evaluate(() => [...document.querySelectorAll('[data-so-baris]')].map(e => e.dataset.soBaris));
    cek('Filter Semua menampilkan SO dibatalkan, tetap tanpa SO yang dihapus', daftar.length === 3 && daftar.some(n => /-0004/.test(n)) && !daftar.some(n => /-0005/.test(n)), JSON.stringify(daftar));

    // Simpan form kosong → ditolak
    await p.click('[data-so-baru]'); await p.waitForTimeout(300);
    const nReqAwal = reqs.filter(x => x.id === 'salesOrders').length;
    await p.click('[data-so-simpan]'); await p.waitForTimeout(500);
    const masihForm = await p.locator('[data-so-form]').count();
    cek('Form kosong tidak bisa disimpan (pesan muncul, tetap di form)', masihForm === 1 && reqs.filter(x => x.id === 'salesOrders').length === nReqAwal && /pemesan/i.test(await p.evaluate(() => document.body.innerText)), 'form=' + masihForm);

    const nomorForm = await p.locator('[data-so-nomor-form]').innerText();
    cek(`Perkiraan nomor = SO-${YYMM}-0006 (lanjut dari nomor terbesar bulan ini, termasuk yang dihapus)`, nomorForm.startsWith(`SO-${YYMM}-0006`), nomorForm);
    await p.fill('[data-so-pemesan]', 'Koperasi Guru'); await p.waitForTimeout(150);
    cek('Pilih pemesan dari Data Master Klien mengisi No. HP', (await p.inputValue('[data-so-hp]')) === '081200000000', await p.inputValue('[data-so-hp]'));
    await p.fill('[data-so-instansi]', 'SMA Negeri 3');
    await p.fill('[data-so-deadline]', '2099-01-20');
    await p.fill('[data-so-jenis]', 'kaos olahraga'); await p.waitForTimeout(200);
    const saran = await p.locator('[data-so-saran]').count() ? await p.locator('[data-so-saran]').innerText() : '';
    cek('Saran harga dari Price List customer muncul (M Rp 65.000, XL Rp 70.000)', /65\.000/.test(saran) && /70\.000/.test(saran), saran);
    const q = p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]');
    await q.nth(0).fill('10'); await q.nth(1).fill('20'); await q.nth(2).fill('12'); await q.nth(3).fill('8');
    await p.click('[data-so-pakai-saran]'); await p.waitForTimeout(150);
    const hrg = await p.$$eval('[data-so-item="satuan"] [data-so-ukuran-harga]', els => els.map(e => e.value));
    cek('Tombol "pakai harga ini" mengisi harga ukuran yang cocok (M & XL)', hrg[1] === '65000' && hrg[3] === '70000' && hrg[0] === '', JSON.stringify(hrg));
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-harga]').nth(0).fill('65000');
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-harga]').nth(2).fill('65000');
    // Paket: 40 setel, isi Kemeja 180.000 + Celana 105.000 = 285.000 per setel
    await p.click('[data-so-tambah-paket]'); await p.waitForTimeout(200);
    await p.fill('[data-so-paket-judul]', 'Setelan PDH Guru'); await p.fill('[data-so-paket-jumlah]', '40');
    await p.locator('[data-so-isi-jenis]').nth(0).fill('Kemeja PDH'); await p.locator('[data-so-isi-harga]').nth(0).fill('180000');
    await p.locator('[data-so-isi-jenis]').nth(1).fill('Celana Bahan'); await p.locator('[data-so-isi-harga]').nth(1).fill('105000');
    await p.waitForTimeout(150);
    cek('Harga per setel otomatis = jumlah harga isi (Rp 285.000)', (await p.inputValue('[data-so-paket-harga]')) === '285000', await p.inputValue('[data-so-paket-harga]'));
    // satuan: 10×65.000 + 20×65.000 + 12×65.000 + 8×70.000 = 3.290.000; paket 40×285.000 = 11.400.000 → 14.690.000
    let tot = await p.locator('[data-so-total]').innerText();
    cek('Total SO = satuan + paket (Rp 14.690.000)', /14\.690\.000/.test(tot), tot);
    await p.click('[data-so-dp="30"]'); await p.waitForTimeout(100);
    let dp = await p.locator('[data-so-dp-hasil]').innerText();
    cek('DP 30% = Rp 4.407.000', /4\.407\.000/.test(dp), dp);
    await p.click('[data-so-dp="nominal"]'); await p.fill('[data-so-dp-nominal]', '5000000'); await p.waitForTimeout(100);
    dp = await p.locator('[data-so-dp-hasil]').innerText();
    cek('DP nominal Rp 5.000.000', /5\.000\.000/.test(dp), dp);
    await p.click('[data-so-dp="kosong"]'); await p.waitForTimeout(100);
    cek('DP kosong = sesuai customer (tanpa nominal)', (await p.locator('[data-so-dp-hasil]').count()) === 0);
    await p.click('[data-so-dp="20"]');
    await p.click('[data-so-simpan]'); await p.waitForTimeout(2500);
    const detNomor = await p.locator('[data-so-detail]').count() ? await p.locator('[data-so-detail]').getAttribute('data-so-detail') : '';
    cek(`Tersimpan sebagai SO-${YYMM}-0006, langsung tampil detailnya`, detNomor === `SO-${YYMM}-0006`, detNomor);
    let data = simpanan(reqs) || [];
    let so = data.find(x => x.nomor === `SO-${YYMM}-0006`);
    cek('Dikirim ke cloud sebagai data salesOrders (data lama tetap ada)', !!so && data.length === 5, 'jumlah=' + data.length);
    cek('Isi tersimpan benar: status draf, 2 barang, paket 40 setel @285.000, DP 20%, pemesan terhubung ke klien',
      !!so && so.status === 'draf' && so.items.length === 2 && so.items[1].tipe === 'paket' && so.items[1].jumlahSetel === 40 && so.items[1].hargaSetel === 285000 && so.dpMode === 'persen' && so.dpPersen === 20 && so.clientId === 'C1' && so.items[0].sizes.length === 4,
      JSON.stringify(so).slice(0, 400));
    cek('Detail: total Rp 14.690.000', /14\.690\.000/.test(await p.locator('[data-so-detail-total]').innerText()));

    // Ubah: deadline + jumlah ukuran → status tetap Draf, riwayat "Diubah"
    await p.click('[data-so-ubah]'); await p.waitForTimeout(300);
    cek('Form Ubah terisi data SO (nomor tetap)', (await p.locator('[data-so-nomor-form]').innerText()) === `SO-${YYMM}-0006` && (await p.inputValue('[data-so-pemesan]')) === 'Koperasi Guru');
    await p.fill('[data-so-deadline]', '2099-02-01');
    await p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]').nth(0).fill('20');
    await p.click('[data-so-simpan]'); await p.waitForTimeout(1500);
    data = simpanan(reqs) || []; so = data.find(x => x.nomor === `SO-${YYMM}-0006`);
    cek('Ubah tersimpan: deadline & jumlah baru, status tetap Draf, riwayat Diubah', !!so && so.deadline === '2099-02-01' && so.items[0].sizes[0].qty === 20 && so.status === 'draf' && so.riwayat.some(r => r.aksi === 'Diubah'), JSON.stringify(so && so.riwayat));

    // Batalkan: wajib alasan, tidak menghapus
    await p.click('[data-so-batalkan]'); await p.waitForTimeout(200);
    await p.click('[data-so-konfirmasi-batal]'); await p.waitForTimeout(300);
    cek('Batalkan tanpa alasan ditolak', (await p.locator('[data-so-modal-batal]').count()) === 1);
    await p.fill('[data-so-alasan-batal]', 'customer batal pesan'); await p.click('[data-so-konfirmasi-batal]'); await p.waitForTimeout(1500);
    data = simpanan(reqs) || []; so = data.find(x => x.nomor === `SO-${YYMM}-0006`);
    cek('Dibatalkan: status batal + alasan, data TIDAK dihapus', !!so && so.status === 'batal' && so.batalAlasan === 'customer batal pesan' && !so.isDeleted && data.length === 5, JSON.stringify(so && { st: so.status, del: so.isDeleted }));
    cek('Detail SO batal: tombol Ubah & Batalkan hilang', (await p.locator('[data-so-ubah]').count()) === 0 && (await p.locator('[data-so-batalkan]').count()) === 0);

    // SO berikutnya → 0007 (nomor yang dibatalkan tidak dipakai lagi); cari
    await p.click('text=← Daftar SO'); await p.waitForTimeout(300);
    await p.click('[data-so-baru]'); await p.waitForTimeout(300);
    cek(`SO berikutnya SO-${YYMM}-0007 (nomor batal tidak dipakai ulang)`, (await p.locator('[data-so-nomor-form]').innerText()).startsWith(`SO-${YYMM}-0007`), await p.locator('[data-so-nomor-form]').innerText());
    await p.fill('[data-so-tanggal]', '2027-01-03'); await p.waitForTimeout(100);
    cek('Tanggal bulan lain → urutan mulai lagi: SO-2701-0001', (await p.locator('[data-so-nomor-form]').innerText()).startsWith('SO-2701-0001'), await p.locator('[data-so-nomor-form]').innerText());
    await p.click('text=← Kembali'); await p.waitForTimeout(300);
    await p.click('[data-so-filter="semua"]');
    await p.fill('input[placeholder^="Cari nomor SO"]', 'koperasi'); await p.waitForTimeout(400);
    daftar = await p.evaluate(() => [...document.querySelectorAll('[data-so-baris]')].map(e => e.dataset.soBaris));
    cek('Pencarian nama pemesan', daftar.length === 1 && daftar[0] === `SO-${YYMM}-0006`, JSON.stringify(daftar));
    cek('Tidak ada error di halaman', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2. HP: form SO bisa dipakai di layar kecil =====
  { const { b, p, errs } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.innerText.trim() === '☰'); if (b) b.click(); });
    await p.waitForTimeout(300);
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(500);
    await p.click('[data-so-baru]'); await p.waitForTimeout(300);
    const lebar = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    cek('HP: form SO tidak melebar ke samping', lebar <= 2, 'lebih ' + lebar + 'px');
    cek('HP: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 3. Hak akses =====
  const aksesUntuk = async (user) => { const { b, p } = await buka({ data: DATA, user }); const m = await p.evaluate(() => [...document.querySelectorAll('nav button, .app-bottom-nav button')].map(e => e.innerText.trim())); await b.close(); return m.includes('Sales Order'); };
  cek('Kasir (daftar menu lama tersimpan) otomatis dapat menu Sales Order', await aksesUntuk(accounts[1]));
  cek('Akun Karyawan yang terhubung ke karyawan Marketing dapat menu Sales Order', await aksesUntuk(accounts[2]));
  cek('Mandor tidak mendapat menu Sales Order (bisa dicentang Admin)', !(await aksesUntuk(accounts[3])));
  cek('Kasir yang sudah diatur Admin tanpa Sales Order: menu tidak muncul', !(await aksesUntuk(accounts[4])));

  // ===== 4. Master Akun: centang Sales Order & Cek bukti DP =====
  { const { b, p } = await buka({ data: DATA });
    await keMenu(p, 'Master Akun'); await p.waitForTimeout(800);
    await p.locator('button[title="Edit Akun"]').nth(1).click(); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const lab = (t) => [...document.querySelectorAll('label')].filter(l => l.getClientRects().length).find(l => l.innerText.trim() === t);
      const so = lab('Sales Order'), dp = lab('🧾 Cek bukti DP (Sales Order)');
      return { so: so ? so.querySelector('input').checked : null, dp: dp ? dp.querySelector('input').checked : null };
    });
    cek('Master Akun (Kasir): centang Sales Order & Cek bukti DP tercentang bawaan', r.so === true && r.dp === true, JSON.stringify(r));
    await b.close(); }

  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus}/${hasil.length} lulus`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
