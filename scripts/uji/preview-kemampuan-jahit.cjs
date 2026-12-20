// Preview (20 Des): Laporan Kinerja › tab baru "🧵 Kemampuan Karyawan" — berapa pcs tiap karyawan menjahit
// celana / jas almamater / kaos / dll per hari, minggu, bulan + perkiraan kecepatan (pcs/hari).
// Aplikasi & kode TIDAK diubah: tampilan usulan ditempel ke layar aplikasi asli dengan data contoh (garis biru + BARU).
// Angka dihitung dari data setoran contoh di bawah dengan aturan yang sama seperti usulan.
// Hasil: scripts/uji/hasil/preview-kemampuan-jahit/
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-kemampuan-jahit'); fs.mkdirSync(OUT, { recursive: true });

// ===== Data contoh: hari kerja 1–19 Des 2026 (Minggu libur) =====
const HARI = []; for (let d = 1; d <= 19; d++) { const t = new Date(Date.UTC(2026, 11, d)); if (t.getUTCDay() !== 0) HARI.push(`2026-12-${String(d).padStart(2, '0')}`); }
const JENIS = ['Celana', 'Jas Almamater', 'Kaos', 'Kemeja PDH', 'Jaket', 'Rompi'];
const WARNA = { 'Celana': '#2563eb', 'Jas Almamater': '#9f1239', 'Kaos': '#ea580c', 'Kemeja PDH': '#0d9488', 'Jaket': '#7c3aed', 'Rompi': '#65a30d' };
const ORDER = { 'Celana': ['ORD-501', 'Celana Bahan Abu'], 'Jas Almamater': ['ORD-502', 'Jas Almamater Maroon'], 'Kaos': ['ORD-503', 'Kaos Olahraga'], 'Kemeja PDH': ['ORD-504', 'Kemeja PDH Lengan Panjang'], 'Jaket': ['ORD-505', 'Jaket Hoodie'], 'Rompi': ['ORD-506', 'Rompi Kerja'] };
// [jenis, pcs per hari, lama hari] berurutan; hari kerja yang tidak terpakai = tidak hadir
const RENCANA = {
  Andi: [['Celana', 30, 3], ['Jas Almamater', 8, 2], ['Celana', 31, 4], ['Celana', 29, 3], ['Jas Almamater', 9, 3]],
  Budi: [['Kaos', 45, 3], ['Kaos', 47, 3], ['Celana', 25, 2], ['Kaos', 44, 4], ['Celana', 26, 3]],
  Citra: [['Jas Almamater', 10, 4], ['Kemeja PDH', 20, 3], ['Jas Almamater', 11, 4], ['Kemeja PDH', 21, 3]],
  Dewi: [['Kemeja PDH', 22, 3], ['Kaos', 40, 3], ['Kemeja PDH', 23, 4], ['Kaos', 41, 3], ['Kemeja PDH', 22, 3]],
  Eko: [['Jaket', 12, 4], ['Celana', 28, 3], ['Jaket', 13, 4], ['Celana', 27, 3]],
  Fajar: [['Kaos', 50, 4], ['Rompi', 18, 3], ['Kaos', 52, 4], ['Rompi', 19, 3], ['Kaos', 49, 2]],
};
const LOG = []; const HADIR = {};
Object.entries(RENCANA).forEach(([nama, rencana]) => {
  let i = 0; HADIR[nama] = [];
  rencana.forEach(([jenis, laju, lama]) => {
    const hari = HARI.slice(i, i + lama); i += lama; HADIR[nama].push(...hari);
    LOG.push({ nama, jenis, ambil: hari[0], setor: hari[hari.length - 1], hari: hari.length, pcs: laju * hari.length, order: ORDER[jenis][0], produk: ORDER[jenis][1] });
  });
});
// Aturan usulan: dihitung menurut TANGGAL SETOR di periode; ≈ pcs/hari = pcs ÷ hari pengerjaan (ambil s/d setor, hari kerja)
const hitung = (dari, sampai) => {
  const baris = Object.keys(RENCANA).map(nama => {
    const logs = LOG.filter(l => l.nama === nama && l.setor >= dari && l.setor <= sampai);
    const per = {}; JENIS.forEach(j => { const ls = logs.filter(l => l.jenis === j); per[j] = { pcs: ls.reduce((s, l) => s + l.pcs, 0), hari: ls.reduce((s, l) => s + l.hari, 0) }; });
    const total = logs.reduce((s, l) => s + l.pcs, 0); const hadir = HADIR[nama].filter(h => h >= dari && h <= sampai).length;
    return { nama, per, total, hadir, rata: hadir ? Math.round(total / hadir) : 0, logs };
  }).sort((a, b) => b.total - a.total);
  const juara = {}; JENIS.forEach(j => { let best = null; baris.forEach(b => { const x = b.per[j]; if (x.hari >= 2) { const v = x.pcs / x.hari; if (!best || v > best.v) best = { nama: b.nama, v: Math.round(v) }; } }); juara[j] = best; });
  const totJ = {}; JENIS.forEach(j => { totJ[j] = baris.reduce((s, b) => s + b.per[j].pcs, 0); });
  return { baris, juara, totJ, total: baris.reduce((s, b) => s + b.total, 0) };
};
const BULAN = hitung('2026-12-01', '2026-12-19'), MINGGU = hitung('2026-12-14', '2026-12-19');
const n = (x) => Number(x).toLocaleString('id-ID');
const tg = (d) => `${+d.slice(8)} Des`;
console.log('Bulan:', BULAN.total, 'pcs | Minggu:', MINGGU.total, 'pcs | juara:', JSON.stringify(BULAN.juara));

