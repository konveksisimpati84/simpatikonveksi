// Preview (20 Des): Pembelian Bahan › tab baru "📋 Rekap Vendor" — rekap seluruh tagihan 1 vendor untuk dikirim ke vendor,
// dengan cek otomatis kemungkinan nota / pembayaran DOBEL sebelum dikirim. Aplikasi & kode TIDAK diubah:
// tampilan baru ditempel ke layar aplikasi asli (v2026.12.14-2) dengan data contoh (garis biru putus-putus + label BARU).
// Hasil: scripts/uji/hasil/preview-rekap-vendor/ (1-komputer, 2-cetak, 3-wa, 4-hp)
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-rekap-vendor'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();

// ===== Data contoh: 1 vendor, 8 nota (Nov–Des 2026), termasuk 2 pasang nota mirip & 1 pembayaran tercatat 2× =====
let seq = 0;
const it = (name, qty, unit, price, orderId) => ({ id: 'NI-' + (++seq), name, qty, unit, price, orderId: orderId || '' });
const pay = (date, amount) => ({ id: 'PAY-' + (++seq), date, amount, method: 'Transfer' });
const N = (id, date, items, pays) => ({ id, date, vendor: 'Toko Kain Contoh', items, payments: pays || [], method: 'Transfer', note: '', _syncUpdatedAt: now });
const notes = [
  N('NB-2611-0001', '2026-11-18', [it('Kain Drill Navy', 60, 'Meter', 32000, 'ORD-412')], [pay('2026-11-20', 1920000)]),
  N('NB-2611-0002', '2026-11-27', [it('Kain Kanvas Hitam', 40, 'Meter', 28000), it('Kain Furing', 20, 'Meter', 12000)], [pay('2026-12-01', 1360000)]),
  N('NB-2612-0003', '2026-12-03', [it('Kain Lacoste Putih', 25, 'Kg', 98000, 'ORD-414')], [pay('2026-12-06', 1000000), pay('2026-12-06', 1000000)]),
  N('NB-2612-0004', '2026-12-09', [it('Kain Drill Navy', 30, 'Meter', 32000, 'ORD-413')], []),
  N('NB-2612-0005', '2026-12-09', [it('Kain Drill Navy', 30, 'Meter', 32000, 'ORD-413')], []),
  N('NB-2612-0006', '2026-12-12', [it('Kain Toyobo Abu', 35, 'Meter', 26000)], [pay('2026-12-15', 500000)]),
  N('NB-2612-0007', '2026-12-15', [it('Kain Furing', 37.5, 'Meter', 12000)], []),
  N('NB-2612-0008', '2026-12-17', [it('Rib Kaos', 9, 'Kg', 50000)], []),
];
const purchaseNotes = [...notes, { id: 'NB-2612-0101', date: '2026-12-10', vendor: 'Toko Benang Contoh', items: [it('Benang Jahit', 20, 'Cone', 18000)], payments: [pay('2026-12-10', 360000)], _syncUpdatedAt: now }];

