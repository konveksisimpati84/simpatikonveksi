// Uji: Laporan Kinerja › "🧵 Kemampuan Karyawan" — pcs per karyawan per jenis produk (celana, jas almamater, kaos, …)
// per hari / minggu / bulan / pilih tanggal, ≈ pcs/hari, hadir dari Absensi Finger, rincian, atur jenis, cetak.
// Gagal di v2026.12.20-3 (belum ada tab), lulus mulai v2026.12.20-4.
const buka = require('./app.cjs');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const now = new Date().toISOString();
const iso = (tgl, jam = '10:00') => new Date(`${tgl}T${jam}:00`).toISOString(); // jam perangkat (sama dengan browser uji)
const lokal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const HARI_INI = lokal(new Date());
const SENIN = (() => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return lokal(d); })();
const AWAL_BULAN = HARI_INI.slice(0, 8) + '01';
let seq = 0;
// setor: [ambil, setor] → log sudah disetor (dicentang Setor); hanyaAmbil → baru diambil
const L = (empId, ambil, setor, qty, extra = {}) => ({ id: 'wl-' + (++seq), empId, size: 'L', qty, submittedQty: qty, isReported: false, checkBefore: true, checkAfter: !!setor, takenAt: iso(ambil, '08:00'), submittedAt: setor ? iso(setor, '15:00') : null, createdAt: iso(ambil, '08:00'), _syncUpdatedAt: now, ...extra });
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const O = (id, type, jahit, extra = {}) => ({ id, date: '2026-11-01', client: 'Klien Contoh', type, deadline: '2027-01-20', sizes: { L: 500 }, total: 500, status: 'Proses', processFlow: flow, productionPrices: { jahit: 5000 }, tahapPisah: true, materialStatus: 'Lengkap',
  progress: { cutting: { status: 'Proses', employees: [], workLogs: extra.cutting || [] }, sablon: { status: 'Belum', employees: [], workLogs: [] }, bordir: { status: 'Belum', employees: [], workLogs: [] }, jahit: { status: 'Proses', employees: [], workLogs: jahit }, kancing: { status: 'Belum', employees: [], workLogs: [] }, finishing: { status: 'Belum', employees: [], workLogs: [] } },
  _syncUpdatedAt: now, ...(extra.order || {}) });
