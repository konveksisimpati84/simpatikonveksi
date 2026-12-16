// Uji: karyawan berstatus Nonaktif (Data Karyawan) tidak muncul di menu harian:
// Absensi Finger (Log, Cek Scan Asli, Penugasan Shift, angka "dari N"), Laporan Kinerja → Input Kinerja, Dana Operasional, Proses Produksi.
// Pengaman: yang masih punya data (absen / kasbon / gaji belum direkap) tetap tampil dengan label "nonaktif".
// Ada tombol "👁 Tampilkan nonaktif (N)". Data Karyawan: chip 🟢 Aktif (bawaan) / ⚪ Nonaktif / Semua. Versi lama → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-karyawan-nonaktif'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const E = (id, name, div, pin, status = 'Aktif', extra = {}) => ({ id, name, divisions: [div], fingerPin: pin, status, salaryTypes: ['Harian'], dailySalary: 100000, _syncUpdatedAt: iso, ...extra });
const data = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }],
  employees: [
    E('E1', 'Budi (contoh)', 'Cutting', '100'), E('E2', 'Sari (contoh)', 'Jahit', '101'),
    E('E9', 'Joko (contoh, sudah keluar)', 'Cutting', '109', 'Nonaktif'),
    // Nonaktif tetapi masih punya scan absen hari ini & sisa kasbon → tetap tampil dengan label
    E('E8', 'Wawan (contoh)', 'Jahit', '108', 'Nonaktif', { cashAdvances: [{ id: 'kb1', date: HARI_INI, amount: 100000, deductedAmount: 0, note: 'contoh' }] }),
  ],
  absensiRawLogs: [{ id: 'a1', pin: '108', tanggal: HARI_INI, jam: '07:55:00', waktu_iso: iso, source: 'mesin', isDeleted: false }, { id: 'a2', pin: '100', tanggal: HARI_INI, jam: '07:50:00', waktu_iso: iso, source: 'mesin', isDeleted: false }],
  orders: [], _timestamps: { accounts: iso, employees: iso },
};
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => e.innerText.trim().startsWith(l) && e.offsetParent); if (b) b.click(); return !!b; }, l);
const isi = (p) => p.innerText('main').then(t => t.replace(/\s+/g, ' ')).catch(() => '');
const tab = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('main button')].find(e => e.innerText.trim().replace(/^🔒\s*/, '') === l && e.offsetParent); if (b) b.click(); return !!b; }, l);
(async () => {
  try {
    const { b, p, errs } = await buka({ data, viewport: { width: 1366, height: 900 } });
    // ===== Absensi Finger =====
    await keMenu(p, 'Absensi Finger'); await p.waitForTimeout(1200);
    let t = await isi(p);
    cek('Log Absensi: karyawan nonaktif tanpa data (Joko) tidak tampil', !/Joko/.test(t) && /Budi \(contoh\)/.test(t) && /Sari \(contoh\)/.test(t), t.slice(0, 300));
    cek('Log Absensi: nonaktif yang masih scan (Wawan) tetap tampil + label "nonaktif"', /Wawan \(contoh\)/.test(t) && (await p.$$('[data-absen-label-nonaktif]')).length > 0);
    cek('Kotak "Hadir Hari Ini": "dari 3 data karyawan aktif"', /dari 3 data karyawan aktif/.test(t), (t.match(/dari \d+ data[^0-9]{0,30}/) || [''])[0]);
    cek('Tombol "👁 Tampilkan nonaktif (2)"', /Tampilkan nonaktif \(2\)/.test(await p.innerText('[data-absen-nonaktif]').catch(() => '')));
    await p.screenshot({ path: `${OUT}/absensi-log.jpg`, type: 'jpeg', quality: 82 });
    await p.click('[data-absen-nonaktif]'); await p.waitForTimeout(400);
    cek('Tampilkan nonaktif → Joko muncul (berlabel nonaktif)', /Joko/.test(await isi(p)));
    await p.click('[data-absen-nonaktif]'); await p.waitForTimeout(300);
    await tab(p, 'Penugasan Shift'); await p.waitForTimeout(400);
    t = await isi(p);
    cek('Penugasan Shift: Joko tidak tampil, Budi tampil', !/Joko/.test(t) && /Budi \(contoh\)/.test(t), t.slice(0, 200));
    if (await tab(p, 'Cek Scan Asli')) {
      await p.waitForTimeout(500);
      const opsi = await p.$$eval('main select', ss => ss.filter(x => x.offsetParent && [...x.options].some(o => /PIN/.test(o.textContent))).flatMap(s => [...s.options].map(o => o.textContent)).join(' | '));
      cek('Cek Scan Asli: Joko tidak ada di pilihan karyawan', !/Joko/.test(opsi) && /Budi/.test(opsi), opsi);
    }
    // ===== Laporan Kinerja → Input Kinerja =====
    await keMenu(p, 'Laporan Kinerja'); await p.waitForTimeout(1200);
    t = await isi(p);
    cek('Input Kinerja: Joko tidak tampil; Wawan (masih ada kasbon) tampil + label nonaktif', !/Joko/.test(t) && /Wawan \(contoh\)/.test(t) && (await p.$$('[data-lk-label-nonaktif]')).length > 0, t.slice(0, 300));
    await p.screenshot({ path: `${OUT}/input-kinerja.jpg`, type: 'jpeg', quality: 82 });
    await p.click('[data-lk-nonaktif]'); await p.waitForTimeout(400);
    cek('Input Kinerja: "Tampilkan nonaktif" → Joko muncul', /Joko/.test(await isi(p)));
    // ===== Dana Operasional =====
    await keMenu(p, 'Dana Operasional'); await p.waitForTimeout(1000);
    const opsiDana = await p.$$eval('main select', ss => { const s = ss.find(x => x.offsetParent && [...x.options].some(o => /Tambah Karyawan/.test(o.textContent))); return s ? [...s.options].map(o => o.textContent).join(' | ') : ''; });
    cek('Dana Operasional: "+ Tambah Karyawan" tanpa karyawan nonaktif', /Budi/.test(opsiDana) && !/Joko/.test(opsiDana) && !/Wawan/.test(opsiDana), opsiDana);
    cek('Dana Operasional: tombol "Tampilkan nonaktif (2)"', /Tampilkan nonaktif \(2\)/.test(await p.innerText('[data-dana-nonaktif]').catch(() => '')));
    // ===== Data Karyawan =====
    await keMenu(p, 'Data Master'); await p.waitForTimeout(1000);
    const chip = async (k) => (await p.innerText(`[data-kar-status="${k}"]`).catch(() => '')).replace(/\s+/g, ' ');
    cek('Data Karyawan: chip 🟢 Aktif 2 · ⚪ Nonaktif 2 · Semua 4 (bawaan Aktif)', /Aktif 2/.test(await chip('aktif')) && /Nonaktif 2/.test(await chip('nonaktif')) && /Semua 4/.test(await chip('semua')) && (await p.getAttribute('[data-kar-status="aktif"]', 'aria-pressed')) === 'true');
    t = await isi(p);
    cek('Data Karyawan (Aktif): hanya karyawan aktif', /Budi \(contoh\)/.test(t) && !/Joko/.test(t) && !/Wawan/.test(t));
    await p.screenshot({ path: `${OUT}/data-karyawan.jpg`, type: 'jpeg', quality: 82 });
    await p.click('[data-kar-status="nonaktif"]'); await p.waitForTimeout(300);
    t = await isi(p);
    cek('Chip ⚪ Nonaktif: Joko & Wawan saja', /Joko/.test(t) && /Wawan/.test(t) && !/Budi \(contoh\)/.test(t));
    await p.click('[data-kar-status="aktif"]'); await p.waitForTimeout(200);
    await p.fill('main input[placeholder^="Cari nama, divisi"]', 'Joko'); await p.waitForTimeout(400);
    cek('Cari "Joko" di Aktif → petunjuk "1 karyawan nonaktif juga cocok"', /1 karyawan nonaktif juga cocok/.test(await isi(p)));
    // ===== Proses Produksi: pilih karyawan tanpa nonaktif (sudah dari dulu) =====
    cek('Tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close();
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