// ===== Hitung rekap (rumus sama seperti menu: total = qty × harga; dibayar = jumlah pembayaran; sisa = total − dibayar) =====
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const tgl = (d) => { const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y.slice(2)}`; };
const tglP = (d) => { const B = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; const [y, m, dd] = d.split('-'); return `${+dd} ${B[m - 1]} ${y}`; };
const tot = (n) => n.items.reduce((s, x) => s + Math.round(x.qty * x.price), 0);
const dib = (n) => n.payments.reduce((s, p) => s + p.amount, 0);
const bahan = (n) => n.items.map(x => `${x.name} ${String(x.qty).replace('.', ',')} ${x.unit === 'Meter' ? 'm' : x.unit.toLowerCase()}`).join(' + ');
const R = notes.map(n => { const t = tot(n), d = dib(n); return { n, t, d, s: Math.max(0, t - d), st: d >= t ? 'Lunas' : d > 0 ? 'Sebagian' : 'Belum bayar' }; });
const SUM = { t: R.reduce((a, r) => a + r.t, 0), d: R.reduce((a, r) => a + r.d, 0), s: R.reduce((a, r) => a + r.s, 0) };
const PAYS = notes.flatMap(n => n.payments.map(p => ({ ...p, nota: n.id }))).sort((a, b) => a.date.localeCompare(b.date));
// Cek dobel (dihitung dari data contoh, aturan sama seperti usulan)
const hari = (a, b) => Math.abs((Date.parse(a) - Date.parse(b)) / 864e5);
const DOBEL = [];
for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
  const a = R[i], b = R[j]; if (a.t !== b.t) continue;
  const samaBahan = bahan(a.n) === bahan(b.n);
  if (a.n.date === b.n.date && samaBahan) DOBEL.push({ lvl: 'kuat', ids: [a.n.id, b.n.id], ket: `Tanggal, bahan &amp; total sama (${tgl(a.n.date)} · ${bahan(a.n)} · ${rp(a.t)})` });
  else if (hari(a.n.date, b.n.date) <= 7) DOBEL.push({ lvl: 'mungkin', ids: [a.n.id, b.n.id], ket: `Total sama ${rp(a.t)}, selisih ${hari(a.n.date, b.n.date)} hari${samaBahan ? ', bahan sama' : ', bahan berbeda'}` });
}
notes.forEach(n => { const seen = {}; n.payments.forEach(p => { const k = p.date + '|' + p.amount; if (seen[k]) DOBEL.push({ lvl: 'bayar', ids: [n.id], ket: `Pembayaran ${rp(p.amount)} tanggal ${tgl(p.date)} tercatat 2× → sisa bisa terlihat lebih kecil dari seharusnya` }); seen[k] = 1; }); });
const flagged = new Set(DOBEL.flatMap(d => d.ids));
console.log('Total', rp(SUM.t), 'Dibayar', rp(SUM.d), 'Sisa', rp(SUM.s), '| dobel:', DOBEL.length);

// ===== Potongan tampilan =====
const pill = (st) => ({ 'Lunas': '<span style="background:#dcfce7;color:#166534;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800">Lunas</span>', 'Sebagian': '<span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800">Sebagian</span>', 'Belum bayar': '<span style="background:#fee2e2;color:#991b1b;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800">Belum bayar</span>' })[st];
const warnTag = '<span style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:6px;padding:1px 6px;font-size:10.5px;font-weight:800;margin-left:6px">⚠ cek dobel</span>';
const kartu = (lbl, val, warna, sub) => `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px"><div style="font-size:11px;font-weight:700;color:#6b7280">${lbl}</div><div style="font-size:19px;font-weight:900;color:${warna || '#111827'};font-variant-numeric:tabular-nums">${val}</div>${sub ? `<div style="font-size:11px;color:#6b7280">${sub}</div>` : ''}</div>`;
const sel = (lbl, val, w) => `<div><div style="font-size:11px;font-weight:700;color:#6b7280;margin-bottom:3px">${lbl}</div><div style="border:1px solid #d1d5db;border-radius:8px;padding:8px 12px;font-size:13.5px;font-weight:600;background:#fff;min-width:${w}px;display:flex;justify-content:space-between;gap:10px"><span>${val}</span><span style="color:#9ca3af">▾</span></div></div>`;
const btn = (t, gaya) => `<span style="display:inline-flex;align-items:center;gap:5px;border-radius:10px;padding:9px 14px;font-size:13px;font-weight:800;white-space:nowrap;${gaya}">${t}</span>`;
const kotakDobel = (hp) => `
 <div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:14px;padding:${hp ? '12px' : '14px 16px'}">
  <div style="font-weight:900;color:#92400e;font-size:${hp ? 14 : 15}px">⚠️ Cek dulu sebelum dikirim: ${DOBEL.length} kemungkinan dobel</div>
  <div style="font-size:12px;color:#92400e;margin:2px 0 8px">Diperiksa otomatis. Tidak ada yang dihapus/diubah otomatis — buka notanya, lalu hapus yang dobel atau tandai "Bukan dobel".</div>
  ${DOBEL.map(d => `<div style="background:#fff;border:1px solid #fde68a;border-radius:10px;padding:9px 11px;margin-top:6px;display:flex;${hp ? 'flex-direction:column;gap:6px' : 'align-items:center;gap:12px'}">
     <span style="font-size:11px;font-weight:900;border-radius:6px;padding:2px 7px;white-space:nowrap;${d.lvl === 'kuat' ? 'background:#fee2e2;color:#991b1b">Sangat mungkin dobel' : d.lvl === 'mungkin' ? 'background:#fef3c7;color:#92400e">Mungkin dobel' : 'background:#ffedd5;color:#9a3412">Pembayaran dobel?'}</span>
     <div style="flex:1;font-size:12.5px;color:#374151"><b>${d.ids.join(' &amp; ')}</b><br><span style="color:#6b7280">${d.ket}</span></div>
     <div style="display:flex;gap:6px">${btn('📄 Buka nota', 'background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:6px 10px;font-size:12px')}${btn('✓ Bukan dobel', 'background:#fff;color:#374151;border:1px solid #d1d5db;padding:6px 10px;font-size:12px')}</div></div>`).join('')}
 </div>`;