// ===== Potongan tampilan =====
const chip = (t, on) => `<span style="display:inline-block;border-radius:999px;padding:6px 13px;font-size:12.5px;font-weight:800;${on ? 'background:#1e3a8a;color:#fff' : 'background:#fff;color:#374151;border:1px solid #d1d5db'}">${t}</span>`;
const sel = (lbl, val) => `<div><div style="font-size:10.5px;font-weight:700;color:#6b7280;margin-bottom:3px">${lbl}</div><div style="border:1px solid #d1d5db;border-radius:8px;padding:6px 11px;font-size:13px;font-weight:700;background:#fff;display:flex;gap:10px;justify-content:space-between;min-width:120px"><span>${val}</span><span style="color:#9ca3af">▾</span></div></div>`;
const btn = (t, g) => `<span style="display:inline-flex;align-items:center;gap:5px;border-radius:9px;padding:8px 13px;font-size:12.5px;font-weight:800;white-space:nowrap;${g}">${t}</span>`;
const kartu = (lbl, val, sub, warna) => `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:11px 14px"><div style="font-size:11px;font-weight:700;color:#6b7280">${lbl}</div><div style="font-size:20px;font-weight:900;color:${warna || '#111827'}">${val}</div>${sub ? `<div style="font-size:11px;color:#6b7280">${sub}</div>` : ''}</div>`;
const titik = (j) => `<i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${WARNA[j]};margin-right:5px"></i>`;

