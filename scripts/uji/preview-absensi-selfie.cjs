// Preview (23 Des): USULAN Absensi Selfie — link pribadi karyawan di HP + tab "📸 Selfie" di menu Absensi Finger.
// Layar admin = aplikasi asli (index.html) dengan data contoh, bagian baru ditempel. Kode aplikasi tidak diubah.
// Hasil: scripts/uji/hasil/preview-absensi-selfie/
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'preview-absensi-selfie'); fs.mkdirSync(OUT, { recursive: true });
const TGL = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const HARI = new Date(TGL + 'T00:00:00Z').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const emp = (id, name, fingerPin, d) => ({ id, name, fingerPin, divisions: [d], salaryType: 'Harian', salaryTypes: ['Harian'] });
const DATA = {
  employees: [emp('E1', 'Budi (contoh)', '101', 'Jahit'), emp('E2', 'Sari (contoh)', '102', 'Finishing'), emp('E3', 'Joko (contoh)', '103', 'Potong'), emp('E4', 'Dewi (contoh)', '104', 'Finishing')],
  absensiRawLogs: [['101', '06:52'], ['102', '06:58']].map(([pin, jam], i) => ({ id: 'L' + i, pin, tanggal: TGL, jam })),
};
// Wajah contoh (gambar ilustrasi, bukan orang sungguhan)
const wajah = (baju, latar, jilbab) => `<svg viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block"><rect width="300" height="380" fill="${latar}"/><rect y="60" width="300" height="8" fill="#0002"/><rect x="24" y="90" width="60" height="90" rx="4" fill="#fff5"/><rect x="222" y="90" width="54" height="120" rx="4" fill="#fff4"/><path d="M30 380c0-80 50-112 120-112s120 32 120 112z" fill="${baju}"/>${jilbab ? `<path d="M150 82c-62 0-84 48-80 108 3 50 20 100 80 104 60-4 77-54 80-104 4-60-18-108-80-108z" fill="${jilbab}"/>` : '<rect x="128" y="232" width="44" height="54" rx="18" fill="#d99c74"/>'}<ellipse cx="150" cy="184" rx="54" ry="68" fill="#e8b08a"/>${jilbab ? '' : '<path d="M92 176c-6-60 24-84 58-84s64 24 58 84c-8-34-24-46-58-46s-50 12-58 46z" fill="#2b2320"/>'}<circle cx="130" cy="182" r="5" fill="#2b2320"/><circle cx="170" cy="182" r="5" fill="#2b2320"/><path d="M120 168q10-7 20 0M160 168q10-7 20 0" stroke="#2b2320" stroke-width="3" fill="none"/><path d="M132 216q18 14 36 0" stroke="#9a4b3c" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
const F = { sari: wajah('#0f766e', '#cbd5e1', '#7c3aed'), joko: wajah('#1d4ed8', '#d6d3d1'), dewi: wajah('#be185d', '#bbf7d0', '#334155') };

const layar = (isi, bg = '#f1f5f9') => `<div class="hp" style="background:${bg}">${isi}</div>`;
const kepala = `<div class="kep"><div class="logo">S</div><div><b>SIMPATI KONVEKSI</b><small>Absensi Selfie</small></div></div>`;
const riwayat = (m, p) => `<div class="kartu"><div class="jd">Absen hari ini</div><div class="dua"><div class="jam ${m ? 'ok' : ''}"><small>MASUK</small><b>${m || '—'}</b></div><div class="jam"><small>PULANG</small><b>${p || '—'}</b></div></div></div>`;
const HP = [
  ['1. Buka link pribadi', 'Karyawan membuka link dari WA. Tidak perlu login atau kata sandi.', layar(`${kepala}<div class="isi"><div class="kartu tengah"><div class="ava">${F.sari}</div><div class="nama">Sari (contoh)</div><div class="ab">${HARI}</div><div class="jb">06:57</div></div>${riwayat()}<div class="btn hijau">📸 Absen MASUK</div><div class="btn pucat">Absen PULANG</div><div class="kecil">Bukan Sari? Jangan dilanjutkan, hubungi admin.</div></div>`)],
  ['2. Ambil selfie', 'Kamera depan langsung terbuka. Tidak ada pilihan ambil foto dari galeri.', layar(`<div class="kam">${F.sari}<div class="oval"></div><div class="atas"><b>Absen MASUK</b><span>Wajah di dalam lingkaran</span></div><div class="gps">📍 Lokasi terbaca · ketelitian ±12 m</div><div class="bawah"><span>Batal</span><i></i><span style="opacity:0">Batal</span></div></div>`, '#000')],
  ['3. Berhasil', 'Jam diambil dari server, bukan dari jam HP. Jadi mengubah jam HP tidak berpengaruh.', layar(`${kepala}<div class="isi"><div class="kartu tengah"><div class="cek">✓</div><div class="nama">Absen MASUK terkirim</div><div class="jb">06:58</div><div class="ab">📍 ±40 m dari konveksi</div><div class="tunggu">⏳ Menunggu dicek admin</div></div>${riwayat('06:58')}<div class="kecil">Jangan lupa buka link ini lagi saat pulang.</div></div>`)],
  ['4. Kalau gagal', 'Pesan dibuat jelas, dengan tombol coba lagi. Absen tidak dianggap masuk sebelum terkirim.', layar(`${kepala}<div class="isi"><div class="kartu tengah"><div class="cek mer">!</div><div class="nama">Kamera belum diizinkan</div><div class="ab" style="text-align:left;margin-top:10px">1. Ketuk ikon di samping alamat web<br>2. Pilih <b>Izin</b> → <b>Kamera</b> → <b>Izinkan</b><br>3. Ketuk Coba lagi</div></div><div class="btn hijau">↻ Coba lagi</div><div class="kartu"><div class="jd">Pesan lain</div><div class="ab" style="text-align:left">📶 <b>Tidak ada sinyal:</b> "Belum terkirim. Coba lagi."<br><br>📍 <b>GPS mati:</b> tetap bisa absen, tapi admin melihat tanda "tanpa lokasi".</div></div></div>`)],
];

const klikMenu = (t) => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === t).click();
const TEMPEL = ({ mode, F }) => {
  const biru = 'outline:2.5px dashed #2563eb;outline-offset:3px;';
  const tag = '<span style="background:#2563eb;color:#fff;font-size:10px;font-weight:800;padding:1px 6px;border-radius:5px;margin-left:6px">BARU</span>';
  const tabs = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Log Absensi').parentElement;
  const mati = tabs.children[1].className, nyala = tabs.children[0].className;
  const t = tabs.children[1].cloneNode(true); t.innerHTML = '📸 Selfie <b style="background:#dc2626;color:#fff;border-radius:99px;padding:0 6px;font-size:11px">2</b>' + (mode === 'log' ? tag : ''); t.setAttribute('style', biru);
  tabs.insertBefore(t, tabs.children[1]);
  if (mode === 'log') {
    const tr = [...document.querySelectorAll('tbody tr')].find(r => /Sari/.test(r.innerText));
    const d = document.createElement('div'); d.setAttribute('style', biru + 'display:inline-block;margin-top:5px;font-size:10px;font-weight:800;color:#6d28d9;background:#ede9fe;border-radius:6px;padding:1px 6px'); d.textContent = '📸 selfie';
    const td = tr.children[2]; td.appendChild(document.createElement('br')); td.appendChild(d); return;
  }
  tabs.children[0].className = mati; t.className = nyala;
  const isi = tabs.nextElementSibling;
  const orang = (f, n, div, jam, jarak, warna, st) => `<div style="border:1px solid ${warna === 'm' ? '#fca5a5' : '#e5e7eb'};border-radius:12px;padding:12px;display:flex;gap:12px;background:${warna === 'm' ? '#fef2f2' : '#fff'}"><div style="width:104px;height:132px;border-radius:10px;overflow:hidden;flex:none">${f}</div><div style="flex:1;min-width:0"><b style="font-size:15px">${n}</b><div style="font-size:12px;color:#6b7280">${div}</div><div style="font-size:14px;margin-top:6px">Masuk <b style="font-size:19px;color:#15803d">${jam}</b></div><div style="font-size:12.5px;font-weight:700;margin-top:3px;color:${warna === 'm' ? '#b91c1c' : '#15803d'}">${jarak}</div><div style="font-size:12px;color:#2563eb;font-weight:700;margin:2px 0 9px">Lihat di peta</div>${st || '<span style="background:#16a34a;color:#fff;font-weight:700;font-size:13px;padding:6px 13px;border-radius:8px">✓ Setujui</span> <span style="border:1px solid #fca5a5;color:#b91c1c;font-weight:700;font-size:13px;padding:5px 12px;border-radius:8px;background:#fff">Tolak</span>'}</div></div>`;
  const link = (n, div, on, k) => `<tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 10px"><b>${n}</b> <span style="color:#6b7280;font-size:12px">${div}</span></td><td style="padding:9px 10px"><span style="font-size:12px;font-weight:700;border-radius:99px;padding:2px 10px;background:${on ? '#dcfce7' : '#f3f4f6'};color:${on ? '#15803d' : '#6b7280'}">${on ? 'Aktif' : 'Pakai finger saja'}</span></td><td style="padding:9px 10px;text-align:right;font-size:12.5px;font-weight:700;color:#2563eb">${on ? 'Kirim link ke WA &nbsp;·&nbsp; Salin &nbsp;·&nbsp; Ganti link &nbsp;·&nbsp; <span style="color:#b91c1c">Matikan</span>' : 'Aktifkan selfie'}</td></tr>`;
  isi.innerHTML = `<div style="${biru}border-radius:12px;padding:14px;color:#1f2937"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div><b style="font-size:16px">Perlu dicek (2)</b>${tag}<div style="font-size:12.5px;color:#6b7280">Setelah disetujui, jamnya masuk ke Log Absensi, Rekap Bulanan dan gaji harian.</div></div><span style="background:#2563eb;color:#fff;font-weight:700;font-size:13px;padding:8px 14px;border-radius:8px">✓ Setujui semua yang dekat konveksi (1)</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${orang(F.joko, 'Joko (contoh)', 'Potong', '07:04', '📍 ±25 m dari konveksi', 'h')}${orang(F.dewi, 'Dewi (contoh)', 'Finishing', '07:11', '⚠ ±8,4 km dari konveksi', 'm')}</div><div style="margin:20px 0 6px"><b style="font-size:16px">Link absensi karyawan</b><div style="font-size:12.5px;color:#6b7280">Hanya karyawan yang diaktifkan bisa absen selfie. "Ganti link" membuat link lama tidak berlaku.</div></div><table style="width:100%;font-size:14px;border-collapse:collapse">${link('Sari (contoh)', 'Finishing', 1)}${link('Joko (contoh)', 'Potong', 1)}${link('Dewi (contoh)', 'Finishing', 1)}${link('Budi (contoh)', 'Jahit', 0)}</table></div>`;
};

