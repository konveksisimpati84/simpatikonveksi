// Preview: 1 SO = 1 invoice. Setiap pengiriman menambah baris ke invoice yang sama (invoice berjalan).
// Layar asli aplikasi v2026.12.15-7 (menu Invoice) + bagian BARU, dan contoh cetakan invoice. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-invoice-satu-per-so'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0'); const N = `${YYMM}-0001`;
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID'); const ang = (n) => n.toLocaleString('id-ID');
const B = { A: ['Kemeja PDH', 120000], B: ['Celana Bahan', 90000], C: ['Kaos Olahraga', 45000], D: ['Training', 65000], E: ['Topi', 25000] };
const sub = (k) => 60 * B[k][1]; const TOTAL = Object.keys(B).reduce((s, k) => s + sub(k), 0), DP = Math.round(TOTAL * 0.3);
const KIRIM = [{ no: 1, tgl: '18 Des 2026', sj: `SJ-${N}-1`, isi: ['A', 'B'] }, { no: 2, tgl: '22 Des 2026', sj: `SJ-${N}-2`, isi: ['C', 'D'] }, { no: 3, tgl: '5 Jan 2027', sj: `SJ-${N}-3`, isi: ['E'] }];
const BAYAR = [['15 Des 2026', 'DP 30% (KW-' + N + '-1)', DP], ['20 Des 2026', 'Transfer (KW-' + N + '-2)', 6390000]];
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';

