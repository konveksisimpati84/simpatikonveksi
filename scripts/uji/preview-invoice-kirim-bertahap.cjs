// Preview: 1 SO dengan 5 order, dikirim 2 kali — invoice baru atau ditambahkan ke invoice sebelumnya?
// Layar asli aplikasi (menu Invoice) + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-invoice-kirim-bertahap'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const N = `${YYMM}-0001`;
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [], templates: { companyName: 'Simpati Konveksi' }, invoices: [], _timestamps: {} };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const F = 'font-family:Inter,sans-serif';
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
// contoh: 5 order dalam 1 SO
const B = { A: ['👔 Kemeja PDH', 60, 120000], B: ['👖 Celana Bahan', 60, 90000], C: ['👕 Kaos Olahraga', 60, 45000], D: ['🩳 Training', 60, 65000], E: ['🧢 Topi', 60, 25000] };
const sub = (k) => B[k][1] * B[k][2];
const TOTAL = Object.keys(B).reduce((s, k) => s + sub(k), 0), DP = Math.round(TOTAL * 0.3);
const K1 = sub('A') + sub('B'), K2 = sub('C') + sub('D') + sub('E');
const sjKartu = (no, tgl, ks, cek, ket) => `<div style="display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid ${cek ? '#93c5fd' : '#e2e8f0'};border-radius:14px;padding:12px 14px;margin-bottom:8px">
  <span style="width:20px;height:20px;border-radius:6px;flex:none;margin-top:2px;background:${cek ? '#2563eb' : '#fff'};border:2px solid ${cek ? '#2563eb' : '#cbd5e1'};color:#fff;font-size:13px;text-align:center;line-height:16px">${cek ? '✓' : ''}</span>
  <div style="flex:1"><div style="display:flex;justify-content:space-between"><b style="color:#1d4ed8">${no}</b><b>${rp(ks.reduce((s, k) => s + sub(k), 0))}</b></div><div style="font-size:13px">SMA 1 Contoh · <span style="color:#64748b">📄 SO-${N} · ${tgl}</span></div>
  <div style="font-size:12.5px;color:#64748b">${ks.map(k => `ORD-${N}-${k} ${B[k][0].slice(3)} ${B[k][1]} pcs`).join(' · ')}</div>${ket ? `<div style="font-size:12.5px;margin-top:3px">${ket}</div>` : ''}</div></div>`;
const baris = (ks) => ks.map(k => `<tr><td style="padding:4px 0">${B[k][0]} <span style="color:#64748b;font-size:12px">ORD-${N}-${k}</span></td><td style="text-align:right;white-space:nowrap">${B[k][1]} × ${B[k][2].toLocaleString('id-ID')}</td><td style="text-align:right;white-space:nowrap"><b>${rp(sub(k))}</b></td></tr>`).join('');
const pilihan = (on, judul, ket, kunci) => `<div style="display:flex;gap:10px;align-items:flex-start;border:2px solid ${on ? '#2563eb' : '#e2e8f0'};background:${on ? '#eff6ff' : kunci ? '#f8fafc' : '#fff'};border-radius:12px;padding:9px 11px;margin-bottom:7px;${kunci ? 'opacity:.75' : ''}">
  <span style="width:18px;height:18px;border-radius:99px;border:2px solid ${on ? '#2563eb' : '#cbd5e1'};flex:none;margin-top:2px;display:flex;align-items:center;justify-content:center">${on ? '<i style="width:8px;height:8px;border-radius:99px;background:#2563eb;display:block"></i>' : ''}</span>
  <div><div style="font-weight:800;font-size:13.5px">${judul}</div><div style="font-size:12.5px;color:#475569">${ket}</div></div></div>`;
