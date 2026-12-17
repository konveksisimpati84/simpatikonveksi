// Preview: tampilan & hasil cetak Sales Order dibanding Invoice.
// Cetak Invoice & Kwitansi Saldo memakai fungsi cetak ASLI dari src/app.jsx (diambil apa adanya, data contoh).
// Cetak SO = usulan, memakai gaya (CSS) yang sama persis dengan cetak Invoice.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-cetak-so-vs-invoice'); fs.mkdirSync(OUT, { recursive: true });
const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'app.jsx'), 'utf8').split('\n');

// Ambil potongan fungsi dari app.jsx: mulai baris yang memuat `awal` (dan berisi `ciri`), sampai baris penutup dengan indentasi sama.
const ambil = (awal, ciri) => {
  for (let i = 0; i < SRC.length; i++) {
    if (!SRC[i].includes(awal)) continue;
    const indent = SRC[i].match(/^ */)[0];
    let j = i + 1; while (j < SRC.length && SRC[j] !== indent + '};') j++;
    const isi = SRC.slice(i, j + 1).join('\n');
    if (!ciri || isi.includes(ciri)) return isi;
  }
  throw new Error('fungsi tidak ditemukan: ' + awal);
};
const kodeInvoice = ambil('const printInvoice = (inv) => {', 'inv-label');
const kodeKwitansi = ambil('const printDpReceipt = (dp, clientName) => {');
const kodeTerbilang = ambil('const terbilangRupiah = (n) => {');

