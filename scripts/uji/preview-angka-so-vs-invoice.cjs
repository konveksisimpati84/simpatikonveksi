// Preview: beda angka SO (seluruh pesanan) vs invoice (barang yang sudah dikirim), dan ke mana masuk di laporan keuangan.
// Layar asli aplikasi v2026.12.15-7 + bagian BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-angka-so-vs-invoice'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const N = `${YYMM}-0001`; const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
const B = [['A', 'Kemeja PDH', 120000], ['B', 'Celana Bahan', 90000], ['C', 'Kaos Olahraga', 45000], ['D', 'Training', 65000], ['E', 'Topi', 25000]];
const TOTAL = B.reduce((s, b) => s + 60 * b[2], 0);
const so1 = { id: 'SO-s1', nomor: `SO-${N}`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Pak Anton (contoh)', clientId: 'C1', instansi: 'SMA 1 Contoh', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000', status: 'produksi', shareToken: TOKEN, disetujuiAt: iso, disetujuiOleh: 'Admin', dpDiterima: 6210000,
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 6210000, tanggal: iso.slice(0, 10), metode: 'Transfer', oleh: 'Admin', at: iso }],
  items: B.map(b => ({ id: b[0], tipe: 'satuan', jenis: b[1], sizes: sz({ S: 15, M: 20, L: 20, XL: 5 }, b[2]) })), dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Pak Anton (contoh)', clientDpPayments: [] }], templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so1], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const W = { pesan: '#475569', kirim: '#7c3aed', bayar: '#15803d', tagih: '#c2410c', sisa: '#0f172a' };
