// Preview: SO sebagai induk — link customer menjadi rekap seluruh pesanan + pembayaran, bayar lewat SO, invoice memuat ringkasan SO.
// Layar asli aplikasi v2026.12.15-7 + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-rekap-pembayaran'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const N = `${YYMM}-0001`; const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
const B = [['A', '👔', 'Kemeja PDH', 120000], ['B', '👖', 'Celana Bahan', 90000], ['C', '👕', 'Kaos Olahraga', 45000], ['D', '🩳', 'Training', 65000], ['E', '🧢', 'Topi', 25000]];
const sub = (h) => 60 * h; const TOTAL = B.reduce((s, b) => s + sub(b[3]), 0), DP = Math.round(TOTAL * 0.3), INV1 = sub(120000) + sub(90000), SISA1 = INV1 - DP, NANTI = TOTAL - INV1;
const so1 = { id: 'SO-s1', nomor: `SO-${N}`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Pak Anton (contoh)', clientId: 'C1', instansi: 'SMA 1 Contoh', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000', status: 'produksi', shareToken: TOKEN, disetujuiAt: iso, disetujuiOleh: 'Admin', dpDiterima: DP,
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: DP, tanggal: iso.slice(0, 10), metode: 'Transfer', oleh: 'Admin', at: iso }],
  items: B.map(b => ({ id: b[0], tipe: 'satuan', jenis: b[2], sizes: sz({ S: 15, M: 20, L: 20, XL: 5 }, b[3]) })), dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const tpl = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Pak Anton (contoh)', clientDpPayments: [] }], templates: tpl, salesOrders: [so1], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