const templates = { companyName: 'SIMPATI KONVEKSI', companyContact: 'Alamat & No. HP (contoh)', paymentBank1: 'BANK', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi (contoh)' };
const jalankan = (kode, panggil) => {
  let hasil = '';
  const fn = new Function('templates', `
    const window = { open: () => ({ document: { open(){}, write(h){ __out(h); }, close(){} }, focus(){}, print(){} }) };
    const setTimeout = () => {}; const showToast = () => {};
    const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(parseInt(num) || 0);
    const safeMoney = (v) => Number(v) || 0; const toLocalDateStr = () => '2026-12-13';
    const getInvoiceItems = (inv) => inv.invoiceItems;
    const getInvoiceSizeTotal = (s) => ({ total: safeMoney(s.qty) * safeMoney(s.pricePerPcs) });
    const getInvoiceTotals = (inv) => { const t = inv.invoiceItems.reduce((a, it) => a + it.sizes.reduce((b, s) => b + s.qty * s.pricePerPcs, 0), 0); return { subtotal: t, total: t, lineDiscount: 0, globalDiscount: 0, shippingCost: 0 }; };
    const getInvoicePcsTotal = (inv) => inv.invoiceItems.reduce((a, it) => a + it.sizes.reduce((b, s) => b + s.qty, 0), 0);
    const getInvoiceLinkedDpAmount = (inv) => inv.linkedDp || 0; const getInvoiceDpAmount = () => 0; const getInvoiceDp = () => ({});
    const getInvoicePayments = () => []; const getInvoicePaidTotal = (inv) => inv.linkedDp || 0;
    ${kodeTerbilang}
    ${kode}
    ${panggil}`);
  globalThis.__out = (h) => { hasil = h; };
  fn(templates); return hasil;
};

const ukuran = (o, harga) => Object.entries(o).map(([size, qty]) => ({ size, qty, pricePerPcs: harga }));
const inv = { id: 'INV-2612-0045', date: '2026-12-18', customer: 'Koperasi Guru (contoh)', address: 'SMA Negeri 3 (contoh)', marketing: 'Rina',
  note: 'SJ-2612-0030, SJ-2612-0031 · dari SO-2612-0001', linkedDp: 3000000,
  invoiceItems: [
    { productionType: 'Setelan PDH Guru', sizes: ukuran({ S: 8, M: 13, L: 11, XL: 6 }, 285000) },
    { productionType: 'Kaos Olahraga', sizes: ukuran({ S: 20, M: 40, L: 40, XL: 20 }, 65000) }] };
const htmlInvoice = jalankan(kodeInvoice, 'printInvoice(' + JSON.stringify(inv) + ');');
const htmlKwitansi = jalankan(kodeKwitansi, `printDpReceipt(${JSON.stringify({ id: 'DP-2612-0007', amount: 3000000, date: '2026-12-13', method: 'Transfer', note: 'DP SO-2612-0001' })}, 'Koperasi Guru (contoh)');`);
if (!htmlInvoice.includes('INVOICE') || !htmlKwitansi.includes('KWITANSI SALDO')) throw new Error('fungsi cetak asli gagal dijalankan');

// ===== Cetak SO (usulan): CSS sama dengan invoice =====
const css = htmlInvoice.match(/<style>([\s\S]*?)<\/style>/)[1];
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
const sz = (o, unit) => Object.entries(o).map(([k, v]) => `${k}: ${v} ${unit}`).join('<br/>');
const htmlSO = `<!DOCTYPE html><html><head><title>SO</title><style>${css}
.so-badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:10px;font-weight:900;margin-top:5px;border:2px solid #2563eb;color:#2563eb;background:#2563eb15}
.isi{font-size:10.5px;color:#475569;line-height:1.6;margin-top:3px}
.footer-section.dua{justify-content:space-between}
</style></head><body><div class="page">
<div class="header">
  <div class="brand"><div class="brand-text"><div class="co-name">SIMPATI KONVEKSI</div><div class="co-contact">Alamat & No. HP (contoh)</div></div></div>
  <div class="inv-right">
    <div class="inv-label">SALES ORDER</div>
    <div class="inv-num">SO-2612-0001</div>
    <div class="inv-date">Tanggal: 2026-12-13 · Deadline: <b style="color:#1e3a5f">2027-01-20</b></div>
    <div class="so-badge">KONFIRMASI PESANAN · BUKAN TAGIHAN</div>
  </div>
</div>
<div class="parties">
  <div class="party-box"><div class="party-label">Dari / Penjual</div><div class="party-name">SIMPATI KONVEKSI</div><div class="party-detail">Alamat & No. HP (contoh)</div></div>
  <div class="party-box"><div class="party-label">Pemesan</div><div class="party-name">Koperasi Guru (contoh)</div><div class="party-detail">Instansi: SMA Negeri 3 (contoh)</div><div class="party-detail" style="margin-top:4px;font-size:10px">Marketing: <b>Rina</b></div></div>
</div>
<div class="items-section"><table>
  <thead><tr><th style="width:30px" class="c">No.</th><th style="width:170px">Barang</th><th>Rincian Ukuran</th><th style="width:75px" class="c">Jumlah</th><th style="width:95px" class="r">Harga</th><th style="width:110px" class="r">Subtotal</th></tr></thead>
  <tbody>
    <tr><td class="c">1</td><td><b>Kaos Olahraga</b></td><td class="sz-col">${sz({ S: 20, M: 40, L: 40, XL: 20 }, 'pcs')}</td><td class="c">120 pcs</td><td class="r">${rp(65000)}<div style="font-size:9px;color:#64748b">/pcs</div></td><td class="r"><b>${rp(7800000)}</b></td></tr>
    <tr><td class="c">2</td><td><b>Setelan PDH Guru</b><div class="isi">Isi per setel:<br/>① Kemeja PDH · ${rp(175000)}<br/>② Celana Bahan · ${rp(110000)}</div></td><td class="sz-col">${sz({ S: 8, M: 14, L: 12, XL: 6 }, 'setel')}</td><td class="c">40 setel</td><td class="r">${rp(285000)}<div style="font-size:9px;color:#64748b">/setel</div></td><td class="r"><b>${rp(11400000)}</b></td></tr>
    <tr><td colspan="3" class="r" style="background:#1e3a5f;color:#fff;font-size:11px;font-weight:700;padding:9px 10px">Total Pesanan</td><td class="c" style="background:#1e3a5f;color:#fff;font-weight:900;padding:9px 10px;font-size:11px">120 pcs<br/>40 setel</td><td colspan="2" class="r" style="background:#1e3a5f;color:#fff;font-weight:900;padding:9px 10px">${rp(19200000)}</td></tr>
  </tbody></table></div>
<div class="totals-section">
  <div class="note-box"><div class="note-label">Catatan</div><div class="note-text">Lembar ini konfirmasi pesanan, <b>bukan tagihan</b>. Tagihan resmi berupa <b>Invoice</b> sesuai barang yang sudah dikirim.<br/>Mohon dicek jumlah, ukuran &amp; harga sebelum produksi dimulai.</div></div>
  <div class="amounts">
    <div class="amount-row" style="font-size:13px;font-weight:800"><span>Total Pesanan</span><span style="color:#1e3a5f">${rp(19200000)}</span></div>
    <div class="amount-row"><span class="label">DP diterima <span style="font-size:9px;color:#94a3b8">(2026-12-13)</span></span><span class="val" style="color:#16a34a">- ${rp(3000000)}</span></div>
    <div class="amount-row total-final"><span>Sisa (perkiraan)</span><span style="color:#1e3a5f">${rp(16200000)}</span></div>
    <div style="font-size:9.5px;color:#94a3b8;margin-top:4px">Sisa ditagih lewat invoice setelah barang dikirim.</div>
  </div>
</div>
<div style="margin:16px 0 0 0;padding:12px 16px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;font-size:12px;">
  <div style="font-weight:700;color:#0369a1;margin-bottom:8px;font-size:11px;text-transform:uppercase;letter-spacing:.05em;">Pembayaran Transfer ke:</div>
  <div style="display:flex;align-items:center;gap:10px;"><div style="background:#0369a1;color:white;font-weight:800;font-size:11px;padding:4px 10px;border-radius:4px;">BANK</div><div><div style="font-weight:700;font-size:13px;color:#0c4a6e;">000 000 0000</div><div style="color:#475569;font-size:11px;">a.n. Simpati Konveksi (contoh)</div></div></div>
</div>
<div class="footer-section dua">
  <div class="sign-box"><div class="sign-title">Pemesan,</div><div class="sign-space"></div><div class="sign-name">Koperasi Guru (contoh)</div><div class="sign-sub">nama &amp; tanda tangan</div></div>
  <div class="sign-box"><div class="sign-title">Hormat Kami,</div><div class="sign-space"></div><div class="sign-name">SIMPATI KONVEKSI</div><div class="sign-sub">Administration</div></div>
</div>
</div></body></html>`;

// Tampilan kertas di layar (abu-abu + bayangan), tidak mengubah isi cetakan.
const kertas = '<style>html{background:#cbd5e1}body{padding:24px!important}.page,.cut-wrap{background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);padding:12mm 14mm!important}</style>';
const fotoCetak = async (b, html, nama, lebar, tanda, tinggi = 900) => {
  const p = await b.newPage({ viewport: { width: lebar, height: tinggi }, deviceScaleFactor: 1.6 });
  await p.setContent(html.replace('</head>', kertas + '</head>'));
  if (tanda) await p.evaluate(tanda);
  await p.screenshot({ path: `${OUT}/${nama}.jpg`, fullPage: true, type: 'jpeg', quality: 82 }); await p.close();
};

(async () => {
  const b = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
  await fotoCetak(b, htmlSO, '2-cetak-sales-order', 900);
  // Invoice asli; baris paket diberi tanda BARU (yang akan ditambah: kata "setel" & isi paket).
  await fotoCetak(b, htmlInvoice, '3-cetak-invoice', 900, () => {
    const r = document.querySelectorAll('.items-section tbody tr')[0].children;
    r[1].innerHTML += '<div style="font-size:10.5px;color:#475569;line-height:1.6;margin-top:3px">Isi per setel:<br/>① Kemeja PDH<br/>② Celana Bahan</div>';
    r[2].innerHTML = r[2].innerHTML.replace(/pcs/g, 'setel'); r[3].innerHTML = '38 setel'; r[4].innerHTML += '<div style="font-size:9px;color:#64748b">/setel</div>';
    for (const td of [r[1], r[2], r[3], r[4]]) td.style.outline = '2px dashed #2563eb';
    const tot = document.querySelectorAll('.items-section tbody tr'); const t = tot[tot.length - 1].children[1];
    t.innerHTML = '120 pcs<br/>38 setel'; t.style.outline = '2px dashed #93c5fd'; t.style.fontSize = '11px';
    const lbl = document.createElement('div'); lbl.textContent = 'BARU: baris paket ditulis "setel" + isi paket';
    lbl.style.cssText = 'position:absolute;background:#2563eb;color:#fff;font:700 11px Arial;padding:3px 8px;border-radius:5px';
    const box = r[1].getBoundingClientRect(); lbl.style.left = (box.left + scrollX) + 'px'; lbl.style.top = (box.top + scrollY - 20) + 'px'; document.body.appendChild(lbl);
  });
  await fotoCetak(b, htmlKwitansi, '4-kwitansi-dp', 900, null, 300);
  await b.close();

  // Layar detail SO di aplikasi asli + tombol cetak (BARU)
  const { b: b2, p } = await buka({ dpr: 2 });
  await p.addScriptTag({ content: HELP });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Input Order').click());
  await p.waitForTimeout(1200);
  await p.evaluate(() => {
    const s = __st; __tambahMenuSO(true); __judul('Sales Order');
    const kotak = (a, v) => `<div style="${s.card};margin:0;padding:12px 16px"><div style="font-size:12px;color:#6b7280">${a}</div><div style="font-size:19px;font-weight:800">${v}</div></div>`;
    document.querySelector('main').children[0].innerHTML = `<div style="font-family:Inter,sans-serif">
      <div style="font-size:13px;color:#2563eb;font-weight:600;margin-bottom:6px">← Daftar Sales Order</div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
        <div><h2 style="font-size:26px;font-weight:700;margin:0">SO-2612-0001 <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:2px 10px;font-size:13px;vertical-align:5px">Produksi</span></h2>
        <div style="color:#6b7280;margin:2px 0 14px">SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh) · marketing Rina · deadline 20 Jan 2027</div></div>
        <div style="${s.baru};display:flex;gap:8px;padding:8px 10px;white-space:nowrap">${s.tag}<span style="${s.btnP}">🖨 Cetak SO</span><span style="${s.btnO}">🧾 Kwitansi DP</span><span style="${s.btnO}">✏️ Ubah</span></div></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px">${kotak('Total SO', 'Rp 19.200.000')}${kotak('DP diterima', 'Rp 3.000.000')}${kotak('Sudah ditagih', 'Rp 0')}${kotak('Sisa (perkiraan)', 'Rp 16.200.000')}</div>
      <div style="${s.card}"><b style="font-size:16px">Rincian pesanan</b>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px 0">Barang</td><td>Ukuran</td><td style="text-align:right">Jumlah</td><td style="text-align:right">Harga</td><td style="text-align:right">Subtotal</td><td style="text-align:right">Order produksi</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">👕 Kaos Olahraga</td><td style="font-size:13px;color:#6b7280">S 20 · M 40 · L 40 · XL 20</td><td style="text-align:right">120 pcs</td><td style="text-align:right">Rp 65.000</td><td style="text-align:right">Rp 7.800.000</td><td style="text-align:right;color:#047857;font-weight:700">✓ ORD-414</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">📦 <b style="color:#5b21b6">Setelan PDH Guru</b><br><span style="font-size:12px;color:#6b7280;padding-left:22px">① Kemeja PDH Rp 175.000 · ② Celana Bahan Rp 110.000</span></td><td style="font-size:13px;color:#6b7280">S 8 · M 14 · L 12 · XL 6</td><td style="text-align:right">40 setel</td><td style="text-align:right">Rp 285.000</td><td style="text-align:right">Rp 11.400.000</td><td style="text-align:right;color:#047857;font-weight:700">✓ ORD-412 · ✓ ORD-413</td></tr>
        <tr style="border-top:2px solid #111827;font-weight:800"><td style="padding:9px 0" colspan="4">Total pesanan</td><td style="text-align:right">Rp 19.200.000</td><td></td></tr></table></div>
      <div style="${s.card};color:#6b7280;font-size:13px">Riwayat: 13 Des · SO dibuat (Rina) · DP Rp 3.000.000 masuk Saldo DP (kwitansi DP-2612-0007) · 14 Des · order produksi dibuat dari SO</div></div>`;
  });
  await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/1-layar-detail-so.jpg`, type: 'jpeg', quality: 80 }); await b2.close();
  console.log('selesai', OUT);
})();
