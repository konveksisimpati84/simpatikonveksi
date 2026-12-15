// Preview: cetak Sales Order & cetak Invoice dibuat SAMA (kolom, harga per ukuran dikelompokkan, paket cukup harga paket).
// Cetak Invoice asli diambil dari src/app.jsx; cetak SO asli dari aplikasi. Bagian BARU bergaris biru. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-cetak-harga-sama'); fs.mkdirSync(OUT, { recursive: true });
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
const inv = { id: 'INV-2612-0045', date: '2026-12-18', customer: 'Andris (contoh)', address: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', note: 'dari SO-2612-0001', linkedDp: 600000,
  invoiceItems: [{ productionType: 'Bawahan Kemeja HW', sizes: [...ukuran({ S: 5, M: 5, L: 5 }, 10000), ...ukuran({ XL: 10 }, 40000)] }, { productionType: 'Setelan Olah Raga', sizes: ukuran({ S: 10, M: 10, L: 10 }, 35000) }] };
const htmlInvoice = jalankan(kodeInvoice, 'printInvoice(' + JSON.stringify(inv) + ');');
if (!htmlInvoice.includes('INVOICE')) throw new Error('cetak invoice asli gagal');
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO = { id: 'SO-s1', nomor: `SO-${YYMM}-0001`, tanggal: '2026-12-04', deadline: '2027-01-20', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 10000), ...sz({ XL: 10 }, 40000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: false, isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 15000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 20000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }] }],
  status: 'siap', dpDiterima: 600000, disetujuiAt: iso, disetujuiOleh: 'Admin', dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 600000, tanggal: '2026-12-15', metode: 'Transfer', oleh: 'Admin', at: iso }], riwayat: [], isDeleted: false, _syncUpdatedAt: iso };
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)' }], templates, salesOrders: [SO], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };

// Ubah cetak invoice asli menjadi usulan (mode 'inv') atau cetak SO usulan (mode 'so') — CSS tetap milik invoice, jadi tampilannya sama persis.
const usulan = (mode) => {
  const B = 'outline:2px dashed #3b82f6;outline-offset:-1px;';
  const hg = (t) => `<div style="font-size:10px;color:#475569;margin:0 0 4px">${t}</div>`;
  const rows = document.querySelectorAll('.items-section tbody tr');
  const r1 = rows[0].children, r2 = rows[1].children, rt = rows[2].children;
  r1[2].innerHTML = `<div style="${B}padding:3px 5px;border-radius:5px"><b>S: 5 · M: 5 · L: 5</b>${hg('15 pcs × Rp 10.000 = <b>Rp 150.000</b>')}<b>XL: 10</b>${hg('10 pcs × Rp 40.000 = <b>Rp 400.000</b>')}</div>`;
  r1[4].innerHTML = `<span style="${B}display:inline-block;padding:2px 4px;border-radius:5px;font-size:10px;color:#475569">2 harga<br/>(lihat rincian)</span>`;
  r2[1].innerHTML = `<b>Setelan Olah Raga</b><div style="${B}font-size:10px;color:#475569;margin-top:3px;padding:2px 4px;border-radius:5px">Isi: Kaos Olahraga + Training Olahraga</div>`;
  r2[2].innerHTML = 'S: 10 setel<br/>M: 10 setel<br/>L: 10 setel';
  r2[3].innerHTML = `<span style="${B}padding:1px 3px">30 setel</span>`; r2[4].innerHTML = `Rp 35.000<div style="font-size:9px;color:#64748b">/setel</div>`;
  rt[1].innerHTML = '25 pcs<br/>30 setel';
  if (mode === 'inv') return;
  const set = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; return el; };
  document.title = 'SO';
  set('.inv-label', 'SALES ORDER'); set('.inv-num', 'SO-2612-0001'); set('.inv-date', 'Tanggal: 2026-12-04 · Deadline: <b>2027-01-20</b>');
  const bd = set('.status-badge', 'Konfirmasi Pesanan · Bukan Tagihan'); bd.style.cssText = 'color:#1d4ed8;border-color:#1d4ed8;background:#1d4ed815';
  const pb = document.querySelectorAll('.party-box')[1];
  pb.innerHTML = '<div class="party-label">Pemesan</div><div class="party-name">Andris (contoh)</div><div class="party-detail">Instansi: AMM Sepanjang (contoh)</div><div class="party-detail">HP: 0800-0000-0000</div><div class="party-detail" style="margin-top:4px;font-size:10px">Marketing: <b>Rina (contoh)</b></div>';
  set('.note-label', 'Catatan'); set('.note-text', 'Lembar ini konfirmasi pesanan, <b>bukan tagihan</b>. Tagihan resmi berupa Invoice sesuai barang yang sudah dikirim.<br/>Mohon dicek jumlah, ukuran &amp; harga sebelum produksi dimulai.');
  document.querySelector('.amounts').innerHTML = '<div class="amount-row"><span class="label">Subtotal Produksi</span><span class="val">Rp 1.600.000</span></div><div class="amount-row" style="font-size:13px;font-weight:800;border-top:1px solid #cbd5e1;margin-top:4px;padding-top:8px"><span>Total Pesanan</span><span style="color:#1e3a5f">Rp 1.600.000</span></div><div class="amount-row"><span class="label">DP Diterima</span><span class="val" style="color:#16a34a">- Rp 600.000</span></div><div class="amount-row total-final"><span>Sisa (perkiraan)</span><span style="color:#dc2626">Rp 1.000.000</span></div><div style="font-size:9.5px;color:#64748b;margin-top:4px">Sisa ditagih lewat invoice setelah barang dikirim.</div>';
  [...document.querySelectorAll('div')].filter(d => d.children.length === 0 && /Pembayaran Transfer ke/i.test(d.textContent)).forEach(d => { d.textContent = 'Pembayaran DP Transfer ke:'; });
  const ft = document.querySelector('.footer-section'); ft.style.justifyContent = 'space-between';
  ft.insertAdjacentHTML('afterbegin', '<div class="sign-box"><div class="sign-title">Pemesan,</div><div class="sign-space"></div><div class="sign-name">Andris (contoh)</div><div class="sign-sub">nama &amp; tanda tangan</div></div>');
};