const panel = (o) => `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;box-shadow:0 4px 14px rgba(0,0,0,.06)">
  ${o.info ? `<div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:8px 10px;font-size:12.5px;margin-bottom:10px">${o.info}</div>` : ''}
  ${o.pilih || ''}
  <div style="font-weight:900;font-size:16px;margin-top:6px">🧾 ${o.judul}</div><div style="font-size:12.5px;color:#64748b;margin-bottom:6px">${o.sub}</div>
  <table style="width:100%;border-collapse:collapse;font-size:13px">${o.baris}
  <tr style="border-top:1px solid #e2e8f0"><td style="padding:6px 0" colspan="2">Subtotal</td><td style="text-align:right"><b>${rp(o.subtotal)}</b></td></tr>
  <tr><td style="color:#047857" colspan="2">Potong DP (Saldo DP SO-${N})</td><td style="text-align:right;color:#047857">− ${rp(o.dp)}</td></tr>
  ${o.bayar ? `<tr><td style="color:#047857" colspan="2">Sudah dibayar</td><td style="text-align:right;color:#047857">− ${rp(o.bayar)}</td></tr>` : ''}
  <tr style="border-top:2px solid #0f172a;font-size:15px"><td style="padding:6px 0" colspan="2"><b>Sisa tagihan</b></td><td style="text-align:right"><b>${rp(o.subtotal - o.dp - (o.bayar || 0))}</b></td></tr></table>
  ${o.catatan ? `<div style="font-size:12px;color:#64748b;margin:6px 0 0">${o.catatan}</div>` : ''}
  <span style="display:block;text-align:center;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border-radius:12px;padding:11px;font-weight:800;margin-top:10px">${o.tombol}</span></div>`;
const LAYAR = {
  // 1. Disarankan: invoice baru untuk kiriman ke-2
  baru: { kiri: sjKartu(`SJ-${N}-2`, '22 Des', ['C', 'D', 'E'], true, '') + `<div style="font-size:12.5px;color:#64748b;padding:2px 4px">SJ-${N}-1 (Kemeja + Celana) sudah ditagih di INV-${N} ✅</div>`,
    kanan: panel({ info: `SO ini sudah punya <b>INV-${N}</b> (kiriman ke-1, ${rp(K1)}) — <b>sudah dibayar sebagian</b>.`,
      pilih: pilihan(true, `🧾 Invoice baru: INV-${N}-2 (disarankan)`, 'Invoice pertama tetap seperti yang sudah diterima customer.') + pilihan(false, `➕ Tambahkan ke INV-${N}`, '🔒 Tidak bisa: invoice itu sudah ada pembayaran.', true),
      judul: `Invoice baru · INV-${N}-2`, sub: `Kiriman ke-2 · harga dari SO-${N}`, baris: baris(['C', 'D', 'E']), subtotal: K2, dp: 0, catatan: `DP ${rp(DP)} sudah terpakai seluruhnya di INV-${N}.`, tombol: 'Buat Invoice INV-' + N + '-2' }) },
  // 2. Tambah ke invoice lama (hanya bila belum ada pembayaran)
  tambah: { kiri: sjKartu(`SJ-${N}-2`, '22 Des', ['C', 'D', 'E'], true, ''),
    kanan: panel({ info: `SO ini sudah punya <b>INV-${N}</b> (kiriman ke-1, ${rp(K1)}) — <b>belum ada pembayaran</b>.`,
      pilih: pilihan(false, `🧾 Invoice baru: INV-${N}-2`, 'Invoice pertama tetap.') + pilihan(true, `➕ Tambahkan ke INV-${N}`, 'Nilai invoice berubah, nomor tetap. Customer perlu dikirimi invoice yang baru.'),
      judul: `INV-${N} (diperbarui)`, sub: `Kiriman ke-1 + ke-2 · ${rp(K1)} → <b>${rp(TOTAL)}</b>`, baris: baris(['A', 'B', 'C', 'D', 'E']), subtotal: TOTAL, dp: DP,
      catatan: '⚠️ Hanya bisa bila invoice lama belum dibayar, bulannya belum Tutup Buku, dan komisi marketing-nya belum direkap. Tanggal invoice tetap tanggal lama.', tombol: `Perbarui INV-${N} & cetak ulang` }) },
  // 3. Tunggu semua terkirim: centang 2 surat jalan sekaligus → 1 invoice
  tunggu: { kiri: sjKartu(`SJ-${N}-1`, '18 Des', ['A', 'B'], true, '<span style="color:#b45309;font-weight:700">⏳ belum ditagih 4 hari — ditahan sampai semua terkirim</span>') + sjKartu(`SJ-${N}-2`, '22 Des', ['C', 'D', 'E'], true, ''),
    kanan: panel({ info: `2 surat jalan dari <b>SO yang sama</b> dicentang → jadi <b>1 invoice</b>.`, judul: `Invoice baru · INV-${N}`, sub: `Kiriman ke-1 + ke-2 · harga dari SO-${N}`, baris: baris(['A', 'B', 'C', 'D', 'E']), subtotal: TOTAL, dp: DP, catatan: 'Semua 5 order sudah terkirim · SO otomatis Selesai setelah invoice lunas.', tombol: 'Buat Invoice INV-' + N }) },
};
(async () => {
  for (const [nama, L] of Object.entries(LAYAR)) {
    const { b, p } = await buka({ viewport: { width: 1366, height: 900 }, dpr: 2, data });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Invoice')).click()); await p.waitForTimeout(900);
    await p.evaluate(([BARU, F, kiri, kanan]) => {
      const tab = [...document.querySelectorAll('main button')].find(x => x.textContent.trim() === 'Daftar Invoice');
      const nav = tab.parentElement; [...nav.children].forEach(x => { x.className = x.className.replace('bg-white text-blue-700 shadow', 'text-gray-500'); });
      nav.insertAdjacentHTML('afterbegin', `<span style="flex:1;text-align:center;padding:8px 12px;border-radius:8px;background:#fff;color:#b45309;font:800 14px Inter,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.12)">📦 Siap Ditagih</span>`);
      let el = nav.nextElementSibling; while (el) { const n = el.nextElementSibling; el.style.display = 'none'; el = n; }
      nav.insertAdjacentHTML('afterend', `<div style="${F};display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:start;margin-top:12px;${BARU}"><div>${kiri}</div>${kanan}</div>`);
      nav.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -12);
    }, [BARU, F, L.kiri, L.kanan]);
    await foto(p, nama); await b.close();
  }
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const garis = (isi) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13.5px;font-weight:700">${isi}</div>`;
  const kotak = (t, w) => `<span style="background:${w};border-radius:10px;padding:6px 10px">${t}</span>`;
  const rekap = `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;max-width:620px;font-size:13px;background:#fff">
    <div style="display:flex;justify-content:space-between"><b style="font-size:16px">REKAP TAGIHAN</b><span>SO-${N} · SMA 1 Contoh</span></div>
    <table style="width:100%;border-collapse:collapse;margin-top:8px"><tr style="background:#f1f5f9"><th style="text-align:left;padding:6px">Invoice</th><th style="text-align:left">Isi</th><th style="text-align:right;padding:6px">Nilai</th><th style="text-align:right;padding:6px">Status</th></tr>
    <tr><td style="padding:6px">INV-${N}</td><td>Kemeja, Celana (SJ-1)</td><td style="text-align:right;padding:6px">${rp(K1)}</td><td style="text-align:right;padding:6px;color:#15803d">Lunas</td></tr>
    <tr><td style="padding:6px">INV-${N}-2</td><td>Kaos, Training, Topi (SJ-2)</td><td style="text-align:right;padding:6px">${rp(K2)}</td><td style="text-align:right;padding:6px;color:#b45309">Belum</td></tr>
    <tr style="border-top:1px solid #cbd5e1"><td colspan="2" style="padding:6px"><b>Total SO</b></td><td style="text-align:right;padding:6px"><b>${rp(TOTAL)}</b></td><td></td></tr>
    <tr><td colspan="2" style="padding:2px 6px">Sudah dibayar (DP ${rp(DP)} + pelunasan INV-${N} ${rp(K1 - DP)})</td><td style="text-align:right;padding:2px 6px">− ${rp(K1)}</td><td></td></tr>
    <tr style="border-top:2px solid #0f172a"><td colspan="2" style="padding:6px"><b>Sisa yang harus dibayar</b></td><td style="text-align:right;padding:6px"><b>${rp(K2)}</b></td><td></td></tr></table></div>`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: invoice untuk SO yang dikirim bertahap</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}</style></head><body><div class="w">
