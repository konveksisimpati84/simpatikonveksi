// Preview konsep ABSEN SELFIE (14 Des): layar asli aplikasi + bagian BARU (garis biru putus-putus).
// HP karyawan: kartu Absen, kamera selfie, berhasil. Admin: Log Absensi (sumber Finger/Selfie), tab Foto Selfie, pengaturan.
// Foto wajah memakai gambar ilustrasi (bukan foto orang sungguhan).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-absen-selfie'); fs.mkdirSync(OUT, { recursive: true });
const T = new Date(); const tgl = T.getFullYear() + '-' + String(T.getMonth() + 1).padStart(2, '0') + '-' + String(T.getDate()).padStart(2, '0');
const L = (pin, jam, i, source = 'mesin') => ({ id: 'adms' + pin + i, pin: String(pin), tanggal: tgl, jam, waktu_iso: new Date().toISOString(), source, isDeleted: false });
const DATA = {
  employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'], fingerPin: '1' }, { id: 'E2', name: 'Driver Contoh', divisions: ['Driver'], fingerPin: '2' }, { id: 'E3', name: 'Marketing Contoh', divisions: ['Marketing'], fingerPin: '3' }],
  absensiRawLogs: [L(1, '07:55:12', 1), L(1, '16:02:40', 2), L(2, '07:48:03', 3, 'selfie'), L(3, '08:21:44', 4, 'selfie')],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const BANTU = `
window.__wajah = (bg) => 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect width="120" height="150" fill="' + bg + '"/><circle cx="60" cy="58" r="26" fill="#f1c9a5"/><path d="M34 52c0-18 12-28 26-28s26 10 26 28c-6-10-16-12-26-12s-20 2-26 12z" fill="#3b2a20"/><path d="M14 150c4-30 22-46 46-46s42 16 46 46z" fill="#334155"/><circle cx="51" cy="60" r="2.6" fill="#1f2937"/><circle cx="69" cy="60" r="2.6" fill="#1f2937"/><path d="M52 71q8 6 16 0" stroke="#9a5b3c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>');
window.__daun = (re, akar) => [...(akar || document).querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()));
window.__baru = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';
`;
const siap = async (p) => { await p.addScriptTag({ content: HELP + BANTU }); };
const foto = async (p, b, nama, tutup = true) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); if (tutup) await b.close(); };
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, user: { id: 'u3', username: 'budi', name: 'Karyawan Contoh', role: 'Karyawan', linkedEmpId: 'E1' }, data: DATA };

// Kartu Absen di HP karyawan (tahap: 'awal' = belum absen, 'masuk' = sudah absen masuk)
const kartuAbsen = (tahap) => `(() => {
  const judul = __daun(/^Pantau Alur Produksi$/)[0]; const blok = judul.parentElement;
  const k = document.createElement('div');
  k.style.cssText = __baru + 'box-sizing:border-box;width:100%;background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:16px;margin:0 0 18px;font-family:Inter,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.06)';
  const sudah = ${tahap === 'masuk'};
  k.innerHTML = __st.tag
    + '<div style="display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.06em">ABSEN HARI INI</div><div style="font-size:15px;font-weight:800;color:#0f172a">Senin, 14 Desember 2026</div></div><div style="font:800 22px Inter;color:#0f172a">' + (sudah ? '08.02' : '07.58') + '</div></div>'
    + '<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><span style="font:700 11.5px Inter;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;border-radius:999px;padding:3px 10px">📍 Di konveksi · 35 m</span><span style="font:700 11.5px Inter;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;padding:3px 10px">Shift 1 · 08.00–16.00</span></div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">'
    + (sudah ? '<div style="border:1.5px solid #a7f3d0;background:#ecfdf5;border-radius:12px;padding:10px;display:flex;gap:8px;align-items:center"><img src="' + __wajah('#dbeafe') + '" style="width:38px;height:46px;border-radius:8px;object-fit:cover"><div><div style="font:800 11px Inter;color:#047857">✅ MASUK</div><div style="font:800 17px Inter;color:#065f46">07.58</div></div></div>'
             : '<div style="background:#16a34a;color:#fff;border-radius:12px;padding:14px 8px;text-align:center;font:800 15px Inter">📸 Absen Masuk</div>')
    + '<div style="background:#f1f5f9;color:#94a3b8;border-radius:12px;padding:14px 8px;text-align:center;font:800 15px Inter">📸 Absen Pulang' + (sudah ? '<div style="font:600 11px Inter;margin-top:2px">mulai 16.00</div>' : '') + '</div></div>'
    + '<div style="margin-top:10px;font:12px Inter;color:#64748b">' + (sudah ? 'Absen pulang bisa mulai pukul 16.00.' : 'Ketuk tombol hijau, lalu ambil foto wajah. Foto hanya dari kamera langsung.') + '</div>';
  blok.parentElement.insertBefore(k, blok);
  // Menu bawah: tambah "Absen"
  const lap = [...document.querySelectorAll('button')].filter(x => x.innerText.trim() === 'Laporan' && x.getClientRects().length).pop();
  if (lap) { const c = lap.cloneNode(true); c.style.cssText = __baru + 'color:#16a34a'; c.innerHTML = '<div style="font-size:20px;line-height:1">📸</div><div style="font:700 12px Inter;margin-top:2px">Absen</div>'; lap.parentElement.insertBefore(c, lap); }
  scrollTo(0, 0);
})()`;