const PANEL_PC = `
<div style="${'position:relative;outline:2.5px dashed #3b82f6;outline-offset:6px;border-radius:14px;'}font-family:Inter,sans-serif;color:#1f2937">${'<span style="position:absolute;top:-16px;left:12px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:5">BARU</span>'}
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:14px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">
  ${sel('Vendor', 'Toko Kain Contoh · sisa ' + rp(SUM.s), 250)}
  ${sel('Nota yang direkap', 'Semua nota (lunas &amp; belum) · Nov–Des 2026', 200)}
  <div style="flex:1"></div>
  ${btn('🖨 Cetak / PDF', 'background:#1B4F72;color:#fff')}${btn('💬 Kirim WA', 'background:#16a34a;color:#fff')}${btn('⬇️ Excel', 'background:#f0fdf4;color:#166534;border:1px solid #86efac')}
 </div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px">
  ${kartu('Jumlah nota', R.length + ' nota', '', 'Nov–Des 2026')}${kartu('Total tagihan', rp(SUM.t))}${kartu('Sudah dibayar', rp(SUM.d), '#047857', PAYS.length + ' pembayaran')}${kartu('Sisa tagihan', rp(SUM.s), '#b91c1c', R.filter(r => r.s > 0).length + ' nota belum lunas')}
 </div>
 <div style="margin-top:12px">${kotakDobel(false)}</div>
 <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;margin-top:12px;overflow:hidden">
  <div style="padding:10px 14px;font-weight:900;font-size:14px;border-bottom:1px solid #f3f4f6;display:flex;justify-content:space-between"><span>Daftar nota · Toko Kain Contoh</span><span style="font-size:12px;font-weight:600;color:#6b7280">☑ = ikut dikirim ke vendor (hilangkan centang nota yang dobel)</span></div>
  <table style="width:100%;border-collapse:collapse;font-size:12.5px">
   <tr style="background:#f9fafb;color:#6b7280;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;text-align:left"><th style="padding:7px 10px">☑</th><th style="padding:7px 6px">Tanggal</th><th style="padding:7px 6px">No. Nota</th><th style="padding:7px 6px">Bahan</th><th style="padding:7px 10px;text-align:right">Total</th><th style="padding:7px 10px;text-align:right">Dibayar</th><th style="padding:7px 10px;text-align:right">Sisa</th><th style="padding:7px 10px">Status</th></tr>
   ${R.map(r => `<tr style="border-top:1px solid #f3f4f6;${flagged.has(r.n.id) ? 'background:#fffbeb' : ''}"><td style="padding:7px 10px">☑</td><td style="padding:7px 6px;white-space:nowrap">${tgl(r.n.date)}</td><td style="padding:7px 6px;white-space:nowrap;font-weight:700">${r.n.id}${flagged.has(r.n.id) ? warnTag : ''}</td><td style="padding:7px 6px;color:#4b5563">${bahan(r.n)}</td><td style="padding:7px 10px;text-align:right;font-variant-numeric:tabular-nums">${rp(r.t)}</td><td style="padding:7px 10px;text-align:right;color:#047857;font-variant-numeric:tabular-nums">${r.d ? rp(r.d) : '–'}</td><td style="padding:7px 10px;text-align:right;font-weight:800;color:${r.s ? '#b91c1c' : '#9ca3af'};font-variant-numeric:tabular-nums">${r.s ? rp(r.s) : '–'}</td><td style="padding:7px 10px">${pill(r.st)}</td></tr>`).join('')}
   <tr style="border-top:2px solid #e5e7eb;background:#f9fafb;font-weight:900"><td colspan="4" style="padding:9px 10px">TOTAL (${R.length} nota)</td><td style="padding:9px 10px;text-align:right">${rp(SUM.t)}</td><td style="padding:9px 10px;text-align:right;color:#047857">${rp(SUM.d)}</td><td style="padding:9px 10px;text-align:right;color:#b91c1c">${rp(SUM.s)}</td><td></td></tr>
  </table>
 </div>
 <div style="font-size:11.5px;color:#6b7280;margin-top:8px">ℹ Dihitung dari nota &amp; pembayaran yang sudah ada (rumus sama dengan daftar nota). Tidak menambah data baru &amp; tidak menambah biaya Supabase. Nota yang dihapus tidak ikut.</div>
</div>`;

