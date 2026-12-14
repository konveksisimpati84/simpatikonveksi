// Preview: karyawan divisi DRIVER -> transport harian (dari absen finger/selfie) masuk Rekap Gaji SIJEK;
// MARKETING tetap di Input Kinerja, cara absen Finger / Selfie / keduanya. Layar asli + bagian BARU (garis biru putus-putus).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-driver-transport-harian'); fs.mkdirSync(OUT, { recursive: true });
const T = new Date(); const tgl = T.getFullYear() + '-' + String(T.getMonth() + 1).padStart(2, '0') + '-' + String(T.getDate()).padStart(2, '0');
const DATA = {
  employees: [{ id: 'E2', name: 'Driver Contoh', divisions: ['Administrasi'], fingerPin: '2', phone: '0812-0000-0000' }, { id: 'E3', name: 'Marketing Contoh', divisions: ['Marketing'], fingerPin: '3' }],
  drivers: [{ id: 'DRV-1', name: 'Driver Contoh', phone: '0812-0000-0000', vehicle: 'Motor', plateNumber: 'L 1234 XX', isActive: true }],
  driverTarifs: [{ id: 'TR1', from: 'Konveksi', to: 'SMA Negeri 3', price: 20000 }, { id: 'TR2', from: 'Konveksi', to: 'SMK Negeri 1', price: 25000 }],
  driverTransactions: [
    { id: 'TRX-1', driverId: 'DRV-1', driverName: 'Driver Contoh', date: tgl, tarifId: 'TR1', ongkir: 20000, status: 'Terkirim' },
    { id: 'TRX-2', driverId: 'DRV-1', driverName: 'Driver Contoh', date: tgl, tarifId: 'TR2', ongkir: 25000, status: 'Terkirim' },
    { id: 'TRX-3', driverId: 'DRV-1', driverName: 'Driver Contoh', date: tgl, tarifId: 'TR1', ongkir: 20000, status: 'Terkirim' }],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const siap = async (p) => { await p.addScriptTag({ content: HELP + `window.__baru='position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';` }); };
const foto = async (p, b, nama, clip) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82, ...(clip ? { clip } : {}) }); await b.close(); };
const chip = (t, on) => '<span style="display:inline-block;font:700 12px Inter;border-radius:999px;padding:5px 11px;margin:0 6px 6px 0;border:1px solid ' + (on ? '#16a34a;background:#16a34a;color:#fff' : '#d1d5db;background:#fff;color:#374151') + '">' + t + '</span>';

const editKaryawan = async (nama, isiFn) => {
  const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1100 } }); await siap(p); await go(p, 'Data Master'); await p.waitForTimeout(1000);
  await p.evaluate((nama) => { const n = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && e.textContent.trim() === nama && e.getClientRects().length)[0]; let r = n; for (let i = 0; i < 8 && r; i++) { r = r.parentElement; if (r.querySelector('button[title="Edit"]')) break; } r.querySelector('button[title="Edit"]').click(); }, nama);
  await p.waitForTimeout(700);
  const ok = await p.evaluate(() => !!document.querySelector('h3') && [...document.querySelectorAll('h3')].some(h => /Edit Data Karyawan/.test(h.innerText)));
  if (!ok) throw new Error('form edit tidak terbuka');
  await p.evaluate(isiFn);
  const kotak = await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(h => /Edit Data Karyawan/.test(h.innerText)); let m = h; while (m && !/Simpan Perubahan/.test(m.innerText)) m = m.parentElement; const r = m.getBoundingClientRect(); return { x: r.x - 20, y: Math.max(0, r.y - 20), width: r.width + 40, height: r.height + 40 }; });
  await foto(p, b, nama === 'Driver Contoh' ? '1-karyawan-driver' : '2-karyawan-marketing', kotak);
};

