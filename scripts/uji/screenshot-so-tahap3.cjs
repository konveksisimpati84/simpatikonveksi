// Screenshot hasil Sales Order Tahap 3 (aplikasi asli, data contoh): kartu Link customer + pesan WA, halaman link di HP
// (bayar DP, foto dipasang, terkirim, ditolak, DP diterima), Cek bukti DP oleh Kasir, DP diterima, Kwitansi Saldo.
// Fungsi Supabase so_kirim_bukti diganti fungsi contoh (tanpa database asli).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const { chromium } = require('playwright');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'so-tahap3'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const so = (n, extra) => ({ id: 'SO-s' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: T(4), deadline: '2027-01-20', pemesan: 'Koperasi Guru (contoh)', clientId: 'C1', instansi: 'SMA Negeri 3 (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: [...sz({ S: 30, M: 40 }, 60000), ...sz({ L: 35 }, 65000), ...sz({ XL: 15 }, 70000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan PDH Guru', satuan: 'setel', jumlahSetel: 40, hargaSetelManual: false, hargaSetel: 285000,
      isi: [{ id: 'i1', jenis: 'Kemeja PDH', perSetel: 1, harga: 180000, sizes: [] }, { id: 'i2', jenis: 'Celana Bahan', perSetel: 1, harga: 105000, sizes: [] }] }],
  dpMode: 'persen', dpPersen: 30, status: 'tungguDp', disetujuiAt: iso, disetujuiOleh: 'Admin', riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Admin', aksi: 'Disetujui' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
let cloud = [so(1, {})];
const bukti = []; const img = {};
const accounts = [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }, { id: 'u2', username: 'kasir', name: 'Sari (contoh)', role: 'Kasir' }];
let clients = [{ id: 'C1', name: 'Koperasi Guru (contoh)', clientDpPayments: [] }];
const templates = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', paymentBank2: 'BANK CONTOH 2', paymentBank2No: '111 111 1111', paymentBank2Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const data = () => ({ accounts, clients, templates, salesOrders: cloud, soBukti: bukti, ...img, _timestamps: { salesOrders: iso, soBukti: new Date().toISOString(), clients: iso } });
const rpc = { so_kirim_bukti: (a) => { const s = cloud.find(x => x.shareToken === a.token); if (!s) return { ok: false, alasan: 'link' }; if (s.status !== 'tungguDp') return { ok: false, alasan: 'status' };
  const id = 'SOB-' + Date.now(); const at = new Date().toISOString(); const foto = a.foto.map((f, i) => { const r = `img:sob:${id}:${i + 1}`; img[r] = f; return r; });
  bukti.push({ id, soId: s.id, nominal: a.nominal, catatan: a.catatan, foto, at }); return { ok: true, id, at }; } };