// ===== Lembar cetak / PDF (dikirim ke vendor) =====
const CETAK = `<!doctype html><html><head><meta charset="utf-8"><style>
 body{margin:0;background:#e5e7eb;font-family:Inter,Arial,sans-serif;color:#111827}
 .a4{width:794px;margin:20px auto;background:#fff;padding:40px 46px;box-sizing:border-box;box-shadow:0 2px 10px rgba(0,0,0,.15)}
 table{width:100%;border-collapse:collapse;font-size:11.5px} th{background:#1B4F72;color:#fff;text-align:left;padding:6px 7px;font-size:10.5px} td{padding:6px 7px;border-bottom:1px solid #e5e7eb;white-space:nowrap} td.b{white-space:normal}
 .r{text-align:right;font-variant-numeric:tabular-nums} h3{font-size:12.5px;margin:18px 0 6px;letter-spacing:.03em}
</style></head><body><div class="a4">
 <div style="display:flex;align-items:center;gap:14px;border-bottom:3px solid #1B4F72;padding-bottom:12px">
  <div style="width:54px;height:54px;border-radius:12px;background:#1B4F72;color:#fff;font-weight:900;font-size:26px;display:flex;align-items:center;justify-content:center">S</div>
  <div style="flex:1"><div style="font-weight:900;font-size:19px">SIMPATI KONVEKSI</div><div style="font-size:11px;color:#6b7280">Alamat &amp; no. telepon dari Pengaturan Cetak (contoh)</div></div>
  <div style="text-align:right"><div style="font-weight:900;font-size:15px;color:#1B4F72">REKAP TAGIHAN</div><div style="font-size:11px;color:#6b7280">Pembelian Bahan</div></div>
 </div>
 <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:12px">
  <div>Kepada Yth.<br><b style="font-size:14px">Toko Kain Contoh</b></div>
  <div style="text-align:right">Periode nota: <b>18 Nov – 17 Des 2026</b><br>Dicetak: ${tglP('2026-12-20')}</div>
 </div>
 <h3>A. DAFTAR NOTA</h3>
 <table><tr><th>No</th><th>Tanggal</th><th>No. Nota</th><th>Bahan</th><th class="r">Total</th><th class="r">Dibayar</th><th class="r">Sisa</th></tr>
 ${R.map((r, i) => `<tr><td>${i + 1}</td><td>${tgl(r.n.date)}</td><td>${r.n.id}</td><td class="b">${bahan(r.n)}</td><td class="r">${rp(r.t)}</td><td class="r">${r.d ? rp(r.d) : '–'}</td><td class="r"><b>${r.s ? rp(r.s) : 'Lunas'}</b></td></tr>`).join('')}
 <tr style="font-weight:900;background:#f3f4f6"><td colspan="4">TOTAL</td><td class="r">${rp(SUM.t)}</td><td class="r">${rp(SUM.d)}</td><td class="r">${rp(SUM.s)}</td></tr></table>
 <h3>B. PEMBAYARAN YANG SUDAH KAMI KIRIM</h3>
 <table><tr><th>No</th><th>Tanggal bayar</th><th>Untuk nota</th><th>Metode</th><th class="r">Jumlah</th></tr>
 ${PAYS.map((p, i) => `<tr><td>${i + 1}</td><td>${tgl(p.date)}</td><td>${p.nota}</td><td>${p.method}</td><td class="r">${rp(p.amount)}</td></tr>`).join('')}
 <tr style="font-weight:900;background:#f3f4f6"><td colspan="4">TOTAL DIBAYAR</td><td class="r">${rp(SUM.d)}</td></tr></table>
 <div style="margin-top:16px;border:2px solid #1B4F72;border-radius:10px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">
  <div style="font-size:12px">Total tagihan ${rp(SUM.t)} − sudah dibayar ${rp(SUM.d)}</div><div style="font-size:12px">SISA TAGIHAN <b style="font-size:20px;color:#b91c1c;margin-left:8px">${rp(SUM.s)}</b></div>
 </div>
 <div style="font-size:11.5px;color:#374151;margin-top:12px;line-height:1.5">Mohon dicocokkan dengan catatan Bapak/Ibu. Bila ada perbedaan (nota dobel, nota belum tercatat, atau pembayaran belum diterima), mohon kabari kami agar segera diperbaiki. Terima kasih.</div>
 <div style="display:flex;justify-content:space-between;margin-top:26px;font-size:12px;text-align:center">
  <div style="width:200px">Hormat kami,<br>Simpati Konveksi<div style="height:58px"></div><b>Admin</b></div>
  <div style="width:200px">Diperiksa oleh,<br>Toko Kain Contoh<div style="height:58px"></div>(...........................)</div>
 </div>
</div></body></html>`;