const panelKomputer = (H, label, rentang) => `
<div data-baru-kemampuan style="${'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:14px;'}font-family:Inter,sans-serif;color:#1f2937;margin-top:14px">
 <span style="position:absolute;top:-11px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:5">BARU</span>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">
  ${sel('Tahap', '🧵 Jahit')}
  <div><div style="font-size:10.5px;font-weight:700;color:#6b7280;margin-bottom:3px">Periode</div><div style="display:flex;gap:6px">${chip('Hari ini')}${chip('Minggu ini', label === 'Minggu ini')}${chip('Bulan ini', label === 'Bulan ini')}${chip('📅 Pilih tanggal')}</div></div>
  <div style="font-size:12.5px;font-weight:800;color:#1e3a8a;padding-bottom:7px">${rentang}</div>
  <div style="flex:1"></div>
  ${btn('⚙ Atur jenis produk', 'background:#fff;color:#374151;border:1px solid #d1d5db')}${btn('🖨 Cetak / PDF', 'background:#1B4F72;color:#fff')}
 </div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px">
  ${kartu('Total dijahit', n(H.total) + ' pcs', label + ' · ' + H.baris.length + ' penjahit')}
  ${kartu('Jenis terbanyak', JENIS.slice().sort((a, b) => H.totJ[b] - H.totJ[a])[0], n(Math.max(...Object.values(H.totJ))) + ' pcs', '#ea580c')}
  ${kartu('Paling banyak', H.baris[0].nama, n(H.baris[0].total) + ' pcs · ≈ ' + H.baris[0].rata + ' pcs/hari', '#047857')}
  ${kartu('Rata-rata 1 penjahit', '≈ ' + Math.round(H.baris.reduce((s, b) => s + b.rata, 0) / H.baris.length) + ' pcs/hari', 'semua jenis dicampur')}
 </div>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;margin-top:12px;overflow:hidden">
  <div style="padding:10px 14px;font-weight:900;font-size:14px;border-bottom:1px solid #f3f4f6;display:flex;justify-content:space-between"><span>Hasil jahit per karyawan &amp; jenis produk</span><span style="font-size:11.5px;font-weight:600;color:#6b7280">angka besar = pcs · kecil = ≈ pcs/hari · ⭐ = tercepat di jenis itu · klik nama untuk rincian</span></div>
  <table style="width:100%;border-collapse:collapse;font-size:13px">
   <tr style="background:#f9fafb;color:#6b7280;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em"><th style="padding:8px 12px;text-align:left">Karyawan</th>${JENIS.map(j => `<th style="padding:8px 6px;text-align:center">${titik(j)}${j}</th>`).join('')}<th style="padding:8px 8px;text-align:right">Total</th><th style="padding:8px 8px;text-align:center">Hadir</th><th style="padding:8px 12px;text-align:right">Rata-rata/hari</th></tr>
   ${H.baris.map((b, i) => `<tr style="border-top:1px solid #f3f4f6"><td style="padding:8px 12px;font-weight:800;color:#1d4ed8;white-space:nowrap">${i < 3 ? ['🥇', '🥈', '🥉'][i] + ' ' : ''}${b.nama}</td>${JENIS.map(j => { const x = b.per[j]; if (!x.pcs) return '<td style="padding:8px 6px;text-align:center;color:#d1d5db">–</td>'; const jr = H.juara[j] && H.juara[j].nama === b.nama; return `<td style="padding:6px;text-align:center;${jr ? 'background:#ecfdf5' : ''}"><div style="font-weight:900">${n(x.pcs)}${jr ? ' ⭐' : ''}</div><div style="font-size:10.5px;color:#6b7280">≈ ${Math.round(x.pcs / x.hari)}/hari</div></td>`; }).join('')}<td style="padding:8px;text-align:right;font-weight:900">${n(b.total)}</td><td style="padding:8px;text-align:center;color:#374151">${b.hadir} hr</td><td style="padding:8px 12px;text-align:right;font-weight:800;color:#047857">≈ ${b.rata}</td></tr>`).join('')}
   <tr style="border-top:2px solid #e5e7eb;background:#f9fafb;font-weight:900"><td style="padding:9px 12px">TOTAL</td>${JENIS.map(j => `<td style="padding:9px 6px;text-align:center">${H.totJ[j] ? n(H.totJ[j]) : '–'}</td>`).join('')}<td style="padding:9px 8px;text-align:right">${n(H.total)}</td><td></td><td></td></tr>
  </table>
 </div>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;margin-top:12px;padding:11px 14px">
  <div style="font-weight:900;font-size:13.5px;margin-bottom:7px">⭐ Tercepat per jenis (${label.toLowerCase()})</div>
  <div style="display:flex;flex-wrap:wrap;gap:8px">${JENIS.filter(j => H.juara[j]).map(j => `<span style="border:1px solid #e5e7eb;border-radius:10px;padding:6px 10px;font-size:12.5px">${titik(j)}<b>${j}</b>: ${H.juara[j].nama} <span style="color:#047857;font-weight:800">≈ ${H.juara[j].v} pcs/hari</span></span>`).join('')}</div>
 </div>
 <div style="font-size:11.5px;color:#6b7280;margin-top:8px;line-height:1.5">ℹ Otomatis dari setoran yang sudah dicentang di Proses Produksi (dihitung pada <b>tanggal setor</b>). Tidak perlu input baru &amp; tidak menambah biaya Supabase.
 ≈ pcs/hari = jumlah ÷ hari pengerjaan (tanggal ambil s/d setor, Minggu tidak dihitung). Hadir = hari masuk dari Absensi Finger. Makin sering karyawan setor (mis. tiap hari), makin akurat.</div>
</div>`;

