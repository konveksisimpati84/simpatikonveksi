// Uji: Bagian C — rincian harga per ukuran (dikelompokkan per harga) di Detail SO, link customer, Cetak SO;
// setelan/paket cukup harga per setel untuk customer & cetakan; "Harga beda per ukuran" untuk setelan;
// cetak SO memakai tampilan cetak Invoice; cetak Invoice tidak lagi menulis harga rata-rata.
// Versi lama (v2026.12.15-3): tidak ada baris "Harga 1 / Harga 2", tidak ada pilihan harga per ukuran → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const TOKEN = 'SOL-11111111111111111111';
const SO = { id: 'SO-r1', nomor: `SO-${YYMM}-0001`, tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Andris', clientId: 'C1', instansi: 'AMM Sepanjang', marketing: 'Rina', hpCustomer: '0812',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 10000), ...sz({ XL: 10 }, 40000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: false,
      isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 15000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 20000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }] }],
  dpMode: '', status: 'siap', shareToken: TOKEN, dpDiterima: 600000, disetujuiAt: iso, disetujuiOleh: 'Admin',
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 600000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Admin', at: iso }],
  riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const INV = { id: 'INV-UJI-1', date: HARI_INI, customer: 'Andris', address: 'AMM Sepanjang', marketing: 'Rina', paymentStatus: 'Belum Dibayar',
  invoiceItems: [{ id: 'it1', productionType: 'Bawahan Kemeja HW', sizes: [{ size: 'S', qty: 5, pricePerPcs: 10000 }, { size: 'M', qty: 5, pricePerPcs: 10000 }, { size: 'L', qty: 5, pricePerPcs: 10000 }, { size: 'XL', qty: 10, pricePerPcs: 40000 }] },
    { id: 'it2', productionType: 'Kaos Polos', sizes: [{ size: 'M', qty: 4, pricePerPcs: 50000 }] }], payments: [], isDeleted: false, _syncUpdatedAt: iso };
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111', paymentBank1Name: 'Simpati Konveksi' };
let cloud = [SO];
const dataCloud = () => ({ accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris', clientDpPayments: [] }], templates, salesOrders: cloud, soBukti: [], invoices: [INV],
  _timestamps: { salesOrders: iso, soBukti: iso, clients: iso, invoices: iso } });
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + String(info).slice(0, 300))); };
const keMenu = (p, label) => p.evaluate((l) => { const x = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (x) x.click(); }, label);