// ===== Pesan WA =====
const WA = `Yth. *Toko Kain Contoh*,
Berikut rekap tagihan pembelian bahan *Simpati Konveksi* (nota 18 Nov – 17 Des 2026):

${R.map((r, i) => `${i + 1}. ${tgl(r.n.date)} · ${r.n.id} · ${rp(r.t)}${r.s ? (r.d ? ` · sisa ${rp(r.s)}` : ' · belum bayar') : ' · lunas'}`).join('\n')}

Total tagihan : ${rp(SUM.t)}
Sudah dibayar : ${rp(SUM.d)}
*Sisa tagihan : ${rp(SUM.s)}*

Rincian lengkap ada di PDF terlampir. Mohon dicek, bila ada yang berbeda (dobel / belum tercatat) mohon dikabari. Terima kasih 🙏`;

const tempel = async (p, html, mobile) => {
  await p.addScriptTag({ content: HELP });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Pembelian Bahan').click());
  await p.waitForTimeout(1500);
  await p.evaluate(({ html, mobile }) => {
    const bar = document.querySelector('[data-tab-pembelian]');
    const aktif = [...bar.children].find(b => b.className.includes('bg-teal-700'));
    const pasif = [...bar.children].find(b => !b.className.includes('bg-teal-700'));
    aktif.className = pasif.className;
    const baru = pasif.cloneNode(true); baru.textContent = '📋 Rekap Vendor';
    baru.className = aktif.className.replace(/bg-white text-gray-700 border-gray-200 hover:bg-gray-50/, '') + ' bg-teal-700 text-white border-teal-700';
    baru.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:3px;position:relative';
    baru.insertAdjacentHTML('beforeend', '<span style="position:absolute;top:-12px;right:-6px;background:#2563eb;color:#fff;font:800 9.5px Inter,sans-serif;padding:1px 6px;border-radius:6px">BARU</span>');
    bar.appendChild(baru);
    let n = bar.nextElementSibling; while (n) { const x = n.nextElementSibling; n.remove(); n = x; }
    const box = document.createElement('div'); box.style.marginTop = mobile ? '10px' : '14px'; box.innerHTML = html; bar.after(box);
    bar.scrollIntoView({ block: 'start' }); scrollBy(0, -16);
  }, { html, mobile });
  await p.waitForTimeout(500);
};