const detail = (H, nama) => {
  const b = H.baris.find(x => x.nama === nama);
  const minggu = [['1–5 Des', '2026-12-01', '2026-12-05'], ['7–12 Des', '2026-12-07', '2026-12-12'], ['14–19 Des', '2026-12-14', '2026-12-19']];
  const maxM = Math.max(...minggu.map(([, a, z]) => b.logs.filter(l => l.setor >= a && l.setor <= z).reduce((s, l) => s + l.pcs, 0)));
  return `<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:300;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif">
  <div style="position:relative;background:#fff;border-radius:16px;width:760px;max-height:92vh;overflow:auto;padding:18px 20px;outline:2.5px dashed #3b82f6;outline-offset:3px">
   <span style="position:absolute;top:-11px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px">BARU</span>
   <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:19px;font-weight:900">🧵 ${nama} <span style="font-size:12px;font-weight:700;color:#6b7280">· Jahit · Bulan ini (1–19 Des 2026)</span></div><div style="font-size:12.5px;color:#374151;margin-top:2px">Total <b>${n(b.total)} pcs</b> · hadir ${b.hadir} hari · rata-rata <b style="color:#047857">≈ ${b.rata} pcs/hari</b></div></div><span style="color:#9ca3af;font-size:22px">×</span></div>
   <div style="display:grid;grid-template-columns:repeat(${JENIS.filter(j => b.per[j].pcs).length},1fr);gap:10px;margin-top:12px">${JENIS.filter(j => b.per[j].pcs).map(j => `<div style="border:1px solid #e5e7eb;border-left:5px solid ${WARNA[j]};border-radius:12px;padding:10px 12px"><div style="font-size:12px;font-weight:800;color:#374151">${j}${H.juara[j] && H.juara[j].nama === nama ? ' ⭐ tercepat' : ''}</div><div style="font-size:22px;font-weight:900">${n(b.per[j].pcs)} <span style="font-size:12px;color:#6b7280">pcs</span></div><div style="font-size:12px;color:#047857;font-weight:800">≈ ${Math.round(b.per[j].pcs / b.per[j].hari)} pcs/hari <span style="color:#6b7280;font-weight:600">(${b.per[j].hari} hari kerja)</span></div></div>`).join('')}</div>
   <div style="font-weight:900;font-size:13.5px;margin:14px 0 6px">Per minggu</div>
   ${minggu.map(([lbl, a, z]) => { const ls = b.logs.filter(l => l.setor >= a && l.setor <= z); const tot = ls.reduce((s, l) => s + l.pcs, 0); return `<div style="display:flex;align-items:center;gap:10px;margin:5px 0"><span style="width:78px;font-size:12px;font-weight:700;color:#374151">${lbl}</span><div style="flex:1;display:flex;height:20px;background:#f3f4f6;border-radius:6px;overflow:hidden">${JENIS.map(j => { const v = ls.filter(l => l.jenis === j).reduce((s, l) => s + l.pcs, 0); return v ? `<div style="width:${v / maxM * 100}%;background:${WARNA[j]};color:#fff;font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center">${j} ${v}</div>` : ''; }).join('')}</div><b style="width:70px;text-align:right;font-size:12.5px">${n(tot)} pcs</b></div>`; }).join('')}
   <div style="font-weight:900;font-size:13.5px;margin:14px 0 6px">Riwayat setoran</div>
   <table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr style="background:#f9fafb;color:#6b7280;font-size:10.5px;text-transform:uppercase"><th style="padding:6px 8px;text-align:left">Ambil → Setor</th><th style="padding:6px;text-align:left">Order</th><th style="padding:6px;text-align:left">Produk</th><th style="padding:6px;text-align:left">Jenis</th><th style="padding:6px;text-align:right">Pcs</th><th style="padding:6px;text-align:right">Hari</th><th style="padding:6px 8px;text-align:right">≈/hari</th></tr>
   ${b.logs.slice().reverse().map(l => `<tr style="border-top:1px solid #f3f4f6"><td style="padding:6px 8px;white-space:nowrap">${tg(l.ambil)} → ${tg(l.setor)}</td><td style="padding:6px">${l.order}</td><td style="padding:6px">${l.produk}</td><td style="padding:6px">${titik(l.jenis)}${l.jenis}</td><td style="padding:6px;text-align:right;font-weight:800">${l.pcs}</td><td style="padding:6px;text-align:right">${l.hari}</td><td style="padding:6px 8px;text-align:right;color:#047857;font-weight:800">${Math.round(l.pcs / l.hari)}</td></tr>`).join('')}</table>
  </div></div>`;
};