(async () => {
  const b = await chromium.launch();
  const ambilFoto = async (html, nama, fn, arg) => {
    const p = await b.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1.6 });
    await p.setContent(html); if (fn) await p.evaluate(fn, arg);
    await p.screenshot({ path: `${OUT}/${nama}.jpg`, fullPage: true, type: 'jpeg', quality: 80 }); await p.close();
  };
  await ambilFoto(htmlInvoice, 'sekarang-invoice');
  await ambilFoto(htmlInvoice, 'usulan-invoice', usulan, 'inv');
  await ambilFoto(htmlInvoice, 'usulan-so', usulan, 'so');
  await b.close();
  const { b: b2, p } = await buka({ data: DATA, viewport: { width: 1366, height: 900 } });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(600);
  await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(500);
  const [pop] = await Promise.all([p.waitForEvent('popup'), p.click('[data-so-cetak]')]);
  await pop.setViewportSize({ width: 900, height: 900 }); await pop.waitForTimeout(600);
  await pop.screenshot({ path: `${OUT}/sekarang-so.jpg`, fullPage: true, type: 'jpeg', quality: 80 }); await b2.close();

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: cetak SO & Invoice sama</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1300px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}.dua h3{margin:0 0 6px;font-size:15px}img{width:100%;border:1px solid #e5e7eb;border-radius:8px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}@media(max-width:800px){.dua{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>🖨️ Cetak Sales Order &amp; Invoice dibuat sama</h1><div class="t">Hasil cetak asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Usulan:</b> cetak SO memakai tampilan cetak Invoice (warna, kolom <i>Jenis Produksi · Rincian Ukuran · Qty Total · Harga/Pcs · Subtotal</i>, kotak total). Cara menulis harga dibuat sama di keduanya:<br>
• <b>Barang satuan, harga beda per ukuran</b> → dikelompokkan per harga di kolom Rincian Ukuran (15 pcs × Rp 10.000 = Rp 150.000 …), kolom Harga/Pcs: “2 harga”. Tidak ada lagi harga rata-rata “Rp 22.000”.<br>
• <b>Barang satuan, 1 harga</b> → tetap seperti sekarang (1 harga di kolom Harga/Pcs).<br>
• <b>Paket / setelan</b> → cukup harga paket per setel; isi paket ditulis namanya saja, <b>tanpa harga per isi</b>.<br>
Yang tetap beda (sengaja): judul SALES ORDER, cap “Konfirmasi Pesanan · Bukan Tagihan”, tanda tangan Pemesan, dan kotak total berisi DP diterima &amp; sisa perkiraan.</div>
<div class="k"><h2>Sekarang</h2><div class="ket">Cetak SO dan Invoice berbeda cara menulis harga. Invoice menulis harga rata-rata (Rp 22.000) dan paket ditulis “30 pcs”; SO menulis harga per ukuran berderet dan harga tiap isi paket.</div><div class="dua"><div><h3>Sales Order (sekarang)</h3>${img('sekarang-so')}</div><div><h3>Invoice (sekarang)</h3>${img('sekarang-invoice')}</div></div></div>
<div class="k"><h2>Usulan (sama)</h2><div class="dua"><div><h3>Sales Order (usulan)</h3>${img('usulan-so')}</div><div><h3>Invoice (usulan)</h3>${img('usulan-invoice')}</div></div></div>
<div class="k"><p style="margin:0;font-size:13.5px;color:#4b5563">Hanya tampilan cetak — angka total, data SO &amp; invoice lama tidak diubah. Invoice lama yang dicetak ulang ikut tampil dengan rincian per harga. Tidak menambah biaya Supabase.</p></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-cetak-harga-sama.html'), html);
  console.log('selesai', OUT);
})();