// status per barang (contoh)
const ST = { A: ['✅ Dikirim 18 Des', '#15803d', `INV-${N}`], B: ['✅ Dikirim 18 Des', '#15803d', `INV-${N}`], C: ['📦 Siap kirim', '#0e7490', ''], D: ['📦 Siap kirim', '#0e7490', ''], E: ['🏭 Produksi (jahit)', '#1d4ed8', ''] };
const blokBarang = `<div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:12px 14px;margin-top:14px;font:14px Inter,sans-serif;${BARU}">
  <div style="font-weight:800;color:#334155;font-size:12px;letter-spacing:.05em">STATUS BARANG ${TAG}</div>
  ${B.map(b => `<div style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #e2e8f0"><span>${b[1]} <b>${b[2]}</b> <span style="color:#64748b">60 pcs</span>${ST[b[0]][2] ? `<br><span style="font-size:11.5px;color:#64748b">ditagih di ${ST[b[0]][2]}</span>` : ''}</span><span style="color:${ST[b[0]][1]};font-weight:800;font-size:12.5px;white-space:nowrap">${ST[b[0]][0]}</span></div>`).join('')}
  <div style="font-size:12px;color:#64748b;margin-top:4px">2 dari 5 barang sudah dikirim · sisanya menyusul (target ± 11 Jan)</div></div>`;
const blokBayar = `<div data-pv="bayar" style="background:#fff;border:2px solid #1d6b80;border-radius:16px;padding:12px 14px;margin-top:14px;font:14px Inter,sans-serif;${BARU}">
  <div style="font-weight:800;color:#334155;font-size:12px;letter-spacing:.05em">REKAP PEMBAYARAN ${TAG}</div>
  <div style="display:flex;justify-content:space-between;padding:6px 0"><span>Total pesanan</span><b>${rp(TOTAL)}</b></div>
  <div style="display:flex;justify-content:space-between;padding:4px 0;border-top:1px solid #e2e8f0;color:#15803d"><span>✅ DP diterima · 15 Des</span><b>− ${rp(DP)}</b></div>
  <div style="display:flex;justify-content:space-between;padding:4px 0;border-top:2px solid #0f172a;font-weight:900"><span>Sisa seluruh pesanan</span><span>${rp(TOTAL - DP)}</span></div>
  <div style="background:#fff7ed;border-radius:10px;padding:8px 10px;margin-top:6px;font-size:13px"><div style="display:flex;justify-content:space-between"><span>🧾 <b>INV-${N}</b> · Kemeja + Celana<br><span style="font-size:11.5px;color:#64748b">${rp(INV1)} − DP ${rp(DP)}</span></span><b style="color:#c2410c;white-space:nowrap">${rp(SISA1)}</b></div>
  <div style="font-size:11.5px;color:#c2410c;font-weight:700;margin-top:2px">⏳ Belum dibayar · jatuh tempo 25 Des</div></div>
  <div style="display:flex;justify-content:space-between;font-size:13px;color:#64748b;padding:6px 2px 0"><span>⏭ Kaos, Training, Topi — ditagih setelah dikirim</span><span style="white-space:nowrap">${rp(NANTI)}</span></div></div>`;
(async () => {
  // 1. Link customer: sekarang
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data });
    await p.waitForTimeout(1300); await foto(p, '1-link-sekarang-atas');
    await p.evaluate(() => document.querySelector('[data-sos-item]').scrollIntoView({ block: 'center' })); await foto(p, '2-link-sekarang-bawah');
    // 2. Link customer: usulan rekap
    await p.evaluate(([BARU, TAG, barang, bayar, sisa]) => {
      const pill = document.querySelector('[data-sos-pill]'); if (pill) pill.textContent = '🚚 SEBAGIAN DIKIRIM';
      const lk = document.querySelector('[data-sos-langkah]');
      const ok = document.querySelector('[data-sos-dp-diterima]'); if (ok) ok.remove();
      lk.insertAdjacentHTML('afterend', barang + bayar + `<div data-pv="upload" style="border-radius:16px;padding:14px;margin-top:14px;border:2px solid #93c5fd;background:linear-gradient(135deg,#eff6ff,#e0e7ff);font:14px Inter,sans-serif;${BARU}">
        <div style="font-weight:800;color:#1e3a8a">💳 Bayar sekarang ${TAG}</div>
        <div style="display:flex;gap:8px;margin-top:8px"><span style="flex:1;background:#2563eb;color:#fff;border-radius:12px;padding:9px 8px;text-align:center;font-weight:800;font-size:13px">Tagihan INV<br><span style="font-size:15px">${sisa[0]}</span></span><span style="flex:1;background:#fff;border:1px solid #93c5fd;border-radius:12px;padding:9px 8px;text-align:center;font-weight:800;font-size:13px;color:#1e40af">Lunasi semua<br><span style="font-size:15px">${sisa[1]}</span></span></div>
        <div style="font-size:12px;color:#475569;margin-top:6px">Boleh bayar lebih: kelebihan otomatis dipakai untuk tagihan berikutnya.</div>
        <div style="background:#fff;border-radius:12px;padding:9px 12px;margin-top:8px;display:flex;justify-content:space-between;align-items:center"><span><span style="font-size:11px;color:#64748b">BANK CONTOH · a.n. Simpati Konveksi</span><br><b style="font-size:17px">000 000 0000</b></span><span style="background:#dbeafe;color:#1d4ed8;border-radius:8px;padding:6px 10px;font-weight:800;font-size:13px">Salin</span></div>
        <div style="background:#fff;border:2px dashed #93c5fd;border-radius:12px;padding:12px;margin-top:8px;text-align:center;font-weight:800;color:#1d4ed8">📷 Upload bukti transfer</div></div>`);
      const pes = [...document.querySelectorAll('div')].find(d => d.children.length === 0 && /Ini konfirmasi pesanan, bukan tagihan/.test(d.textContent)); if (pes) pes.textContent = 'Rincian harga pesanan. Tagihan resmi = invoice per pengiriman; semua tagihan & pembayaran terangkum di atas.';
      window.scrollTo(0, 0);
    }, [BARU, TAG, blokBarang, blokBayar, [rp(SISA1), rp(TOTAL - DP)]]);
    await foto(p, '3-link-usulan-atas');
    await p.evaluate(() => { const x = document.querySelector('[data-pv=bayar]'); x.scrollIntoView({ block: 'start' }); window.scrollBy(0, -10); }); await foto(p, '4-link-usulan-bayar');
    await p.evaluate(() => { const x = document.querySelector('[data-pv=upload]'); x.scrollIntoView({ block: 'start' }); window.scrollBy(0, -10); }); await foto(p, '5-link-usulan-upload');
    await b.close(); }

  // 3. Detail SO (kasir): rekap tagihan & catat pembayaran lewat SO
  { const { b, p } = await buka({ viewport: { width: 1366, height: 900 }, dpr: 2, data });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(700);
    await p.click(`[data-so-baris="SO-${N}"]`); await p.waitForTimeout(800);
    await p.evaluate(([BARU, TAG, N, v]) => {
      const det = document.querySelector('[data-so-detail]'); const ke3 = det.children[2] || det.lastElementChild;
      const td = 'padding:7px 8px;border-top:1px solid #e2e8f0';
      ke3.insertAdjacentHTML('beforebegin', `<div style="font-family:Inter,sans-serif;display:grid;grid-template-columns:1.25fr 1fr;gap:14px;${BARU}">
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">💰 Tagihan & pembayaran SO ${TAG}</b><span style="font-size:13px">Sisa <b style="color:#c2410c">${v.sisaSemua}</b></span></div>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:8px"><tr style="color:#64748b;font-size:11.5px;text-align:left"><th style="padding:4px 8px">Dokumen</th><th>Isi</th><th style="text-align:right">Nilai</th><th style="text-align:right;padding-right:8px">Status</th></tr>
        <tr><td style="${td}">💵 KW-${N}-1</td><td style="${td}">DP 30%</td><td style="${td};text-align:right">${v.dp}</td><td style="${td};text-align:right;color:#15803d;font-weight:700">Diterima</td></tr>
        <tr><td style="${td}">🧾 INV-${N}</td><td style="${td}">Kemeja, Celana (SJ-1)</td><td style="${td};text-align:right">${v.inv1}</td><td style="${td};text-align:right;color:#c2410c;font-weight:700">Sisa ${v.sisa1}</td></tr>
        <tr><td style="${td};color:#64748b">⏭ belum ditagih</td><td style="${td};color:#64748b">Kaos, Training, Topi</td><td style="${td};text-align:right;color:#64748b">${v.nanti}</td><td style="${td};text-align:right;color:#64748b">setelah dikirim</td></tr>
        <tr style="font-weight:900"><td style="${td}" colspan="2">Total SO</td><td style="${td};text-align:right;white-space:nowrap">${v.total}</td><td style="${td}"></td></tr></table>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><span style="background:#16a34a;color:#fff;border-radius:10px;padding:8px 13px;font-weight:800;font-size:13px">＋ Catat pembayaran</span><span style="background:#22c55e;color:#fff;border-radius:10px;padding:8px 13px;font-weight:800;font-size:13px">📲 Kirim rekap via WA</span><span style="border:1px solid #cbd5e1;border-radius:10px;padding:8px 13px;font-weight:800;font-size:13px;color:#334155">🖨 Cetak rekap</span></div></div>
        <div style="background:#fff;border:2px solid #16a34a;border-radius:16px;padding:14px 16px;box-shadow:0 6px 18px rgba(0,0,0,.08)"><b style="font-size:15px">＋ Catat pembayaran SO-${N}</b>
        <div style="font-size:12.5px;color:#64748b;margin:6px 0 2px">Nominal diterima</div><div style="border:1px solid #cbd5e1;border-radius:10px;padding:9px 12px;font-weight:900;font-size:18px">${v.bayar}</div>
        <div style="font-size:12.5px;color:#64748b;margin:8px 0 4px">Otomatis dibagi:</div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px;padding:4px 0"><span>1. Lunasi <b>INV-${N}</b></span><b>${v.sisa1}</b></div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px;padding:4px 0;border-top:1px dashed #cbd5e1"><span>2. Sisa → <b>Saldo DP SO</b><br><span style="font-size:11.5px;color:#64748b">dipotong otomatis di invoice berikutnya</span></span><b>${v.lebih}</b></div>
        <div style="font-size:12px;color:#047857;background:#f0fdf4;border-radius:8px;padding:6px 9px;margin-top:6px">✅ INV-${N} jadi Lunas · Kwitansi KW-${N}-2 dibuat</div>
        <span style="display:block;text-align:center;background:#16a34a;color:#fff;border-radius:10px;padding:10px;font-weight:800;margin-top:10px">Simpan pembayaran</span></div></div>`);
      const ob = document.querySelector('[data-so-order-barang]'); if (ob) { let c = ob; while (c.parentElement && c.parentElement !== det) c = c.parentElement; c.style.display = 'none'; }
      ke3.previousElementSibling.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -16);
    }, [BARU, TAG, N, { sisaSemua: rp(TOTAL - DP), dp: rp(DP), inv1: rp(INV1), sisa1: rp(SISA1), nanti: rp(NANTI), total: rp(TOTAL), bayar: rp(TOTAL - DP), lebih: rp(NANTI) }]);
    await foto(p, '6-detail-so-rekap-bayar'); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const cetakInv = `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;max-width:660px;font-size:13px;background:#fff">
    <div style="display:flex;justify-content:space-between"><b style="font-size:16px">INVOICE</b><span>INV-${N} · SO-${N}</span></div>
    <table style="width:100%;border-collapse:collapse;margin-top:8px"><tr style="background:#f1f5f9"><th style="text-align:left;padding:6px">Barang</th><th>Jumlah</th><th style="text-align:right;padding:6px">Total</th></tr>
    <tr><td style="padding:6px">Kemeja PDH</td><td style="text-align:center">60 pcs</td><td style="text-align:right;padding:6px">${rp(sub(120000))}</td></tr><tr><td style="padding:6px">Celana Bahan</td><td style="text-align:center">60 pcs</td><td style="text-align:right;padding:6px">${rp(sub(90000))}</td></tr>
    <tr style="border-top:1px solid #cbd5e1"><td colspan="2" style="padding:6px;text-align:right">Potong DP</td><td style="text-align:right;padding:6px">− ${rp(DP)}</td></tr>
    <tr style="border-top:2px solid #0f172a"><td colspan="2" style="padding:6px;text-align:right"><b>Sisa tagihan invoice ini</b></td><td style="text-align:right;padding:6px"><b>${rp(SISA1)}</b></td></tr></table>
    <div style="margin-top:10px;border:2px dashed #3b82f6;border-radius:10px;padding:10px 12px;background:#f8fafc"><b>Ringkasan pesanan SO-${N}</b> ${TAG}
      <table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:12.5px">
      <tr><td>Total pesanan (5 barang)</td><td style="text-align:right">${rp(TOTAL)}</td></tr>
      <tr><td>✅ Dikirim & ditagih di invoice ini: Kemeja, Celana</td><td style="text-align:right">${rp(INV1)}</td></tr>
      <tr><td>⏭ Menyusul (belum dikirim, belum ditagih): Kaos, Training, Topi</td><td style="text-align:right">${rp(NANTI)}</td></tr>
      <tr><td>Sudah dibayar (DP)</td><td style="text-align:right">− ${rp(DP)}</td></tr>
      <tr style="font-weight:800;border-top:1px solid #cbd5e1"><td>Sisa seluruh pesanan</td><td style="text-align:right">${rp(TOTAL - DP)}</td></tr></table>
      <div style="color:#64748b;margin-top:4px">Status lengkap & pembayaran: scan QR / buka link pesanan Anda.</div></div></div>`;
  const wa = `Halo Pak Anton 🙏\n\nRekap pesanan *SO-${N}* (SMA 1 Contoh):\n✅ Kemeja PDH, Celana Bahan — sudah dikirim 18 Des\n📦 Kaos Olahraga, Training — siap kirim\n🏭 Topi — produksi\n\nTotal pesanan ${rp(TOTAL)}\nSudah dibayar ${rp(DP)}\n*Tagihan saat ini (INV-${N}): ${rp(SISA1)}*\nSisa lainnya ${rp(NANTI)} ditagih setelah dikirim.\n\nDetail & upload bukti bayar:\nhttps://…/#so=SOL-…\n\nTerima kasih 🙏`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: SO sebagai rekap pesanan & pembayaran</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.merah{background:#fef2f2;border:2px solid #ef4444;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:820px}.hp3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}b.j{display:block;font-size:13px;margin-bottom:4px}.wa{background:#dcf8c6;border-radius:12px;padding:12px 14px;white-space:pre-wrap;font-size:14px;max-width:420px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:760px){.hp,.hp3{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>📄 SO sebagai patokan: rekap seluruh pesanan & pembayaran</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 · data contoh · garis biru putus-putus = usulan BARU · belum dikerjakan</div>
