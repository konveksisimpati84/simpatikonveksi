// Uji: Paket 1 A — daftar Sales Order ke bawah (1 baris = 1 SO): kelompok "Perlu tindakan" / "Sedang berjalan",
// garis tahap 6 ruas, deadline merah ≤ 3 hari / oranye ≤ 7 hari, 5 kotak ringkasan, chip ⚡ Perlu tindakan, pilihan Urut & Marketing,
// 20 SO per halaman, tampilan HP 3 baris. Versi sebelum Paket 1: tidak ada kelompok/ringkasan → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-so-daftar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const tgl = (d) => { const x = new Date(now); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const HARI_INI = tgl(0);
const no = (n) => `SO-${YYMM}-${String(n).padStart(4, '0')}`;
const so = (n, status, instansi, marketing, dl, extra = {}) => ({ id: 'SO-d' + n, nomor: no(n), tanggal: HARI_INI, deadline: tgl(dl), pemesan: 'Pemesan ' + n, instansi, marketing, status,
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kemeja', sizes: [{ id: 'z', size: 'M', qty: 10, harga: 100000 }] }], dpMode: 'persen', dpPersen: 30, riwayat: [], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const DP_OK = { dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 300000, tanggal: HARI_INI }], dpDiterima: 300000 };
const salesOrders = [
  so(1, 'produksi', 'SMA Contoh Satu', 'Rina', 20, DP_OK),
  so(2, 'menunggu', 'SMP Contoh Dua', 'Rina', 29),
  so(3, 'tungguDp', 'SD Contoh Tiga', 'Dewi', 6),
  so(4, 'revisi', 'Komunitas Contoh', 'Dewi', 31),
  so(5, 'siap', 'TK Contoh', 'Rina', 2, DP_OK),
  so(6, 'draf', 'Puskesmas Contoh', 'Dewi', 36),
  so(7, 'selesai', 'PT Contoh Lama', 'Rina', -10, DP_OK),
  so(8, 'batal', 'Batal Contoh', 'Rina', 10),
  ...Array.from({ length: 22 }, (_, i) => so(20 + i, 'produksi', `Instansi Produksi ${20 + i}`, 'Rina', 40 + i, DP_OK)),
];
const accounts = [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }];
const data = { accounts, clients: [], templates: { companyName: 'Simpati Konveksi' }, salesOrders, soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, accounts: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keSO = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')); if (b) b.click(); return !!b; });
const baris = (p) => p.evaluate(() => [...document.querySelectorAll('[data-so-baris]')].map(e => e.dataset.soBaris.slice(-4)));
(async () => {
  {
    const { b, p, errs } = await buka({ data, viewport: { width: 1366, height: 900 } });
    if (!(await keSO(p))) { cek('Buka menu Sales Order', false); await b.close(); process.exit(1); }
    await p.waitForTimeout(700);
    cek('Kelompok "Perlu tindakan" ada di atas', (await p.evaluate(() => [...document.querySelectorAll('[data-so-kelompok]')].map(e => e.dataset.soKelompok).join(','))).startsWith('perlu,jalan'));
    const perlu = await p.evaluate(() => [...document.querySelectorAll('[data-so-kelompok="perlu"] [data-so-baris]')].map(e => e.dataset.soBaris.slice(-4)));
    cek('Perlu tindakan = approval, tunggu DP, revisi, siap produksi (urut deadline terdekat)', perlu.join(',') === '0005,0003,0002,0004', perlu.join(','));
    const jalan = await p.evaluate(() => [...document.querySelectorAll('[data-so-kelompok="jalan"] [data-so-baris]')].map(e => e.dataset.soBaris.slice(-4)));
    cek('Sedang berjalan berisi produksi & draf, tanpa selesai/batal', jalan.includes('0001') && jalan.includes('0006') && !jalan.includes('0007') && !jalan.includes('0008'), jalan.join(','));
    cek('20 SO per halaman', (await baris(p)).length === 20, String((await baris(p)).length));
    cek('Deadline 2 hari = merah, 6 hari = oranye', await p.evaluate(() => {
      const w = (n) => document.querySelector(`[data-so-baris$="${n}"] [data-so-deadline-sisa]`).className;
      return /text-red-600/.test(w('0005')) && /text-orange-600/.test(w('0003')) && /text-slate-600/.test(w('0002'));
    }));
    cek('Garis tahap 6 ruas: Siap produksi di ruas ke-4', await p.evaluate(() => { const t = document.querySelector('[data-so-baris$="0005"] [data-so-tahap-titik]'); return t && t.dataset.soTahapTitik === '3' && t.children.length === 6; }));
    cek('Tombol tindakan: Periksa (approval), Ingatkan DP, Buat order', await p.evaluate(() => {
      const a = (n) => (document.querySelector(`[data-so-baris$="${n}"] [data-so-aksi]`) || {}).innerText || '';
      return /Periksa/.test(a('0002')) && /Ingatkan DP/.test(a('0003')) && /Buat order/.test(a('0005'));
    }));
    const r = await p.evaluate(() => { const g = (k) => document.querySelector(`[data-so-ringkas-${k}]`)?.getAttribute(`data-so-ringkas-${k}`); return { perlu: g('perlu'), dp: g('dp'), prod: g('produksi'), dl: g('deadline'), nilai: g('nilai') }; });
    // DP belum masuk: SO 3 (tunggu DP) 30% × 1.000.000 = 300.000; produksi: SO 1 + 22; deadline ≤ 7 hari: SO 3, 5 (SO 6 draf tidak dihitung); nilai bulan ini: semua kecuali batal = 29 × 1.000.000
    cek('Ringkasan: 4 perlu tindakan, DP belum Rp 300.000, 23 produksi, 2 deadline ≤ 7 hari, nilai SO 29 jt', r.perlu === '4' && r.dp === '300000' && r.prod === '23' && r.dl === '2' && r.nilai === '29000000', JSON.stringify(r));
    await p.screenshot({ path: `${OUT}/pc-1.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-so-filter="perlu"]'); await p.waitForTimeout(200);
    cek('Chip ⚡ Perlu tindakan hanya menampilkan 4 SO', (await baris(p)).length === 4, (await baris(p)).join(','));
    await p.click('[data-so-filter="semua"]'); await p.waitForTimeout(200);
    await p.selectOption('[data-so-filter-marketing]', 'Dewi'); await p.waitForTimeout(200);
    cek('Filter Marketing Dewi', (await baris(p)).sort().join(',') === '0003,0004,0006', (await baris(p)).join(','));
    await p.selectOption('[data-so-filter-marketing]', ''); await p.selectOption('[data-so-urut]', 'deadline'); await p.waitForTimeout(200);
    const dl = await baris(p);
    cek('Urut deadline terdekat: SO 5 (2 hari) paling atas, tanpa kelompok', dl[0] === '0005' && !(await p.$('[data-so-kelompok="perlu"]')), dl.slice(0, 3).join(','));
    await p.selectOption('[data-so-urut]', 'perlu'); await p.click('[data-so-filter="aktif"]'); await p.waitForTimeout(200);
    await p.click(`[data-so-baris="${no(5)}"]`); await p.waitForTimeout(300);
    cek('Klik baris membuka Detail SO', !!(await p.$('[data-so-detail]')));
    cek('Tidak ada error di halaman', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  {
    const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 390, height: 844 } });
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Sales Order/.test(e.innerText) && e.offsetParent); if (b) b.click(); });
    await p.waitForTimeout(400);
    if (!(await p.$('[data-so-daftar]'))) { await keSO(p); await p.waitForTimeout(500); }
    const lebar = await p.evaluate(() => { const r = document.querySelector('[data-so-baris]'); return r ? { w: r.scrollWidth, c: r.clientWidth, h: r.getBoundingClientRect().height } : null; });
    cek('HP: baris SO tidak melebar ke samping, ±3 baris pendek', lebar && lebar.w <= lebar.c + 1 && lebar.h < 110, JSON.stringify(lebar));
    cek('HP: tidak ada scroll ke samping di halaman', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await p.screenshot({ path: `${OUT}/hp-1.jpg`, type: 'jpeg', quality: 80 });
    cek('HP: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(hasil.every(Boolean) ? 0 : 1);
})();
