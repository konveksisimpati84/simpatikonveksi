// Uji: Bagian D — DP bertahap di Sales Order.
// Form (🪜 Bertahap: DP 1 sebelum produksi, DP 2 sebelum kirim / tanggal), approval, link customer (DP 1 → produksi; DP 2 ditagih → upload),
// Kasir terima DP per tahap (Saldo DP + catatan "DP 2 SO-…"), Tagih DP 2 lewat WA, pengingat tanggal, Cetak SO.
// Fungsi Supabase so_kirim_bukti diganti fungsi uji dengan aturan BARU (README): tungguDp, atau bertahap & siap/produksi/sebagian.
// Versi lama (v2026.12.15-3): tidak ada pilihan "Bertahap" → uji GAGAL.
const buka = require('./app.cjs');
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const tgl = (d) => d.toISOString().slice(0, 10);
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const KEMARIN = tgl(new Date(now.getTime() - 864e5 * 2));
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }, { id: 'u2', username: 'kasir', name: 'Sari', role: 'Kasir', _syncUpdatedAt: iso }];
const KASIR = accounts[1], ADMIN = accounts[0];
const no = (n) => `SO-${YYMM}-000${n}`;
// Total SO = 20 × 50.000 + 10 × 60.000 = 1.600.000 → DP 1 30% = 480.000, DP 2 30% = 480.000
const so = (n, extra = {}) => ({ id: 'SO-d' + n, nomor: no(n), tanggal: HARI_INI, deadline: '2099-03-01', pemesan: 'Andris', clientId: 'C1', instansi: 'AMM Sepanjang', marketing: 'Rina', hpCustomer: '0812-3456',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'z1', size: 'M', qty: 20, harga: 50000 }, { id: 'z2', size: 'XL', qty: 10, harga: 60000 }] }],
  dpMode: 'bertahap', dpTahap: [{ id: 't1', mode: 'persen', persen: 30, nominal: 0, kapan: 'produksi', tanggal: '' }, { id: 't2', mode: 'persen', persen: 30, nominal: 0, kapan: 'kirim', tanggal: '' }],
  status: 'tungguDp', disetujuiAt: iso, disetujuiOleh: 'Super Admin', shareToken: 'SOL-' + String(n).repeat(20), riwayat: [], isDeleted: false, _syncUpdatedAt: iso, ...extra });
let cloud = [so(1), so(2, { status: 'menunggu', shareToken: '' }),
  so(3, { status: 'produksi', dpTahap: [{ id: 't1', mode: 'persen', persen: 30, kapan: 'produksi' }, { id: 't2', mode: 'nominal', nominal: 500000, kapan: 'tanggal', tanggal: KEMARIN }],
    dpDiterima: 480000, dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 480000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Sari', at: iso }] })];
let clients = [{ id: 'C1', name: 'Andris', clientDpPayments: [], _syncUpdatedAt: iso }];
const cloudBukti = []; const img = {};
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 111', paymentBank1Name: 'Simpati Konveksi' };
let sqlLama = false;
const soKirimBukti = (a) => {
  const s = cloud.find(x => x.shareToken && x.shareToken === a.token && !x.isDeleted);
  if (!s) return { ok: false, alasan: 'link' };
  const boleh = s.status === 'tungguDp' || (!sqlLama && s.dpMode === 'bertahap' && ['siap', 'produksi', 'sebagian'].includes(s.status));
  if (!boleh) return { ok: false, alasan: 'status' };
  if (!(Number(a.nominal) > 0)) return { ok: false, alasan: 'nominal' };
  if (!Array.isArray(a.foto) || !a.foto.length || a.foto.length > 3) return { ok: false, alasan: 'foto' };
  const id = 'SOB-' + Date.now() + '-' + cloudBukti.length; const at = new Date().toISOString();
  const foto = a.foto.map((f, i) => { const ref = `img:sob:${id}:${i + 1}`; img[ref] = f; return ref; });
  cloudBukti.push({ id, soId: s.id, nominal: Math.round(a.nominal), catatan: a.catatan || '', foto, kunci: a.kunci, at, _syncUpdatedAt: at });
  return { ok: true, id, at };
};
const dataCloud = () => ({ accounts, clients, templates, salesOrders: cloud, soBukti: cloudBukti, ...img, _timestamps: { salesOrders: iso, soBukti: new Date().toISOString(), clients: iso } });
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + String(info).slice(0, 300))); };
const sesi = async (user) => {
  const { b, p, errs } = await buka({ data: dataCloud(), user });
  const kirimSO = [], kirimKlien = [];
  p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (y.id === 'salesOrders') kirimSO.push(y.data); if (y.id === 'clients') kirimKlien.push(y.data); }); } catch (e) {} } });
  await p.evaluate(() => { const x = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')); if (x) x.click(); });
  await p.waitForTimeout(700);
  const selesai = async () => { await p.waitForTimeout(500); if (kirimSO.length) cloud = kirimSO[kirimSO.length - 1]; if (kirimKlien.length) clients = kirimKlien[kirimKlien.length - 1]; await b.close(); return errs; };
  return { p, b, errs, selesai };
};
const pelanggan = (token) => buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, hash: '#so=' + token, data: dataCloud(), rpc: { so_kirim_bukti: soKirimBukti } });
const bukaSO = async (p, n) => { await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no(n)}"]`); await p.waitForTimeout(400); };
const kirimBukti = async (p, nominal) => {
  await p.setInputFiles('[data-sos-input-foto]', [{ name: 'bukti.png', mimeType: 'image/png', buffer: await p.screenshot() }]); await p.waitForTimeout(1200);
  if (nominal) await p.fill('[data-sos-nominal]', String(nominal));
  await p.click('[data-sos-kirim]'); await p.waitForTimeout(1200);
};