<div class="k merah"><b>Hasil cek (sekarang):</b><ul style="margin:6px 0 0;padding-left:20px">
<li>Link customer SO hanya berisi rincian pesanan + DP. Tertulis “Ini konfirmasi pesanan, bukan tagihan”. Setelah ada pengiriman & invoice, customer <b>tidak bisa melihat</b> barang mana yang sudah dikirim, sudah ditagih, atau sudah dibayar.</li>
<li>Upload bukti lewat link SO hanya untuk DP. Pelunasan tidak bisa diupload lewat SO (harus lewat link invoice / WA).</li>
<li>Invoice hanya berisi barang yang dikirim. Barang lain dalam pesanan yang sama tidak disebut → customer bertanya “yang lain bagaimana?”.</li></ul></div>
<div class="k saran"><b>Jawaban: ya, SO dijadikan patokan (induk).</b> Customer cukup memegang <b>1 link SO</b> untuk melihat semuanya. Invoice tetap dibuat per pengiriman, karena:
<ul style="margin:6px 0 0;padding-left:20px"><li>pendapatan baru boleh dicatat untuk barang yang <b>sudah dikirim</b> (laporan keuangan tetap benar);</li><li>invoice = bukti tagihan resmi untuk barang yang diterima customer.</li></ul>
<b>Usulan:</b>
<ol style="margin:6px 0 0;padding-left:20px"><li><b>Link SO jadi “Rekap pesanan & pembayaran”</b>: status tiap barang (produksi / siap kirim / dikirim), semua invoice + statusnya, sudah dibayar, sisa.</li>
<li><b>Bayar lewat SO</b>: customer bisa bayar tagihan saat ini <i>atau langsung lunasi semua</i>, lalu upload bukti di link yang sama.</li>
<li><b>Kasir cukup “Catat pembayaran” di SO</b>: uang otomatis melunasi invoice yang terbuka (paling lama dulu); kelebihannya masuk <b>Saldo DP SO</b> dan otomatis dipotong di invoice berikutnya.</li>
<li><b>Invoice memuat “Ringkasan pesanan SO”</b>: barang yang sudah ditagih, yang menyusul, sudah dibayar, sisa seluruh pesanan.</li>
<li><b>Kirim rekap via WA / cetak rekap</b> dari detail SO.</li></ol></div>
<div class="k"><h2>1. Link customer (HP) — sekarang</h2><div class="hp"><div><b class="j">Atas</b>${img('1-link-sekarang-atas')}</div><div><b class="j">Bawah</b>${img('2-link-sekarang-bawah')}</div></div></div>
<div class="k"><h2>2. Link customer (HP) — usulan: rekap pesanan & pembayaran</h2><div class="ket">Satu link untuk semuanya. Rincian harga tetap ada di bawah.</div>
<div class="hp3"><div><b class="j">Status barang</b>${img('3-link-usulan-atas')}</div><div><b class="j">Rekap pembayaran</b>${img('4-link-usulan-bayar')}</div><div><b class="j">Bayar & upload bukti</b>${img('5-link-usulan-upload')}</div></div></div>
<div class="k"><h2>3. Detail SO (kasir): tagihan & pembayaran + catat pembayaran</h2><div class="ket">Contoh: customer transfer ${rp(TOTAL - DP)} (lunasi semua). Aplikasi membagi otomatis: ${rp(SISA1)} melunasi INV-${N}, ${rp(NANTI)} jadi Saldo DP SO untuk invoice berikutnya.</div>${img('6-detail-so-rekap-bayar')}</div>
<div class="k"><h2>4. Cetak invoice + ringkasan SO</h2><div class="ket">Customer langsung tahu barang lain menyusul dan berapa sisa seluruh pesanan.</div>${cetakInv}</div>
<div class="k"><h2>5. Pesan WA rekap</h2><div class="wa">${wa}</div></div>
<div class="k"><h2>Aturan</h2><table class="m"><tr><th>Hal</th><th>Usulan</th></tr>
<tr><td>Pembayaran sebelum barang dikirim</td><td>Masuk Saldo DP SO (uang muka, bukan pendapatan) — sama seperti DP sekarang.</td></tr>
<tr><td>Pembayaran setelah ada invoice</td><td>Melunasi invoice SO yang masih terbuka, paling lama dulu; kelebihan → Saldo DP SO.</td></tr>
<tr><td>Bukti dari customer</td><td>Dicek kasir dulu (Terima / Tolak) seperti bukti DP sekarang.</td></tr>
<tr><td>Kwitansi</td><td>KW-${N}-1, -2, … per pembayaran.</td></tr>
<tr><td>Link invoice lama (Tagih via WA)</td><td>Tetap ada. Untuk invoice dari SO, pesan WA mengarah ke link SO.</td></tr>
<tr><td>Supabase</td><td>Fungsi upload bukti (so_kirim_bukti) perlu diperbarui sekali lagi supaya upload pelunasan bisa saat SO sedang dikirim. Biaya tidak naik.</td></tr>
<tr><td>Kapan dikerjakan</td><td>Bersama Tahap 5 (karena butuh surat jalan & invoice dari SO).</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-so-rekap-pembayaran.html'), html);
  console.log('selesai', OUT, TOTAL, DP, INV1, SISA1, NANTI);
})();