(async () => {
  // 1. Edit Data Karyawan: divisi Driver -> terhubung SIJEK + transport harian
  await editKaryawan('Driver Contoh', () => {
    const lbl = [...document.querySelectorAll('label')].find(l => l.innerText.trim() === 'Divisi'); const wadah = lbl.parentElement;
    const chipLama = [...wadah.querySelectorAll('span')].find(s => s.innerText.trim() === 'Administrasi');
    if (chipLama) { chipLama.textContent = '🚚 Driver'; chipLama.style.cssText = __baru + 'border-radius:999px;background:#ede9fe;color:#5b21b6'; }
    const pin = [...document.querySelectorAll('label')].find(l => l.innerText.trim() === 'PIN Finger').parentElement;
    const k = document.createElement('div'); k.style.cssText = __baru + 'border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe;padding:12px 14px;margin-top:14px;font-family:Inter,sans-serif';
    k.innerHTML = __st.tag + '<div style="font:800 14px Inter;color:#4c1d95;margin-bottom:8px">🚚 Pengaturan Driver</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><div style="' + __st.lbl + '">Terhubung ke SIJEK</div><div style="' + __st.inp + '">Driver Contoh <span style="color:#047857;font-weight:700">✓ ditemukan (HP sama)</span></div></div>'
      + '<div><div style="' + __st.lbl + '">Transport harian</div><div style="' + __st.inp + '">Rp 25.000 <span style="color:#6b7280">/ hari hadir</span></div></div></div>'
      + '<div style="margin-top:10px"><div style="' + __st.lbl + '">Cara absen</div>' + ['🖐 Finger', '📸 Selfie', '🖐📸 Finger + Selfie'].map((o, i) => '<span style="display:inline-block;font:700 12px Inter;border-radius:999px;padding:5px 11px;margin:0 6px 6px 0;border:1px solid ' + (i === 1 ? '#16a34a;background:#16a34a;color:#fff' : '#d1d5db;background:#fff;color:#374151') + '">' + o + '</span>').join('') + '</div>'
      + '<div style="font:12.5px Inter;color:#4c1d95;background:#ede9fe;border-radius:8px;padding:8px 10px;margin-top:4px">Setiap hari hadir (absen masuk) → <b>transport harian masuk Rekap Gaji SIJEK</b> (menu SIJEK → Gaji & Kasbon), bersama ongkir trip. <b>Tidak</b> masuk Input Kinerja, jadi tidak dibayar dua kali.</div>';
    pin.after(k);
    // Untuk driver: isian gaji harian/lembur (Input Kinerja) disembunyikan, diganti keterangan
    let x = k.nextElementSibling; const sembunyi = []; while (x && !/Simpan Perubahan/.test(x.innerText)) { sembunyi.push(x); x = x.nextElementSibling; }
    sembunyi.forEach(e => e.style.display = 'none');
    const ket = document.createElement('div'); ket.style.cssText = __baru + 'border-radius:10px;background:#f8fafc;border:1px solid #e5e7eb;padding:10px 12px;margin-top:14px;font:13px Inter;color:#475569';
    ket.innerHTML = 'Isian <b>Tipe Gaji, Gaji Harian, Lembur</b> tidak dipakai untuk divisi Driver (gajinya lewat SIJEK).'; k.after(ket);
  });

  // 2. Edit Data Karyawan: Marketing -> cara absen finger/selfie, tetap Input Kinerja
  await editKaryawan('Marketing Contoh', () => {
    const pin = [...document.querySelectorAll('label')].find(l => l.innerText.trim() === 'PIN Finger').parentElement;
    const k = document.createElement('div'); k.style.cssText = __baru + 'border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;padding:12px 14px;margin-top:14px;font-family:Inter,sans-serif';
    k.innerHTML = __st.tag + '<div style="' + __st.lbl + '">Cara absen</div>' + ['🖐 Finger', '📸 Selfie', '🖐📸 Finger + Selfie'].map((o, i) => '<span style="display:inline-block;font:700 12px Inter;border-radius:999px;padding:5px 11px;margin:0 6px 6px 0;border:1px solid ' + (i === 2 ? '#16a34a;background:#16a34a;color:#fff' : '#d1d5db;background:#fff;color:#374151') + '">' + o + '</span>').join('')
      + '<div style="font:12.5px Inter;color:#166534;margin-top:4px"><b>Finger + Selfie</b>: di konveksi pakai mesin finger, saat kunjungan ke sekolah/instansi pakai selfie. Dalam satu hari dipakai jam masuk paling awal dan jam pulang paling akhir (tidak dihitung dobel).</div>'
      + '<div style="font:12.5px Inter;color:#166534;background:#dcfce7;border-radius:8px;padding:8px 10px;margin-top:8px">Gaji harian, lembur & komisi <b>tetap di Laporan Kinerja → Input Kinerja</b>, sama seperti sekarang.</div>';
    pin.after(k);
  });

  // 3. SIJEK -> Gaji & Kasbon -> Buat Rekap: baris transport harian dari absen
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1250 } }); await siap(p); await go(p, 'SIJEK'); await p.waitForTimeout(1000);
    await p.evaluate(() => [...document.querySelectorAll('main button')].find(e => /Gaji & Kasbon/.test(e.innerText)).click()); await p.waitForTimeout(700);
    await p.locator('[data-eks-rekap-buka]').first().click(); await p.waitForTimeout(800);
    await p.evaluate(() => {
      const kerja = document.querySelector('[data-eks-rekap-kerja]');
      const k = document.createElement('div'); k.style.cssText = __baru + 'border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe;padding:12px;font-family:Inter,sans-serif;margin-bottom:12px';
      const hari = [['Sen 7', '07.48', '📸 Selfie · Konveksi Simpati'], ['Sel 8', '07.52', '🖐 Finger'], ['Rab 9', '07.55', '📸 Selfie · SMA Negeri 3'], ['Kam 10', '07.50', '🖐 Finger'], ['Jum 11', '07.46', '📸 Selfie · Konveksi Simpati']];
      k.innerHTML = __st.tag + '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font:800 12.5px Inter;color:#4c1d95">🚗 Transport harian <span style="font-weight:400;color:#6d28d9">(otomatis dari absen · Rp 25.000 / hari hadir)</span></div><b style="font:800 13px Inter;color:#4c1d95">5 hari</b></div>'
        + '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:8px">' + hari.map(h => '<div style="background:#fff;border:1px solid #ddd6fe;border-radius:8px;padding:6px;text-align:center"><div style="font:800 12px Inter;color:#0f172a">' + h[0] + '</div><div style="font:700 11.5px Inter;color:#047857">✓ ' + h[1] + '</div><div style="font:10.5px Inter;color:#6b7280;line-height:1.3">' + h[2] + '</div></div>').join('') + '</div>'
        + '<div style="font:11.5px Inter;color:#6d28d9;margin-top:6px">Absen yang masih ⏳ menunggu persetujuan / ditolak tidak dihitung. Hari libur tanpa absen = tidak dapat transport.</div>';
      kerja.parentElement.insertBefore(k, kerja);
      const ring = document.querySelector('[data-eks-rekap-ringkas]'); const pertama = ring.firstElementChild;
      const baris = document.createElement('div'); baris.className = 'flex justify-between'; baris.style.cssText = __baru + 'border-radius:6px;color:#6d28d9'; baris.innerHTML = '<span>🚗 Transport harian (5 hari)</span><b>+ Rp 125.000</b>'; pertama.after(baris);
      const tot = document.querySelector('[data-eks-rekap-total-gaji] span:last-child'); if (tot) { tot.textContent = 'Rp 190.000'; tot.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:2px;border-radius:4px'; }
      // contoh periode minggu lalu (7–12 Des) supaya hari hadir masuk akal
      const per = [...document.querySelectorAll('*')].filter(e => /^Periode:/.test(e.textContent.trim()) && e.getClientRects().length && e.textContent.length < 60).pop(); if (per) { const bb = per.querySelector('b, strong'); if (bb) bb.textContent = '7 Des – 12 Des 2026'; else per.textContent = 'Periode: 7 Des – 12 Des 2026'; }
      ['8 Des', '9 Des', '11 Des'].forEach((d, i) => { const t = document.querySelectorAll('[data-eks-rekap-trip] span.flex-1')[i]; if (t && t.firstChild && t.firstChild.nodeType === 3) t.firstChild.textContent = t.firstChild.textContent.replace(/^\d+ \w+/, d); });
      const gd = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^Gaji diterima$/.test(e.textContent.trim()) && e.getClientRects().length).pop();
      if (gd) { const nilai = [...gd.parentElement.querySelectorAll('*')].filter(e => e.children.length === 0 && /^Rp/.test(e.textContent.trim())).pop(); if (nilai) { nilai.textContent = 'Rp 190.000'; nilai.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:2px;border-radius:4px'; } }
      k.scrollIntoView({ block: 'center' });
    });
    const kotak = await p.evaluate(() => { const r = document.querySelector('[data-eks-rekap-ringkas]'); let m = r; while (m && !/fixed/.test(getComputedStyle(m).position)) m = m.parentElement; const c = (m ? m.firstElementChild : r).getBoundingClientRect(); return { x: Math.max(0, c.x - 10), y: Math.max(0, c.y - 10), width: Math.min(1366, c.width + 20), height: Math.min(1250 - Math.max(0, c.y - 10), c.height + 20) }; });
    await foto(p, b, '3-sijek-rekap-transport', kotak); }
  console.log('selesai', OUT);
})();