(async () => {
  const errs = [];
  for (const mode of ['selfie', 'log']) {
    const r = await buka({ data: DATA, viewport: { width: 1280, height: 1000 }, dpr: 2 }); const p = r.p;
    await p.evaluate(klikMenu, 'Absensi Finger'); await p.waitForTimeout(2500);
    await p.evaluate(TEMPEL, { mode, F }); await p.waitForTimeout(300);
    const kartu = await p.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Log Absensi').parentElement.parentElement);
    await kartu.asElement().screenshot({ path: path.join(OUT, `admin-${mode}.png`) });
    errs.push(...r.errs); await r.b.close();
  }
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>[SIMPATI] Preview Absensi Selfie</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,"Segoe UI",Roboto,sans-serif;background:#fff;color:#0f172a;line-height:1.45}.w{max-width:1240px;margin:0 auto;padding:26px 20px}
h1{font-size:27px;margin:0 0 4px}h2{font-size:20px;margin:34px 0 4px}p{margin:0 0 14px;color:#475569;font-size:15px}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:22px}.g h3{margin:0 0 2px;font-size:16px}.g p{font-size:13.5px;min-height:58px;margin-bottom:8px}
.hp{height:560px;border:7px solid #0f172a;border-radius:30px;overflow:hidden;position:relative;max-width:300px}.kep{background:#1d4ed8;color:#fff;padding:14px;display:flex;gap:10px;align-items:center;font-size:14px}.kep small{display:block;opacity:.85}.logo{width:32px;height:32px;border-radius:8px;background:#fff;color:#1d4ed8;font-weight:900;display:grid;place-items:center}
.isi{padding:12px}.kartu{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:10px}.tengah{text-align:center}.ava{width:66px;height:66px;border-radius:50%;overflow:hidden;margin:0 auto 6px}.nama{font-weight:800;font-size:17px}.ab{font-size:13px;color:#475569}.jb{font-size:34px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums}
.jd{font-size:12.5px;font-weight:700;color:#475569;margin-bottom:6px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:8px}.jam{background:#f1f5f9;border-radius:10px;padding:6px;text-align:center}.jam small{display:block;font-size:11px;color:#475569;font-weight:700}.jam b{font-size:18px}.jam.ok{background:#dcfce7;color:#166534}
.btn{border-radius:12px;padding:13px;text-align:center;font-weight:800;margin-bottom:9px}.hijau{background:#15803d;color:#fff}.pucat{background:#e2e8f0;color:#475569}.kecil{font-size:12px;color:#475569;text-align:center}
.kam{position:absolute;inset:0;color:#fff}.oval{position:absolute;left:50%;top:47%;width:186px;height:250px;transform:translate(-50%,-50%);border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 600px #0008}.atas{position:absolute;top:16px;left:0;right:0;text-align:center;font-size:17px}.atas span{display:block;font-size:13px}.gps{position:absolute;bottom:104px;left:0;right:0;text-align:center;font-size:12.5px;font-weight:700}.bawah{position:absolute;bottom:22px;left:22px;right:22px;display:flex;justify-content:space-between;align-items:center;font-size:14px}.bawah i{width:64px;height:64px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #000,0 0 0 7px #fff}
.cek{width:54px;height:54px;border-radius:50%;background:#15803d;color:#fff;font-size:30px;font-weight:800;display:grid;place-items:center;margin:2px auto 8px}.mer{background:#b91c1c}.tunggu{display:inline-block;background:#fef3c7;color:#92400e;font-size:12.5px;font-weight:700;border-radius:8px;padding:4px 10px;margin-top:8px}
.a{width:100%;border:1px solid #cbd5e1;border-radius:12px;display:block}table.t{width:100%;border-collapse:collapse;font-size:15px}.t td,.t th{border-top:1px solid #e2e8f0;padding:10px 8px;text-align:left;vertical-align:top}.t th{border:0;color:#475569;font-size:13px}ul{margin:6px 0;padding-left:20px;font-size:15px}li{margin:6px 0}
</style></head><body><div class="w"><h1>[SIMPATI] Preview Absensi Selfie</h1><p>Gambar usulan saja. Aplikasi belum diubah. Nama, wajah dan jam adalah contoh.</p>
<h2>Di HP karyawan</h2><p>Khusus karyawan yang tidak bisa finger.</p><div class="g">${HP.map(([j, k, h]) => `<div><h3>${j}</h3><p>${k}</p>${h}</div>`).join('')}</div>
<h2>Di aplikasi admin: tab Selfie</h2><p>Menu Absensi Finger mendapat satu tab baru. Garis biru putus-putus adalah bagian baru.</p><img class="a" src="${img('admin-selfie.png')}" alt="Tab Selfie di menu Absensi Finger">
<h2>Sesudah disetujui</h2><p>Jamnya tampil di Log Absensi bersama absen finger, dengan tanda "selfie". Contoh: Sari.</p><img class="a" src="${img('admin-log.png')}" alt="Log Absensi dengan tanda selfie">
<h2>Yang perlu diputuskan</h2><table class="t"><tr><th>Pertanyaan</th><th>Saran</th><th>Alasan</th></tr>
<tr><td>Untuk siapa?</td><td><b>Hanya yang tidak bisa finger</b></td><td>Finger lebih sulit dicurangi dan tidak perlu dicek satu per satu.</td></tr>
<tr><td>Wajib di area konveksi?</td><td><b>Tidak, lokasi dicatat saja</b></td><td>GPS HP bisa meleset. Yang jauh diberi tanda merah, admin yang memutuskan.</td></tr>
<tr><td>Kapan dihitung di gaji?</td><td><b>Sesudah disetujui admin</b></td><td>Absen yang keliru tidak ikut terhitung di gaji.</td></tr>
<tr><td>Foto disimpan berapa lama?</td><td><b>3 bulan, lalu dihapus otomatis</b></td><td>Jam absennya tetap tersimpan. Perkiraan untuk 5 karyawan: ±10 MB foto per bulan.</td></tr></table>
<h2>Batasnya</h2><ul><li>Link bisa diteruskan ke orang lain, dan lokasi GPS bisa dipalsukan. Karena itu wajah tetap perlu dilihat admin.</li><li>Foto wajah dan lokasi adalah data pribadi. Pengaman database (RLS) saat ini masih mati, jadi sebaiknya dibereskan sebelum fitur ini dipakai.</li><li>Perlu satu kali penyiapan tempat foto di Supabase, seperti waktu Katalog.</li></ul></div></body></html>`;
  fs.writeFileSync(path.join(OUT, 'preview.html'), html);
  const { chromium } = require('playwright'); const b = await chromium.launch();
  for (const [n, w, d] of [['preview', 1280, 2], ['cek-hp', 390, 1]]) { const q = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: d }); await q.setContent(html); await q.waitForTimeout(400); if (n === 'cek-hp') console.log('lebar HP', await q.evaluate(() => document.documentElement.scrollWidth)); await q.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 85, fullPage: true }); }
  await b.close(); console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