const aturJenis = () => {
  const daftar = [['Celana Bahan Abu', 'Celana', 'otomatis'], ['Celana PDL', 'Celana', 'otomatis'], ['Jas Almamater Maroon', 'Jas Almamater', 'otomatis'], ['Almamater Navy', 'Jas Almamater', 'otomatis'], ['Kaos Olahraga', 'Kaos', 'otomatis'], ['Polo Shirt Lacoste', 'Kaos', 'otomatis'], ['Kemeja PDH Lengan Panjang', 'Kemeja PDH', 'otomatis'], ['Jaket Hoodie', 'Jaket', 'otomatis'], ['Rompi Kerja', 'Rompi', 'otomatis'], ['Seragam Batik Guru', 'Lainnya', 'pilih']];
  return `<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:300;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif">
  <div style="position:relative;background:#fff;border-radius:16px;width:600px;padding:18px 20px;outline:2.5px dashed #3b82f6;outline-offset:3px">
   <span style="position:absolute;top:-11px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px">BARU</span>
   <div style="display:flex;justify-content:space-between"><b style="font-size:17px">⚙ Atur jenis produk</b><span style="color:#9ca3af;font-size:22px">×</span></div>
   <div style="font-size:12.5px;color:#4b5563;margin:4px 0 10px">Nama produk di order dikelompokkan otomatis dari katanya (celana, jas/almamater, kaos/polo, kemeja/PDH, jaket/hoodie, rompi…). Yang belum dikenali masuk <b>Lainnya</b> — cukup pilih sekali, berikutnya otomatis.</div>
   <table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="background:#f9fafb;color:#6b7280;font-size:10.5px;text-transform:uppercase"><th style="padding:6px 8px;text-align:left">Nama produk di order</th><th style="padding:6px;text-align:left">Jenis</th><th></th></tr>
   ${daftar.map(([p, j, k]) => `<tr style="border-top:1px solid #f3f4f6;${k === 'pilih' ? 'background:#fffbeb' : ''}"><td style="padding:7px 8px;font-weight:600">${p}</td><td style="padding:5px 6px"><div style="border:1px solid ${k === 'pilih' ? '#f59e0b' : '#d1d5db'};border-radius:8px;padding:5px 10px;display:flex;justify-content:space-between;width:170px;background:#fff">${j === 'Lainnya' ? '<span style="color:#b45309;font-weight:800">Lainnya — pilih ▸</span>' : `<span>${titik(j)}${j}</span>`}<span style="color:#9ca3af">▾</span></div></td><td style="padding:5px 8px;font-size:11px;color:${k === 'pilih' ? '#b45309' : '#6b7280'};font-weight:700">${k === 'pilih' ? '⚠ perlu dipilih' : 'otomatis'}</td></tr>`).join('')}</table>
   <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><span style="font-size:12px;color:#2563eb;font-weight:800">＋ Tambah jenis baru (mis. Toga, Rok, Topi)</span>${btn('Simpan', 'background:#2563eb;color:#fff')}</div>
  </div></div>`;
};

