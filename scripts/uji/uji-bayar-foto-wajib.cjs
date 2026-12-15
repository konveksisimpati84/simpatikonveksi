// Uji: foto bukti bayar wajib + "👤 Dicatat oleh" (SO "Catat pembayaran" & Invoice → Bayar).
// - Tanpa foto ditolak; maks. 3 foto; foto diunggah ke baris gambar sendiri (img:bb:…), data hanya menyimpan penandanya.
// - Hanya Super Admin boleh simpan tanpa foto, wajib alasan (tercatat di riwayat).
// - Di bawah pembayaran: "Dicatat oleh <akun> · tanggal & jam" + foto; pembayaran lama: "📷 Belum ada foto · + Tambah foto".
// - Kwitansi tidak berubah (tidak ada "Dicatat oleh").
// Versi lama: tidak ada isian foto / boleh simpan tanpa foto → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-bayar-foto-wajib'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SO_NO = `SO-${YYMM}-0001`;
const so = { id: 'SO-f1', nomor: SO_NO, tanggal: HARI_INI, deadline: '2099-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', status: 'siap', dpMode: 'nominal', dpNominal: 300000,
  shareToken: 'SOL-' + 'f'.repeat(20), disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, riwayat: [], _syncUpdatedAt: iso,
  items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }],
  dpDiterima: 300000, dpKeputusan: [{ id: 'SOK-1', buktiId: '', status: 'diterima', nominal: 300000, tanggal: HARI_INI, metode: 'Transfer', catatan: '', dpId: 'DP-1', oleh: 'Dewi (contoh)', at: iso }] };
const INV = 'INV-F1';
const inv = { id: INV, customer: 'Koperasi Contoh', date: HARI_INI, invoiceItems: [{ productionType: 'Kaos Olahraga', sizes: [{ size: 'M', qty: 10, pricePerPcs: 50000 }] }],
  payments: [{ id: 'PAY-lama', date: HARI_INI, amount: 100000, method: 'Tunai', note: '' }], _syncUpdatedAt: iso };
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const KASIR = { id: 'u2', username: 'kasir', name: 'Sari (contoh)', role: 'Kasir', cekBuktiDp: true, _syncUpdatedAt: iso };
const clients = [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [{ id: 'DP-1', date: HARI_INI, amount: 300000, method: 'Transfer', note: `DP ${SO_NO}`, orderId: SO_NO, soId: 'SO-f1' }], _syncUpdatedAt: iso }];
const data = { accounts: [SA, KASIR], clients, templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so], invoices: [inv],
  _timestamps: { salesOrders: iso, accounts: iso, clients: iso, invoices: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + String(info).slice(0, 300)}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, nama) => p.evaluate((nama) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)); if (b) b.click(); return !!b; }, nama);