const orders = [
  O('ORD-901', 'Celana Bahan Abu', [L('E1', '2026-11-02', '2026-11-04', 90), L('E1', '2026-11-09', '2026-11-12', 124), L('E2', '2026-11-02', '2026-11-03', 50),
    L('E1', '2026-11-16', null, 100), // baru diambil, belum setor → tidak dihitung
    L('E1', '2026-11-17', '2026-11-18', 999, { isDeleted: true }), // dihapus → tidak dihitung
    L('E1', '2026-11-30', '2026-12-01', 30)], // setor Desember
    { cutting: [L('E1', '2026-11-02', '2026-11-02', 300)] }),
  O('ORD-902', 'Jas Almamater Maroon', [L('E1', '2026-11-05', '2026-11-06', 16), L('E3', '2026-11-02', '2026-11-05', 40), L('E3', '2026-11-09', '2026-11-12', 44)]),
  O('ORD-903', 'Polo Shirt Lacoste', [L('E2', '2026-11-04', '2026-11-06', 135), L('E2', '2026-11-07', '2026-11-09', 60)]), // 7 Nov Sabtu → 9 Nov Senin: Minggu tidak dihitung
  O('ORD-904', 'Tas Seminar Kit', [L('E4', '2026-11-10', '2026-11-10', 20)]),
  O('ORD-905', 'Celana Dihapus', [L('E1', '2026-11-03', '2026-11-03', 777)], { order: { isDeleted: true } }),
  O('ORD-906', 'Jaket Hoodie', [L('E5', HARI_INI, HARI_INI, 12), ...(SENIN < HARI_INI ? [L('E5', SENIN, SENIN, 39)] : []), ...(AWAL_BULAN < SENIN ? [L('E5', AWAL_BULAN, AWAL_BULAN, 36)] : [])]),
];
const EMP = { salaryType: 'Produksi', salaryTypes: ['Produksi'], dailySalary: 0, dailySalaryLogs: [], cashAdvances: [] }; // lengkap: aplikasi tidak perlu merapikan data contoh
const employees = [
  { ...EMP, id: 'E1', name: 'Andi Contoh', divisions: ['Jahit'], fingerPin: '11' }, { ...EMP, id: 'E2', name: 'Budi Contoh', divisions: ['Jahit'], fingerPin: '12' },
  { ...EMP, id: 'E3', name: 'Citra Contoh', divisions: ['Jahit'] }, { ...EMP, id: 'E4', name: 'Dewi Contoh', divisions: ['Jahit'] }, { ...EMP, id: 'E5', name: 'Eko Contoh', divisions: ['Jahit'] },
];
const scan = (pin, tgl, jam) => ({ id: `sc-${pin}-${tgl}-${jam}`, pin, tanggal: tgl, jam, nama: 'x', _syncUpdatedAt: now });
const absensiRawLogs = ['02', '03', '04', '05', '06', '09', '10', '11', '12', '13'].flatMap(d => [scan('11', `2026-11-${d}`, '07:01'), scan('11', `2026-11-${d}`, '16:35')]);
const absensiEdits = [
  { id: 'ae1', editKey: '11_2026-11-13', pin: '11', tanggal: '2026-11-13', jamMasuk: null, jamPulang: null, jamLemburMasuk: null, jamLemburPulang: null, note: 'salah scan', _syncUpdatedAt: now },
  { id: 'ae2', editKey: '11_2026-11-14', pin: '11', tanggal: '2026-11-14', jamMasuk: '07:00', jamPulang: '16:30', jamLemburMasuk: null, jamLemburPulang: null, note: 'lupa scan', _syncUpdatedAt: now },
];
const DATA = { orders, employees, absensiRawLogs, absensiEdits, templates: { companyName: 'SIMPATI KONVEKSI' } };
const keTab = async (p) => {
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => /^Laporan( Kinerja)?$/.test(e.innerText.trim())).click());
  await p.waitForTimeout(1200);
  const ada = await p.locator('[data-tab-kemampuan]').count();
  if (ada) { await p.click('[data-tab-kemampuan]'); await p.waitForTimeout(500); }
  return ada;
};
const pilihNov = async (p) => { await p.click('[data-km-periode="pilih"]'); await p.fill('[data-km-dari]', '2026-11-01'); await p.fill('[data-km-sampai]', '2026-11-30'); await p.waitForTimeout(300); };
const sel = (p, emp, j) => p.evaluate(({ emp, j }) => { const e = document.querySelector(`[data-km-sel="${emp}|${j}"]`); return e ? { pcs: +e.dataset.kmPcs, laju: +e.dataset.kmLaju, juara: e.dataset.kmJuara === '1' } : null; }, { emp, j });
const baris = (p) => p.evaluate(() => [...document.querySelectorAll('[data-km-baris]')].map(r => ({ id: r.dataset.kmBaris, total: +r.querySelector('[data-km-jumlah]').dataset.kmJumlah, rata: +r.querySelector('[data-km-rata]').dataset.kmRata, hadir: r.querySelector('[data-km-hadir]').dataset.kmHadir })));

