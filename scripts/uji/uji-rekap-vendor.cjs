// Uji: Pembelian Bahan › tab "📋 Rekap Vendor" (rekap tagihan 1 vendor + cek dobel) & kolom "No. Nota dari Vendor".
// Gagal di v2026.12.14-2 (belum ada tab / kolom), lulus mulai versi Rekap Vendor.
const buka = require('./app.cjs');
const now = new Date().toISOString();
let seq = 0;
const it = (name, qty, unit, price, extra = {}) => ({ id: 'NI-' + (++seq), name, qty, unit, price, ...extra });
const pay = (date, amount, method = 'Transfer') => ({ id: 'PAY-' + (++seq), date, amount, method });
const V = 'Toko Kain Contoh';
const N = (id, date, items, payments, extra = {}) => ({ id, date, vendor: V, items, payments, method: 'Transfer', note: '', _syncUpdatedAt: now, ...extra });
// Toko Kain Contoh: 9 nota
//  A 18/11 lunas 1.920.000 · B 27/11 lunas 1.360.000 · C 03/12 sebagian (bayar 1jt dicatat 2×) 2.450.000
//  D & E 09/12 isi & total sama 960.000 (sangat mungkin dobel) · F 12/12 sebagian 910.000 (bayar 500rb)
//  G 15/12 450.000 & H 17/12 450.000 (total sama, beda bahan → mungkin dobel)
//  I 18/12 No. INV-77 300.000 & J (Toko Kain contoh, beda huruf) 19/12 No. inv 77 125.000 (nomor nota vendor sama → pasti dobel)
//  K 20/11 nota lama "Dibayar Sebagian" tanpa rincian bayar 600.000
const purchaseNotes = [
  N('PN-A', '2026-11-18', [it('Kain Drill Navy', 60, 'Meter', 32000)], [pay('2026-11-20', 1920000)]),
  N('PN-B', '2026-11-27', [it('Kain Kanvas Hitam', 40, 'Meter', 28000), it('Kain Furing', 20, 'Meter', 12000)], [pay('2026-12-01', 1360000)]),
  N('PN-C', '2026-12-03', [it('Kain Lacoste Putih', 25, 'Kg', 98000)], [pay('2026-12-06', 1000000), pay('2026-12-06', 1000000)]),
  N('PN-D', '2026-12-09', [it('Kain Drill Navy', 30, 'Meter', 32000)], []),
  N('PN-E', '2026-12-09', [it('Kain Drill Navy', 30, 'Meter', 32000)], []),
  N('PN-F', '2026-12-12', [it('Kain Toyobo Abu', 35, 'Meter', 26000)], [pay('2026-12-15', 500000)]),
  N('PN-G', '2026-12-15', [it('Kain Furing', 37.5, 'Meter', 12000)], []),
  N('PN-H', '2026-12-17', [it('Rib Kaos', 9, 'Kg', 50000)], []),
  N('PN-I', '2026-12-18', [it('Kancing Kemeja', 1000, 'pcs', 300)], [], { noNotaVendor: 'INV-77' }),
  { ...N('PN-J', '2026-12-19', [it('Resleting', 50, 'pcs', 2500)], [], { noNotaVendor: 'inv 77' }), vendor: 'toko kain  contoh' },
  { id: 'PN-K', date: '2026-11-20', vendor: V, items: [it('Kain Oxford', 20, 'Meter', 30000)], method: 'Transfer', paymentStatus: 'Dibayar Sebagian', _syncUpdatedAt: now },
  { id: 'PN-Z', date: '2026-12-10', vendor: 'Toko Benang Contoh', items: [it('Benang Jahit', 20, 'Cone', 18000)], payments: [], method: 'Transfer', _syncUpdatedAt: now },
  { id: 'PN-X', date: '2026-12-09', vendor: V, items: [it('Kain Drill Navy', 30, 'Meter', 32000)], payments: [], isDeleted: true, _syncUpdatedAt: now },
];
const DATA = { purchaseNotes };
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const angka = (s) => { const m = String(s || '').match(/Rp[\s\u00a0]*([\d.]+)/); return m ? Number(m[1].replace(/\./g, '')) : -1; };
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const keMenu = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Pembelian Bahan').click());
const ringkas = (p) => p.evaluate(() => {
  const t = (sel) => { const e = document.querySelector(sel); return e ? e.innerText : ''; };
  return { total: t('[data-rekap-total]'), dibayar: t('[data-rekap-dibayar]'), sisa: t('[data-rekap-sisa]'),
    baris: [...document.querySelectorAll('[data-rekap-baris]')].filter(e => e.getClientRects().length).map(e => e.getAttribute('data-rekap-baris')),
    dobel: [...document.querySelectorAll('[data-dobel]')].map(e => e.getAttribute('data-dobel')),
    bukan: document.querySelectorAll('[data-dobel-bukan]').length, lama: !!document.querySelector('[data-rekap-lama]'),
    vendor: (document.querySelector('[data-rekap-vendor-pilih]') || {}).value || '' };
});

