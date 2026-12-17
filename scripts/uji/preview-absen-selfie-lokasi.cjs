// Preview ABSEN SELFIE + NAMA TEMPAT dari Daftar Lokasi (SIJEK), konsep gabungan:
// di konveksi = langsung tercatat; di luar = menunggu persetujuan admin.
// HP: halaman "📸 Absen" sendiri (menu bawah), bukan di Proses Produksi. Admin: semua di menu Absensi Finger.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-absen-selfie-lokasi'); fs.mkdirSync(OUT, { recursive: true });
const T = new Date(); const tgl = T.getFullYear() + '-' + String(T.getMonth() + 1).padStart(2, '0') + '-' + String(T.getDate()).padStart(2, '0');
const L = (pin, jam, i, source = 'mesin') => ({ id: 'adms' + pin + i, pin: String(pin), tanggal: tgl, jam, waktu_iso: new Date().toISOString(), source, isDeleted: false });
const DATA = {
  employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'], fingerPin: '1' }, { id: 'E2', name: 'Driver Contoh', divisions: ['Driver'], fingerPin: '2' }, { id: 'E3', name: 'Marketing Contoh', divisions: ['Marketing'], fingerPin: '3' }, { id: 'E4', name: 'Sales Contoh', divisions: ['Marketing'], fingerPin: '4' }],
  absensiRawLogs: [L(1, '07:55:12', 1), L(1, '16:02:40', 2), L(2, '07:48:03', 3, 'selfie'), L(3, '08:21:44', 4, 'selfie'), L(4, '08:35:10', 5, 'selfie')],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const BANTU = `
window.__wajah = (bg) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect width="120" height="150" fill="' + bg + '"/><circle cx="60" cy="58" r="26" fill="#f1c9a5"/><path d="M34 52c0-18 12-28 26-28s26 10 26 28c-6-10-16-12-26-12s-20 2-26 12z" fill="#3b2a20"/><path d="M14 150c4-30 22-46 46-46s42 16 46 46z" fill="#334155"/><circle cx="51" cy="60" r="2.6" fill="#1f2937"/><circle cx="69" cy="60" r="2.6" fill="#1f2937"/><path d="M52 71q8 6 16 0" stroke="#9a5b3c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>');
window.__daun = (re, akar) => [...(akar || document).querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()));
window.__baru = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';
window.__lok = (t, warna) => '<span style="display:inline-block;font:700 11.5px Inter;border-radius:999px;padding:3px 10px;' + ({ hijau: 'background:#ecfdf5;color:#047857;border:1px solid #a7f3d0', biru: 'background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe', kuning: 'background:#fffbeb;color:#b45309;border:1px solid #fcd34d' })[warna] + '">' + t + '</span>';
`;
const siap = async (p) => { await p.addScriptTag({ content: HELP + BANTU }); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); await b.close(); };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, user: { id: 'u5', username: 'sales', name: 'Marketing Contoh', role: 'Karyawan', linkedEmpId: 'E3' }, data: DATA };

