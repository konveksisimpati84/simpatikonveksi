// Uji: barang SO yang sudah lengkap diorder dikunci di Input Order, order sisa/tambahan, 📝 Revisi SO (approval Super Admin),
// dan Detail SO ringkas di komputer (status order di kartu barang, rincian harga & data pemesan dilipat, "Disetujui" di Riwayat).
// Versi lama: barang lengkap masih bisa "Buat lagi", tidak ada Revisi SO → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-so-revisi'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const NO = `SO-${YYMM}-0001`; const ORD = (h) => `ORD-${YYMM}-0001-${h}`;
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const ADMIN = { id: 'u2', username: 'dewi', name: 'Dewi (contoh)', role: 'Admin', _syncUpdatedAt: iso };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: typeof h === 'object' ? h[size] : h }));
// Kemeja 30 pcs (S 95rb, M 100rb) sudah diorder lengkap; Bawahan 20 pcs baru diorder S 10 (sisa M 10)
const SO = { id: 'SO-r1', nomor: NO, tanggal: HARI_INI, deadline: '2099-01-10', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kemeja HW', sizes: sz({ S: 10, M: 20 }, { S: 95000, M: 100000 }) }, { id: 'c', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: sz({ S: 10, M: 10 }, 85000) }],
  dpMode: 'persen', dpPersen: 30, status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 1500000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1500000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Sari (contoh)', at: iso, foto: [] }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Super Admin', aksi: 'Disetujui' }], isDeleted: false, _syncUpdatedAt: iso };
const ord = (h, item, jenis, sizes) => ({ id: ORD(h), soId: 'SO-r1', soNomor: NO, soItemId: item, soIsiId: '', soBarang: '👕 ' + jenis, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: jenis, deadline: '2099-01-10',
  sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), status: 'Proses Cutting', shipped: {}, progress: {}, _syncUpdatedAt: iso });