(async () => {
  try {
    // ===== 1. Detail SO (admin): baris Harga 1 / Harga 2 =====
    { const { b, p, errs } = await buka({ data: dataCloud() });
      await keMenu(p, 'Sales Order'); await p.waitForTimeout(600);
      await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(500);
      const grup = await p.$$eval('[data-so-grup-harga]', el => el.map(e => e.innerText.replace(/\s+/g, ' ')));
      cek('Detail SO: 2 baris kelompok harga untuk barang beda harga', grup.length === 2, JSON.stringify(grup));
      cek('Detail SO: Harga 1 = S·M·L 15 pcs × Rp 10.000 = Rp 150.000', /S:5 · M:5 · L:5/.test(grup[0] || '') && /15 pcs/.test(grup[0] || '') && /10\.000/.test(grup[0] || '') && /150\.000/.test(grup[0] || ''), grup[0]);
      cek('Detail SO: Harga 2 = XL 10 pcs × Rp 40.000 = Rp 400.000', /XL:10/.test(grup[1] || '') && /40\.000/.test(grup[1] || '') && /400\.000/.test(grup[1] || ''), grup[1]);
      const tabel = await p.evaluate(() => document.querySelector('[data-so-detail-total]').closest('[data-so-barang]').innerText);
      cek('Detail SO (admin): harga isi paket tetap terlihat (pegangan internal)', /15\.000\/pcs/.test(tabel) && /20\.000\/pcs/.test(tabel), tabel);
      // Cetak SO
      const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
      await pop.waitForTimeout(500); const isi = await pop.evaluate(() => document.body.innerText);
      cek('Cetak SO: kolom sama dengan invoice (Jenis Produksi · Rincian Ukuran · Qty Total · Harga/Pcs · Subtotal)', /Jenis Produksi/i.test(isi) && /Rincian Ukuran/i.test(isi) && /Qty Total/i.test(isi) && /Harga\/Pcs/i.test(isi), isi.slice(0, 400));
      cek('Cetak SO: harga dikelompokkan "15 pcs × Rp 10.000 = Rp 150.000"', /15 pcs × Rp\s?10\.000 = Rp\s?150\.000/.test(isi) && /10 pcs × Rp\s?40\.000 = Rp\s?400\.000/.test(isi) && /2 harga/.test(isi), isi);
      const barisPaket = await pop.evaluate(() => { const tr = [...document.querySelectorAll('tr')].find(t => t.innerText.includes('Setelan Olah Raga')); return tr ? tr.innerText : ''; });
      cek('Cetak SO: setelan cukup harga per setel (30 setel × Rp 35.000), tanpa harga per isi', /30 setel/.test(barisPaket) && /35\.000/.test(barisPaket) && /Isi: Kaos Olahraga \+ Training Olahraga/.test(barisPaket) && !/15\.000|20\.000/.test(barisPaket), barisPaket);
      cek('Cetak SO: tetap SALES ORDER + Bukan Tagihan + tanda tangan Pemesan + DP diterima', /SALES ORDER/.test(isi) && /Bukan Tagihan/i.test(isi) && /Pemesan,/.test(isi) && /DP Diterima/i.test(isi) && /1\.000\.000/.test(isi), isi.slice(-500));
      const kelasSama = await pop.evaluate(() => !!document.querySelector('.items-section') && !!document.querySelector('.totals-section') && !!document.querySelector('.footer-section'));
      cek('Cetak SO: memakai tampilan cetak Invoice (items-section, totals-section, footer-section)', kelasSama);
      cek('Cetak SO: tidak ada undefined / NaN', !/undefined|NaN/.test(isi)); await pop.close();
      cek('Detail SO: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 2. Link customer: rincian per harga, setelan cukup harga per setel =====
    { const { b, p, errs } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + TOKEN, data: dataCloud() });
      await p.waitForTimeout(800);
      const sat = await p.evaluate(() => (document.querySelector('[data-sos-item="satuan"]') || {}).innerText || '');
      cek('Link customer: barang satuan dirinci per harga (15 pcs × Rp 10.000 · 10 pcs × Rp 40.000)', /15 pcs × Rp\s?10\.000/.test(sat) && /10 pcs × Rp\s?40\.000/.test(sat) && /150\.000/.test(sat) && /400\.000/.test(sat) && /Subtotal/.test(sat), sat);
      const pk = await p.evaluate(() => (document.querySelector('[data-sos-item="paket"]') || {}).innerText || '');
      cek('Link customer: setelan = isi + ukuran + 30 setel × Rp 35.000, tanpa harga per isi', /Isi: Kaos Olahraga \+ Training Olahraga/.test(pk) && /S 10 · M 10 · L 10/.test(pk) && /30 setel × Rp\s?35\.000/.test(pk) && /1\.050\.000/.test(pk) && !/15\.000|20\.000/.test(pk), pk);
      cek('Link customer: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 3. Form SO: setelan "Harga beda per ukuran" → simpan → detail, link, cetak =====
    { const { b, p, errs } = await buka({ data: dataCloud() });
      const kirim = []; p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (y.id === 'salesOrders') kirim.push(y.data); }); } catch (e) {} } });
      await keMenu(p, 'Sales Order'); await p.waitForTimeout(600);
      await p.click('[data-so-baru]'); await p.waitForTimeout(400);
      await p.fill('[data-so-pemesan]', 'Andris'); await p.fill('[data-so-instansi]', 'AMM Sepanjang'); await p.fill('[data-so-deadline]', '2099-02-01');
      // hapus barang satuan kosong bawaan, tambah paket
      await p.click('[data-so-tambah-paket]'); await p.waitForTimeout(200);
      await p.evaluate(() => { const it = document.querySelector('[data-so-item="satuan"]'); const h = [...it.querySelectorAll('button')].find(x => x.textContent.trim() === 'Hapus'); if (h) h.click(); });
      await p.waitForTimeout(200);
      const pk = '[data-so-item="paket"]';
      await p.fill(`${pk} [data-so-paket-judul]`, 'Setelan Olah Raga');
      const jenis = await p.$$(`${pk} [data-so-isi-jenis]`); const harga = await p.$$(`${pk} [data-so-isi-harga]`);
      await jenis[0].fill('Kaos Olahraga'); await harga[0].fill('15000'); await jenis[1].fill('Training Olahraga'); await harga[1].fill('20000');
      await p.click(`${pk} [data-so-paket-per-ukuran] input`); await p.waitForTimeout(300);
      cek('Form: pilihan "Harga beda per ukuran" membuka isian ukuran & harga per setel', await p.$(`${pk} [data-so-paket-ukuran-setel]`) !== null);
      // ukuran bawaan S M L XL; tambah 2XL
      await p.click(`${pk} [data-so-paket-ukuran-setel] button:has-text("Ukuran")`); await p.waitForTimeout(200);
      const label = await p.$$(`${pk} [data-so-paket-ukuran-setel] [data-so-ukuran-label]`);
      await label[4].fill('2XL');
      const qty = await p.$$(`${pk} [data-so-paket-ukuran-setel] [data-so-ukuran-qty]`); const hg = await p.$$(`${pk} [data-so-paket-ukuran-setel] [data-so-ukuran-harga]`);
      for (let i = 0; i < 5; i++) { await qty[i].fill('6'); await hg[i].fill(i < 4 ? '35000' : '45000'); }
      await p.waitForTimeout(300);
      const tot = await p.textContent(`${pk} [data-so-item-total]`);
      cek('Form: total setelan 24 × 35.000 + 6 × 45.000 = Rp 1.110.000', /1\.110\.000/.test(tot), tot);
      const grupForm = await p.textContent(`${pk} [data-so-paket-grup]`);
      cek('Form: ringkasan per harga tampil', /24 setel × Rp\s?35\.000/.test(grupForm) && /6 setel × Rp\s?45\.000/.test(grupForm), grupForm);
      const ikut = await p.$$eval(`${pk} [data-so-isi-ikut-setel]`, el => el.map(e => e.innerText));
      cek('Form: ukuran isi paket mengikuti ukuran setel', ikut.length === 2 && /S 6 · M 6 · L 6 · XL 6 · 2XL 6/.test(ikut[0]), JSON.stringify(ikut));
      cek('Form: jumlah setel otomatis 30', (await p.inputValue(`${pk} [data-so-paket-jumlah]`)) === '30');
      await p.click('[data-so-simpan]'); await p.waitForTimeout(900);
      const tersimpan = kirim.length ? kirim[kirim.length - 1].find(s => s.id !== 'SO-r1') : null;
      const it = tersimpan && tersimpan.items[0];
      cek('Tersimpan: hargaPerUkuran + 5 ukuran setel + jumlah 30', !!it && it.hargaPerUkuran === true && it.ukuranSetel.length === 5 && it.jumlahSetel === 30 && it.ukuranSetel[4].harga === 45000, JSON.stringify(it));
      cek('Tersimpan: ukuran isi = ukuran setel × isi per setel', !!it && it.isi[0].sizes.map(z => `${z.size}${z.qty}`).join(',') === 'S6,M6,L6,XL6,2XL6', JSON.stringify(it && it.isi[0].sizes));
      const totalDetail = await p.textContent('[data-so-detail-total]').catch(() => '');
      cek('Detail: total Rp 1.110.000 + 2 baris harga setel', /1\.110\.000/.test(totalDetail) && (await p.$$('[data-so-grup-harga]')).length === 2, totalDetail);
      // ubah lagi: isian ukuran setel terbuka kembali
      await p.click('[data-so-ubah]'); await p.waitForTimeout(400);
      const hgUbah = await p.$$eval('[data-so-item="paket"] [data-so-paket-ukuran-setel] [data-so-ukuran-harga]', el => el.map(e => e.value));
      cek('Ubah: harga per ukuran terisi kembali', hgUbah.join(',') === '35000,35000,35000,35000,45000', hgUbah.join(','));
      cek('Form: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close();
      if (tersimpan) cloud = kirim[kirim.length - 1].map(s => s.id === tersimpan.id ? { ...s, status: 'tungguDp', disetujuiAt: iso, shareToken: 'SOL-22222222222222222222' } : s); }

    // ===== 4. SO setelan per ukuran: link customer & cetak =====
    { const { b, p, errs } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=SOL-22222222222222222222', data: dataCloud() });
      await p.waitForTimeout(800);
      const pk = await p.evaluate(() => (document.querySelector('[data-sos-item="paket"]') || {}).innerText || '');
      cek('Link customer: setelan beda harga dirinci per harga setel, tanpa harga isi', /24 setel × Rp\s?35\.000/.test(pk) && /6 setel × Rp\s?45\.000/.test(pk) && /1\.110\.000/.test(pk) && !/15\.000|20\.000/.test(pk), pk);
      cek('Link customer (setelan per ukuran): tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
    { const { b, p, errs } = await buka({ data: dataCloud() });
      await keMenu(p, 'Sales Order'); await p.waitForTimeout(600);
      await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="SO-${YYMM}-0002"]`); await p.waitForTimeout(400);
      const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
      await pop.waitForTimeout(500); const isi = await pop.evaluate(() => document.body.innerText);
      cek('Cetak SO: setelan per ukuran "24 setel × Rp 35.000 = Rp 840.000" & "6 setel × Rp 45.000 = Rp 270.000"', /24 setel × Rp\s?35\.000 = Rp\s?840\.000/.test(isi) && /6 setel × Rp\s?45\.000 = Rp\s?270\.000/.test(isi) && /30 setel/.test(isi), isi);
      await pop.close(); await b.close(); }

    // ===== 5. Cetak Invoice: harga per ukuran dikelompokkan, tidak ada harga rata-rata =====
    { const { b, p, errs } = await buka({ data: dataCloud() });
      await keMenu(p, 'Invoice'); await p.waitForTimeout(900);
      const tombol = await p.$('button[title="Cetak Invoice"]');
      cek('Invoice: tombol cetak ada', !!tombol);
      if (tombol) {
        const [pop] = await Promise.all([p.waitForEvent('popup'), tombol.click()]);
        await pop.waitForTimeout(500); const isi = await pop.evaluate(() => document.body.innerText);
        cek('Cetak Invoice: tidak ada harga rata-rata Rp 22.000', !/22\.000/.test(isi), isi);
        cek('Cetak Invoice: harga dikelompokkan (15 pcs × Rp 10.000 = Rp 150.000, 2 harga)', /15 pcs × Rp\s?10\.000 = Rp\s?150\.000/.test(isi) && /2 harga/.test(isi), isi);
        const satu = await pop.evaluate(() => { const tr = [...document.querySelectorAll('tr')].find(t => t.innerText.includes('Kaos Polos')); return tr ? tr.innerText : ''; });
        cek('Cetak Invoice: barang 1 harga tetap seperti biasa (M: 4 pcs · Rp 50.000)', /M: 4 pcs/.test(satu) && /50\.000/.test(satu) && /200\.000/.test(satu), satu);
        cek('Cetak Invoice: total & kolom tetap (INVOICE, Total Keseluruhan 29 pcs, Rp 750.000)', /INVOICE/.test(isi) && /Total Keseluruhan/.test(isi) && /29 pcs/.test(isi) && /750\.000/.test(isi), isi.slice(-700));
        await pop.close();
      }
      cek('Invoice: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { console.error(e); hasil.push(false); }
  console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`);
  process.exit(hasil.every(Boolean) ? 0 : 1);
})();