// ---------- contoh cetakan invoice (gaya cetak invoice aplikasi) ----------
const cetak = (nKirim, bayarN, versi) => {
  const dikirim = KIRIM.slice(0, nKirim); const sudah = new Set(dikirim.flatMap(k => k.isi)); const belum = Object.keys(B).filter(k => !sudah.has(k));
  const tagih = dikirim.reduce((s, k) => s + k.isi.reduce((a, x) => a + sub(x), 0), 0); const bayar = BAYAR.slice(0, bayarN); const dibayar = bayar.reduce((s, b) => s + b[2], 0);
  const sisa = tagih - dibayar;
  const th = 'background:#1e3a5f;color:#fff;padding:7px 9px;font-size:11px;text-align:left';
  const td = 'padding:7px 9px;border-bottom:1px solid #e2e8f0;font-size:12px';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;color:#1e293b;margin:0;padding:26px 30px;width:794px;box-sizing:border-box}</style></head><body>
  <div style="display:flex;justify-content:space-between;border-bottom:3px solid #1e3a5f;padding-bottom:12px"><div><div style="font-size:18px;font-weight:900;color:#1e3a5f">Simpati Konveksi</div><div style="font-size:10px;color:#64748b">WA admin (contoh)</div></div>
  <div style="text-align:right"><div style="font-size:28px;font-weight:900;color:#1e3a5f">INVOICE</div><div style="font-size:13px;font-weight:700;color:#3b82f6">INV-${N}</div><div style="font-size:11px;color:#64748b">SO-${N} · diperbarui ${versi}</div>
  <div style="display:inline-block;margin-top:5px;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:900;border:2px solid ${sisa <= 0 && !belum.length ? '#16a34a;color:#16a34a">LUNAS' : '#ea580c;color:#ea580c">BELUM LUNAS'}</div></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px"><div style="background:#f4f6f8;border:1px solid #9ca3af;border-radius:8px;padding:9px 12px"><div style="font-size:9px;font-weight:900;color:#475569">TAGIHAN UNTUK</div><div style="font-size:14px;font-weight:900;color:#1e3a5f">Pak Anton (contoh)</div><div style="font-size:11px;color:#64748b">SMA 1 Contoh</div></div>
  <div style="background:#f4f6f8;border:1px solid #9ca3af;border-radius:8px;padding:9px 12px"><div style="font-size:9px;font-weight:900;color:#475569">PESANAN</div><div style="font-size:12px">Total pesanan <b>${rp(TOTAL)}</b> · 5 barang</div><div style="font-size:11px;color:#64748b">Dikirim ${nKirim} kali · ${5 - belum.length}/5 barang</div></div></div>
  <div style="${BARU}margin-top:16px"><table style="width:100%;border-collapse:collapse"><tr><th style="${th}">Barang</th><th style="${th}">Jumlah</th><th style="${th};text-align:right">Harga</th><th style="${th};text-align:right">Total</th></tr>
  ${dikirim.map(k => `<tr><td colspan="4" style="background:#eef2ff;padding:6px 9px;font-size:11px;font-weight:900;color:#1e3a5f">🚚 Kiriman ke-${k.no} · ${k.tgl} · ${k.sj}</td></tr>` + k.isi.map(x => `<tr><td style="${td}">${B[x][0]}</td><td style="${td}">60 pcs</td><td style="${td};text-align:right">${ang(B[x][1])}</td><td style="${td};text-align:right">${ang(sub(x))}</td></tr>`).join('')).join('')}
  ${belum.length ? `<tr><td colspan="4" style="background:#f8fafc;padding:6px 9px;font-size:11px;font-weight:900;color:#64748b">⏳ Belum dikirim — belum ditagih</td></tr>` + belum.map(x => `<tr><td style="${td};color:#94a3b8">${B[x][0]}</td><td style="${td};color:#94a3b8">60 pcs</td><td style="${td};text-align:right;color:#94a3b8">${ang(B[x][1])}</td><td style="${td};text-align:right;color:#94a3b8">(${ang(sub(x))})</td></tr>`).join('') : ''}</table>
  <div style="display:flex;justify-content:space-between;gap:18px;margin-top:12px"><div style="flex:1;font-size:11px"><div style="font-weight:900;color:#475569;margin-bottom:4px">PEMBAYARAN DITERIMA</div>${bayar.map(b => `<div style="display:flex;justify-content:space-between;border-bottom:1px dashed #cbd5e1;padding:3px 0"><span>${b[0]} · ${b[1]}</span><b>${rp(b[2])}</b></div>`).join('')}</div>
  <div style="width:300px;font-size:12px"><div style="display:flex;justify-content:space-between;padding:3px 0"><span>Total yang sudah dikirim</span><b>${rp(tagih)}</b></div><div style="display:flex;justify-content:space-between;padding:3px 0;color:#15803d"><span>Sudah dibayar</span><b>− ${rp(dibayar)}</b></div>
  <div style="display:flex;justify-content:space-between;padding:7px 9px;background:#1e3a5f;color:#fff;border-radius:6px;margin-top:4px;font-size:14px"><b>Sisa tagihan sekarang</b><b>${rp(Math.max(0, sisa))}</b></div>
  ${belum.length ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#64748b"><span>Menyusul setelah dikirim</span><span>${rp(belum.reduce((s, x) => s + sub(x), 0))}</span></div>` : ''}</div></div></div>
  <div style="margin-top:14px;font-size:10.5px;color:#64748b">Transfer ke BANK CONTOH 000 000 0000 a.n. Simpati Konveksi · status terbaru: link pesanan Anda.</div></body></html>`;
};
(async () => {
  // cetakan invoice: setelah kiriman 1, setelah kiriman 3
  { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 900 }, deviceScaleFactor: 2 });
    for (const [n, k, by, v] of [['cetak-1', 1, 1, '18 Des 2026'], ['cetak-2', 2, 2, '22 Des 2026'], ['cetak-3', 3, 2, '5 Jan 2027']]) { await p.setContent(cetak(k, by, v)); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 85, fullPage: true }); }
    await b.close(); }
  // layar aplikasi: Invoice → Siap Ditagih (kiriman ke-3 otomatis masuk INV yang sama) + Daftar Invoice
  { const { b, p } = await buka({ viewport: { width: 1366, height: 900 }, dpr: 2, data: { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], templates: { companyName: 'Simpati Konveksi' }, invoices: [] } });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Invoice')).click()); await p.waitForTimeout(900);
    await p.evaluate(([BARU, TAG, N, v]) => {
      const tab = [...document.querySelectorAll('main button')].find(x => x.textContent.trim() === 'Daftar Invoice');
      const nav = tab.parentElement; [...nav.children].forEach(x => { x.className = x.className.replace('bg-white text-blue-700 shadow', 'text-gray-500'); });
      nav.insertAdjacentHTML('afterbegin', `<span style="flex:1;text-align:center;padding:8px 12px;border-radius:8px;background:#fff;color:#b45309;font:800 14px Inter,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.12)">📦 Siap Ditagih <span style="background:#f59e0b;color:#fff;border-radius:999px;padding:1px 8px;font-size:12px">1</span></span>`);
      let el = nav.nextElementSibling; while (el) { const n = el.nextElementSibling; el.style.display = 'none'; el = n; }
      const td = 'padding:7px 8px;border-top:1px solid #e2e8f0';
      nav.insertAdjacentHTML('afterend', `<div style="font-family:Inter,sans-serif;display:grid;grid-template-columns:1fr 1.1fr;gap:16px;align-items:start;margin-top:12px;${BARU}">
        <div><div style="display:flex;gap:12px;background:#fff;border:1px solid #93c5fd;border-radius:14px;padding:12px 14px"><span style="width:20px;height:20px;border-radius:6px;background:#2563eb;color:#fff;font-size:13px;text-align:center;line-height:20px;flex:none">✓</span>
          <div style="flex:1"><div style="display:flex;justify-content:space-between"><b style="color:#1d4ed8">SJ-${N}-3</b><b>${v.k3}</b></div><div style="font-size:13px">SMA 1 Contoh · 📄 SO-${N} · 5 Jan</div><div style="font-size:12.5px;color:#64748b">Topi 60 pcs</div></div></div>
          <div style="background:#eff6ff;border-left:4px solid #3b82f6;border-radius:8px;padding:9px 12px;font-size:13px;margin-top:10px">SO ini sudah punya invoice <b>INV-${N}</b>. Kiriman ini <b>otomatis ditambahkan</b> ke invoice yang sama — tidak ada nomor invoice baru.</div></div>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;box-shadow:0 4px 14px rgba(0,0,0,.06)">
          <div style="font-weight:900;font-size:16px">🧾 INV-${N} · tambah kiriman ke-3</div><div style="font-size:12.5px;color:#64748b;margin-bottom:6px">1 SO = 1 invoice · harga dari SO-${N}</div>
          <table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="color:#64748b;font-size:11.5px;text-align:left"><th style="padding:3px 8px">Kiriman</th><th>Isi</th><th style="text-align:right;padding-right:8px">Nilai</th></tr>
          <tr><td style="${td}">ke-1 · 18 Des</td><td style="${td}">Kemeja, Celana</td><td style="${td};text-align:right">${v.k1}</td></tr>
          <tr><td style="${td}">ke-2 · 22 Des</td><td style="${td}">Kaos, Training</td><td style="${td};text-align:right">${v.k2}</td></tr>
          <tr style="background:#eff6ff;font-weight:800"><td style="${td}">ke-3 · 5 Jan ✚</td><td style="${td}">Topi</td><td style="${td};text-align:right">${v.k3}</td></tr>
          <tr style="font-weight:900"><td style="${td}" colspan="2">Total invoice (semua terkirim)</td><td style="${td};text-align:right">${v.total}</td></tr>
          <tr style="color:#047857"><td style="padding:3px 8px" colspan="2">Sudah dibayar (DP + transfer 20 Des)</td><td style="text-align:right;padding-right:8px">− ${v.bayar}</td></tr>
          <tr style="font-weight:900;font-size:15px;border-top:2px solid #0f172a"><td style="padding:7px 8px" colspan="2">Sisa tagihan</td><td style="text-align:right;padding-right:8px">${v.sisa}</td></tr></table>
          <div style="font-size:12px;color:#64748b;margin-top:6px">Pendapatan kiriman ke-3 dicatat <b>5 Jan</b> (bulan Januari). Baris kiriman ke-1 & ke-2 (Desember) tidak berubah, jadi aman walau Desember sudah Tutup Buku.</div>
          <span style="display:block;text-align:center;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border-radius:12px;padding:11px;font-weight:800;margin-top:10px">Tambahkan ke INV-${N} & kirim ke customer</span></div></div>
        <div style="font-family:Inter,sans-serif;margin-top:16px;${BARU}"><div style="font-weight:900;font-size:15px;margin-bottom:6px">Daftar Invoice ${TAG}</div>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;display:grid;grid-template-columns:1.4fr 1.2fr 1fr 1fr;gap:12px;align-items:center">
          <div><b style="color:#1d4ed8">INV-${N}</b> <span style="font-size:12px;color:#64748b">· 📄 SO-${N}</span><div style="font-size:13px">Pak Anton (contoh) · SMA 1 Contoh</div></div>
          <div><div style="font-size:12px;color:#64748b">Kiriman 3 · semua barang terkirim</div><div style="display:flex;gap:3px;margin-top:4px"><i style="height:6px;flex:1;background:#22c55e;border-radius:9px"></i><i style="height:6px;flex:1;background:#22c55e;border-radius:9px"></i><i style="height:6px;flex:1;background:#22c55e;border-radius:9px"></i></div></div>
          <div style="text-align:right"><div style="font-size:12px;color:#64748b">Total</div><b>${v.total}</b></div>
          <div style="text-align:right"><div style="font-size:12px;color:#64748b">Sisa</div><b style="color:#c2410c">${v.sisa}</b></div></div></div>`);
      nav.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -12);
    }, [BARU, TAG, N, { k1: rp(sub('A') + sub('B')), k2: rp(sub('C') + sub('D')), k3: rp(sub('E')), total: rp(TOTAL), bayar: rp(DP + 6390000), sisa: rp(TOTAL - DP - 6390000) }]);
    await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/app-siap-ditagih.jpg`, type: 'jpeg', quality: 84 }); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: 1 SO = 1 invoice</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.tiga{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}b.j{display:block;font-size:13px;margin-bottom:4px}.alur{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;font-size:14px}.alur span{background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:7px 11px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:860px){.tiga{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>🧾 1 SO = 1 invoice (invoice bertambah setiap kirim)</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 + contoh cetakan · data contoh · garis biru putus-putus = usulan BARU · belum dikerjakan</div>
<div class="k saran"><b>Jawaban: bisa.</b> Customer cukup pegang <b>1 nomor invoice</b> untuk 1 SO, walaupun barang dikirim 3 kali.
<div class="alur" style="margin:10px 0"><span>📄 SO-${N}</span>→<span>🚚 kirim ke-1 → INV-${N} dibuat</span>→<span>🚚 kirim ke-2 → ditambahkan ke INV-${N}</span>→<span>🚚 kirim ke-3 → ditambahkan ke INV-${N}</span></div>
<b>Cara kerjanya (mudahnya):</b>
<ul style="margin:6px 0 0;padding-left:20px"><li>Invoice pertama dibuat saat kiriman pertama. Kiriman berikutnya <b>otomatis menambah baris</b> di invoice yang sama, dikelompokkan “Kiriman ke-1, ke-2, ke-3”.</li>
<li>Barang yang <b>belum dikirim</b> ikut tampil di invoice (abu-abu, “belum ditagih”), jadi customer langsung tahu sisanya menyusul.</li>
<li>Semua pembayaran (DP, transfer) tercatat di invoice yang sama. Yang ditagih = barang yang sudah dikirim − yang sudah dibayar.</li>
<li>Invoice dicetak / dikirim ulang dengan tulisan “diperbarui (tanggal)”. Link customer selalu menampilkan versi terbaru.</li></ul></div>
<div class="k"><h2>1. Cetakan invoice yang diterima customer</h2><div class="ket">Nomor tetap <b>INV-${N}</b>. Setiap kirim, isinya bertambah.</div>
<div class="tiga"><div><b class="j">Setelah kiriman ke-1</b>${img('cetak-1')}</div><div><b class="j">Setelah kiriman ke-2</b>${img('cetak-2')}</div><div><b class="j">Setelah kiriman ke-3 (semua terkirim)</b>${img('cetak-3')}</div></div></div>
<div class="k"><h2>2. Di aplikasi: kiriman baru otomatis masuk invoice SO yang sama</h2>${img('app-siap-ditagih')}</div>
<div class="k"><h2>Yang perlu Anda ketahui (jujur)</h2><table class="m"><tr><th>Hal</th><th>Penjelasan</th></tr>
<tr><td>Laporan keuangan</td><td>Walau invoicenya satu, <b>pendapatan tetap dicatat per kiriman</b> di tanggal kirimnya. Jadi laporan bulanan tetap benar.</td></tr>
<tr><td>Tutup Buku</td><td>Kiriman yang sudah masuk bulan yang ditutup <b>tidak bisa diubah</b>; kiriman baru tetap bisa ditambahkan (masuk bulan baru).</td></tr>
<tr><td>Komisi marketing</td><td>Dihitung per kiriman (bulan kirimnya). Komisi bulan yang sudah direkap tidak berubah. <i>Ini perubahan cara hitung komisi untuk invoice dari SO; invoice lama tetap seperti sekarang.</i></td></tr>
<tr><td>Jatuh tempo & piutang</td><td>Satu angka sisa tagihan. Jatuh tempo mengikuti kiriman terakhir yang belum dibayar.</td></tr>
<tr><td>Hapus / batal</td><td>Hanya kiriman terakhir yang bisa dikeluarkan dari invoice (bila belum ada pembayaran setelahnya & bulannya belum ditutup).</td></tr>
<tr><td>Invoice manual & invoice lama</td><td>Tidak berubah.</td></tr>
<tr><td>Kecepatan & biaya</td><td>Tidak ada pengambilan data tambahan. Biaya tidak naik.</td></tr></table></div>
<div class="k"><h2>Perbandingan dengan usulan sebelumnya</h2><table class="m"><tr><th></th><th>1 SO = 1 invoice (usulan ini)</th><th>Invoice per kiriman (usulan sebelumnya)</th></tr>
<tr><td>Yang diterima customer</td><td>✅ 1 invoice, isinya lengkap</td><td>3 invoice + rekap</td></tr>
<tr><td>Customer bingung?</td><td>✅ Tidak — semua barang & pembayaran di 1 lembar</td><td>Bisa bertanya “yang lain bagaimana?”</td></tr>
<tr><td>Tagih tiap kirim</td><td>✅ Ya (invoice dikirim ulang dengan sisa terbaru)</td><td>✅ Ya</td></tr>
<tr><td>Pekerjaan pembuatan</td><td>Lebih banyak (pendapatan & komisi per kiriman)</td><td>Lebih sederhana</td></tr></table>
<div style="margin-top:8px;font-size:14px"><b>Saran saya:</b> pakai <b>1 SO = 1 invoice</b> sesuai keinginan Anda. Link SO untuk customer tetap ada (status pesanan + upload bukti bayar) dan menampilkan invoice yang sama.</div></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-invoice-satu-per-so.html'), html);
  console.log('selesai', OUT);
})();