(async () => {
  try {
    // ===== 1. Kasir membuat SO dengan DP bertahap =====
    { const { p, selesai } = await sesi(KASIR);
      await p.click('[data-so-baru]'); await p.waitForTimeout(400);
      await p.fill('[data-so-pemesan]', 'Andris'); await p.fill('[data-so-instansi]', 'AMM Sepanjang'); await p.fill('[data-so-deadline]', '2099-02-01');
      await p.fill('[data-so-jenis]', 'Kaos');
      const q = await p.$$('[data-so-item="satuan"] [data-so-ukuran-qty]'); const h = await p.$$('[data-so-item="satuan"] [data-so-ukuran-harga]');
      await q[1].fill('20'); await h[1].fill('50000'); await q[3].fill('10'); await h[3].fill('60000');
      await p.click('[data-so-dp="bertahap"]'); await p.waitForTimeout(300);
      cek('Form: pilihan 🪜 Bertahap membuka tabel tahap DP (2 tahap bawaan)', (await p.$$('[data-so-tahap-baris]')).length === 2);
      const hasilTahap = await p.$$eval('[data-so-tahap-hasil]', el => el.map(e => e.textContent));
      cek('Form: DP 1 = DP 2 = 30% × 1.600.000 = Rp 480.000', hasilTahap.length === 2 && hasilTahap.every(t => /480\.000/.test(t)), hasilTahap.join(' | '));
      const ringkas = await p.textContent('[data-so-dp-hasil]');
      cek('Form: total DP Rp 960.000 (60%) · sisa Rp 640.000', /960\.000/.test(ringkas) && /60%/.test(ringkas) && /640\.000/.test(ringkas), ringkas);
      cek('Form: DP 1 selalu "Sebelum produksi"', /Sebelum produksi/.test(await p.textContent('[data-so-tahap-baris="1"]')));
      await p.click('[data-so-tahap-tambah]'); await p.waitForTimeout(200);
      await p.selectOption('[data-so-tahap-baris="3"] [data-so-tahap-mode]', 'nominal'); await p.fill('[data-so-tahap-baris="3"] [data-so-tahap-nominal]', '100000');
      await p.selectOption('[data-so-tahap-baris="3"] [data-so-tahap-kapan]', 'tanggal');
      await p.click('[data-so-simpan]'); await p.waitForTimeout(500);
      cek('Form: tanggal DP 3 wajib diisi', (await p.$('[data-so-form]')) !== null);
      await p.fill('[data-so-tahap-baris="3"] [data-so-tahap-tanggal]', '2099-01-10');
      await p.click('[data-so-simpan]'); await p.waitForTimeout(900);
      cek('Tersimpan: detail tampil (DP 1 · DP 2 · DP 3 di rincian)', (await p.$$('[data-so-detail-tahap]')).length === 3);
      const errs = await selesai();
      const baru = cloud.find(x => x.nomor === no(4));
      cek('Tersimpan: dpMode bertahap + 3 tahap (produksi / kirim / tanggal)', !!baru && baru.dpMode === 'bertahap' && baru.dpTahap.length === 3 && baru.dpTahap.map(t => t.kapan).join(',') === 'produksi,kirim,tanggal' && baru.dpTahap[2].nominal === 100000 && baru.dpTahap[2].tanggal === '2099-01-10', JSON.stringify(baru && baru.dpTahap));
      cek('Kasir (buat SO): tidak ada error', errs.length === 0, errs.join(' | ')); }

    // ===== 2. Super Admin: panel approval menampilkan DP bertahap =====
    { const { p, selesai } = await sesi(ADMIN);
      await bukaSO(p, 2);
      const cekTeks = await p.$$eval('[data-so-cek]', el => el.map(e => e.textContent).join(' | '));
      cek('Approval: "DP bertahap: DP 1 Rp 480.000 (sebelum produksi) · DP 2 Rp 480.000 (sebelum kirim)"', /DP bertahap/.test(cekTeks) && /DP 1 Rp\s?480\.000 \(sebelum produksi\)/.test(cekTeks) && /DP 2 Rp\s?480\.000 \(sebelum kirim\)/.test(cekTeks), cekTeks);
      await selesai(); }

    // ===== 3. Customer: DP 1 =====
    { const { b, p, errs } = await pelanggan(no(1) && 'SOL-' + '1'.repeat(20));
      const pill = await p.textContent('[data-sos-pill]');
      cek('Link: pill "MENUNGGU DP 1"', /MENUNGGU DP 1/.test(pill), pill);
      const st = await p.$$eval('[data-sos-tahap-no]', el => el.map(e => e.getAttribute('data-sos-tahap-status')));
      cek('Link: kartu Pembayaran DP (DP 1 ditagih, DP 2 nanti)', st.join(',') === 'ditagih,nanti', st.join(','));
      const dp = await p.textContent('[data-sos-dp]');
      cek('Link: transfer DP 1 Rp 480.000', /480\.000/.test(dp), dp);
      await kirimBukti(p);
      cek('Link: bukti DP 1 terkirim (nominal terisi otomatis 480.000)', cloudBukti.length === 1 && cloudBukti[0].nominal === 480000, JSON.stringify(cloudBukti));
      cek('Link DP 1: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 4. Kasir: terima DP 1 → Siap produksi; Tagih DP 2 =====
    { const { p, selesai } = await sesi(KASIR);
      await bukaSO(p, 1);
      await p.click('[data-so-terima-dp]'); await p.waitForTimeout(700);
      const so1 = () => p.getAttribute('[data-so-status]', 'data-so-status');
      cek('Terima DP 1: status Siap produksi', (await so1()) === 'siap');
      const st = await p.$$eval('[data-so-tahap-no]', el => el.map(e => e.getAttribute('data-so-tahap-status')));
      cek('Detail: DP 1 diterima, DP 2 belum waktunya', st.join(',') === 'lunas,belum', st.join(','));
      cek('Detail: tombol "Tagih DP 2 lewat WA"', (await p.$('[data-so-tagih-dp="2"]')) !== null);
      const href = await p.getAttribute('[data-so-tagih-dp="2"]', 'href');
      const pesan = decodeURIComponent(href || '').replace(/\u2060/g, ''); // rpWa menyisipkan word-joiner agar angka tidak jadi link di WA
      cek('Pesan WA: DP 2 Rp 480.000 + DP 1 sudah diterima + link', /DP 2: Rp\s?480\.000/.test(pesan) && /DP 1 Rp\s?480\.000 sudah kami terima/.test(pesan) && /#so=SOL-/.test(pesan) && /sebelum barang kami kirim/.test(pesan), pesan);
      await p.click('[data-so-salin-tagih]'); await p.waitForTimeout(500);
      const st2 = await p.$$eval('[data-so-tahap-no]', el => el.map(e => e.getAttribute('data-so-tahap-status')));
      cek('Detail: sesudah ditagih → DP 2 "Sedang ditagih"', st2[1] === 'ditagih', st2.join(','));
      const errs = await selesai();
      const s1 = cloud.find(x => x.id === 'SO-d1');
      cek('Tersimpan: DP 2 ditagihAt + riwayat "DP 2 ditagih"', !!s1.dpTahap[1].ditagihAt && s1.riwayat.some(r => r.aksi === 'DP 2 ditagih'), JSON.stringify(s1.dpTahap));
      const dpKlien = (clients.find(c => c.id === 'C1') || {}).clientDpPayments || [];
      cek('Saldo DP klien: catatan "DP 1 SO-…"', dpKlien.length === 1 && dpKlien[0].amount === 480000 && dpKlien[0].note.startsWith(`DP 1 ${no(1)}`), JSON.stringify(dpKlien));
      cek('Kasir (DP 1): tidak ada error', errs.length === 0, errs.join(' | ')); }

    // ===== 5. Customer: DP 2 saat produksi =====
    cloud = cloud.map(x => x.id === 'SO-d1' ? { ...x, status: 'produksi' } : x);
    { const { b, p, errs } = await pelanggan('SOL-' + '1'.repeat(20));
      const pill = await p.textContent('[data-sos-pill]');
      cek('Link: pill "MENUNGGU DP 2" saat produksi', /MENUNGGU DP 2/.test(pill), pill);
      const st = await p.$$eval('[data-sos-tahap-no]', el => el.map(e => e.getAttribute('data-sos-tahap-status')));
      cek('Link: DP 1 lunas, DP 2 ditagih', st.join(',') === 'lunas,ditagih', st.join(','));
      const bayar = await p.textContent('[data-sos-bayar]');
      cek('Link: "Transfer DP 2 Rp 480.000" + "Barang kami kirim setelah DP 2 kami cek"', /Transfer DP 2/.test(bayar) && /480\.000/.test(bayar) && /kirim setelah DP 2/.test(bayar), bayar);
      await kirimBukti(p);
      cek('Link: bukti DP 2 terkirim saat produksi', cloudBukti.length === 2 && cloudBukti[1].nominal === 480000, JSON.stringify(cloudBukti.map(x => x.nominal)));
      cek('Link DP 2: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }

    // ===== 6. Kasir: bukti DP 2 → banner, terima → DP 2 lunas, status tetap Produksi =====
    { const { p, selesai } = await sesi(KASIR);
      cek('Daftar: banner bukti DP perlu dicek', (await p.$('[data-so-banner-bukti]')) !== null);
      await bukaSO(p, 1);
      await p.click('[data-so-bukti="menunggu"] [data-so-terima-dp]'); await p.waitForTimeout(700);
      const st = await p.$$eval('[data-so-tahap-no]', el => el.map(e => e.getAttribute('data-so-tahap-status')));
      cek('Terima DP 2: DP 1 & DP 2 lunas, status tetap Produksi', st.join(',') === 'lunas,lunas' && (await p.getAttribute('[data-so-status]', 'data-so-status')) === 'produksi', st.join(','));
      cek('Terima DP 2: tombol tagih hilang', (await p.$('[data-so-tagih-dp]')) === null);
      const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
      await pop.waitForTimeout(500); const isi = await pop.evaluate(() => document.body.innerText);
      cek('Cetak SO: DP 1 (sebelum produksi) & DP 2 (sebelum kirim), DP diterima 960.000, sisa 640.000', /DP 1 \(sebelum produksi\)/i.test(isi) && /DP 2 \(sebelum kirim\)/i.test(isi) && /960\.000/.test(isi) && /640\.000/.test(isi), isi.slice(-700));
      await pop.close();
      const errs = await selesai();
      const dpKlien = (clients.find(c => c.id === 'C1') || {}).clientDpPayments || [];
      cek('Saldo DP klien: 2 DP, catatan "DP 2 SO-…"', dpKlien.length === 2 && dpKlien.some(d => d.note.startsWith(`DP 2 ${no(1)}`)), JSON.stringify(dpKlien.map(d => d.note)));
      cek('Kasir (DP 2): tidak ada error', errs.length === 0, errs.join(' | ')); }
    { const { b, p } = await pelanggan('SOL-' + '1'.repeat(20));
      cek('Link: sesudah DP 2 lunas tidak ada form bayar', (await p.$('[data-sos-bayar]')) === null);
      await b.close(); }

    // ===== 7. DP 2 tanggal tertentu: pengingat di daftar + link otomatis menagih =====
    { const { p, selesai } = await sesi(KASIR);
      const banner = await p.$('[data-so-banner-tagih]');
      cek('Daftar: pengingat "waktunya ditagih DP berikutnya" (tanggal DP 2 sudah tiba)', !!banner && /1 Sales Order/.test(await banner.textContent()));
      await selesai(); }
    { const { b, p, errs } = await pelanggan('SOL-' + '3'.repeat(20));
      const bayar = await p.textContent('[data-sos-bayar]').catch(() => '');
      cek('Link: DP 2 tanggal tertentu otomatis ditagih (Rp 500.000)', /Transfer DP 2/.test(bayar) && /500\.000/.test(bayar), bayar);
      // fungsi SQL lama (belum dijalankan ulang): pesan jelas, tidak membingungkan
      sqlLama = true; await kirimBukti(p, 500000); sqlLama = false;
      const pesan = await p.textContent('[data-sos-pesan]').catch(() => '');
      cek('Link: fungsi SQL lama → "Upload bukti DP 2 belum aktif … WhatsApp"', /DP 2 belum aktif/.test(pesan) && /WhatsApp/.test(pesan), pesan);
      cek('Link (tanggal): tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { console.error(e); hasil.push(false); }
  console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`);
  process.exit(hasil.every(Boolean) ? 0 : 1);
})();