const adaTeks = (p, t) => p.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: 2500 }).then(() => true).catch(() => false);
const tangkapCetak = (p) => p.evaluate(() => { window.__cetak = []; window.open = () => ({ document: { open() {}, write(h) { window.__cetak.push(h); }, close() {} }, focus() {}, print() {}, close() {} }); });
const pantauGambar = (p) => { const ids = []; p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const b = JSON.parse(r.postData() || 'null'); (Array.isArray(b) ? b : [b]).forEach(x => { if (x && /^img:bb:/.test(String(x.id))) ids.push(x.id); }); } catch (e) {} } }); return ids; };
const bukaSO = async (p) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${SO_NO}"]`); await p.waitForTimeout(500); };
const soTersimpan = async (p) => ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-f1');
(async () => {
  try {
    // ===== 1. Kasir: Catat pembayaran SO =====
    { const { b, p, errs } = await buka({ data, user: KASIR, viewport: { width: 1366, height: 900 } });
      const unggah = pantauGambar(p);
      await bukaSO(p);
      cek('Pembayaran lama: "👤 Dicatat oleh Dewi (contoh)" + "📷 Belum ada foto · + Tambah foto"', /Dicatat oleh Dewi \(contoh\)/.test(await p.innerText('[data-so-keputusan="diterima"] [data-bayar-oleh]').catch(() => '')) && !!(await p.$('[data-so-keputusan="diterima"] [data-bayar-tambah-foto]')));
      await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300);
      cek('Form catat: isian 📷 Foto bukti bayar (wajib), Kasir tidak bisa "tanpa foto"', !!(await p.$('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]')) && !(await p.$('[data-foto-bayar-tanpa]')));
      await p.fill('[data-so-dp-terima-nominal]', '200000');
      await p.click('[data-so-form-cek-dp="manual"] [data-so-terima-dp]'); await p.waitForTimeout(600);
      cek('Tanpa foto: ditolak, pesan "Foto bukti bayar wajib"', await adaTeks(p, 'Foto bukti bayar wajib') && safeLen((await soTersimpan(p) || so).dpKeputusan) === 1);
      for (let i = 0; i < 4; i++) { const ada = await p.$('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]'); if (!ada) break; await p.setInputFiles('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]', buka.fotoUji); await p.waitForTimeout(350); }
      cek('Maks. 3 foto', (await p.$$('[data-so-form-cek-dp="manual"] [data-foto-bayar-isi]')).length === 3 && !(await p.$('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]')));
      await p.click('[data-so-form-cek-dp="manual"] [data-foto-bayar-hapus="2"]'); await p.waitForTimeout(150);
      await p.screenshot({ path: `${OUT}/pc-so-catat-foto.jpg`, type: 'jpeg', quality: 84 });
      await p.click('[data-so-form-cek-dp="manual"] [data-so-terima-dp]'); await p.waitForTimeout(1500);
      const s1 = await soTersimpan(p); const k2 = s1 && s1.dpKeputusan[1];
      cek('Tersimpan: 2 foto (penanda img:bb:…), dicatat oleh Sari (contoh) + jam', !!k2 && safeLen(k2.foto) === 2 && k2.foto.every(f => /^img:bb:/.test(f)) && k2.oleh === 'Sari (contoh)' && !!k2.at, JSON.stringify(k2));
      cek('Foto diunggah ke baris gambar sendiri (bukan di data SO)', unggah.length === 2 && !JSON.stringify(s1).includes('data:image'), JSON.stringify(unggah));
      const inv1 = ((await ls(p, 'simpati_invoices_sync')) || []);
      cek('Di bawah pembayaran baru: "Dicatat oleh Sari (contoh) · jam" + 2 foto', /Dicatat oleh Sari \(contoh\)/.test(await p.evaluate(() => [...document.querySelectorAll('[data-so-keputusan="diterima"]')].pop().innerText)) && (await p.evaluate(() => [...document.querySelectorAll('[data-so-keputusan="diterima"]')].pop().querySelectorAll('[data-bayar-foto]').length)) === 2);
      // Tambah foto ke pembayaran lama
      await p.setInputFiles('[data-so-keputusan="diterima"] [data-bayar-tambah-foto]', buka.fotoUji); await p.waitForTimeout(1500);
      const s2 = await soTersimpan(p);
      cek('Pembayaran lama: "+ Tambah foto" menyimpan foto (nominal tetap)', safeLen(s2.dpKeputusan[0].foto) === 1 && s2.dpKeputusan[0].nominal === 300000 && /Foto bukti bayar ditambahkan/.test(JSON.stringify(s2.riwayat)));
      // Kwitansi tidak berubah
      await tangkapCetak(p); await p.click('[data-so-kwitansi]'); await p.waitForTimeout(300);
      const kw = await p.evaluate(() => (window.__cetak || []).join(''));
      cek('Kwitansi tetap: tidak ada "Dicatat oleh"', kw.length > 100 && !/Dicatat oleh/.test(kw));
      await p.evaluate(() => { const e = [...document.querySelectorAll('[data-so-keputusan="diterima"]')].pop(); e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300);
      await p.screenshot({ path: `${OUT}/pc-so-dicatat-oleh.jpg`, type: 'jpeg', quality: 84 });
      cek('Kasir: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 2. Super Admin: simpan tanpa foto wajib alasan =====
    { const { b, p, errs } = await buka({ data, user: SA, viewport: { width: 1366, height: 900 } });
      await bukaSO(p);
      await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300);
      await p.fill('[data-so-dp-terima-nominal]', '100000');
      await p.check('[data-foto-bayar-tanpa]'); await p.waitForTimeout(150);
      await p.click('[data-so-form-cek-dp="manual"] [data-so-terima-dp]'); await p.waitForTimeout(600);
      cek('Super Admin tanpa foto & tanpa alasan: ditolak', await adaTeks(p, 'Tulis alasan menyimpan pembayaran tanpa foto') && safeLen((await soTersimpan(p) || so).dpKeputusan) === 1);
      await p.fill('[data-foto-bayar-alasan]', 'Customer bayar tunai, HP kasir rusak');
      await p.click('[data-so-form-cek-dp="manual"] [data-so-terima-dp]'); await p.waitForTimeout(1200);
      const s = await soTersimpan(p); const k = s && s.dpKeputusan[1];
      cek('Super Admin + alasan: tersimpan tanpa foto, alasan tercatat di riwayat', !!k && !safeLen(k.foto) && k.tanpaFotoAlasan === 'Customer bayar tunai, HP kasir rusak' && /dicatat tanpa foto/.test(JSON.stringify(s.riwayat)), JSON.stringify(k));
      cek('Tampil "📷 Tanpa foto — alasan"', /Tanpa foto — Customer bayar tunai/.test(await p.evaluate(() => [...document.querySelectorAll('[data-so-keputusan="diterima"]')].pop().innerText)));
      cek('Super Admin: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 3. Invoice → Bayar (bukan SO) =====
    { const { b, p, errs } = await buka({ data, user: KASIR, viewport: { width: 1366, height: 900 } });
      const unggah = pantauGambar(p);
      await keMenu(p, 'Invoice'); await p.waitForTimeout(800);
      await p.click(`[data-inv-bayar-buka="${INV}"]`); await p.waitForTimeout(400);
      const lama = await p.innerText(`[data-inv-bayar-riwayat="PAY-lama"]`).catch(() => '');
      cek('Invoice: pembayaran lama "Dicatat oleh —" + "Belum ada foto · + Tambah foto"', /Dicatat oleh —/.test(lama) && /Belum ada foto/.test(lama) && /Tambah foto/.test(lama), lama);
      await p.fill('[data-inv-bayar-nominal]', '150000'); await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(500);
      const i0 = ((await ls(p, 'simpati_invoices_sync')) || [inv]).find(x => x.id === INV) || inv;
      cek('Invoice tanpa foto: ditolak', await adaTeks(p, 'Foto bukti bayar wajib') && safeLen(i0.payments) === 1);
      await p.setInputFiles('[data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]');
      await p.screenshot({ path: `${OUT}/pc-invoice-bayar.jpg`, type: 'jpeg', quality: 84 });
      await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(1500);
      const i1 = ((await ls(p, 'simpati_invoices_sync')) || []).find(x => x.id === INV);
      const pb = i1 && i1.payments.find(x => x.id !== 'PAY-lama');
      cek('Invoice: tersimpan dengan foto (img:bb:…), dicatat oleh Sari (contoh) + jam', !!pb && /^img:bb:/.test(pb.proofImage || '') && pb.oleh === 'Sari (contoh)' && !!pb.at && unggah.length === 1, JSON.stringify(pb));
      await p.click(`[data-inv-bayar-buka="${INV}"]`).catch(() => {}); await p.waitForTimeout(400);
      cek('Invoice: riwayat menampilkan "Dicatat oleh Sari (contoh)" + foto', /Dicatat oleh Sari \(contoh\)/.test(await p.innerText(`[data-inv-bayar-riwayat="${pb && pb.id}"]`).catch(() => '')) && !!(await p.$(`[data-inv-bayar-riwayat="${pb && pb.id}"] [data-bayar-foto]`)));
      await p.screenshot({ path: `${OUT}/pc-invoice-riwayat.jpg`, type: 'jpeg', quality: 84 });
      cek('Invoice: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 4. HP: form catat pembayaran SO dengan foto =====
    { const { b, p, errs } = await buka({ data, user: KASIR, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
      await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); });
      await p.waitForTimeout(300); if (!(await p.$(`[data-so-baris="${SO_NO}"]`))) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); }); }
      await p.waitForTimeout(600); await p.click(`[data-so-baris="${SO_NO}"]`); await p.waitForTimeout(500);
      await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(200); await p.click('[data-so-catat-dp]'); await p.waitForTimeout(300);
      await p.setInputFiles('[data-so-form-cek-dp="manual"] [data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]');
      await p.evaluate(() => document.querySelector('[data-foto-bayar]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(250);
      await p.screenshot({ path: `${OUT}/hp-so-catat-foto.jpg`, type: 'jpeg', quality: 84 });
      cek('HP: isian foto tampil & tidak melebar', await p.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth <= 2; }));
      cek('HP: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
function safeLen(a) { return Array.isArray(a) ? a.length : 0; }
