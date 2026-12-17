// Uji: tampilan baru Detail SO & form input SO.
// Detail: kartu atas (instansi, deadline, 6 tahap, uang), "👉 Langkah berikutnya", tab di komputer, iPad & HP (sama),
// pembayaran garis waktu (⋯ Lainnya, Pelunasan yang akan datang), pesan WA dilipat, bar tombol bawah (⋯ Batalkan).
// Form: penanda ① Pemesan ② Barang ③ DP ④ Periksa, deadline cepat +14 hari, harga beda ditandai kuning,
// barang lengkap diringkas saat tambah barang, daftar Periksa, tombol "📤 Simpan & ajukan".
// Versi sebelum tampilan baru: tidak ada kartu atas / tab / Simpan & ajukan → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-so-tampilan'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const tgl = (d) => { const x = new Date(now); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const no = (n) => `SO-${YYMM}-${String(n).padStart(4, '0')}`;
// SO dengan bukti menunggu memakai nomor bulan lalu supaya nomor SO baru di uji tetap no(3)
const NO_BUKTI = (() => { const d = new Date(now.getFullYear(), now.getMonth() - 1, 1); return `SO-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}-0009`; })();
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i + h, size, qty, harga: h }));
const items = [
  { id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 20000), ...sz({ XL: 10 }, 25000)] },
  { id: 'b', tipe: 'satuan', jenis: 'Kemeja PDH', sizes: sz({ S: 5, M: 5, L: 5, XL: 10 }, 42000) },
];
const so = (n, extra) => ({ id: 'SO-t' + n, nomor: no(n), tanggal: tgl(0), deadline: tgl(16), pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '',
  items, dpMode: 'nominal', dpNominal: 600000, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const data = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }],
  clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [] }], templates: { companyName: 'Simpati Konveksi' },
  salesOrders: [
    so(1, { status: 'siap', disetujuiAt: iso, disetujuiOleh: 'Super Admin', shareToken: 'SOL-0123456789abcdef0123', dpDiterima: 600000,
      dpKeputusan: [{ id: 'K1', buktiId: 'B1', status: 'diterima', nominal: 600000, tanggal: tgl(0), metode: 'Transfer', oleh: 'Super Admin', at: iso }] }),
    so(2, { status: 'draf' }),
    so(3, { nomor: NO_BUKTI, status: 'tungguDp', disetujuiAt: iso, disetujuiOleh: 'Super Admin', shareToken: 'SOL-3333333333abcdef0123' }),
  ],
  soBukti: [{ id: 'B1', soId: 'SO-t1', nominal: 600000, catatan: '', foto: [], at: iso, _syncUpdatedAt: iso }, { id: 'B3', soId: 'SO-t3', nominal: 600000, catatan: '', foto: [], at: iso, _syncUpdatedAt: iso }],
  _timestamps: { salesOrders: iso, soBukti: iso, clients: iso, accounts: iso },
};
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keSO = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); return !!b; });
const keSOHp = async (p) => { if (!(await keSO(p))) { await p.click('[data-nav-menu-hp]'); await p.waitForTimeout(300); await keSO(p); } };
const terlihat = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const lebar = (p) => p.evaluate(() => { const m = document.querySelector('main'); return Math.max(document.documentElement.scrollWidth - window.innerWidth, m ? m.scrollWidth - m.clientWidth : 0); });
const teks = (p, sel) => p.evaluate((sel) => (document.querySelector(sel) || {}).innerText || '', sel);
const foto = async (p, nama, y) => { if (y != null) await p.evaluate((y) => { const m = document.querySelector('main') || document.scrollingElement; m.scrollTo(0, y); }, y); await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const salesOrdersTerkirim = (reqs) => { let last = null; reqs.forEach(x => { (Array.isArray(x) ? x : [x]).forEach(y => { if (y && y.id === 'salesOrders') last = y.data; }); }); return last; };

(async () => {
  try {
    // ===== 1. Komputer: detail SO siap produksi =====
    { const { b, p, errs } = await buka({ data, viewport: { width: 1366, height: 900 } });
      if (!(await keSO(p))) { cek('Buka menu Sales Order', false); await b.close(); process.exit(1); }
      await p.waitForTimeout(700); await p.click(`[data-so-baris="${no(1)}"]`); await p.waitForTimeout(700);
      cek('Kartu atas: nama instansi besar + pemesan · marketing', /SMA Contoh Sepanjang/.test(await teks(p, '[data-so-hero-instansi]')) && /Bapak Andi.*Rina/.test(await teks(p, '[data-so-hero]')), await teks(p, '[data-so-hero]'));
      cek('Kartu atas: deadline 16 hari', /16 hari/.test(await teks(p, '[data-so-hero-deadline]')), await teks(p, '[data-so-hero-deadline]'));
      cek('Kartu atas: 6 tahap, Siap produksi = tahap ke-4 (Produksi)', (await p.getAttribute('[data-so-hero-tahap]', 'data-so-hero-tahap')) === '3');
      const uang = (await teks(p, '[data-so-hero-uang]')).replace(/\s+/g, ' ');
      cek('Kartu atas: Total Rp 1.600.000 · dibayar Rp 600.000 · sisa Rp 1.000.000 · 38%', /1\.600\.000/.test(uang) && /600\.000/.test(uang) && /1\.000\.000/.test(uang) && /Sudah dibayar 38%/.test(uang), uang);
      cek('Langkah berikutnya: Buat order produksi (2 barang)', (await p.getAttribute('[data-so-langkah]', 'data-so-langkah')) === 'buat-order' && /2 barang/.test(await teks(p, '[data-so-langkah]')) && /Buat order produksi/.test(await teks(p, '[data-so-langkah-tombol]')));
      const tampilBagian = () => p.$$eval('[data-so-bagian]', es => es.filter(e => e.getBoundingClientRect().height > 0).map(e => e.dataset.soBagian));
      cek('Komputer: 5 tab seperti iPad (Pesanan · Bayar · Kirim & tagih · Link · Riwayat)', await terlihat(p, '[data-so-tabs]') && (await p.$$('[data-so-tab]')).length === 5 && /Kirim & tagih/.test(await teks(p, '[data-so-tabs]')), await teks(p, '[data-so-tabs]'));
      cek('Komputer: tab 📋 Pesanan terbuka lebih dulu, hanya 1 isi tampil', JSON.stringify(await tampilBagian()) === '["pesanan"]' && !(await terlihat(p, '[data-so-cek-dp]')), JSON.stringify(await tampilBagian()));
      cek('Komputer: baris dropdown lama tidak ada lagi', !(await p.$('[data-so-isi-kanan]')) && !(await p.$('[data-so-ringkas="bayar"]')));
      cek('Komputer: tab Pesanan → barang tampil selebar tab, Pembayaran tersembunyi', JSON.stringify(await tampilBagian()) === '["pesanan"]' && await p.evaluate(() => {
        const a = document.querySelector('[data-so-bagian="pesanan"]').getBoundingClientRect(), t = document.querySelector('[data-so-tabs]').getBoundingClientRect(); return a.width >= t.width - 10; }), JSON.stringify(await tampilBagian()));
      cek('Komputer: tombol Cetak SO · Kirim WA · Batalkan di atas (sebaris nomor SO); Ubah tidak ada untuk SO siap produksi', await p.evaluate(() => {
        const h = document.querySelector('[data-so-hero]').getBoundingClientRect();
        return !document.querySelector('[data-so-ubah]') && ['[data-so-cetak]', '[data-so-aksi-wa]', '[data-so-batalkan]'].every(s => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom <= h.top + 2; }); }));
      cek('Barang jadi kartu: 2 barang, 2 baris kelompok harga', (await p.$$('[data-so-barang-item]')).length === 2 && (await p.$$('[data-so-grup-harga]')).length === 2);
      cek('Pembayaran: DP 1 Rp 600.000 ✓ diterima di garis waktu', /DP 1/.test(await teks(p, '[data-so-keputusan="diterima"]')) && /600\.000/.test(await teks(p, '[data-so-keputusan="diterima"]')));
      cek('Pembayaran: "Pelunasan · Rp 1.000.000" yang akan datang', /Pelunasan · Rp\s?1\.000\.000/.test(await teks(p, '[data-so-bayar-nanti="Pelunasan"]')), await teks(p, '[data-so-bayar-nanti="Pelunasan"]'));
      // Komputer: pindah tab
      await p.click('[data-so-tab="kirim"]'); await p.waitForTimeout(120); const tKirim = await terlihat(p, '[data-so-tagihan]') && !(await terlihat(p, '[data-so-cek-dp]'));
      await p.click('[data-so-tab="link"]'); await p.waitForTimeout(120); const tLink = await terlihat(p, '[data-so-link]') && !(await terlihat(p, '[data-so-tagihan]'));
      await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(120); const tBayar = await terlihat(p, '[data-so-cek-dp]') && !(await terlihat(p, '[data-so-link]'));
      cek('Komputer: tab Kirim & tagih · Link · Bayar berpindah isi', tKirim && tLink && tBayar, JSON.stringify([tKirim, tLink, tBayar]));
      const sebelum = await terlihat(p, '[data-so-sebutan-ubah]');
      await p.click('[data-so-bayar-lain]'); await p.waitForTimeout(150);
      cek('⋯ Lainnya: Ganti sebutan & Hapus tersembunyi, muncul setelah ditekan', !sebelum && await terlihat(p, '[data-so-sebutan-ubah]') && await terlihat(p, '[data-so-bayar-hapus]'));
      const waTutup = await terlihat(p, '[data-so-pesan-wa]');
      await p.click('[data-so-lihat-pesan]'); await p.waitForTimeout(150);
      cek('Link: isi pesan WA dilipat, terbuka lewat "Lihat isi pesan WA"', !waTutup && await terlihat(p, '[data-so-pesan-wa]') && /#so=SOL-/.test(await teks(p, '[data-so-pesan-wa]')));
      cek('Kirim & tagih: 5 angka tetap ada', (await p.$$('[data-so-angka]')).length === 5);
      await p.click('[data-so-tab="pesanan"]'); await p.waitForTimeout(150); await foto(p, 'pc-detail', 0); await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(150); await foto(p, 'pc-detail-2', 0);
      // Draf: langkah berikutnya = Ajukan approval
      await p.click('text=← Daftar SO'); await p.waitForTimeout(300); await p.click(`[data-so-baris="${no(2)}"]`); await p.waitForTimeout(500);
      cek('Draf: Langkah berikutnya = 📤 Ajukan approval', (await p.getAttribute('[data-so-langkah]', 'data-so-langkah')) === 'ajukan' && (await p.getAttribute('[data-so-langkah]', 'data-so-info')) === 'draf');
      cek('Draf: Cetak SO terkunci 🔒, link terkunci', !!(await p.$('[data-so-cetak-kunci]')) && !!(await p.$('[data-so-link-kunci]')));
      await p.click('[data-so-langkah-tombol]'); await p.waitForTimeout(500);
      cek('Tombol Langkah berikutnya mengajukan SO → Menunggu approval', (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'menunggu');
      await p.click('text=← Daftar SO'); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${NO_BUKTI}"]`); await p.waitForTimeout(500);
      cek('Komputer: SO dengan bukti transfer menunggu → tab 💰 Bayar langsung terbuka', JSON.stringify(await tampilBagian()) === '["bayar"]' && await terlihat(p, '[data-so-tab="bayar"].bg-white'), JSON.stringify(await tampilBagian()));
      cek('Komputer: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 2. iPad: tab + bar tombol bawah =====
    { const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 744, height: 1133 } });
      await keSOHp(p); await p.waitForTimeout(700); await p.click(`[data-so-baris="${no(1)}"]`); await p.waitForTimeout(700);
      cek('iPad: 5 tab (Pesanan · Bayar · Kirim & tagih · Link · Riwayat)', await terlihat(p, '[data-so-tabs]') && (await p.$$('[data-so-tab]')).length === 5);
      cek('iPad: tab Pesanan aktif, isi Bayar tersembunyi', await terlihat(p, '[data-so-bagian="pesanan"]') && !(await terlihat(p, '[data-so-bagian="bayar"]')));
      await foto(p, 'ipad-detail-pesanan', 0);
      await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(250);
      cek('iPad: tab Bayar menampilkan pembayaran, Pesanan tersembunyi', await terlihat(p, '[data-so-cek-dp]') && !(await terlihat(p, '[data-so-bagian="pesanan"]')));
      await foto(p, 'ipad-detail-bayar', 380);
      await p.click('[data-so-tab="kirim"]'); await p.waitForTimeout(250);
      cek('iPad: tab Kirim & tagih', await terlihat(p, '[data-so-tagihan]') && !(await terlihat(p, '[data-so-cek-dp]')));
      await p.click('[data-so-tab="link"]'); await p.waitForTimeout(250); await foto(p, 'ipad-detail-link', 380);
      const bar = await p.evaluate(() => { const r = document.querySelector('[data-so-aksi]').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; });
      cek('iPad: bar tombol menempel di bawah layar (di atas menu bawah)', bar.bottom <= bar.h - 50 && bar.top > bar.h * 0.75, JSON.stringify(bar));
      const batalSebelum = await terlihat(p, '[data-so-batalkan]');
      await p.click('[data-so-aksi-lain]'); await p.waitForTimeout(150);
      cek('iPad: ✖ Batalkan SO ada di menu ⋯', !batalSebelum && await terlihat(p, '[data-so-batalkan]'));
      await foto(p, 'ipad-detail-menu-lain');
      cek('iPad: tidak melebar ke samping', (await lebar(p)) <= 2, String(await lebar(p)));
      cek('iPad: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 3. HP: detail ringkas =====
    { const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 390, height: 844 } });
      await keSOHp(p); await p.waitForTimeout(700); await p.click(`[data-so-baris="${no(1)}"]`); await p.waitForTimeout(700);
      cek('HP: angka uang dipendekkan (Rp 1,6 jt)', /Rp\s?1,6 jt/.test(await teks(p, '[data-so-hero-uang]')), await teks(p, '[data-so-hero-uang]'));
      cek('HP: tab muat 1 baris tanpa geser', await p.evaluate(() => { const t = document.querySelector('[data-so-tabs]'); return t.scrollWidth <= t.clientWidth + 1; }));
      cek('HP: detail tidak melebar ke samping', (await lebar(p)) <= 2, String(await lebar(p)));
      await foto(p, 'hp-detail', 0); await p.click('[data-so-tab="bayar"]'); await foto(p, 'hp-detail-bayar', 520);
      cek('HP: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 4. Komputer: form baru → Simpan & ajukan =====
    { const { b, p, errs } = await buka({ data, viewport: { width: 1366, height: 900 } });
      const reqs = []; p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { reqs.push(JSON.parse(r.postData() || '{}')); } catch (e) {} } });
      await keSO(p); await p.waitForTimeout(700); await p.click('[data-so-baru]'); await p.waitForTimeout(400);
      const langkah = () => p.$$eval('[data-so-langkah-form-item]', es => es.map(e => e.dataset.soLangkahFormItem + ':' + e.dataset.ok).join(','));
      cek('Form: penanda ① Pemesan ② Barang ③ DP ④ Periksa (belum lengkap)', (await langkah()) === 'pemesan:0,barang:0,dp:0,periksa:0', await langkah());
      await p.fill('[data-so-pemesan]', 'Bapak Andi (contoh)'); await p.fill('[data-so-instansi]', 'SMA Contoh Sepanjang');
      await p.click('[data-so-deadline-cepat="14"]'); await p.waitForTimeout(100);
      cek('Deadline cepat +14 hari → tanggal + 14, "14 hari lagi"', (await p.inputValue('[data-so-deadline]')) === tgl(14) && /14 hari lagi/.test(await teks(p, '[data-so-deadline-sisa]')), await p.inputValue('[data-so-deadline]'));
      cek('① Pemesan hijau setelah lengkap', (await langkah()).startsWith('pemesan:1,barang:0'));
      await p.fill('[data-so-jenis]', 'Kemeja PDH');
      const q = p.locator('[data-so-item="satuan"] [data-so-ukuran-qty]'); const h = p.locator('[data-so-item="satuan"] [data-so-ukuran-harga]');
      for (let i = 0; i < 4; i++) { await q.nth(i).fill('5'); await h.nth(i).fill(i === 3 ? '45000' : '42000'); }
      await p.waitForTimeout(150);
      cek('Harga ukuran yang beda (XL 45.000) ditandai kuning', /bg-amber-50/.test(await h.nth(3).getAttribute('class')) && !/bg-amber-50/.test(await h.nth(0).getAttribute('class')));
      cek('② Barang & ③ DP hijau (DP sesuai customer), ④ Periksa hijau', (await langkah()) === 'pemesan:1,barang:1,dp:1,periksa:1', await langkah());
      const periksa = await teks(p, '[data-so-periksa]');
      cek('④ Periksa: barang 20 pcs Rp 855.000 ✓ + ⚠ No. HP kosong', /✓ 1 barang · 20 pcs · Rp\s?855\.000/.test(periksa) && /⚠ No\. HP customer kosong/.test(periksa), periksa);
      await foto(p, 'pc-form', 0);
      await p.click('[data-so-tambah-satuan]'); await p.waitForTimeout(200);
      cek('Tambah barang → barang 1 yang lengkap diringkas 1 baris (✏️ buka)', (await p.$$('[data-so-item-ringkas]')).length === 1 && /Kemeja PDH/.test(await teks(p, '[data-so-item-ringkas]')));
      await p.click('[data-so-item-buka]'); await p.waitForTimeout(150);
      cek('✏️ buka → barang 1 terbuka lagi', (await p.$$('[data-so-item-ringkas]')).length === 0 && (await p.$$('[data-so-jenis]')).length === 2);
      await p.evaluate(() => { const it = document.querySelectorAll('[data-so-item="satuan"]')[1]; const x = [...it.querySelectorAll('button')].find(e => e.textContent.trim() === 'Hapus'); if (x) x.click(); }); await p.waitForTimeout(150);
      await p.click('[data-so-dp="30"]'); await p.waitForTimeout(100);
      cek('③ DP 30%: garis DP vs sisa (DP Rp 256.500, sisa Rp 598.500)', /256\.500/.test(await teks(p, '[data-so-dp-hasil]')) && /598\.500/.test(await teks(p, '[data-so-bagian-form="dp"]')));
      await foto(p, 'pc-form-2', 600);
      cek('Tombol 📤 Simpan & ajukan ada di samping 💾 Draf', await terlihat(p, '[data-so-simpan-ajukan]') && await terlihat(p, '[data-so-simpan]'));
      await p.click('[data-so-simpan-ajukan]'); await p.waitForTimeout(2500);
      cek('Simpan & ajukan → detail SO, status Menunggu approval', (await p.getAttribute('[data-so-detail]', 'data-so-detail')) === no(3) && (await p.getAttribute('[data-so-detail] [data-so-status]', 'data-so-status')) === 'menunggu');
      const list = salesOrdersTerkirim(reqs) || []; const baru = list.find(x => x.nomor === no(3));
      cek('Tersimpan: status menunggu + riwayat Dibuat & Diajukan approval + diajukanOleh', !!baru && baru.status === 'menunggu' && baru.riwayat.map(r => r.aksi).join(',') === 'Dibuat,Diajukan approval' && !!baru.diajukanOleh && baru.dpPersen === 30, JSON.stringify(baru && { st: baru.status, r: baru.riwayat }));
      cek('Data SO lama tetap ada', list.length === 4, String(list.length));
      // Ubah SO menunggu: tombol Simpan & ajukan tidak ada (sudah diajukan)
      await p.click('[data-so-ubah]'); await p.waitForTimeout(300);
      cek('Ubah SO yang sudah diajukan: tombol Simpan & ajukan tidak muncul', !(await p.$('[data-so-simpan-ajukan]')) && !!(await p.$('[data-so-simpan]')));
      cek('Form: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 5. HP: form tidak melebar, tabel ukuran 1 baris per ukuran =====
    { const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 390, height: 844 } });
      await keSOHp(p); await p.waitForTimeout(700); await p.click('[data-so-baru]'); await p.waitForTimeout(400);
      cek('HP: form tidak melebar ke samping', (await lebar(p)) <= 2, String(await lebar(p)));
      cek('HP: tabel ukuran ke bawah (1 baris = 1 ukuran)', await p.evaluate(() => { const q = [...document.querySelectorAll('[data-so-ukuran-qty]')].slice(0, 2).map(e => e.getBoundingClientRect()); return q.length === 2 && q[1].top > q[0].bottom - 2; }));
      cek('HP: 💾 Draf & 📤 Ajukan muat di bar bawah', await p.evaluate(() => [...document.querySelectorAll('[data-so-simpan],[data-so-simpan-ajukan]')].every(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right <= innerWidth && r.left >= 0; })));
      await p.fill('[data-so-pemesan]', 'Bapak Andi (contoh)'); await p.fill('[data-so-instansi]', 'SMA Contoh Sepanjang'); await p.click('[data-so-deadline-cepat="21"]');
      await p.fill('[data-so-jenis]', 'Kemeja PDH');
      const q = p.locator('[data-so-ukuran-qty]'); const h = p.locator('[data-so-ukuran-harga]');
      for (let i = 0; i < 4; i++) { await q.nth(i).fill('5'); await h.nth(i).fill(i === 3 ? '45000' : '42000'); }
      await foto(p, 'hp-form', 0); await foto(p, 'hp-form-2', 520);
      cek('HP: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 6. iPad: form =====
    { const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 744, height: 1133 } });
      await keSOHp(p); await p.waitForTimeout(700); await p.click(`[data-so-baris="${no(2)}"]`); await p.waitForTimeout(500); await p.click('[data-so-ubah]'); await p.waitForTimeout(500);
      cek('iPad: form tidak melebar ke samping', (await lebar(p)) <= 2, String(await lebar(p)));
      cek('iPad (Ubah SO draf): 2 barang lengkap, tombol Simpan & ajukan ada', (await p.$$('[data-so-item]')).length === 2 && !!(await p.$('[data-so-simpan-ajukan]')));
      await foto(p, 'ipad-form', 0); await foto(p, 'ipad-form-2', 700);
      cek('iPad: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