(async () => {
  // 1. Komputer: tab Rekap Vendor
  { const { b, p, errs } = await buka({ dpr: 2, viewport: { width: 1366, height: 1330 }, data: { purchaseNotes } });
    await tempel(p, PANEL_PC, false);
    await p.screenshot({ path: `${OUT}/1-rekap-vendor-komputer.jpg`, type: 'jpeg', quality: 82 }); if (errs.length) console.log('error halaman:', errs); await b.close(); }

  // 2. Lembar cetak / PDF untuk vendor
  { const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 834, height: 1123 }, deviceScaleFactor: 2 });
    await p.setContent(CETAK); await p.screenshot({ path: `${OUT}/2-cetak-pdf-untuk-vendor.jpg`, type: 'jpeg', quality: 82, fullPage: true }); await b.close(); }

  // 3. Pesan WA (tampilan gelembung chat)
  { const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 420, height: 760 }, deviceScaleFactor: 2 });
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    await p.setContent(`<body style="margin:0;background:#efeae2;font-family:Inter,Arial,sans-serif"><div style="background:#075e54;color:#fff;padding:14px 16px;font-weight:700">Toko Kain Contoh</div>
      <div style="padding:14px"><div style="background:#fff;border-radius:10px;padding:10px;margin:0 0 8px auto;width:fit-content;max-width:85%;font-size:12px;display:flex;gap:8px;align-items:center"><span style="background:#dc2626;color:#fff;font-weight:900;border-radius:6px;padding:8px 6px;font-size:10px">PDF</span>Rekap-Tagihan-Toko-Kain-Contoh.pdf</div>
      <div style="background:#d9fdd3;border-radius:10px;padding:10px 12px;margin-left:auto;max-width:88%;font-size:13px;line-height:1.45;color:#111">${esc(WA)}</div></div></body>`);
    await p.screenshot({ path: `${OUT}/3-pesan-wa.jpg`, type: 'jpeg', quality: 82, fullPage: true }); await b.close(); }

  // 4. HP
  { const { b, p } = await buka({ dpr: 2, mobile: true, viewport: { width: 390, height: 1500 }, data: { purchaseNotes } });
    const kartuHp = R.map(r => `<div style="border:1px solid ${flagged.has(r.n.id) ? '#fcd34d' : '#e5e7eb'};background:${flagged.has(r.n.id) ? '#fffbeb' : '#fff'};border-radius:12px;padding:9px 11px;margin-top:6px">
       <div style="display:flex;justify-content:space-between;gap:6px"><b style="font-size:12.5px">☑ ${r.n.id}${flagged.has(r.n.id) ? warnTag : ''}</b>${pill(r.st)}</div>
       <div style="font-size:11.5px;color:#6b7280;margin-top:2px">${tgl(r.n.date)} · ${bahan(r.n)}</div>
       <div style="display:flex;justify-content:space-between;font-size:12px;margin-top:3px"><span>Total <b>${rp(r.t)}</b></span><span style="color:${r.s ? '#b91c1c' : '#9ca3af'};font-weight:800">${r.s ? 'Sisa ' + rp(r.s) : 'Lunas'}</span></div></div>`).join('');
    const HP = `<div style="position:relative;outline:2.5px dashed #3b82f6;outline-offset:4px;border-radius:14px;font-family:Inter,sans-serif;color:#1f2937">
      <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:10px;display:grid;gap:8px">${sel('Vendor', 'Toko Kain Contoh', 0)}${sel('Nota yang direkap', 'Semua nota · Nov–Des 2026', 0)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${kartu('Total tagihan', rp(SUM.t))}${kartu('Sisa tagihan', rp(SUM.s), '#b91c1c')}</div>
      <div style="margin-top:8px">${kotakDobel(true)}</div>
      <div style="margin-top:8px">${kartuHp}</div>
      <div style="display:flex;gap:8px;margin-top:10px;background:#f8fafc;padding:8px 0">${btn('🖨 Cetak / PDF', 'background:#1B4F72;color:#fff;flex:1;justify-content:center')}${btn('💬 Kirim WA', 'background:#16a34a;color:#fff;flex:1;justify-content:center')}</div></div>`;
    await tempel(p, HP, true);
    await p.screenshot({ path: `${OUT}/4-rekap-vendor-hp.jpg`, type: 'jpeg', quality: 82, fullPage: true }); await b.close(); }
  console.log('Selesai →', OUT);
})();
