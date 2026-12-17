// Preview perbandingan ABSEN SELFIE: konsep lama di catatan serah terima ("kamera, GPS, persetujuan admin, masuk Absensi Finger")
// vs konsep 14 Des (langsung masuk, admin bisa menolak). Menampilkan alur PERSETUJUAN ADMIN di layar asli aplikasi.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-absen-selfie-banding'); fs.mkdirSync(OUT, { recursive: true });
const T = new Date(); const tgl = T.getFullYear() + '-' + String(T.getMonth() + 1).padStart(2, '0') + '-' + String(T.getDate()).padStart(2, '0');
const L = (pin, jam, i, source = 'mesin') => ({ id: 'adms' + pin + i, pin: String(pin), tanggal: tgl, jam, waktu_iso: new Date().toISOString(), source, isDeleted: false });
const DATA = {
  employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'], fingerPin: '1' }, { id: 'E2', name: 'Driver Contoh', divisions: ['Driver'], fingerPin: '2' }, { id: 'E3', name: 'Marketing Contoh', divisions: ['Marketing'], fingerPin: '3' }],
  absensiRawLogs: [L(1, '07:55:12', 1), L(1, '16:02:40', 2), L(2, '07:48:03', 3, 'selfie')],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const BANTU = `
window.__wajah = (bg) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect width="120" height="150" fill="' + bg + '"/><circle cx="60" cy="58" r="26" fill="#f1c9a5"/><path d="M34 52c0-18 12-28 26-28s26 10 26 28c-6-10-16-12-26-12s-20 2-26 12z" fill="#3b2a20"/><path d="M14 150c4-30 22-46 46-46s42 16 46 46z" fill="#334155"/><circle cx="51" cy="60" r="2.6" fill="#1f2937"/><circle cx="69" cy="60" r="2.6" fill="#1f2937"/><path d="M52 71q8 6 16 0" stroke="#9a5b3c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>');
window.__daun = (re, akar) => [...(akar || document).querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()));
window.__baru = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';
`;
const siap = async (p) => { await p.addScriptTag({ content: HELP + BANTU }); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); await b.close(); };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, user: { id: 'u3', username: 'budi', name: 'Karyawan Contoh', role: 'Karyawan', linkedEmpId: 'E1' }, data: DATA };