(async () => {
  // 1. HP karyawan: kartu absen
  { const { b, p } = await buka(HP); await siap(p); await p.evaluate(kartuAbsen('awal')); await foto(p, b, '1-hp-kartu-absen'); }

  // 2. HP: layar kamera selfie
  { const { b, p } = await buka(HP); await siap(p);
    await p.evaluate(() => {
      const o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:999;background:#0b1220;font-family:Inter,sans-serif;color:#fff;display:flex;flex-direction:column';
      o.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 18px"><span style="font-size:22px">✕</span><div style="text-align:center"><div style="font:800 16px Inter">Absen Masuk</div><div style="font:12px Inter;color:#cbd5e1">Karyawan Contoh · Senin, 14 Des 2026</div></div><span style="width:22px"></span></div>'
        + '<div style="flex:1;position:relative;margin:0 14px;border-radius:22px;overflow:hidden;background:url(\'' + __wajah('#9ca3af') + '\') center/cover">'
        + '<div style="position:absolute;inset:0;background:radial-gradient(ellipse 34% 30% at 50% 40%,transparent 98%,rgba(11,18,32,.55) 100%)"></div>'
        + '<div style="position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:68%;height:60%;border:3px dashed #4ade80;border-radius:50%"></div>'
        + '<div style="position:absolute;top:12px;left:12px;right:12px;text-align:center;font:700 13px Inter;background:rgba(0,0,0,.45);border-radius:10px;padding:7px">Posisikan wajah di dalam garis hijau</div>'
        + '<div style="position:absolute;left:12px;bottom:12px;background:rgba(0,0,0,.55);border-radius:10px;padding:8px 10px;font:12px Inter;line-height:1.5"><b style="font-size:15px">07.58 WIB</b> · jam dari server<br>📍 Konveksi Simpati · 35 m ✅</div></div>'
        + '<div style="padding:18px;display:flex;align-items:center;justify-content:center;gap:28px"><span style="font:12px Inter;color:#94a3b8;width:80px;text-align:right">Kamera depan</span><div style="width:74px;height:74px;border-radius:50%;border:5px solid #fff;background:#16a34a"></div><span style="font:12px Inter;color:#94a3b8;width:80px">Tidak bisa dari galeri</span></div>';
      o.style.outline = '3px dashed #3b82f6'; o.style.outlineOffset = '-3px';
      document.body.appendChild(o);
    });
    await foto(p, b, '2-hp-kamera-selfie'); }

  // 3. HP: sesudah absen masuk
  { const { b, p } = await buka(HP); await siap(p); await p.evaluate(kartuAbsen('masuk'));
    await p.evaluate(() => { const t = document.createElement('div'); t.style.cssText = 'position:fixed;left:16px;right:16px;bottom:84px;z-index:999;background:#065f46;color:#fff;border-radius:12px;padding:12px 14px;font:700 14px Inter;box-shadow:0 10px 25px rgba(0,0,0,.25)'; t.textContent = '✅ Absen masuk tercatat 07.58 · foto tersimpan'; document.body.appendChild(t); });
    await foto(p, b, '3-hp-sudah-absen'); }

  // 4. Admin: Log Absensi dengan sumber Finger / Selfie + tab Foto Selfie
  const admin = async () => { const { b, p } = await buka({ dpr: 2, data: DATA }); await siap(p); await go(p, 'Absensi Finger'); await p.waitForTimeout(1500); return { b, p }; };
  const tabSelfie = (aktif) => `(() => { const pen = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Penugasan Shift'); const c = pen.cloneNode(true); c.textContent = '📸 Foto Selfie (2)';
      c.className = pen.className; c.style.cssText = __baru + 'border-radius:6px;' + (${aktif} ? 'background:#16a34a;color:#fff' : 'color:#047857'); pen.parentElement.appendChild(c);
      const h = document.querySelector('main h2'); if (h) { const tn = [...h.childNodes].find(n => n.nodeType === 3 && /Absensi Finger/.test(n.textContent)); if (tn) { const sp = document.createElement('span'); sp.style.cssText = __baru + 'border-radius:6px;padding:0 4px'; sp.textContent = 'Absensi Finger & Selfie'; tn.replaceWith(' ', sp); } }
      return c; })()`;
  { const { b, p } = await admin();
    await p.evaluate(tabSelfie(false));
    await p.evaluate(() => {
      const isi = { 'Karyawan Contoh': ['🖐 Finger', null, ''], 'Driver Contoh': ['📸 Selfie', '#dbeafe', '📍 Di konveksi · 20 m'], 'Marketing Contoh': ['📸 Selfie', '#fde68a', '⚠ Di luar lokasi · 2,1 km'] };
      Object.entries(isi).forEach(([nama, [src, bg, lok]]) => {
        const n = __daun(new RegExp('^' + nama + '$')).find(e => e.closest('tr')); const tr = n.closest('tr');
        const sel = tr.children[2]; const selfie = src.includes('Selfie');
        sel.insertAdjacentHTML('beforeend', '<div style="margin-top:4px;display:flex;align-items:center;justify-content:center;gap:4px;' + __baru + 'border-radius:8px;padding:2px">'
          + (selfie ? '<img src="' + __wajah(bg) + '" style="width:26px;height:32px;border-radius:5px;object-fit:cover">' : '')
          + '<span style="font:700 10.5px Inter;border-radius:999px;padding:1px 7px;' + (selfie ? 'background:#ecfdf5;color:#047857' : 'background:#f1f5f9;color:#475569') + '">' + src + '</span></div>'
          + (lok ? '<div style="font:700 10px Inter;margin-top:3px;color:' + (lok.startsWith('⚠') ? '#b45309' : '#047857') + '">' + lok + '</div>' : ''));
      });
      document.querySelector('main table').scrollIntoView({ block: 'center' });
    });
    await foto(p, b, '4-admin-log-absensi'); }

  // 5. Admin: tab Foto Selfie (cek foto per hari)
  { const { b, p } = await admin();
    await p.evaluate(() => { const t = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Log Absensi'); t.className = t.className.replace('bg-blue-600 text-white', 'text-gray-600'); });
    await p.evaluate(tabSelfie(true));
    await p.evaluate(() => {
      const tabel = [...document.querySelectorAll('main table')].find(t => t.getClientRects().length); const wadah = tabel.parentElement;
      const kartu = (nama, jenis, jam, bg, lok, ok, ket) => '<div style="border:1px solid ' + (ok ? '#e5e7eb' : '#fcd34d') + ';background:' + (ok ? '#fff' : '#fffbeb') + ';border-radius:12px;overflow:hidden;font-family:Inter,sans-serif">'
        + '<img src="' + __wajah(bg) + '" style="width:100%;height:170px;object-fit:cover;display:block">'
        + '<div style="padding:10px 12px"><div style="font:800 14px Inter;color:#0f172a">' + nama + '</div><div style="font:700 12px Inter;color:' + (jenis === 'Masuk' ? '#047857' : '#c2410c') + '">' + jenis + ' · ' + jam + '</div>'
        + '<div style="font:700 11.5px Inter;margin-top:4px;color:' + (ok ? '#047857' : '#b45309') + '">' + lok + '</div>' + (ket ? '<div style="font:11px Inter;color:#6b7280;margin-top:2px">' + ket + '</div>' : '')
        + '<div style="display:flex;gap:6px;margin-top:8px"><span style="flex:1;text-align:center;font:700 12px Inter;border:1px solid #a7f3d0;background:#ecfdf5;color:#047857;border-radius:8px;padding:6px">✓ Sesuai</span><span style="flex:1;text-align:center;font:700 12px Inter;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:8px;padding:6px">✕ Tolak</span></div></div></div>';
      const g = document.createElement('div'); g.style.cssText = __baru + 'border-radius:12px;padding:14px;font-family:Inter,sans-serif';
      g.innerHTML = __st.tag + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px"><div style="font:13px Inter;color:#374151">Foto selfie tanggal ini. Periksa wajahnya; <b>Tolak</b> = absen tidak dihitung (dicatat siapa yang menolak).</div><div style="display:flex;gap:6px"><span style="font:700 12px Inter;border:1px solid #d1d5db;border-radius:999px;padding:4px 12px">Semua (2)</span><span style="font:700 12px Inter;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:999px;padding:4px 12px">⚠ Perlu dicek (1)</span></div></div>'
        + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">'
        + kartu('Driver Contoh', 'Masuk', '07.48', '#dbeafe', '📍 Di konveksi · 20 m', true, '')
        + kartu('Marketing Contoh', 'Masuk', '08.21', '#fde68a', '⚠ Di luar lokasi · 2,1 km', false, 'Catatan: "kunjungan ke SMA Negeri 3"')
        + '</div><div style="margin-top:12px;font:12px Inter;color:#6b7280">Foto disimpan kecil (±30 KB) dan otomatis dihapus setelah 60 hari; jam absen tetap tersimpan selamanya.</div>';
      wadah.replaceChild(g, tabel);
      g.scrollIntoView({ block: 'start' }); scrollBy(0, -200);
    });
    await foto(p, b, '5-admin-foto-selfie'); }

  // 6. Admin: pengaturan cara absen per karyawan + lokasi
  { const { b, p } = await admin(); await p.getByText('Penugasan Shift', { exact: true }).click(); await p.waitForTimeout(600);
    await p.evaluate(() => {
      const cara = { 'Karyawan Contoh': 'Finger', 'Driver Contoh': 'Selfie', 'Marketing Contoh': 'Finger + Selfie' };
      Object.entries(cara).forEach(([nama, pilih]) => {
        const n = __daun(new RegExp('^' + nama + '$'))[0]; const kotak = n.parentElement.parentElement;
        const opsi = ['Finger', 'Selfie', 'Finger + Selfie'].map(o => '<span style="font:700 11.5px Inter;border-radius:999px;padding:4px 10px;border:1px solid ' + (o === pilih ? '#16a34a;background:#16a34a;color:#fff' : '#d1d5db;background:#fff;color:#374151') + '">' + (o === 'Finger' ? '🖐 ' : o === 'Selfie' ? '📸 ' : '🖐📸 ') + o + '</span>').join('');
        kotak.insertAdjacentHTML('beforeend', '<div style="flex-basis:100%;display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;padding:6px;border-radius:10px;' + __baru + '"><span style="font:700 12px Inter;color:#374151">Cara absen:</span>' + opsi + '</div>');
        kotak.style.flexWrap = 'wrap';
      });
      const pertama = __daun(/^Karyawan Contoh$/)[0].parentElement.parentElement;
      const set = document.createElement('div'); set.style.cssText = __baru + 'border-radius:12px;background:#f8fafc;border:1px solid #e5e7eb;padding:14px 16px;margin:0 0 14px;font-family:Inter,sans-serif';
      set.innerHTML = __st.tag + '<div style="font:800 14px Inter;color:#0f172a;margin-bottom:8px">📸 Pengaturan absen selfie</div><div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px">'
        + '<div><div style="' + __st.lbl + '">📍 Titik lokasi konveksi</div><div style="' + __st.inp + '">-7.2504, 112.7688 <span style="color:#2563eb;font-weight:700"> · Ambil dari lokasi saya</span></div></div>'
        + '<div><div style="' + __st.lbl + '">Jarak boleh absen</div><div style="' + __st.inp + '">100 meter</div></div>'
        + '<div><div style="' + __st.lbl + '">Simpan foto</div><div style="' + __st.inp + '">60 hari</div></div></div>'
        + '<div style="font:12px Inter;color:#6b7280;margin-top:8px">Di luar jarak tetap boleh absen (untuk Marketing / Driver di jalan) tetapi ditandai ⚠ dan wajib isi catatan.</div>';
      pertama.parentElement.insertBefore(set, pertama);
      set.scrollIntoView({ block: 'start' }); scrollBy(0, -160);
    });
    await foto(p, b, '6-admin-pengaturan'); }
  console.log('selesai', OUT);
})();