let data = { accounts: [SA, ADMIN], salesOrders: [SO], orders: [ord('A', 'k', 'Kemeja HW', { S: 10, M: 20 }), ord('B', 'c', 'Bawahan Kemeja HW', { S: 10 })],
  clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' }, employees: [{ id: 'E9', name: 'Rina (contoh)', divisions: ['Marketing'], status: 'Aktif' }],
  _timestamps: { accounts: iso, salesOrders: iso, orders: iso, clients: iso, employees: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + String(info).slice(0, 300)}`); };
const ls = (p, k) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || 'null') : (v || null); } catch (e) { return null; } }, k);
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, l);
const adaTeks = (p, t) => p.waitForFunction((t) => document.body.innerText.includes(t), t, { timeout: 2500 }).then(() => true).catch(() => false);
const terlihat = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
const soIni = async (p) => ((await ls(p, 'simpati_sales_orders_sync')) || []).find(x => x.id === 'SO-r1');
const lanjut = async (p) => { const s = await ls(p, 'simpati_sales_orders_sync'); const o = await ls(p, 'simpati_orders_sync'); const t = new Date().toISOString();
  data = { ...data, salesOrders: s || data.salesOrders, orders: o || data.orders, _timestamps: { ...data._timestamps, salesOrders: t, orders: t } }; };
const bukaSO = async (p) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(600); if (await p.$('[data-so-detail]')) { await p.click('[aria-label="Kembali ke daftar SO"]'); await p.waitForTimeout(300); } await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(500); };
const qtyIO = (p) => p.$$eval('main input[type=number][placeholder="0"]', es => es.map(e => `${[...e.parentElement.parentElement.querySelectorAll('input')][0].value}:${e.value}`).join(','));
(async () => {
  try {
    // ===== 1. Input Order: Kemeja lengkap dikunci, Bawahan order sisa =====
    { const { b, p, errs } = await buka({ data, user: ADMIN });
      await keMenu(p, 'Input Order'); await p.waitForTimeout(500);
      await p.selectOption('[data-io-pilih-so]', 'SO-r1'); await p.waitForTimeout(250);
      cek('Kemeja (30/30 diorder): 🔒 Sudah lengkap, tidak ada tombol Pakai / Buat lagi', !!(await p.$('[data-io-lengkap="k|"]')) && !(await p.$('[data-io-pakai="k|"]')));
      cek('Bawahan (10/20): tombol "＋ Order sisa 10 pcs"', /Order sisa 10 pcs/.test(await p.innerText('[data-io-pakai="c|"]').catch(() => '')));
      await p.screenshot({ path: `${OUT}/1-input-order-kunci.jpg`, type: 'jpeg', quality: 84 });
      await p.click('[data-io-pakai="c|"]'); await p.waitForTimeout(250);
      const q = await qtyIO(p);
      cek('Order sisa: hanya ukuran yang belum diorder terisi (M 10)', q === 'M:10', q);
      await p.fill('main input[type=number][placeholder="0"] >> nth=0', '15'); await p.click('main button[type=submit]'); await p.waitForTimeout(500);
      cek('Simpan melebihi sisa (M 15 > 10): ditolak', await adaTeks(p, 'Melebihi sisa') && !((await ls(p, 'simpati_orders_sync')) || []).some(o => o.id === ORD('C')));
      await p.fill('main input[type=number][placeholder="0"] >> nth=0', '10'); await p.click('main button[type=submit]'); await p.waitForTimeout(600);
      const oC = ((await ls(p, 'simpati_orders_sync')) || []).find(o => o.id === ORD('C'));
      cek(`Order sisa tersimpan: ${ORD('C')} M 10`, !!oC && oC.soItemId === 'c' && oC.total === 10, JSON.stringify(oC && oC.sizes));
      await lanjut(p);
      cek('Input Order: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 2. Detail SO ringkas (komputer) + Admin mengajukan revisi =====
    { const { b, p, errs } = await buka({ data, user: ADMIN, viewport: { width: 1366, height: 900 } });
      await bukaSO(p);
      const st = await p.$$eval('[data-so-order-barang]', es => es.map(e => e.dataset.soOrderBarang + ':' + (e.querySelector('[data-so-order-sudah]') ? 'sudah' : 'belum') + ':' + (e.closest('[data-so-barang-item]') ? 'kartu' : 'luar')));
      cek('Status order ditempel di kartu barang masing-masing (tidak ada kartu terpisah)', st.join(',') === 'k|:sudah:kartu,c|:sudah:kartu' && !(await p.$('[data-so-buat-order]')), JSON.stringify(st));
      cek('Rincian harga per ukuran dilipat ("▸ Lihat rincian harga per ukuran")', !!(await p.$('[data-so-lihat-harga]')) && !(await terlihat(p, '[data-so-grup-harga]')));
      await p.click('[data-so-lihat-harga]'); await p.waitForTimeout(100);
      cek('Klik → rincian harga tampil', await terlihat(p, '[data-so-grup-harga]'));
      cek('Data pemesan 1 baris (Lihat ▾), isinya dilipat', /Lihat/.test(await p.innerText('[data-so-data-lihat]')) && !(await terlihat(p, '[data-so-data-isi]')));
      cek('"Disetujui oleh…" pindah ke Riwayat', !!(await p.$('[data-so-bagian="riwayat"] [data-so-info="disetujui"]')) && !(await p.$('[data-so-bagian="pesanan"] [data-so-info="disetujui"]')));
      cek('Komputer: tab seperti iPad (5 tab), hanya isi Pesanan yang tampil', await terlihat(p, '[data-so-tabs]') && (await p.$$('[data-so-tab]')).length === 5 && !(await p.$('[data-so-isi-kanan]')) && await terlihat(p, '[data-so-bagian="pesanan"]') && !(await terlihat(p, '[data-so-bagian="bayar"]')));
      await p.screenshot({ path: `${OUT}/2-detail-tab-pc.jpg`, type: 'jpeg', quality: 84 });
      // Revisi: tombol tampil untuk SO produksi
      cek('Tombol 📝 Revisi SO tampil (SO sedang produksi), ✏️ Ubah tidak', !!(await p.$('[data-so-revisi]')) && !(await p.$('[data-so-ubah]')));
      await p.click('[data-so-revisi]'); await p.waitForTimeout(500);
      cek('Form revisi: info yang sudah diorder, tanpa bagian Pemesan & DP', !!(await p.$('[data-so-revisi-info]')) && !(await p.$('[data-so-bagian-form="pemesan"]')) && !(await p.$('[data-so-bagian-form="dp"]')) && /sudah diorder/.test(await p.innerText('[data-so-revisi-info]')));
      cek('Barang yang sudah diorder: 🔒 tidak bisa dihapus', (await p.$$('[data-so-revisi-kunci]')).length === 2);
      // kurangi Kemeja M 20 → 15 (sudah diorder) → ditolak
      await p.click('[data-so-item-ringkas] >> nth=0 >> [data-so-item-buka]'); await p.waitForTimeout(200);
      await p.fill('[data-so-item="satuan"] >> nth=0 >> [data-so-ukuran-qty] >> nth=1', '15');
      await p.click('[data-so-revisi-simpan]'); await p.waitForTimeout(400);
      cek('Kurangi pcs yang sudah diorder: ditolak', await adaTeks(p, 'sudah diorder 20 pcs') && !(await soIni(p)).revisi);
      // tambah Kemeja M 20 → 25
      await p.fill('[data-so-item="satuan"] >> nth=0 >> [data-so-ukuran-qty] >> nth=1', '25'); await p.waitForTimeout(150);
      cek('Periksa revisi: "Kemeja HW +5 M" & total +Rp 500.000', /Kemeja HW \+5 M/.test(await p.innerText('[data-so-revisi-ringkas]')) && /500\.000/.test(await p.innerText('[data-so-revisi-total]')));
      await p.screenshot({ path: `${OUT}/3-form-revisi.jpg`, type: 'jpeg', quality: 84, fullPage: true });
      await p.click('[data-so-revisi-simpan]'); await p.waitForTimeout(600);
      const s = await soIni(p);
      cek('Admin: revisi diajukan (menunggu Super Admin), barang SO belum berubah', s.revisi && s.revisi[0].status === 'menunggu' && s.items[0].sizes[1].qty === 20 && /Revisi diajukan/.test(JSON.stringify(s.riwayat)));
      cek('Panel "Revisi menunggu persetujuan", tombol Revisi disembunyikan', /menunggu persetujuan/i.test(await p.innerText('[data-so-revisi-panel]').catch(() => '')) && !!(await p.$('[data-so-revisi-tunggu]')) && !(await p.$('[data-so-revisi]')));
      await lanjut(p);
      cek('Admin: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 3. Super Admin menyetujui → tambahan muncul di Input Order =====
    { const { b, p, errs } = await buka({ data, user: SA, viewport: { width: 1366, height: 900 } });
      await keMenu(p, 'Sales Order'); await p.waitForTimeout(600);
      cek('Daftar SO: tindakan "📝 Periksa revisi"', await adaTeks(p, 'Periksa revisi'));
      await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(500);
      cek('Langkah berikutnya: periksa revisi', (await p.getAttribute('[data-so-langkah]', 'data-so-langkah')) === 'periksa-revisi');
      await p.screenshot({ path: `${OUT}/4-sa-periksa-revisi.jpg`, type: 'jpeg', quality: 84 });
      await p.click('[data-so-revisi-setujui]'); await p.waitForTimeout(600);
      const s = await soIni(p);
      cek('Disetujui: Kemeja M 25, total naik Rp 500.000, revisi ke-1 di riwayat', s.items[0].sizes[1].qty === 25 && s.revisiKe === 1 && /Revisi 1 disetujui/.test(JSON.stringify(s.riwayat)));
      cek('DP tidak dihitung ulang (30% dari total lama dibekukan jadi nominal)', s.dpMode === 'nominal' && s.dpNominal === Math.round(0.3 * (10 * 95000 + 20 * 100000 + 20 * 85000)), JSON.stringify({ m: s.dpMode, n: s.dpNominal }));
      cek('Kartu barang: "＋ Order tambahan 5 pcs"', /Order tambahan 5 pcs/.test(await p.innerText('[data-so-buat-order="k|"]').catch(() => '')));
      await p.screenshot({ path: `${OUT}/5-sesudah-revisi.jpg`, type: 'jpeg', quality: 84 });
      await p.click('[data-so-buat-order="k|"]'); await p.waitForTimeout(600);
      const q = await qtyIO(p);
      cek('Input Order: Kemeja terisi hanya tambahan (M 5)', q === 'M:5', q);
      await p.click('main button[type=submit]'); await p.waitForTimeout(600);
      cek(`Order tambahan tersimpan: ${ORD('D')}`, ((await ls(p, 'simpati_orders_sync')) || []).some(o => o.id === ORD('D') && o.total === 5));
      // Super Admin merevisi sendiri → langsung berlaku
      await bukaSO(p);
      await p.click('[data-so-revisi]'); await p.waitForTimeout(400);
      await p.click('[data-so-tambah-satuan]'); await p.waitForTimeout(200);
      const nBarang = (await p.$$('[data-so-item]')).length;
      await p.fill(`[data-so-item] >> nth=${nBarang - 1} >> input[list="so-jenis-list"]`, 'Topi').catch(async () => { await p.fill(`[data-so-item] >> nth=${nBarang - 1} >> input >> nth=0`, 'Topi'); });
      await p.fill(`[data-so-item] >> nth=${nBarang - 1} >> [data-so-ukuran-label] >> nth=0`, 'All size');
      await p.fill(`[data-so-item] >> nth=${nBarang - 1} >> [data-so-ukuran-qty] >> nth=0`, '40');
      await p.fill(`[data-so-item] >> nth=${nBarang - 1} >> [data-so-ukuran-harga] >> nth=0`, '25000');
      await p.click('[data-so-revisi-simpan]'); await p.waitForTimeout(600);
      const s2 = await soIni(p);
      cek('Revisi Super Admin langsung berlaku (Topi baru 40 pcs)', s2.items.length === 3 && s2.revisiKe === 2 && s2.revisi.every(r => r.status === 'disetujui'), JSON.stringify(s2.revisi && s2.revisi.map(r => r.status)));
      await lanjut(p);
      cek('Super Admin: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 4. Admin mengajukan, Super Admin menolak (wajib alasan) =====
    { let { b, p, errs } = await buka({ data, user: ADMIN, viewport: { width: 1366, height: 900 } });
      await bukaSO(p); await p.click('[data-so-revisi]'); await p.waitForTimeout(400);
      await p.click('[data-so-item-ringkas] >> nth=1 >> [data-so-item-buka]'); await p.waitForTimeout(200);
      await p.fill('[data-so-item="satuan"]:not([data-so-item-ringkas]) >> nth=0 >> [data-so-ukuran-qty] >> nth=1', '12');
      await p.click('[data-so-revisi-simpan]'); await p.waitForTimeout(500);
      await lanjut(p); await b.close();
      ({ b, p, errs } = await buka({ data, user: SA, viewport: { width: 1366, height: 900 } }));
      await bukaSO(p);
      await p.click('[data-so-revisi-tolak]'); await p.waitForTimeout(150); await p.click('[data-so-revisi-tolak-ya]'); await p.waitForTimeout(300);
      cek('Tolak tanpa alasan: ditolak', await adaTeks(p, 'Tulis alasan menolak revisi'));
      await p.fill('[data-so-revisi-alasan]', 'Tambahan belum dikonfirmasi customer'); await p.click('[data-so-revisi-tolak-ya]'); await p.waitForTimeout(500);
      const s = await soIni(p);
      cek('Ditolak: barang tidak berubah, alasan di riwayat, tombol Revisi muncul lagi', s.items[1].sizes[1].qty === 10 && s.revisi.some(r => r.status === 'ditolak' && r.alasan) && /Revisi ditolak/.test(JSON.stringify(s.riwayat)) && !!(await p.$('[data-so-revisi]')));
      await lanjut(p);
      cek('Tolak: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 5. HP: detail tetap pakai tab, tombol Revisi di bar bawah =====
    { const { b, p, errs } = await buka({ data, user: ADMIN, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
      await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); });
      await p.waitForTimeout(300); if (!(await p.$(`[data-so-baris="${NO}"]`))) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); }); }
      await p.waitForTimeout(600); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(500);
      const hpCek = [await terlihat(p, '[data-so-tabs]'), !(await p.$('[data-so-isi-kanan]')), await terlihat(p, '[data-so-revisi]')];
      cek('HP: tab tetap ada, tombol Revisi', hpCek.every(Boolean), JSON.stringify(hpCek));
      await p.screenshot({ path: `${OUT}/6-hp-detail.jpg`, type: 'jpeg', quality: 84 });
      cek('HP: tidak melebar', await p.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth <= 2; }));
      cek('HP: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
