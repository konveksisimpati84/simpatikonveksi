// Uji [UMSA] (23 Des): Data Master › "📥 Salin dari Simpati" (khusus Super Admin).
// Database Simpati & UMSA keduanya TIRUAN (data contoh, dicegat app.cjs) — database asli tidak tersentuh.
// Jalankan: node scripts/uji/uji-umsa-salin-simpati.cjs   (UJI_APP=/path/index.html untuk build lain)
const buka = require('./app.cjs');

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const coba = async (nama, fn) => { try { await fn(); } catch (e) { cek(nama, false, String(e.message || e).split('\n')[0]); } };
const tidur = (ms) => new Promise(r => setTimeout(r, ms));

const SIMPATI = {
  employees: [
    { id: 'E-S1', name: 'Karyawan Contoh 01', divisions: ['Cutting'], salaryTypes: ['Produksi'], salaryType: 'Produksi', phone: '0800-0000-0001', status: 'Aktif', fingerPin: '11',
      dailySalary: 80000, overtimeRate: 15000, rateLebih: 500, rateKurang: 400,
      dailySalaryLogs: [{ id: 'DS1', date: '2026-12-01', workDays: 5, dailySalary: 80000 }], cashAdvances: [{ id: 'KB1', date: '2026-12-02', amount: 100000, status: 'Belum Dipotong' }],
      manualProductionLogs: [{ id: 'MP1', qty: 10 }], biodata: { nik: '0000000000000001', foto: 'data:image/png;base64,AAAA' }, marketingShareToken: 'tok-rahasia-1' },
    { id: 'E-S2', name: 'Karyawan Contoh 02', divisions: ['Jahit'], salaryTypes: ['Produksi'], phone: '', status: 'Aktif', fingerPin: '12' },
    { id: 'E-S3', name: 'Karyawan UMSA Contoh', divisions: ['Jahit'], salaryTypes: ['Produksi'], status: 'Aktif', fingerPin: '13' },
    { id: 'E-S4', name: 'Karyawan Contoh 04', divisions: ['Sablon'], salaryTypes: ['Produksi'], status: 'Nonaktif' },
    { id: 'E-S5', name: 'Karyawan Terhapus', divisions: ['Jahit'], status: 'Aktif', isDeleted: true },
    { id: 'E-S6', name: 'Marketing Contoh A', divisions: ['Marketing'], salaryTypes: ['Marketing'], status: 'Aktif', commissionType: 'Persen', commissionValue: '5', marketingShareToken: 'tok-rahasia-2' },
  ],
  clients: [
    { id: 'C-S1', name: 'Sekolah Contoh A', address: 'Jl. Contoh 1', phone: '0800-1', pic: 'PIC Contoh', note: 'catatan', clientDpPayments: [{ id: 'DP1', amount: 500000 }] },
    { id: 'C-S2', name: 'Klien UMSA Contoh', address: 'Jl. Contoh 2' },
    { id: 'C-S3', name: 'Klien Terhapus', isDeleted: true },
  ],
  masterBahan: [{ id: 'MB-S1', name: 'Drill', code: 'D-01', color: 'Hitam', vendor: 'Toko Kain Contoh', unit: 'meter', isDeleted: false }],
  purchaseNotes: [{ id: 'PN-S1', date: '2026-12-01', vendor: 'Vendor Contoh B', items: [
    { name: 'Katun Combed', code: '30s', color: 'Putih', unit: 'kg', price: 120000, qty: 10 },
    { name: 'Katun Combed', code: '30s', color: 'Hitam', unit: 'kg', price: 121000, qty: 5 }] }],
};
const UMSA = {
  employees: [{ id: 'E1', name: 'Karyawan UMSA Contoh', divisions: ['Jahit'], salaryTypes: ['Produksi'], status: 'Aktif' }],
  clients: [{ id: 'C1', name: 'Klien UMSA Contoh' }],
  masterBahan: [], purchaseNotes: [],
};
const tulisTerakhir = (rek, id) => { const t = rek.tulis.filter(x => x.id === id); return t.length ? t[t.length - 1].data : null; };
const teks = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
const ke = async (p) => { await p.click('[data-nav="data_master"]'); await p.waitForTimeout(800); };