(async () => {
  { const { b, p, errs, rek } = await buka({ data: DATA, simpan: true });
    const ada = await keTab(p);
    cek('Tab "🧵 Kemampuan Karyawan" ada di Laporan Kinerja', ada === 1, 'tidak ditemukan');
    if (!ada) { await b.close(); console.log(`\nGAGAL: ${hasil.filter(x => !x).length} dari ${hasil.length} cek`); process.exit(1); }
    cek('Bawaan: tahap Jahit, periode Bulan ini', await p.inputValue('[data-km-tahap]') === 'jahit' && (await p.getAttribute('[data-km-periode="bulan"]', 'class')).includes('bg-blue-900'));
    // Bulan ini / Minggu ini / Hari ini (menurut tanggal setor)
    const harap = (dari) => orders.filter(o => !o.isDeleted).flatMap(o => o.progress.jahit.workLogs).filter(l => l.checkAfter && !l.isDeleted && lokal(new Date(l.submittedAt)) >= dari && lokal(new Date(l.submittedAt)) <= HARI_INI).reduce((s, l) => s + l.submittedQty, 0);
    const total = async () => +(await p.textContent('[data-km-total]')).replace(/\D/g, '');
    cek('Bulan ini: total = setoran bulan ini', await total() === harap(AWAL_BULAN), `${await total()} vs ${harap(AWAL_BULAN)}`);
    await p.click('[data-km-periode="minggu"]'); await p.waitForTimeout(300);
    cek('Minggu ini: total = setoran sejak Senin', await total() === harap(SENIN), `${await total()} vs ${harap(SENIN)}`);
    await p.click('[data-km-periode="hari"]'); await p.waitForTimeout(300);
    cek('Hari ini: total = setoran hari ini', await total() === harap(HARI_INI), `${await total()} vs ${harap(HARI_INI)}`);
    // Pilih tanggal: November (angka dihitung tangan)
    await pilihNov(p);
    const kolom = await p.evaluate(() => [...document.querySelectorAll('[data-km-kolom]')].map(e => e.dataset.kmKolom));
    cek('Kolom jenis: Celana, Jas Almamater, Kaos (Polo), Lainnya', JSON.stringify(kolom) === JSON.stringify(['Celana', 'Jas Almamater', 'Kaos', 'Lainnya']), JSON.stringify(kolom));
    cek('Total November 579 pcs (belum setor, dihapus, order dihapus & setor Desember tidak dihitung)', await total() === 579, await total());
    const r = await baris(p);
    cek('Urutan: Budi 245, Andi 230, Citra 84, Dewi 20', JSON.stringify(r.map(x => x.id + ':' + x.total)) === JSON.stringify(['E2:245', 'E1:230', 'E3:84', 'E4:20']), JSON.stringify(r));
    const a1 = await sel(p, 'E1', 'Celana'), a2 = await sel(p, 'E1', 'Jas Almamater'), b1 = await sel(p, 'E2', 'Kaos'), b2 = await sel(p, 'E2', 'Celana'), c1 = await sel(p, 'E3', 'Jas Almamater'), d1 = await sel(p, 'E4', 'Lainnya');
    cek('Andi Celana 214 pcs ≈ 31/hari (7 hari kerja) ⭐ tercepat', a1 && a1.pcs === 214 && a1.laju === 31 && a1.juara, JSON.stringify(a1));
    cek('Andi Jas Almamater 16 pcs ≈ 8/hari', a2 && a2.pcs === 16 && a2.laju === 8 && !a2.juara, JSON.stringify(a2));
    cek('Budi Kaos (Polo) 195 pcs ≈ 39/hari — hari Minggu tidak dihitung ⭐', b1 && b1.pcs === 195 && b1.laju === 39 && b1.juara, JSON.stringify(b1));
    cek('Budi Celana 50 pcs ≈ 25/hari (bukan tercepat)', b2 && b2.pcs === 50 && b2.laju === 25 && !b2.juara, JSON.stringify(b2));
    cek('Citra Jas Almamater 84 pcs ≈ 11/hari ⭐ tercepat', c1 && c1.pcs === 84 && c1.laju === 11 && c1.juara, JSON.stringify(c1));
    cek('Dewi Lainnya 20 pcs (1 hari → tidak diberi ⭐)', d1 && d1.pcs === 20 && !d1.juara, JSON.stringify(d1));
    const andi = r.find(x => x.id === 'E1'), budi = r.find(x => x.id === 'E2'), citra = r.find(x => x.id === 'E3');
    cek('Rata-rata/hari: Andi ≈ 26 (230 ÷ 9 hari), Budi ≈ 35 (245 ÷ 7)', andi.rata === 26 && budi.rata === 35, JSON.stringify([andi, budi]));
    cek('Hadir dari Absensi Finger: Andi 10 hari (koreksi: 13 Nov dikosongkan, 14 Nov ditambah)', andi.hadir === '10', andi.hadir);
    cek('Tanpa data absensi / PIN → hadir "–"', budi.hadir === '' && citra.hadir === '', JSON.stringify([budi.hadir, citra.hadir]));
    const tercepat = await p.evaluate(() => [...document.querySelectorAll('[data-km-tercepat]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()));
    cek('Kotak ⭐ Tercepat per jenis', tercepat.length === 3 && /Celana: Andi Contoh ≈ 31/.test(tercepat[0]) && /Jas Almamater: Citra Contoh ≈ 11/.test(tercepat[1]) && /Kaos: Budi Contoh ≈ 39/.test(tercepat[2]), JSON.stringify(tercepat));
    // Rincian karyawan
    await p.click('[data-km-nama="E1"]'); await p.waitForTimeout(300);
    const det = await p.evaluate(() => { const d = document.querySelector('[data-km-detail]'); return d ? { teks: d.innerText, riwayat: d.querySelectorAll('[data-km-riwayat]').length } : null; });
    cek('Rincian Andi: per jenis, per minggu & riwayat 3 setoran', !!det && det.riwayat === 3 && /Celana/.test(det.teks) && /Per minggu/.test(det.teks) && /214/.test(det.teks) && /ORD-902/.test(det.teks), det && det.teks.slice(0, 200));
    await p.click('[data-km-detail-tutup]'); await p.waitForTimeout(200);
    // Tahap lain
    await p.selectOption('[data-km-tahap]', 'cutting'); await p.waitForTimeout(300);
    cek('Tahap Cutting: hanya setoran cutting (Andi 300 pcs)', await total() === 300 && (await baris(p)).length === 1);
    await p.selectOption('[data-km-tahap]', 'jahit'); await p.waitForTimeout(300);
    // Atur jenis produk: "Tas Seminar Kit" → jenis baru "Tas"
    await p.click('[data-km-atur]'); await p.waitForTimeout(300);
    const pertama = await p.evaluate(() => { const r = document.querySelector('[data-km-jenis-baris]'); return r && r.dataset.kmJenisBaris; });
    cek('Atur jenis: nama yang belum dikenali (Lainnya) tampil paling atas', pertama === 'Tas Seminar Kit', pertama);
    const otomatis = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-km-jenis-baris]')].map(r => [r.dataset.kmJenisBaris, r.querySelector('select').value])));
    cek('Atur jenis: pengelompokan otomatis benar', otomatis['Celana Bahan Abu'] === 'Celana' && otomatis['Jas Almamater Maroon'] === 'Jas Almamater' && otomatis['Polo Shirt Lacoste'] === 'Kaos' && otomatis['Jaket Hoodie'] === 'Jaket', JSON.stringify(otomatis));
    await p.fill('[data-km-jenis-baru]', 'Tas'); await p.click('[data-km-jenis-tambah]');
    await p.selectOption('[data-km-jenis-baris="Tas Seminar Kit"] select', 'Tas');
    await p.click('[data-km-simpan-jenis]'); await p.waitForTimeout(1500);
    const kolom2 = await p.evaluate(() => [...document.querySelectorAll('[data-km-kolom]')].map(e => e.dataset.kmKolom));
    cek('Sesudah disimpan: kolom "Tas" menggantikan "Lainnya"', JSON.stringify(kolom2) === JSON.stringify(['Celana', 'Jas Almamater', 'Kaos', 'Tas']) && (await sel(p, 'E4', 'Tas')).pcs === 20, JSON.stringify(kolom2));
    const tulisTpl = rek.tulis.filter(t => t.id === 'templates' || /templates/.test(t.id));
    const tersimpan = JSON.stringify(tulisTpl.map(t => t.data)).includes('tas seminar kit');
    cek('Pengelompokan tersimpan di Pengaturan (hanya bagian jenisProdukKinerja)', tersimpan, JSON.stringify(tulisTpl).slice(0, 300));
    const lain = rek.tulis.filter(t => !/templates/.test(t.id) && t.id !== '_timestamps').map(t => t.id);
    cek('Tidak menulis data lain (order/karyawan tidak berubah)', lain.length === 0, JSON.stringify(lain));
    // Cetak / PDF
    const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-km-cetak]')]);
    await pop.waitForLoadState().catch(() => {}); await pop.waitForTimeout(300);
    const ct = await pop.content();
    cek('Cetak / PDF: judul, periode & tabel karyawan', /Kemampuan Karyawan \(Jahit\)/.test(ct) && /Budi Contoh/.test(ct) && /579/.test(ct) && /Tercepat per jenis/.test(ct), ct.slice(0, 200));
    await pop.close();
    const err = errs.filter(e => !/Failed to load resource|net::ERR|favicon/i.test(e));
    cek('Tanpa error halaman', err.length === 0, err.slice(0, 3).join(' | '));
    await b.close(); }

  // Tersimpan → dibuka ulang tetap memakai pengelompokan
  { const { b, p } = await buka({ data: { ...DATA, templates: { companyName: 'SIMPATI KONVEKSI', jenisProdukKinerja: { peta: { 'tas seminar kit': 'Tas' }, tambahan: ['Tas'] } } } });
    await keTab(p); await pilihNov(p);
    const kolom = await p.evaluate(() => [...document.querySelectorAll('[data-km-kolom]')].map(e => e.dataset.kmKolom));
    cek('Pengelompokan dari Pengaturan dipakai saat dibuka ulang', kolom.includes('Tas') && !kolom.includes('Lainnya'), JSON.stringify(kolom));
    await b.close(); }

  // HP: kartu per karyawan
  { const { b, p, errs } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 } });
    await p.evaluate(() => { const el = [...document.querySelectorAll('aside button, nav button')].find(e => /^Laporan( Kinerja)?$/.test(e.innerText.trim())); el.click(); });
    await p.waitForTimeout(1200); await p.click('[data-tab-kemampuan]'); await p.waitForTimeout(400); await pilihNov(p);
    const kartu = await p.evaluate(() => [...document.querySelectorAll('[data-km-kartu]')].filter(e => e.getClientRects().length).map(e => e.dataset.kmKartu));
    const tabel = await p.evaluate(() => { const t = document.querySelector('[data-km-baris]'); return !!t && t.getClientRects().length > 0; });
    cek('HP: tampil kartu per karyawan (tabel disembunyikan)', JSON.stringify(kartu) === JSON.stringify(['E2', 'E1', 'E3', 'E4']) && !tabel, JSON.stringify(kartu));
    await p.click('[data-km-kartu="E2"]'); await p.waitForTimeout(300);
    cek('HP: ketuk kartu membuka rincian', await p.locator('[data-km-detail="E2"]').count() === 1);
    const err = errs.filter(e => !/Failed to load resource|net::ERR|favicon/i.test(e));
    cek('HP tanpa error halaman', err.length === 0, err.slice(0, 3).join(' | '));
    await b.close(); }

  // Akun Karyawan tidak melihat tab
  { const { b, p } = await buka({ data: DATA, user: { id: 'u9', username: 'andi', name: 'Andi Contoh', role: 'Karyawan', employeeId: 'E1', menuAccess: ['laporan'] } });
    await p.evaluate(() => { const el = [...document.querySelectorAll('aside button, nav button')].find(e => /^Laporan/.test(e.innerText.trim())); if (el) el.click(); });
    await p.waitForTimeout(1200);
    cek('Akun Karyawan tidak melihat tab Kemampuan Karyawan', await p.locator('[data-tab-kemampuan]').count() === 0);
    await b.close(); }

  const gagal = hasil.filter(x => !x).length;
  console.log(gagal ? `\nGAGAL: ${gagal} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(gagal ? 1 : 0);
})();