<h1>🧾 1 SO dikirim bertahap: invoice baru atau ditambahkan?</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 (menu Invoice) · garis biru putus-putus = usulan BARU · belum dikerjakan</div>
<div class="k"><h2>Contoh kasus</h2>
<div style="font-size:14px">SO-${N} · SMA 1 Contoh · 5 order · total <b>${rp(TOTAL)}</b> · DP 30% <b>${rp(DP)}</b> sudah diterima.</div>
<div style="margin-top:8px">${garis(`${kotak('18 Des · kirim ke-1: Kemeja + Celana · ' + rp(K1), '#dbeafe')} → ${kotak('22 Des · kirim ke-2: Kaos + Training + Topi · ' + rp(K2), '#ede9fe')}`)}</div></div>
<div class="k saran"><b>Jawaban & saran saya:</b> dibuat <b>invoice baru</b> (INV-${N}-2), bukan menambah invoice lama. Alasannya:
<ul style="margin:6px 0 0;padding-left:20px"><li>Invoice pertama sudah diterima customer, mungkin sudah dibayar. Kalau nilainya berubah, angka di tangan customer jadi beda dengan di aplikasi.</li>
<li>Pendapatan dicatat di tanggal invoice. Bila invoice lama ditambah, pendapatan kiriman ke-2 ikut masuk bulan lama — bisa bentrok dengan <b>Tutup Buku</b> dan <b>rekap komisi marketing</b> yang sudah dibuat.</li>
<li>1 invoice = 1 surat jalan → mudah dicocokkan dengan barang yang diterima customer.</li>
<li>Nomor tetap satu induk: INV-${N}, INV-${N}-2 → langsung kelihatan dari SO yang sama. <b>DP dipotong di invoice pertama</b>; kalau DP lebih besar dari invoice pertama, sisanya otomatis dipotong di invoice berikutnya.</li>
<li>Supaya customer tetap melihat 1 ringkasan, ada <b>Rekap tagihan SO</b> (1 lembar: semua invoice, yang sudah dibayar, sisa) — bisa dicetak / dikirim WA.</li></ul>
<div style="margin-top:8px">Dua cara lain tetap disediakan: <b>(b) tunggu semua terkirim lalu 1 invoice</b> (centang beberapa surat jalan sekaligus), dan <b>(c) tambahkan ke invoice lama</b> — hanya bila invoice lama belum dibayar, bulan belum Tutup Buku, dan komisi belum direkap.</div></div>
<div class="k"><h2>a. Disarankan — invoice baru untuk kiriman ke-2</h2><div class="ket">Pilihan “Tambahkan ke INV-${N}” terkunci karena invoice itu sudah ada pembayaran.</div>${img('baru')}</div>
<div class="k"><h2>b. Mau 1 invoice saja — tunggu semua terkirim</h2><div class="ket">Kiriman ke-1 tidak langsung ditagih; tetap di “Siap Ditagih” (ada pengingat berapa hari belum ditagih). Setelah kiriman ke-2, centang keduanya → 1 invoice INV-${N}, DP dipotong sekali.</div>${img('tunggu')}</div>
<div class="k"><h2>c. Tambahkan ke invoice lama (terbatas)</h2><div class="ket">Hanya muncul bila invoice lama belum ada pembayaran, bulannya belum Tutup Buku, dan komisinya belum direkap. Invoice perlu dicetak & dikirim ulang ke customer.</div>${img('tambah')}</div>
<div class="k"><h2>Rekap tagihan SO (untuk customer)</h2><div class="ket">Dari detail SO → 🖨 Rekap tagihan. Customer melihat semua tagihan pesanan ini dalam 1 lembar.</div>${rekap}</div>
<div class="k"><h2>Perbandingan</h2><table class="m"><tr><th></th><th>a. Invoice baru (saran)</th><th>b. Tunggu, 1 invoice</th><th>c. Tambah ke invoice lama</th></tr>
<tr><td>Customer menerima</td><td>2 invoice + 1 rekap</td><td>1 invoice</td><td>1 invoice (dicetak ulang)</td></tr>
<tr><td>Tagih cepat</td><td>✅ langsung tiap kirim</td><td>⏳ menunggu kiriman terakhir</td><td>✅</td></tr>
<tr><td>Invoice yang sudah dikirim berubah</td><td>Tidak</td><td>Tidak</td><td>⚠️ Ya</td></tr>
<tr><td>Laporan keuangan & komisi</td><td>Aman</td><td>Aman</td><td>Hanya bila bulan belum ditutup & komisi belum direkap</td></tr>
<tr><td>Cocok untuk</td><td>Pesanan besar, customer bayar per kiriman</td><td>Customer minta 1 tagihan</td><td>Kiriman ke-2 menyusul cepat, invoice lama belum dikirim/dibayar</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-invoice-kirim-bertahap.html'), html);
  console.log('selesai', OUT, TOTAL, DP, K1, K2);
})();