(async () => {
  // A. HP karyawan: sesudah selfie -> menunggu persetujuan admin
  { const { b, p } = await buka(HP); await siap(p);
    await p.evaluate(() => {
      const judul = __daun(/^Pantau Alur Produksi$/)[0]; const blok = judul.parentElement;
      const k = document.createElement('div');
      k.style.cssText = __baru + 'box-sizing:border-box;width:100%;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:16px;margin:0 0 18px;font-family:Inter,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.06)';
      k.innerHTML = __st.tag
        + '<div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.06em">ABSEN HARI INI</div><div style="font-size:15px;font-weight:800;color:#0f172a">Senin, 14 Desember 2026</div></div><div style="font:800 22px Inter;color:#0f172a">08.02</div></div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
        + '<div style="border:1.5px solid #fcd34d;background:#fffbeb;border-radius:12px;padding:10px;display:flex;gap:8px;align-items:center"><img src="' + __wajah('#dbeafe') + '" style="width:38px;height:46px;border-radius:8px;object-fit:cover"><div><div style="font:800 10.5px Inter;color:#92400e">⏳ MENUNGGU</div><div style="font:800 17px Inter;color:#78350f">07.58</div></div></div>'
        + '<div style="background:#f1f5f9;color:#94a3b8;border-radius:12px;padding:14px 8px;text-align:center;font:800 15px Inter">📸 Absen Pulang<div style="font:600 11px Inter;margin-top:2px">mulai 16.00</div></div></div>'
        + '<div style="margin-top:10px;font:12.5px Inter;color:#92400e;background:#fef3c7;border-radius:10px;padding:8px 10px">Foto sudah terkirim. Absen <b>belum dihitung</b> sampai disetujui admin.</div>';
      blok.parentElement.insertBefore(k, blok); scrollTo(0, 0);
      const t = document.createElement('div'); t.style.cssText = 'position:fixed;left:16px;right:16px;bottom:84px;z-index:999;background:#92400e;color:#fff;border-radius:12px;padding:12px 14px;font:700 14px Inter;box-shadow:0 10px 25px rgba(0,0,0,.25)'; t.textContent = '⏳ Absen masuk 07.58 terkirim · menunggu persetujuan admin'; document.body.appendChild(t);
    });
    await foto(p, b, 'A-hp-menunggu'); }

  // B. Admin: tab Persetujuan Selfie
  { const { b, p } = await buka({ dpr: 2, data: DATA }); await siap(p); await go(p, 'Absensi Finger'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const t = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Log Absensi'); t.className = t.className.replace('bg-blue-600 text-white', 'text-gray-600'); });
    await p.evaluate(() => {
      const pen = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Penugasan Shift'); const c = pen.cloneNode(true);
      c.innerHTML = '⏳ Persetujuan Selfie <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 6px;font-size:11px;margin-left:4px">2</span>'; c.style.cssText = __baru + 'border-radius:6px;background:#d97706;color:#fff'; pen.parentElement.appendChild(c);
      const tabel = [...document.querySelectorAll('main table')].find(t => t.getClientRects().length); const wadah = tabel.parentElement;
      const baris = (nama, jenis, jam, bg, lok, ok, ket) => '<tr style="border-top:1px solid #e5e7eb;' + (ok ? '' : 'background:#fffbeb') + '">'
        + '<td style="padding:10px"><img src="' + __wajah(bg) + '" style="width:54px;height:66px;border-radius:8px;object-fit:cover;display:block"></td>'
        + '<td style="padding:10px"><div style="font:800 14px Inter;color:#0f172a">' + nama + '</div><div style="font:12px Inter;color:#6b7280">Senin, 14 Des 2026</div></td>'
        + '<td style="padding:10px;font:800 14px Inter;color:' + (jenis === 'Masuk' ? '#047857' : '#c2410c') + '">' + jenis + ' · ' + jam + '</td>'
        + '<td style="padding:10px"><div style="font:700 12px Inter;color:' + (ok ? '#047857' : '#b45309') + '">' + lok + '</div>' + (ket ? '<div style="font:11.5px Inter;color:#6b7280">' + ket + '</div>' : '') + '</td>'
        + '<td style="padding:10px;white-space:nowrap"><span style="display:inline-block;font:800 13px Inter;background:#16a34a;color:#fff;border-radius:8px;padding:8px 14px;margin-right:6px">✓ Setujui</span><span style="display:inline-block;font:800 13px Inter;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:8px;padding:8px 14px">✕ Tolak</span></td></tr>';
      const g = document.createElement('div'); g.style.cssText = __baru + 'border-radius:12px;padding:14px;margin-top:16px;font-family:Inter,sans-serif';
      g.innerHTML = __st.tag + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px"><div style="font:13px Inter;color:#374151">Absen selfie yang <b>menunggu persetujuan</b>. Baru masuk Log Absensi & gaji setelah <b>✓ Setujui</b>.</div><span style="font:800 12.5px Inter;background:#16a34a;color:#fff;border-radius:8px;padding:7px 12px">✓ Setujui semua yang di lokasi (1)</span></div>'
        + '<table style="width:100%;border-collapse:collapse;font-family:Inter,sans-serif"><tr style="text-align:left;font:800 11.5px Inter;color:#6b7280;letter-spacing:.04em"><th style="padding:8px 10px">FOTO</th><th style="padding:8px 10px">KARYAWAN</th><th style="padding:8px 10px">ABSEN</th><th style="padding:8px 10px">LOKASI</th><th style="padding:8px 10px">TINDAKAN</th></tr>'
        + baris('Karyawan Contoh', 'Masuk', '07.58', '#dbeafe', '📍 Di konveksi · 35 m', true, '')
        + baris('Marketing Contoh', 'Masuk', '08.21', '#fde68a', '⚠ Di luar lokasi · 2,1 km', false, 'Catatan: "kunjungan ke SMA Negeri 3"')
        + '</table><div style="margin-top:12px;font:12px Inter;color:#6b7280">Menu Absensi Finger diberi tanda merah (2) selama masih ada yang menunggu. Dicatat siapa yang menyetujui / menolak.</div>';
      wadah.replaceChild(g, tabel); g.scrollIntoView({ block: 'start' }); scrollBy(0, -200);
      const m = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Absensi Finger');
      if (m) m.insertAdjacentHTML('beforeend', '<span style="' + __baru + 'margin-left:6px;background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font:800 11px Inter">2</span>');
    });
    await foto(p, b, 'B-admin-persetujuan'); }
  console.log('selesai', OUT);
})();