// keadaan contoh: per 28 Des (kiriman 1 & 2, DP 1–4)
const K = { total: TOTAL, kirim: 19200000, bayar: 17600000 };
(async () => {
  const { b, p } = await buka({ viewport: { width: 1366, height: 900 }, dpr: 2, data });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(700);
  await p.click(`[data-so-baris="SO-${N}"]`); await p.waitForTimeout(800);
  await p.evaluate(([BARU, TAG, N, W, v]) => {
    const det = document.querySelector('[data-so-detail]'); const ke3 = det.children[2] || det.lastElementChild;
    const kotak = (warna, judul, nilai, ket) => `<div style="background:#fff;border:1px solid #e2e8f0;border-top:5px solid ${warna};border-radius:14px;padding:11px 13px"><div style="font-size:12px;color:#64748b;font-weight:700">${judul}</div><div style="font-size:19px;font-weight:900;color:${warna}">${nilai}</div><div style="font-size:11.5px;color:#64748b">${ket}</div></div>`;
    ke3.insertAdjacentHTML('beforebegin', `<div style="font-family:Inter,sans-serif;background:#f8fafc;border-radius:16px;padding:14px;${BARU}">
      <div style="font-weight:900;font-size:16px;margin-bottom:8px">📊 Ringkasan keuangan SO-${N} ${TAG}</div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">
      ${kotak(W.pesan, '① Total pesanan', v.total, 'nilai semua barang di SO')}
      ${kotak(W.kirim, '② Sudah dikirim', v.kirim, '= isi INV-' + N + ' (4 dari 5 barang)')}
      ${kotak(W.bayar, '③ Sudah dibayar', v.bayar, 'DP 1–DP 4 · sama di SO & invoice')}
      ${kotak(W.tagih, '④ Tagihan sekarang', v.tagih, '② − ③ · yang harus dibayar')}
      ${kotak(W.sisa, '⑤ Sisa seluruh pesanan', v.sisa, '① − ③ · termasuk yang belum dikirim')}</div>
      <div style="margin-top:10px;background:#fff;border-radius:10px;padding:8px 12px;font-size:13px;display:flex;align-items:center;gap:10px"><span style="white-space:nowrap;font-weight:700">Progres kirim</span>
      <div style="flex:1;height:12px;background:#e2e8f0;border-radius:9px;position:relative"><div style="width:${v.pKirim}%;height:12px;background:${W.kirim};border-radius:9px"></div><div style="position:absolute;left:0;top:0;width:${v.pBayar}%;height:12px;border-right:3px solid ${W.bayar}"></div></div>
      <span style="font-size:12px;color:#64748b;white-space:nowrap">ungu = dikirim ${v.pKirim}% · garis hijau = dibayar ${v.pBayar}%</span></div></div>`);
    const ob = document.querySelector('[data-so-order-barang]'); if (ob) { let c = ob; while (c.parentElement && c.parentElement !== det) c = c.parentElement; c.style.display = 'none'; }
    ke3.previousElementSibling.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -16);
  }, [BARU, TAG, N, W, { total: rp(K.total), kirim: rp(K.kirim), bayar: rp(K.bayar), tagih: rp(K.kirim - K.bayar), sisa: rp(K.total - K.bayar), pKirim: Math.round(K.kirim / K.total * 100), pBayar: Math.round(K.bayar / K.total * 100) }]);
  await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/1-detail-so-ringkasan.jpg`, type: 'jpeg', quality: 84, clip: { x: 256, y: 64, width: 1110, height: 470 } });
  await b.close();

  // ---------- halaman ----------
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const MOM = [
    { t: '17 Des — DP 1 & 2 masuk, belum ada kiriman', kirim: 0, bayar: 6210000, brg: 'belum ada' },
    { t: '18 Des — kiriman ke-1 (Kemeja, Celana)', kirim: 12600000, bayar: 6210000, brg: 'Kemeja, Celana' },
    { t: '28 Des — kiriman ke-2 sudah, DP 3 & 4 masuk', kirim: 19200000, bayar: 17600000, brg: 'Kemeja, Celana, Kaos, Training' },
    { t: '8 Jan — kiriman ke-3 & pelunasan', kirim: TOTAL, bayar: TOTAL, brg: 'semua (5 barang)' }];
  const baris = (l, n, w, b) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;${b ? 'border-top:2px solid #0f172a;font-weight:900' : ''}"><span>${l}</span><b style="color:${w};white-space:nowrap">${n}</b></div>`;
  const momen = MOM.map(m => { const tg = Math.max(0, m.kirim - m.bayar), lebih = Math.max(0, m.bayar - m.kirim); return `<div class="k"><h2>${m.t}</h2><div class="dua">
    <div class="doc"><div class="dh" style="background:#334155">📄 SO-${N} <span>seluruh pesanan</span></div>
      ${baris('① Total pesanan (5 barang)', rp(TOTAL), W.pesan)}${baris('② Sudah dikirim', rp(m.kirim), W.kirim)}${baris('③ Sudah dibayar', rp(m.bayar), W.bayar)}${baris('④ Tagihan sekarang', rp(tg), W.tagih)}${baris('⑤ Sisa seluruh pesanan', rp(TOTAL - m.bayar), W.sisa, 1)}</div>
    <div class="doc"><div class="dh" style="background:#1e3a5f">🧾 INV-${N} <span>barang yang sudah dikirim</span></div>
      ${m.kirim === 0 ? `<div style="color:#64748b;padding:14px 0">Belum ada invoice (belum ada barang dikirim).<br>Uang ${rp(m.bayar)} tercatat sebagai <b>uang muka</b> di SO.</div>` :
      `${baris('Barang: ' + m.brg, rp(m.kirim), W.kirim)}${baris('Sudah dibayar', '− ' + rp(Math.min(m.bayar, m.kirim)), W.bayar)}${baris(tg === 0 && m.kirim === TOTAL ? 'Sisa tagihan · LUNAS ✅' : 'Sisa tagihan sekarang', rp(tg), W.tagih, 1)}${m.kirim < TOTAL ? `<div style="color:#64748b;font-size:12.5px;padding-top:4px">⏳ Menyusul (belum ditagih): ${rp(TOTAL - m.kirim)}</div><div style="display:flex;justify-content:space-between;font-size:13px;color:#334155"><span>Sisa seluruh pesanan</span><b>${rp(TOTAL - m.bayar)}</b></div>` : ''}${lebih ? `<div style="color:#64748b;font-size:12.5px">Kelebihan bayar ${rp(lebih)} → untuk kiriman berikutnya</div>` : ''}`}</div></div>
    <div class="lap"><b>Laporan keuangan saat itu:</b> Pendapatan <b>${rp(m.kirim)}</b> · Kas masuk <b>${rp(m.bayar)}</b> · Piutang <b>${rp(tg)}</b> · Uang muka customer <b>${rp(lebih)}</b></div></div>`; }).join('');
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: angka SO vs invoice</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:17px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:16px}.doc{border:1px solid #cbd5e1;border-radius:12px;padding:0 14px 12px;font-size:14px;overflow:hidden}.dh{color:#fff;margin:0 -14px 8px;padding:8px 14px;font-weight:900}.dh span{font-weight:500;opacity:.85;font-size:12.5px;margin-left:6px}.lap{margin-top:10px;background:#f8fafc;border-radius:10px;padding:8px 12px;font-size:13.5px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:860px){.dua{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>📊 Angka di SO vs di invoice — kenapa beda?</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 + usulan · data contoh · garis biru putus-putus = BARU · belum dikerjakan</div>
<div class="k saran"><b>Benar.</b> Selama barang belum terkirim semua, angkanya memang beda — dan itu <b>disengaja</b>:
<ul style="margin:6px 0 0;padding-left:20px"><li><b>SO = seluruh pesanan</b> (${rp(TOTAL)}). Angka ini tetap.</li>
<li><b>Invoice = barang yang sudah dikirim.</b> Angkanya bertambah setiap kirim sampai <b>sama dengan SO</b> saat semua barang terkirim.</li>
<li><b>Pembayaran sama persis</b> di SO dan invoice (1 daftar).</li>
<li>Di akhir (semua terkirim & lunas) <b>SO dan invoice sama</b>: ${rp(TOTAL)}, sisa Rp 0.</li></ul>
<div style="margin-top:8px">Supaya customer tidak bingung, kedua angka selalu ditulis berdampingan di SO, invoice, dan link customer: <b>“Tagihan sekarang”</b> (yang harus dibayar sekarang) dan <b>“Sisa seluruh pesanan”</b> (termasuk yang belum dikirim).</div></div>
<div class="k"><h2>5 angka yang selalu tampil (detail SO)</h2>${img('1-detail-so-ringkasan')}</div>
${momen}
<div class="k"><h2>Ke mana masuk di laporan keuangan?</h2><table class="m"><tr><th>Angka</th><th>Di laporan</th><th>Alasan</th></tr>
<tr><td>① Total pesanan (SO)</td><td>Tidak dihitung sebagai pendapatan. Tampil sebagai “nilai pesanan”.</td><td>Barang belum tentu jadi / dikirim.</td></tr>
<tr><td>② Sudah dikirim (invoice)</td><td><b>Pendapatan</b>, di bulan barang dikirim.</td><td>Penjualan dianggap terjadi saat barang diserahkan.</td></tr>
<tr><td>③ Sudah dibayar</td><td><b>Kas / bank masuk</b>, di tanggal bayar.</td><td>Uang benar-benar diterima.</td></tr>
<tr><td>④ Tagihan sekarang</td><td><b>Piutang</b>.</td><td>Barang sudah diterima, belum dibayar.</td></tr>
<tr><td>Bayar lebih dari yang dikirim</td><td><b>Uang muka customer</b> (Saldo DP).</td><td>Uang sudah masuk, barang belum diserahkan.</td></tr></table>
<div style="margin-top:8px;font-size:14px">Cara hitung ini <b>sama dengan sekarang</b> (DP = uang muka, invoice = pendapatan). Yang baru hanya: 1 invoice per SO yang bertambah, dan angka-angkanya ditampilkan berdampingan.</div></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-angka-so-vs-invoice.html'), html);
  console.log('selesai');
})();