(async () => {
  // 1. HP: halaman Absen sendiri (menu bawah 📸 Absen), absen di luar konveksi -> nama tempat dari Daftar Lokasi, menunggu persetujuan
  { const { b, p } = await buka(HP); await siap(p);
    await p.evaluate(() => {
      const main = document.querySelector('main'); [...main.children].forEach(c => c.style.display = 'none');
      const hal = document.createElement('div'); hal.style.cssText = 'font-family:Inter,sans-serif;padding:4px 0 90px';
      const riwayat = [['Sen 14 Des', '08.21', '—', 'SMA Negeri 3', 'tunggu'], ['Sab 12 Des', '07.56', '16.04', 'Konveksi Simpati', 'ok'], ['Jum 11 Des', '08.40', '15.58', 'SMK Negeri 1', 'ok'], ['Kam 10 Des', '07.59', '16.10', 'Konveksi Simpati', 'ok']];
      hal.innerHTML = '<div style="font:800 24px Inter;color:#0f172a">📸 Absen</div><div style="font:14px Inter;color:#64748b;margin-bottom:14px">Absen masuk & pulang dari HP</div>'
        + '<div style="' + __baru + 'border-radius:16px;background:#fff;border:1px solid #e5e7eb;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.06)">' + __st.tag
        + '<div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.06em">ABSEN HARI INI</div><div style="font-size:15px;font-weight:800;color:#0f172a">Senin, 14 Desember 2026</div></div><div style="font:800 22px Inter;color:#0f172a">08.24</div></div>'
        + '<div style="margin-top:10px">' + __lok('📍 SMA Negeri 3 · 40 m', 'biru') + ' <span style="font:11.5px Inter;color:#64748b">dari Daftar Lokasi · 2,1 km dari konveksi</span></div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
        + '<div style="border:1.5px solid #fcd34d;background:#fffbeb;border-radius:12px;padding:10px;display:flex;gap:8px;align-items:center"><img src="' + __wajah('#fde68a') + '" style="width:38px;height:46px;border-radius:8px;object-fit:cover"><div><div style="font:800 10.5px Inter;color:#92400e">⏳ MENUNGGU</div><div style="font:800 17px Inter;color:#78350f">08.21</div></div></div>'
        + '<div style="background:#f1f5f9;color:#94a3b8;border-radius:12px;padding:14px 8px;text-align:center;font:800 15px Inter">📸 Absen Pulang<div style="font:600 11px Inter;margin-top:2px">mulai 16.00</div></div></div>'
        + '<div style="margin-top:10px;font:12.5px Inter;color:#92400e;background:#fef3c7;border-radius:10px;padding:8px 10px">Absen di luar konveksi <b>menunggu persetujuan admin</b>. Catatan: "kunjungan ke SMA Negeri 3"</div></div>'
        + '<div style="' + __baru + 'border-radius:16px;background:#fff;border:1px solid #e5e7eb;padding:14px 16px;margin-top:18px">' + __st.tag
        + '<div style="font:800 14px Inter;color:#0f172a;margin-bottom:8px">Riwayat absen saya</div>'
        + riwayat.map(r => '<div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #f1f5f9;padding:8px 0"><div><div style="font:700 13px Inter;color:#0f172a">' + r[0] + '</div><div style="font:11.5px Inter;color:#64748b">📍 ' + r[3] + '</div></div><div style="text-align:right"><div style="font:700 13px Inter;color:#0f172a">' + r[1] + ' – ' + r[2] + '</div><div style="font:700 11px Inter;color:' + (r[4] === 'ok' ? '#047857">✓ tercatat' : '#b45309">⏳ menunggu') + '</div></div></div>').join('')
        + '</div>';
      main.appendChild(hal); scrollTo(0, 0);
      // menu bawah: tambah "Absen" aktif, Produksi tidak aktif
      const btn = [...document.querySelectorAll('button')].filter(x => x.getClientRects().length);
      const prod = btn.filter(x => x.innerText.trim() === 'Produksi').pop(); const lap = btn.filter(x => x.innerText.trim() === 'Laporan').pop();
      const warnaAktif = getComputedStyle(prod).color, warnaMati = getComputedStyle(lap).color;
      prod.style.color = warnaMati; prod.querySelectorAll('*').forEach(e => e.style.color = warnaMati);
      const c = lap.cloneNode(true); c.style.cssText = __baru + 'border-radius:10px;color:' + warnaAktif; c.innerHTML = '<div style="font-size:20px;line-height:1">📸</div><div style="font:700 12px Inter;margin-top:2px">Absen</div>'; lap.parentElement.insertBefore(c, lap);
    });
    await foto(p, b, '1-hp-halaman-absen'); }

  // Admin: Absensi Finger
  const admin = async (tinggi) => { const { b, p } = await buka(tinggi ? { dpr: 2, data: DATA, viewport: { width: 1366, height: tinggi } } : { dpr: 2, data: DATA }); await siap(p); await go(p, 'Absensi Finger'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = document.querySelector('main h2'); if (h) { const tn = [...h.childNodes].find(n => n.nodeType === 3 && /Absensi Finger/.test(n.textContent)); if (tn) { const sp = document.createElement('span'); sp.style.cssText = __baru + 'border-radius:6px;padding:0 4px'; sp.textContent = 'Absensi Finger & Selfie'; tn.replaceWith(' ', sp); } }
      const pen = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Penugasan Shift'); const c = pen.cloneNode(true); c.id = 'tabSetuju';
      c.innerHTML = '⏳ Persetujuan Selfie <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 6px;font-size:11px;margin-left:4px">2</span>'; c.style.cssText = __baru + 'border-radius:6px;color:#b45309'; pen.parentElement.appendChild(c);
      const m = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Absensi Finger');
      if (m) m.insertAdjacentHTML('beforeend', '<span style="' + __baru + 'margin-left:6px;background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font:800 11px Inter">2</span>'); });
    return { b, p }; };

  // 2. Admin: Log Absensi = SEMUA karyawan, finger & selfie jadi satu
  { const { b, p } = await admin(1250);
    await p.evaluate(() => {
      const isi = { 'Karyawan Contoh': ['🖐 Finger', null, '', ''], 'Driver Contoh': ['📸 Selfie', '#dbeafe', '📍 Konveksi Simpati · 20 m', 'hijau'], 'Marketing Contoh': ['📸 Selfie', '#fde68a', '📍 SMA Negeri 3 · 40 m', 'tunggu'], 'Sales Contoh': ['📸 Selfie', '#e9d5ff', '⚠ 3,4 km · tempat belum ada di daftar', 'tunggu2'] };
      Object.entries(isi).forEach(([nama, [src, bg, lok, st]]) => {
        const n = __daun(new RegExp('^' + nama + '$')).find(e => e.closest('tr')); if (!n) return; const tr = n.closest('tr');
        const sel = tr.children[0]; const selfie = src.includes('Selfie');
        sel.insertAdjacentHTML('beforeend', '<div style="margin-top:4px;display:flex;align-items:center;gap:4px;width:max-content;' + __baru + 'border-radius:8px;padding:2px">'
          + (selfie ? '<img src="' + __wajah(bg) + '" style="width:26px;height:32px;border-radius:5px;object-fit:cover">' : '')
          + '<span style="font:700 10.5px Inter;border-radius:999px;padding:1px 7px;' + (selfie ? 'background:#ecfdf5;color:#047857' : 'background:#f1f5f9;color:#475569') + '">' + src + '</span></div>'
          + (lok ? '<div style="font:700 10px Inter;margin-top:3px;color:' + (st === 'hijau' ? '#047857' : st === 'tunggu' ? '#1d4ed8' : '#b45309') + '">' + lok + '</div>' : '')
          + (st.startsWith('tunggu') ? '<div style="font:800 10px Inter;margin-top:2px;color:#b45309">⏳ menunggu persetujuan · belum dihitung</div>' : ''));
        if (st.startsWith('tunggu')) tr.style.background = '#fffbeb';
      });
      document.querySelector('main table').scrollIntoView({ block: 'start' }); scrollBy(0, -90);
    });
    await foto(p, b, '2-admin-log-semua'); }

  // 3. Admin: Persetujuan Selfie dengan nama tempat + peta + simpan ke Daftar Lokasi
  { const { b, p } = await admin();
    await p.evaluate(() => { const t = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Log Absensi'); t.className = t.className.replace('bg-blue-600 text-white', 'text-gray-600');
      const c = document.getElementById('tabSetuju'); c.style.background = '#d97706'; c.style.color = '#fff';
      const tabel = [...document.querySelectorAll('main table')].find(t => t.getClientRects().length); const wadah = tabel.parentElement;
      const peta = '<span style="display:inline-block;margin-top:4px;font:700 11.5px Inter;color:#2563eb">🗺 Lihat di peta</span>';
      const baris = (nama, jam, bg, lokHtml, ket, ekstra) => '<tr style="border-top:1px solid #e5e7eb">'
        + '<td style="padding:10px"><img src="' + __wajah(bg) + '" style="width:54px;height:66px;border-radius:8px;object-fit:cover;display:block"></td>'
        + '<td style="padding:10px"><div style="font:800 14px Inter;color:#0f172a">' + nama + '</div><div style="font:12px Inter;color:#6b7280">Senin, 14 Des 2026</div></td>'
        + '<td style="padding:10px;font:800 14px Inter;color:#047857">Masuk · ' + jam + '</td>'
        + '<td style="padding:10px">' + lokHtml + '<div style="font:11.5px Inter;color:#6b7280;margin-top:3px">' + ket + '</div>' + peta + ekstra + '</td>'
        + '<td style="padding:10px;white-space:nowrap"><span style="display:inline-block;font:800 13px Inter;background:#16a34a;color:#fff;border-radius:8px;padding:8px 14px;margin-right:6px">✓ Setujui</span><span style="display:inline-block;font:800 13px Inter;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:8px;padding:8px 14px">✕ Tolak</span></td></tr>';
      const g = document.createElement('div'); g.style.cssText = __baru + 'border-radius:12px;padding:14px;margin-top:16px;font-family:Inter,sans-serif';
      g.innerHTML = __st.tag + '<div style="font:13px Inter;color:#374151;margin-bottom:10px">Hanya absen selfie <b>di luar konveksi</b> yang masuk sini. Absen di konveksi (dalam 100 m) langsung tercatat. Nama tempat diambil otomatis dari <b>Daftar Lokasi</b> (SIJEK).</div>'
        + '<table style="width:100%;border-collapse:collapse;font-family:Inter,sans-serif"><tr style="text-align:left;font:800 11.5px Inter;color:#6b7280;letter-spacing:.04em"><th style="padding:8px 10px">FOTO</th><th style="padding:8px 10px">KARYAWAN</th><th style="padding:8px 10px">ABSEN</th><th style="padding:8px 10px">LOKASI (OTOMATIS)</th><th style="padding:8px 10px">TINDAKAN</th></tr>'
        + baris('Marketing Contoh', '08.21', '#fde68a', __lok('📍 SMA Negeri 3 · 40 m', 'biru'), '2,1 km dari konveksi · catatan: "kunjungan ke SMA Negeri 3"', '')
        + baris('Sales Contoh', '08.35', '#e9d5ff', __lok('⚠ Tempat belum ada di Daftar Lokasi', 'kuning'), '3,4 km dari konveksi · catatan: "ambil ukuran di Kantor Kecamatan"', ' <span style="display:inline-block;margin:4px 0 0 10px;font:700 11.5px Inter;color:#047857">＋ Simpan ke Daftar Lokasi</span>')
        + '</table><div style="margin-top:12px;font:12px Inter;color:#6b7280">＋ Simpan ke Daftar Lokasi: admin memberi nama titik itu sekali, absen berikutnya di tempat yang sama langsung tampil namanya (juga terpakai di SIJEK).</div>';
      wadah.replaceChild(g, tabel); g.scrollIntoView({ block: 'start' }); scrollBy(0, -200);
    });
    await foto(p, b, '3-admin-persetujuan-lokasi'); }
  console.log('selesai', OUT);
})();