(async () => {
  // ===== A. Bukan Super Admin: tombol tidak ada =====
  { const r = await buka({ data: UMSA, user: { id: 'u2', username: 'kasir', name: 'Kasir Contoh', role: 'Admin' }, simpati: SIMPATI, viewport: { width: 1280, height: 860 } }); const p = r.p;
    await coba('A', async () => {
      await ke(p);
      cek('A. Admin biasa (bukan Super Admin): tombol "Salin dari Simpati" TIDAK ada', await p.$('[data-data-master]') && !(await p.$('[data-salin-simpati-buka]')));
    });
    await r.b.close(); }

  // ===== B–H. Super Admin =====
  const r = await buka({ data: UMSA, simpan: true, simpati: SIMPATI, viewport: { width: 1280, height: 900 } }); const p = r.p;
  await coba('B', async () => {
    await ke(p);
    cek('B. Super Admin: tombol "📥 Salin dari Simpati" ada di Data Master', !!(await p.$('[data-salin-simpati-buka]')));
    cek('B. Sebelum tombol ditekan: tidak ada satu pun permintaan ke database Simpati', !(r.rek.simpati || []).length, JSON.stringify(r.rek.simpati));
    await p.click('[data-salin-simpati-buka]'); await p.waitForSelector('[data-salin-jumlah="karyawan"]', { timeout: 10000 });
    const j = {}; for (const k of ['karyawan', 'marketing', 'klien', 'bahan']) j[k] = await teks(p, `[data-salin-jumlah="${k}"]`);
    cek('B. Jumlah di Simpati: 4 karyawan, 1 marketing, 2 klien, 2 bahan (yang dihapus tidak dihitung)', /^4 /.test(j.karyawan) && /^1 /.test(j.marketing) && /^2 /.test(j.klien) && /^2 /.test(j.bahan), JSON.stringify(j));
    const sp = r.rek.simpati || [];
    cek('B. Simpati dibaca 1x saja, dengan GET (hanya membaca)', sp.length === 1 && sp[0].method === 'GET' && /app_data\?select=id,data&id=in\.\(employees,clients,masterBahan,purchaseNotes\)/.test(sp[0].url), JSON.stringify(sp.map(x => [x.method, x.url.slice(0, 140)])));
  });
  await coba('C', async () => {
    await p.click('[data-salin-lanjut]'); await p.waitForTimeout(300);
    cek('C. Langkah 2: tab Karyawan, 2 dari 4 tercentang otomatis', /2\/4/.test(await teks(p, '[data-salin-tab-jumlah="karyawan"]')), await teks(p, '[data-salin-tab-jumlah="karyawan"]'));
    const ada = await p.evaluate(() => { const b = document.querySelector('[data-salin-baris="emp:E-S3"]'); return b ? { dis: b.disabled, tag: !!b.querySelector('[data-salin-sudah-ada]') } : null; });
    cek('C. Nama yang sudah ada di UMSA: tanda "sudah ada di UMSA" & tidak bisa dicentang', ada && ada.dis && ada.tag, JSON.stringify(ada));
    const non = await p.evaluate(() => { const b = document.querySelector('[data-salin-baris="emp:E-S4"]'); return b ? { tag: !!b.querySelector('[data-salin-nonaktif]'), cent: b.innerText.includes('✓') } : null; });
    cek('C. Karyawan nonaktif di Simpati: tanda "nonaktif" & tidak tercentang otomatis', non && non.tag && !non.cent, JSON.stringify(non));
    cek('C. Karyawan yang dihapus di Simpati tidak muncul', !(await p.$('[data-salin-baris="emp:E-S5"]')));
    await p.click('[data-salin-baris="emp:E-S2"]'); await p.waitForTimeout(150);
    cek('C. Klik baris = hilangkan centang (1/4)', /1\/4/.test(await teks(p, '[data-salin-tab-jumlah="karyawan"]')));
    await p.fill('[data-salin-cari]', 'contoh 01'); await p.waitForTimeout(150);
    const baris = await p.$$eval('[data-salin-baris]', bs => bs.map(b => b.getAttribute('data-salin-baris')));
    cek('C. Cari nama menyaring daftar', baris.length === 1 && baris[0] === 'emp:E-S1', JSON.stringify(baris));
    await p.fill('[data-salin-cari]', ''); await p.waitForTimeout(100);
    await p.click('[data-salin-tab="bahan"]'); await p.waitForTimeout(150);
    const bh = await p.$$eval('[data-salin-baris]', bs => bs.map(b => b.innerText.replace(/\s+/g, ' ')));
    cek('C. Tab Bahan: bahan dari nota + bahan manual Simpati (warna & vendor ikut)', bh.length === 2 && bh.some(t => /Katun Combed · 30s/.test(t) && /Putih/.test(t) && /Vendor Contoh B/.test(t)) && bh.some(t => /Drill · D-01/.test(t)), JSON.stringify(bh));
    cek('C. Pilihan "Kosongkan PIN Finger" ada & tercentang', /✓/.test(await teks(p, '[data-salin-kosong-pin]')));
    const tombol = await teks(p, '[data-salin-simpan]');
    cek('C. Tombol simpan menyebut jumlah: 1 karyawan + 1 marketing + 1 klien + 2 bahan = 5', /Salin 5 data ke UMSA/.test(tombol), tombol);
  });
  await coba('D', async () => {
    const tulisSebelum = r.rek.tulis.length;
    await p.click('[data-salin-simpan]'); await p.waitForSelector('[data-salin-hasil]', { timeout: 5000 }); await p.waitForTimeout(2500);
    const h = {}; for (const k of ['karyawan', 'marketing', 'klien', 'bahan']) h[k] = await teks(p, `[data-salin-hasil-jenis="${k}"]`);
    cek('D. Ringkasan: karyawan 1 disalin · 1 dilewati, marketing 1, klien 1 · 1 dilewati, bahan 2', /^1 disalin · 1 dilewati/.test(h.karyawan) && /^1 disalin/.test(h.marketing) && /^1 disalin · 1 dilewati/.test(h.klien) && /^2 disalin/.test(h.bahan), JSON.stringify(h));
    cek('D. Ada data yang dikirim ke database UMSA', r.rek.tulis.length > tulisSebelum);
    const emp = tulisTerakhir(r.rek, 'employees') || [];
    const k1 = emp.find(e => e.name === 'Karyawan Contoh 01'); const m1 = emp.find(e => e.name === 'Marketing Contoh A');
    cek('D. Karyawan tersalin dengan ID baru UMSA + tanda asal Simpati', k1 && /^EMP-/.test(k1.id) && k1.id !== 'E-S1' && k1.asalSimpatiId === 'E-S1' && k1.disalinOleh === 'Admin', JSON.stringify(k1 && { id: k1.id, a: k1.asalSimpatiId, o: k1.disalinOleh }));
    cek('D. Jenis gaji & tarif ikut (divisi, gaji harian, lembur, rate)', k1 && k1.divisions[0] === 'Cutting' && Number(k1.dailySalary) === 80000 && Number(k1.overtimeRate) === 15000 && k1.rateLebih === 500 && k1.phone === '0800-0000-0001', JSON.stringify(k1));
    cek('D. Kasbon, gaji harian, produksi manual TIDAK ikut', k1 && !k1.cashAdvances.length && !k1.dailySalaryLogs.length && !k1.manualProductionLogs.length);
    cek('D. Biodata/foto & link share TIDAK ikut; PIN Finger dikosongkan', k1 && k1.biodata === undefined && k1.marketingShareToken === undefined && k1.fingerPin === '', JSON.stringify(k1 && { b: k1.biodata, t: k1.marketingShareToken, pin: k1.fingerPin }));
    cek('D. Marketing tersalin dengan komisi, tanpa link share', m1 && m1.commissionValue === '5' && m1.commissionType === 'Persen' && m1.marketingShareToken === undefined, JSON.stringify(m1));
    cek('D. Tidak dobel: "Karyawan UMSA Contoh" tetap 1, Karyawan 02 (dihilangkan centangnya) & 04 tidak tersalin', emp.filter(e => e.name === 'Karyawan UMSA Contoh').length === 1 && !emp.some(e => /Contoh 0[24]/.test(e.name)) && emp.find(e => e.id === 'E1'), JSON.stringify(emp.map(e => e.name)));
    const cl = tulisTerakhir(r.rek, 'clients') || [];
    const c1 = cl.find(c => c.name === 'Sekolah Contoh A');
    cek('D. Klien tersalin (alamat, PIC, catatan) tanpa saldo DP', c1 && /^CLI-/.test(c1.id) && c1.address === 'Jl. Contoh 1' && c1.pic === 'PIC Contoh' && c1.note === 'catatan' && Array.isArray(c1.clientDpPayments) && !c1.clientDpPayments.length, JSON.stringify(c1));
    cek('D. Klien yang sudah ada di UMSA tidak dobel', cl.filter(c => c.name === 'Klien UMSA Contoh').length === 1);
    const mb = tulisTerakhir(r.rek, 'masterBahan') || [];
    const katun = mb.find(m => m.name === 'Katun Combed'); const drill = mb.find(m => m.name === 'Drill');
    cek('D. Bahan tersalin sebagai bahan manual UMSA (warna, satuan, vendor), tanpa harga & stok', katun && katun.code === '30s' && /Putih/.test(katun.color) && /Hitam/.test(katun.color) && katun.unit === 'kg' && katun.vendor === 'Vendor Contoh B' && katun.price === undefined && !katun.jenis
      && drill && drill.unit === 'meter' && drill.vendor === 'Toko Kain Contoh' && /^MB-/.test(drill.id) && drill.id !== 'MB-S1', JSON.stringify(mb));
    cek('D. TIDAK ADA satu pun tulisan ke database Simpati', !(r.rek.simpatiTulis || []).length && (r.rek.simpati || []).every(x => x.method === 'GET'), JSON.stringify(r.rek.simpatiTulis));
    cek('D. Tidak ada tulisan data lain (order, invoice, akun) ke UMSA', !r.rek.tulis.slice(tulisSebelum).some(x => /^(orders|invoices|accounts|salesOrders|purchaseNotes)$/.test(x.id)), JSON.stringify([...new Set(r.rek.tulis.slice(tulisSebelum).map(x => x.id))]));
    await p.click('[data-salin-selesai]'); await p.waitForTimeout(400);
    await p.click('[data-dm-tab="karyawan"]'); await p.waitForTimeout(400);
    cek('D. Karyawan salinan langsung tampil di Data Karyawan UMSA', /Karyawan Contoh 01/.test(await teks(p, '[data-dm-isi="karyawan"]')));
  });
  await coba('E', async () => {
    const jmlBaca = (r.rek.simpati || []).length;
    await p.click('[data-salin-simpati-buka]'); await p.waitForSelector('[data-salin-jumlah="karyawan"]', { timeout: 10000 });
    cek('E. Dibuka lagi: Simpati dibaca ulang (data terbaru)', (r.rek.simpati || []).length === jmlBaca + 1);
    await p.click('[data-salin-lanjut]'); await p.waitForTimeout(300);
    const s1 = await p.evaluate(() => { const b = document.querySelector('[data-salin-baris="emp:E-S1"]'); return b ? b.disabled && !!b.querySelector('[data-salin-sudah-ada]') : null; });
    cek('E. Yang sudah disalin kini bertanda "sudah ada di UMSA" (tidak bisa dobel)', s1 === true, String(s1));
    cek('E. Karyawan 02 yang belum disalin tercentang lagi (1/4)', /1\/4/.test(await teks(p, '[data-salin-tab-jumlah="karyawan"]')), await teks(p, '[data-salin-tab-jumlah="karyawan"]'));
    for (const j of ['marketing', 'klien', 'bahan']) await p.click(`[data-salin-tab="${j}"]`).then(() => tidur(80));
    await p.click('[data-salin-kosong-pin]'); await p.waitForTimeout(100);
    cek('E. Kosongkan PIN bisa dimatikan', !/✓/.test(await teks(p, '[data-salin-kosong-pin]')));
    const tombol = await teks(p, '[data-salin-simpan]');
    cek('E. Hanya yang belum ada yang bisa disalin (1 data)', /Salin 1 data ke UMSA/.test(tombol), tombol);
    await p.click('[data-salin-simpan]'); await p.waitForSelector('[data-salin-hasil]', { timeout: 5000 }); await p.waitForTimeout(2500);
    const emp = tulisTerakhir(r.rek, 'employees') || [];
    const k2 = emp.find(e => e.name === 'Karyawan Contoh 02');
    cek('E. PIN Finger ikut bila "Kosongkan PIN" dimatikan', k2 && k2.fingerPin === '12', JSON.stringify(k2));
    cek('E. Tetap tidak dobel setelah salin kedua', emp.filter(e => e.name === 'Karyawan Contoh 01').length === 1 && emp.filter(e => e.name === 'Marketing Contoh A').length === 1, JSON.stringify(emp.map(e => e.name)));
    const mb = tulisTerakhir(r.rek, 'masterBahan') || [];
    cek('E. Bahan tidak dobel', mb.filter(m => m.name === 'Katun Combed').length === 1);
    cek('E. Tetap tidak ada tulisan ke Simpati', !(r.rek.simpatiTulis || []).length);
    await p.click('[data-salin-selesai]');
  });
  cek('Tanpa error halaman (Super Admin)', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
  await r.b.close();

  // ===== F. Simpati tidak bisa dibaca (internet putus / server bermasalah) =====
  { const r2 = await buka({ data: UMSA, simpan: true, simpati: SIMPATI, simpatiGagal: true, viewport: { width: 1280, height: 860 } }); const p2 = r2.p;
    await coba('F', async () => {
      await ke(p2); await p2.click('[data-salin-simpati-buka]'); await p2.waitForSelector('[data-salin-galat]', { timeout: 10000 });
      cek('F. Gagal baca Simpati: pesan jelas + tombol "Coba lagi", tombol Lanjut terkunci', /belum bisa dibaca/.test(await teks(p2, '[data-salin-galat]')) && !!(await p2.$('[data-salin-coba-lagi]')) && await p2.$eval('[data-salin-lanjut]', b => b.disabled));
      const asing = r2.rek.tulis.filter(x => /^(employees|clients|masterBahan)$/.test(x.id)).some(x => JSON.stringify(x.data).includes('Contoh 01') || JSON.stringify(x.data).includes('Sekolah Contoh A') || JSON.stringify(x.data).includes('Simpati'));
      cek('F. Tidak ada data Simpati yang masuk ke UMSA', !asing, JSON.stringify(r2.rek.tulis.map(x => x.id)));
    });
    await r2.b.close(); }

  // ===== G. HP =====
  { const r3 = await buka({ data: UMSA, simpati: SIMPATI, mobile: true, viewport: { width: 390, height: 844 } }); const p3 = r3.p;
    await coba('G', async () => {
      await p3.click('[data-nav-menu-hp]'); await p3.waitForTimeout(500);
      await p3.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && x.innerText.trim() === 'Data Master'); if (b) b.click(); }); await p3.waitForTimeout(900);
      await p3.click('[data-salin-simpati-buka]'); await p3.waitForSelector('[data-salin-jumlah="karyawan"]', { timeout: 10000 });
      const lebar = await p3.evaluate(() => document.documentElement.scrollWidth);
      cek('G. HP: jendela Salin terbuka & tidak melebar ke samping', lebar <= 391, String(lebar));
    });
    cek('G. HP: tanpa error halaman', r3.errs.length === 0, JSON.stringify(r3.errs.slice(0, 3)));
    await r3.b.close(); }

  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus === hasil.length ? 'SEMUA LULUS' : 'ADA YANG GAGAL'}: ${lulus}/${hasil.length}`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