const foto = (p, nama, full = false) => p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82, fullPage: full });
const go = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());
const sesi = async (user) => {
  const { b, p } = await buka({ data: data(), user, dpr: 2, viewport: { width: 1366, height: 900 } });
  const kirim = [], kk = [];
  p.on('request', r => { if (r.url().includes('supabase.co') && r.method() === 'POST' && r.url().includes('app_data')) { try { const x = JSON.parse(r.postData() || '{}'); (Array.isArray(x) ? x : [x]).forEach(y => { if (y.id === 'salesOrders') kirim.push(y.data); if (y.id === 'clients') kk.push(y.data); }); } catch (e) {} } });
  await go(p); await p.waitForTimeout(600);
  return { b, p, tutup: async () => { await p.waitForTimeout(500); if (kirim.length) cloud = kirim[kirim.length - 1]; if (kk.length) clients = kk[kk.length - 1]; await b.close(); } };
};
const hp = async () => buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data: data(), rpc });
const gulir = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); if (el) el.scrollIntoView({ block: 'start' }); }, sel);
(async () => {
  // Foto contoh bukti transfer (gambar buatan, bukan bank asli)
  const bb = await chromium.launch(); const bp = await bb.newPage({ viewport: { width: 360, height: 560 } });
  await bp.setContent(`<div style="font-family:Arial;background:#f1f5f9;height:100%;padding:24px;box-sizing:border-box"><div style="background:#fff;border-radius:16px;padding:22px;text-align:center"><div style="font-size:46px">✅</div><div style="font-weight:800;font-size:20px;color:#15803d">Transfer Berhasil</div><div style="font-size:12px;color:#64748b;margin-top:4px">CONTOH · BUKAN BUKTI ASLI</div><div style="font-size:30px;font-weight:900;margin:18px 0">Rp 5.677.500</div><div style="text-align:left;font-size:14px;line-height:2;color:#334155">Ke: BANK CONTOH 000 000 0000<br>a.n. Simpati Konveksi<br>Dari: Koperasi Guru (contoh)<br>Berita: DP SO</div></div></div>`);
  const fotoBukti = { name: 'bukti.png', mimeType: 'image/png', buffer: await bp.screenshot() }; await bb.close();

  // 1. Kasir: buat link + pesan WA
  { const { p, tutup } = await sesi(accounts[1]); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(400);
    await p.click('[data-so-buat-link]'); await p.waitForTimeout(600);
    await p.evaluate((t) => { /* kode link tetap untuk screenshot berikutnya */ }, TOKEN);
    await gulir(p, '[data-so-link]'); await p.waitForTimeout(200); await foto(p, '1-kasir-link-customer-wa'); await tutup();
    cloud = cloud.map(x => ({ ...x, shareToken: TOKEN })); }
  // 2–4. HP customer: bayar DP → foto dipasang → terkirim
  { const { b, p } = await hp(); await foto(p, '2-hp-link-bayar-dp');
    await p.setInputFiles('[data-sos-input-foto]', [fotoBukti]); await p.waitForTimeout(1200); await gulir(p, '[data-sos-bayar]'); await p.waitForTimeout(200); await foto(p, '3-hp-foto-dipasang');
    await p.click('[data-sos-kirim]'); await p.waitForTimeout(1500); await p.evaluate(() => window.scrollTo(0, 0)); await foto(p, '4-hp-bukti-terkirim'); await b.close(); }
  // 5–8. Kasir: angka + banner, cek bukti, DP diterima, kwitansi
  { const { p, tutup } = await sesi(accounts[1]); await foto(p, '5-kasir-angka-banner-bukti');
    await p.click('[data-so-banner-bukti]'); await p.waitForTimeout(300); await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(600);
    await gulir(p, '[data-so-cek-dp]'); await p.waitForTimeout(600); await foto(p, '6-kasir-cek-bukti-dp');
    await p.click('[data-so-terima-dp]'); await p.waitForTimeout(1800); await p.evaluate(() => document.querySelector('main') && document.querySelector('main').scrollTo(0, 0)); await p.evaluate(() => window.scrollTo(0, 0)); await foto(p, '7-kasir-dp-diterima-siap-produksi');
    const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-kwitansi]')]);
    await pop.setViewportSize({ width: 900, height: 640 }); await pop.waitForTimeout(500); await pop.screenshot({ path: `${OUT}/8-kwitansi-saldo.jpg`, type: 'jpeg', quality: 85 }); await tutup(); }
  // 9. HP customer: DP diterima
  { const { b, p } = await hp(); await foto(p, '9-hp-dp-diterima'); await b.close(); }
  // 10. HP customer: contoh bukti ditolak (SO lain)
  { const id2 = 'SOB-tolak'; bukti.push({ id: id2, soId: 'SO-s2', nominal: 5000000, foto: [], at: iso });
    cloud = [...cloud.map(x => ({ ...x, shareToken: x.id === 'SO-s1' ? 'SOL-00000000000000000000' : x.shareToken })), so(2, { shareToken: TOKEN, dpKeputusan: [{ id: 'k', buktiId: id2, status: 'ditolak', alasan: 'Nominal di foto belum masuk ke rekening kami, mohon cek lagi.', oleh: 'Sari (contoh)', at: iso }] })];
    const { b, p } = await hp(); await gulir(p, '[data-sos-bayar]'); await p.evaluate(() => window.scrollBy(0, -120)); await p.waitForTimeout(200); await foto(p, '10-hp-bukti-ditolak-upload-ulang'); await b.close(); }
  console.log('selesai', OUT);
})();