(async () => {
  // ===== 1. Admin, komputer =====
  { const { b, p, errs } = await buka({ data: DATA });
    await keMenu(p); await p.waitForTimeout(1200);
    const ada = await p.locator('[data-tab-rekap-vendor]').count();
    cek('Tab 📋 Rekap Vendor ada di Pembelian Bahan', ada === 1, 'tidak ditemukan');
    if (!ada) { await b.close(); console.log('\nGAGAL: ' + hasil.filter(x => !x).length + ' cek'); process.exit(1); }
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(600);
    let r = await ringkas(p);
    // Bawaan: vendor dengan sisa terbesar (Toko Kain Contoh), "Belum lunas saja"
    // Belum lunas: C(450rb) D(960) E(960) F(410) G(450) H(450) I(300) J(125) + K lama (total 600rb, sisa ?)
    const belum = ['PN-K', 'PN-C', 'PN-D', 'PN-E', 'PN-F', 'PN-G', 'PN-H', 'PN-I', 'PN-J'];
    cek('Bawaan: vendor dengan sisa terbesar dipilih', /toko kain contoh/.test(r.vendor), r.vendor);
    cek('Bawaan "Belum lunas saja": 9 nota (nota lunas, nota vendor lain & nota terhapus tidak ikut)', JSON.stringify([...r.baris].sort()) === JSON.stringify([...belum].sort()), r.baris.join(','));
    cek('Nama vendor beda huruf besar/spasi digabung (nota J ikut)', r.baris.includes('PN-J'), r.baris.join(','));
    const totBelum = 2450000 + 960000 * 2 + 910000 + 450000 * 2 + 300000 + 125000 + 600000;
    const dibBelum = 2000000 + 500000;
    const sisaBelum = 450000 + 960000 * 2 + 410000 + 450000 * 2 + 300000 + 125000;
    cek('Total tagihan benar', angka(r.total) === totBelum, r.total + ' vs ' + rp(totBelum));
    cek('Sudah dibayar benar (nota lama tanpa rincian tidak dihitung)', angka(r.dibayar) === dibBelum, r.dibayar + ' vs ' + rp(dibBelum));
    cek('Sisa tagihan benar', angka(r.sisa) === sisaBelum, r.sisa + ' vs ' + rp(sisaBelum));
    cek('Peringatan nota lama "Dibayar Sebagian" tanpa rincian tampil', r.lama);
    const urut = (a) => [...a].sort().join(',');
    cek('Cek dobel: pasti (no. nota vendor sama), sangat mungkin (D&E), pembayaran 2× (C), mungkin (G&H)', urut(r.dobel) === urut(['pasti', 'kuat', 'bayar', 'mungkin']), r.dobel.join(','));
    const teksDobel = await p.locator('[data-rekap-dobel]').innerText();
    cek('Penjelasan dobel menyebut nomor nota vendor & pembayaran 2×', /INV-77/.test(teksDobel) && /tercatat 2×/.test(teksDobel), teksDobel.slice(0, 200));
    cek('Admin melihat tombol "Bukan dobel"', r.bukan === 4, 'jumlah ' + r.bukan);

    // Hilangkan centang nota E → total & sisa turun 960.000
    await p.click('[data-rekap-centang="PN-E"]'); await p.waitForTimeout(300);
    r = await ringkas(p);
    cek('Hilangkan centang 1 nota → total & sisa ikut turun', angka(r.total) === totBelum - 960000 && angka(r.sisa) === sisaBelum - 960000, r.total + ' / ' + r.sisa);
    const wa = await p.locator('[data-rekap-wa]').getAttribute('href');
    const pesan = decodeURIComponent(wa.split('text=')[1] || '');
    cek('Pesan WA berisi sisa tagihan & tidak memuat nota yang dikeluarkan', pesan.includes(rp(sisaBelum - 960000).replace(' ', '\u00a0')) || pesan.includes(rp(sisaBelum - 960000)), pesan.slice(-300));
    cek('Pesan WA: 8 baris nota', (pesan.match(/^\d+\. /mg) || []).length === 8, (pesan.match(/^\d+\. /mg) || []).length);

    // Cetak / PDF: jendela baru berisi rekap
    p.on('dialog', d => d.accept());
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rekap-cetak]')]);
    await pop.waitForLoadState().catch(() => {}); await pop.waitForTimeout(300);
    const html = await pop.content();
    cek('Cetak: judul REKAP TAGIHAN, nama vendor, daftar pembayaran & sisa', /REKAP TAGIHAN/.test(html) && /PEMBAYARAN YANG SUDAH KAMI KIRIM/.test(html) && html.includes(rp(sisaBelum - 960000).slice(3)), html.slice(0, 200));
    cek('Cetak: nomor nota vendor tampil, tanda tangan tanpa garis', /INV-77/.test(html) && /\(\.{10,}\)/.test(html));
    await pop.close();
    await p.click('[data-rekap-centang="PN-E"]'); await p.waitForTimeout(200);

    // Semua nota pada rentang tanggal → nota lunas ikut
    await p.selectOption('[data-rekap-mode]', 'rentang'); await p.waitForTimeout(200);
    await p.fill('[data-rekap-dari]', '2026-11-01'); await p.fill('[data-rekap-sampai]', '2026-11-30'); await p.waitForTimeout(400);
    r = await ringkas(p);
    cek('Mode "Semua nota" + tanggal: nota lunas ikut (A, B, K)', urut(r.baris) === urut(['PN-A', 'PN-B', 'PN-K']), r.baris.join(','));
    cek('Mode "Semua nota": total & dibayar', angka(r.total) === 1920000 + 1360000 + 600000 && angka(r.dibayar) === 1920000 + 1360000, r.total + ' / ' + r.dibayar);
    await p.selectOption('[data-rekap-mode]', 'belum'); await p.waitForTimeout(300);

    // Bukan dobel (Admin) → peringatan itu hilang
    await p.click('[data-dobel="mungkin"] [data-dobel-bukan]'); await p.waitForTimeout(500);
    r = await ringkas(p);
    cek('"Bukan dobel" menghilangkan peringatan G&H, yang lain tetap', urut(r.dobel) === urut(['pasti', 'kuat', 'bayar']), r.dobel.join(','));
    await p.click('[data-dobel="bayar"] [data-dobel-bukan]'); await p.waitForTimeout(500);
    r = await ringkas(p);
    cek('"Bukan dobel" untuk pembayaran 2× juga bisa', urut(r.dobel) === urut(['pasti', 'kuat']), r.dobel.join(','));

    // Buka nota D & E → tab Nota Pembelian hanya 2 nota itu, lalu kembali ke rekap (vendor tetap)
    await p.click('[data-dobel="kuat"] [data-dobel-buka]'); await p.waitForTimeout(700);
    const fokus = await p.locator('[data-nota-fokus]').innerText().catch(() => '');
    cek('Buka nota: tab Nota Pembelian menampilkan 2 nota dari Rekap Vendor', /2 nota/.test(fokus) && /Rekap Vendor/.test(fokus), fokus);
    await p.click('[data-kembali-rekap]'); await p.waitForTimeout(500);
    r = await ringkas(p);
    cek('Kembali ke Rekap Vendor: vendor & peringatan yang sudah ditandai tetap', /toko kain contoh/.test(r.vendor) && urut(r.dobel) === urut(['pasti', 'kuat']), r.vendor + ' ' + r.dobel.join(','));

    // Vendor lain tanpa dobel
    await p.selectOption('[data-rekap-vendor-pilih]', { label: await p.evaluate(() => [...document.querySelectorAll('[data-rekap-vendor-pilih] option')].find(o => /Benang/.test(o.textContent)).textContent) });
    await p.waitForTimeout(400);
    r = await ringkas(p);
    cek('Ganti vendor: Toko Benang Contoh 1 nota, tidak ada dobel', r.baris.join(',') === 'PN-Z' && r.dobel.length === 0 && await p.locator('[data-rekap-aman]').count() === 1, r.baris.join(','));

    // Form nota: kolom No. Nota dari Vendor + peringatan nomor sama
    await p.click('[data-tab-pembelian] button:first-child'); await p.waitForTimeout(400);
    await p.getByText('Input Pembelian Bahan').first().click(); await p.waitForTimeout(500);
    cek('Form nota: kolom "No. Nota dari Vendor" ada', await p.locator('[data-no-nota-vendor]').count() === 1);
    cek('Tanpa error halaman', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2. Simpan nota dengan nomor nota vendor yang sudah dipakai → peringatan DOBEL =====
  { const { b, p, errs } = await buka({ data: DATA });
    await keMenu(p); await p.waitForTimeout(1000);
    await p.getByText('Input Pembelian Bahan').first().click(); await p.waitForTimeout(500);
    await p.fill('input[list="pn-vendor-list"]', V);
    await p.fill('[data-no-nota-vendor]', 'INV 77');
    const nama = p.locator('input[placeholder="Cth: Kain Cotton 30s"]:visible');
    if (await nama.count()) await nama.first().fill('Kain Uji');
    else { await p.getByText(/Bahan baru/).first().click().catch(() => {}); await p.waitForTimeout(300); await p.locator('input[placeholder="Cth: Kain Cotton 30s"]:visible').first().fill('Kain Uji').catch(() => {}); }
    await p.locator('[data-nota-qty]:visible').first().fill('2').catch(() => {});
    await p.locator('input[placeholder="0"]:visible').nth(1).fill('50000').catch(() => {});
    const pesanDialog = [];
    p.on('dialog', d => { pesanDialog.push(d.message()); d.dismiss(); });
    await p.getByRole('button', { name: 'Simpan Nota', exact: true }).first().click();
    await p.waitForTimeout(600);
    cek('Simpan nota dengan nomor nota vendor yang sudah ada → peringatan DOBEL', pesanDialog.some(m => /INV 77/.test(m) && /DOBEL/.test(m)), pesanDialog.join(' | ') || 'tidak ada dialog');
    cek('Batal pada peringatan → nota tidak tersimpan (form tetap terbuka)', await p.locator('[data-no-nota-vendor]').count() === 1);
    // Tetap simpan → nota tersimpan dengan nomor nota vendor, tampil di kartu, bisa dicari, ikut cek dobel di Rekap Vendor
    p.removeAllListeners('dialog'); p.on('dialog', d => d.accept());
    await p.getByRole('button', { name: 'Simpan Nota', exact: true }).first().click(); await p.waitForTimeout(700);
    cek('Tetap simpan → form tertutup, kartu nota menampilkan "No. INV 77"', await p.locator('[data-no-nota-vendor]').count() === 0 && (await p.locator('[data-nota-no-vendor]').allInnerTexts()).some(t => t === 'No. INV 77'));
    await p.fill('input[placeholder^="Cari vendor"]', 'inv 77'); await p.waitForTimeout(600);
    const chip = await p.locator('[data-nota-no-vendor]').allInnerTexts();
    cek('Cari nomor nota vendor menemukan notanya', chip.length === 2 && chip.includes('No. INV 77'), chip.join(','));
    await p.fill('input[placeholder^="Cari vendor"]', ''); await p.waitForTimeout(300);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(500);
    const r = await ringkas(p);
    cek('Rekap Vendor: 3 nota bernomor sama → 3 pasang "Pasti dobel"', r.dobel.filter(x => x === 'pasti').length === 3, r.dobel.join(','));
    cek('Tanpa error halaman (simpan nota)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2b. "Bukan dobel" tetap tersimpan sesudah nota diedit =====
  { const { b, p, errs } = await buka({ data: DATA });
    p.on('dialog', d => d.accept());
    // Data yang dikirim ke penyimpanan (dijawab app.cjs, database asli tidak tersentuh): ambil nota D & E terakhir
    const kirim = []; p.on('request', q => { const d = q.postData(); if (q.method() !== 'GET' && d && d.includes('PN-D')) kirim.push(d); });
    await keMenu(p); await p.waitForTimeout(1000);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(500);
    await p.click('[data-dobel="kuat"] [data-dobel-bukan]'); await p.waitForTimeout(400);
    await p.click('[data-dobel="pasti"] [data-dobel-buka]'); await p.waitForTimeout(700);
    // Edit nota D (sudah ditandai bukan dobel dengan E) lewat tab Nota Pembelian
    await p.click('[data-kembali-rekap]'); await p.waitForTimeout(300);
    await p.click('[data-dobel="mungkin"] [data-dobel-buka]'); await p.waitForTimeout(300);
    await p.click('[data-kembali-rekap]'); await p.waitForTimeout(300);
    // buka D & E lewat pencarian di tab nota
    await p.click('[data-tab-pembelian] button:first-child'); await p.waitForTimeout(300);
    await p.selectOption('select >> nth=0', '').catch(() => {});
    await p.fill('input[placeholder^="Cari vendor"]', 'drill'); await p.waitForTimeout(600);
    await p.evaluate(() => { const ts = [...document.querySelectorAll('span')].filter(e => e.textContent === '2026-12-09'); ts.forEach(t => { let k = t; while (k && k.tagName !== 'BUTTON' && !(k.getAttribute && k.getAttribute('role') === 'button') && !String(k.className).includes('cursor-pointer')) k = k.parentElement; k && k.click(); }); });
    await p.waitForTimeout(500);
    const nEdit = await p.getByText('✏️ Edit').count();
    if (nEdit) { await p.getByText('✏️ Edit').first().click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Simpan Nota', exact: true }).first().click(); await p.waitForTimeout(600); }
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(500);
    const r = await ringkas(p);
    cek('Edit & simpan nota yang ditandai "Bukan dobel" → peringatan tetap hilang', nEdit > 0 && !r.dobel.includes('kuat'), 'tombol edit ' + nEdit + ', dobel ' + r.dobel.join(','));
    const semua = kirim.join('\n');
    const dSimpan = (id) => { const j = semua.lastIndexOf('"id":"' + id + '"'); if (j < 0) return ''; const k = semua.indexOf('{"id":"PN-', j + 5); return semua.slice(j, k < 0 ? undefined : k); };
    cek('Data tersimpan: nota D & E sama-sama punya tanda bukanDobel sesudah diedit', /"bukanDobel":\["n:PN-E"\]/.test(dSimpan('PN-D')) && /"bukanDobel":\["n:PN-D"\]/.test(dSimpan('PN-E')), dSimpan('PN-D').slice(0, 300) + ' || ' + dSimpan('PN-E').slice(0, 300));
    cek('Tanpa error halaman (edit nota)', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 3. Akun bukan Admin: rekap bisa dibuka, tombol "Bukan dobel" tidak ada =====
  { const { b, p } = await buka({ data: DATA, user: { id: 'u3', username: 'kasir1', name: 'Kasir Contoh', role: 'Kasir', menuAccess: ['dashboard', 'pembelian_bahan'] } });
    await keMenu(p).catch(() => {}); await p.waitForTimeout(1000);
    const ada = await p.locator('[data-tab-rekap-vendor]').count();
    if (ada) { await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(500); }
    const r = await ringkas(p);
    cek('Bukan Admin: Rekap Vendor bisa dibuka & cek dobel tampil', ada === 1 && r.dobel.length === 4, 'tab ' + ada + ', dobel ' + r.dobel.length);
    cek('Bukan Admin: tombol "Bukan dobel" tidak ada', r.bukan === 0, 'jumlah ' + r.bukan);
    await b.close(); }

  // ===== 4. HP =====
  { const { b, p, errs } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 } });
    await p.evaluate(() => { const m = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Pembelian Bahan'); m && m.click(); });
    await p.waitForTimeout(1000);
    await p.click('[data-tab-rekap-vendor]'); await p.waitForTimeout(500);
    const n = await p.locator('[data-rekap-kartu]').count();
    const lebar = await p.evaluate(() => document.documentElement.scrollWidth);
    cek('HP: nota tampil sebagai kartu (9), halaman tidak melebar', n === 9 && lebar <= 392, `kartu ${n}, lebar ${lebar}`);
    cek('HP: tanpa error halaman', errs.length === 0, errs.join(' | '));
    await b.close(); }

  const gagal = hasil.filter(x => !x).length;
  console.log(gagal ? `\nGAGAL: ${gagal} dari ${hasil.length} cek` : `\nLULUS: semua ${hasil.length} cek`);
  process.exit(gagal ? 1 : 0);
})();