const panelHp = (H) => `
<div data-baru-kemampuan style="position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:14px;font-family:Inter,sans-serif;color:#1f2937;margin-top:12px">
 <span style="position:absolute;top:-11px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;z-index:5">BARU</span>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px">
  <div style="display:flex;gap:6px;overflow:hidden">${chip('Hari ini')}${chip('Minggu ini', true)}${chip('Bulan ini')}${chip('📅')}</div>
  <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:12.5px"><span>🧵 Jahit · <b>14–19 Des</b></span><b>${n(H.total)} pcs</b></div>
 </div>
 ${H.baris.slice(0, 4).map((b, i) => `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px;margin-top:8px">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:15px;color:#1d4ed8">${['🥇', '🥈', '🥉', ''][i]} ${b.nama}</b><span style="font-size:12px;color:#6b7280">${b.hadir} hr hadir · <b style="color:#111827;font-size:15px">${n(b.total)} pcs</b></span></div>
  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:7px">${JENIS.filter(j => b.per[j].pcs).map(j => `<span style="border:1px solid #e5e7eb;border-radius:9px;padding:4px 8px;font-size:12px">${titik(j)}${j} <b>${b.per[j].pcs}</b> <span style="color:#047857;font-weight:800">≈${Math.round(b.per[j].pcs / b.per[j].hari)}/hr${MINGGU.juara[j] && MINGGU.juara[j].nama === b.nama ? ' ⭐' : ''}</span></span>`).join('')}</div>
 </div>`).join('')}
</div>`;

const keLaporan = async (p) => {
  await p.addScriptTag({ content: HELP });
  await p.evaluate(() => __menu('Laporan Kinerja').click()); await p.waitForTimeout(1500);
};
const tempel = (p, html, mobile) => p.evaluate(({ html, mobile }) => {
  const rank = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === '🏆 Ranking Produksi');
  const bar = rank.parentElement;
  const tab = rank.cloneNode(true); tab.textContent = '🧵 Kemampuan Karyawan';
  tab.className = rank.className.replace('border-transparent', 'border-blue-600').replace('text-gray-500', 'text-blue-600');
  tab.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:2px;border-radius:6px';
  [...bar.children].forEach(b => { b.className = b.className.replace('border-blue-600', 'border-transparent').replace('text-blue-600', 'text-gray-500'); });
  bar.appendChild(tab); if (mobile) { bar.style.overflowX = 'auto'; bar.style.whiteSpace = 'nowrap'; [...bar.children].forEach(c => { c.style.flexShrink = '0'; }); bar.scrollLeft = bar.scrollWidth; }
  let s = bar.nextElementSibling; while (s) { s.style.display = 'none'; s = s.nextElementSibling; }
  const d = document.createElement('div'); d.innerHTML = html; bar.parentElement.appendChild(d);
  const m = document.querySelector('main'); if (m) m.scrollTop = 0;
}, { html, mobile });

(async () => {
  const errs = [];
  { const r = await buka({ viewport: { width: 1440, height: 1000 }, dpr: 1.5 }); const p = r.p;
    await keLaporan(p);
    await tempel(p, panelKomputer(BULAN, 'Bulan ini', '1–19 Des 2026'), false); await p.waitForTimeout(300);
    await p.evaluate(() => { const e = document.querySelector('[data-baru-kemampuan]'); e.scrollIntoView({ block: 'start' }); const m = document.querySelector('main'); if (m) m.scrollTop -= 70; });
    await p.screenshot({ path: OUT + '/1-komputer-bulan-ini.png' });
    await p.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = h; document.body.appendChild(d); }, detail(BULAN, 'Andi')); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + '/2-rincian-karyawan.png' });
    await p.evaluate(() => document.body.lastElementChild.remove());
    await p.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = h; document.body.appendChild(d); }, aturJenis()); await p.waitForTimeout(200);
    await p.screenshot({ path: OUT + '/4-atur-jenis-produk.png' });
    errs.push(...r.errs); await r.b.close(); }
  { const r = await buka({ mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 }); const p = r.p;
    await keLaporan(p);
    await tempel(p, panelHp(MINGGU), true); await p.waitForTimeout(300);
    await p.evaluate(() => { const e = document.querySelector('[data-baru-kemampuan]'); e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); const m = document.querySelector('main'); if (m) m.scrollTop -= 90; });
    await p.screenshot({ path: OUT + '/3-hp-minggu-ini.png' });
    errs.push(...r.errs); await r.b.close(); }
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
