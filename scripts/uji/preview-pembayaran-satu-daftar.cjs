// Preview: pembayaran SO (DP 1, DP 2, ... pelunasan) — 1 daftar pembayaran untuk SO & invoice, customer bayar lewat 1 link.
// Layar asli aplikasi v2026.12.15-7 + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-pembayaran-satu-daftar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const N = `${YYMM}-0001`; const TOKEN = 'SOL-5a3c9e10b2d47f6681ce';
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID'); const ang = (n) => n.toLocaleString('id-ID');
const B = [['A', '👔', 'Kemeja PDH', 120000], ['B', '👖', 'Celana Bahan', 90000], ['C', '👕', 'Kaos Olahraga', 45000], ['D', '🩳', 'Training', 65000], ['E', '🧢', 'Topi', 25000]];
const sub = (h) => 60 * h; const TOTAL = B.reduce((s, b) => s + sub(b[3]), 0);
const K = [{ no: 1, tgl: '18 Des', isi: [0, 1] }, { no: 2, tgl: '22 Des', isi: [2, 3] }, { no: 3, tgl: '5 Jan', isi: [4] }].map(k => ({ ...k, nilai: k.isi.reduce((s, i) => s + sub(B[i][3]), 0) }));
const P = [['10 Des', 'DP 1', 3000000], ['17 Des', 'DP 2', 3210000], ['20 Des', 'DP 3', 6390000], ['28 Des', 'DP 4', 5000000], ['8 Jan', 'Pelunasan', 3100000]].map((x, i) => ({ tgl: x[0], label: x[1], nominal: x[2], kw: `KW-${N}-${i + 1}` }));
const jml = (a) => a.reduce((s, x) => s + x.nominal, 0);
// urutan kejadian (contoh)
const LINI = [['10 Des', 'bayar', 0], ['17 Des', 'bayar', 1], ['18 Des', 'kirim', 0], ['20 Des', 'bayar', 2], ['22 Des', 'kirim', 1], ['28 Des', 'bayar', 3], ['5 Jan', 'kirim', 2], ['8 Jan', 'bayar', 4]];
const so1 = { id: 'SO-s1', nomor: `SO-${N}`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Pak Anton (contoh)', clientId: 'C1', instansi: 'SMA 1 Contoh', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000', status: 'produksi', shareToken: TOKEN, disetujuiAt: iso, disetujuiOleh: 'Admin', dpDiterima: 6210000,
  dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 3000000, tanggal: iso.slice(0, 10), metode: 'Transfer', oleh: 'Admin', at: iso }, { id: 'k2', status: 'diterima', nominal: 3210000, tanggal: iso.slice(0, 10), metode: 'Transfer', oleh: 'Admin', at: iso }],
  items: B.map(b => ({ id: b[0], tipe: 'satuan', jenis: b[2], sizes: sz({ S: 15, M: 20, L: 20, XL: 5 }, b[3]) })), dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const tpl = { companyName: 'Simpati Konveksi', paymentBank1: 'BANK CONTOH', paymentBank1No: '000 000 0000', paymentBank1Name: 'Simpati Konveksi', companyContact: 'WA admin (contoh)' };
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Pak Anton (contoh)', clientDpPayments: [] }], templates: tpl, salesOrders: [so1], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
// keadaan per 28 Des (sesudah DP 4, sebelum kiriman 3)
const bayar4 = P.slice(0, 4), dibayar4 = jml(bayar4), dikirim2 = K[0].nilai + K[1].nilai;
const baris = (x, warna) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid #e2e8f0"><span>✅ <b>${x.label}</b> · ${x.tgl}<br><span style="font-size:11.5px;color:#64748b">${x.kw}</span></span><b style="color:${warna || '#15803d'};white-space:nowrap">${rp(x.nominal)}</b></div>`;

(async () => {
  // 1. Link customer (HP)
  { const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, hash: '#so=' + TOKEN, data });
    await p.waitForTimeout(1300);
    await p.evaluate(([BARU, TAG, v]) => {
      const pill = document.querySelector('[data-sos-pill]'); if (pill) pill.textContent = '🚚 SEBAGIAN DIKIRIM';
      const ok = document.querySelector('[data-sos-dp-diterima]'); if (ok) ok.remove();
      const lk = document.querySelector('[data-sos-langkah]');
      lk.insertAdjacentHTML('afterend', `<div data-pv="bayar" style="background:#fff;border:2px solid #1d6b80;border-radius:16px;padding:12px 14px;margin-top:14px;font:14px Inter,sans-serif;${BARU}">
        <div style="font-weight:800;color:#334155;font-size:12px;letter-spacing:.05em">PEMBAYARAN ANDA ${TAG}</div>
        <div style="display:flex;justify-content:space-between;padding:6px 0"><span>Total pesanan</span><b>${v.total}</b></div>
        ${v.list}
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-top:2px solid #0f172a;font-weight:900"><span>Sudah dibayar</span><span style="color:#15803d">${v.dibayar}</span></div>
        <div style="background:#fff7ed;border-radius:10px;padding:9px 11px;margin-top:4px;font-size:13px">
          <div style="display:flex;justify-content:space-between;gap:6px"><span>Sudah dikirim (4 dari 5 barang)</span><b style="white-space:nowrap">${v.dikirim}</b></div>
          <div style="display:flex;justify-content:space-between;font-weight:900;color:#c2410c;font-size:15px;margin-top:3px"><span>Tagihan sekarang</span><span>${v.sisaNow}</span></div>
          <div style="font-size:11.5px;color:#64748b">sesuai invoice INV-${v.N}</div></div>
        <div style="display:flex;justify-content:space-between;font-size:13px;color:#475569;padding:7px 2px 0"><span>Sisa seluruh pesanan</span><b>${v.sisaAll}</b></div></div>
        <div data-pv="upload" style="border-radius:16px;padding:14px;margin-top:14px;border:2px solid #93c5fd;background:linear-gradient(135deg,#eff6ff,#e0e7ff);font:14px Inter,sans-serif;${BARU}">
        <div style="font-weight:800;color:#1e3a8a">💳 Bayar / kirim bukti transfer ${TAG}</div>
        <div style="font-size:13px;color:#334155;margin-top:4px">Boleh bayar berapa saja (DP berikutnya atau pelunasan). Semua tercatat di daftar di atas.</div>
        <div style="background:#fff;border-radius:12px;padding:9px 12px;margin-top:8px;display:flex;justify-content:space-between;align-items:center"><span><span style="font-size:11px;color:#64748b">BANK CONTOH · a.n. Simpati Konveksi</span><br><b style="font-size:17px">000 000 0000</b></span><span style="background:#dbeafe;color:#1d4ed8;border-radius:8px;padding:6px 10px;font-weight:800;font-size:13px">Salin</span></div>
        <div style="background:#fff;border:2px dashed #93c5fd;border-radius:12px;padding:12px;margin-top:8px;text-align:center;font-weight:800;color:#1d4ed8">📷 Upload bukti transfer</div></div>`);
      const pes = [...document.querySelectorAll('div,p')].find(d => d.children.length === 0 && /Ini konfirmasi pesanan, bukan tagihan/.test(d.textContent)); if (pes) pes.textContent = 'Rincian harga pesanan. Pembayaran & tagihan ada di bagian atas.';
      [...document.querySelectorAll('span,div')].filter(d => d.children.length === 0 && /^DP diterima$/.test(d.textContent.trim())).forEach(d => { const r = d.parentElement; r.style.display = 'none'; });
      document.querySelector('[data-pv=bayar]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -10);
    }, [BARU, TAG, { N, total: rp(TOTAL), list: bayar4.map(x => baris(x)).join(''), dibayar: rp(dibayar4), dikirim: rp(dikirim2), sisaNow: rp(dikirim2 - dibayar4), sisaAll: rp(TOTAL - dibayar4) }]);
    await foto(p, '1-link-bayar');
    await p.evaluate(() => { document.querySelector('[data-pv=upload]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -10); }); await foto(p, '2-link-upload');
    await b.close(); }

  // 2. Detail SO (kasir): 1 daftar pembayaran + catat pembayaran
  { const { b, p } = await buka({ viewport: { width: 1366, height: 900 }, dpr: 2, data });
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click()); await p.waitForTimeout(700);
    await p.click(`[data-so-baris="SO-${N}"]`); await p.waitForTimeout(800);
    await p.evaluate(([BARU, TAG, N, v]) => {
      const det = document.querySelector('[data-so-detail]'); const ke3 = det.children[2] || det.lastElementChild;
      const td = 'padding:7px 8px;border-top:1px solid #e2e8f0';
      ke3.insertAdjacentHTML('beforebegin', `<div style="font-family:Inter,sans-serif;display:grid;grid-template-columns:1.3fr 1fr;gap:14px;${BARU}">
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">💰 Pembayaran SO-${N} ${TAG}</b><span style="font-size:12px;color:#64748b">daftar yang sama tampil di INV-${N}</span></div>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:8px"><tr style="color:#64748b;font-size:11.5px;text-align:left"><th style="padding:4px 8px">Tanggal</th><th>Pembayaran</th><th>Kwitansi</th><th style="text-align:right;padding-right:8px">Nominal</th></tr>
        ${v.rows}
        <tr style="font-weight:900"><td style="${td}" colspan="3">Sudah dibayar</td><td style="${td};text-align:right;color:#15803d">${v.dibayar}</td></tr></table>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px;font-size:12.5px">
          <div style="background:#f8fafc;border-radius:10px;padding:8px 10px"><div style="color:#64748b">Total pesanan</div><b style="font-size:15px">${v.total}</b></div>
          <div style="background:#fff7ed;border-radius:10px;padding:8px 10px"><div style="color:#64748b">Tagihan sekarang (sudah dikirim)</div><b style="font-size:15px;color:#c2410c">${v.sisaNow}</b></div>
          <div style="background:#f8fafc;border-radius:10px;padding:8px 10px"><div style="color:#64748b">Sisa seluruh pesanan</div><b style="font-size:15px">${v.sisaAll}</b></div></div></div>
        <div style="background:#fff;border:2px solid #16a34a;border-radius:16px;padding:14px 16px;box-shadow:0 6px 18px rgba(0,0,0,.08)"><b style="font-size:15px">＋ Catat pembayaran</b>
        <div style="font-size:12.5px;color:#64748b;margin:6px 0 2px">Nominal diterima</div><div style="border:1px solid #cbd5e1;border-radius:10px;padding:9px 12px;font-weight:900;font-size:18px">${v.dp4}</div>
        <div style="font-size:12.5px;color:#64748b;margin:8px 0 4px">Sebutan (otomatis, bisa diganti)</div>
        <div style="display:flex;gap:6px"><span style="background:#16a34a;color:#fff;border-radius:9px;padding:6px 12px;font-weight:800;font-size:13px">DP 4</span><span style="border:1px solid #cbd5e1;border-radius:9px;padding:6px 12px;font-weight:700;font-size:13px;color:#334155">Pelunasan</span><span style="border:1px solid #cbd5e1;border-radius:9px;padding:6px 12px;font-weight:700;font-size:13px;color:#334155">Lainnya</span></div>
        <div style="font-size:12.5px;color:#047857;background:#f0fdf4;border-radius:8px;padding:7px 9px;margin-top:10px">✅ Tercatat di SO & INV-${N} sekaligus · Kwitansi <b>KW-${N}-4</b><br>Tagihan sekarang jadi <b>${v.sesudah}</b></div>
        <div style="font-size:11.5px;color:#64748b;margin-top:6px">Tombol yang sama ada di menu Invoice. Isinya satu daftar, jadi tidak bisa tercatat dobel.</div>
        <span style="display:block;text-align:center;background:#16a34a;color:#fff;border-radius:10px;padding:10px;font-weight:800;margin-top:10px">Simpan pembayaran</span></div></div>`);
      const ob = document.querySelector('[data-so-order-barang]'); if (ob) { let c = ob; while (c.parentElement && c.parentElement !== det) c = c.parentElement; c.style.display = 'none'; }
      ke3.previousElementSibling.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -16);
    }, [BARU, TAG, N, { rows: P.slice(0, 3).map(x => `<tr><td style="padding:7px 8px;border-top:1px solid #e2e8f0">${x.tgl}</td><td style="padding:7px 8px;border-top:1px solid #e2e8f0"><b>${x.label}</b></td><td style="padding:7px 8px;border-top:1px solid #e2e8f0;color:#64748b">${x.kw}</td><td style="padding:7px 8px;border-top:1px solid #e2e8f0;text-align:right">${rp(x.nominal)}</td></tr>`).join(''),
      dibayar: rp(jml(P.slice(0, 3))), total: rp(TOTAL), sisaNow: rp(dikirim2 - jml(P.slice(0, 3))), sisaAll: rp(TOTAL - jml(P.slice(0, 3))), dp4: rp(P[3].nominal), sesudah: rp(dikirim2 - dibayar4) }]);
    await foto(p, '3-detail-so-catat'); await b.close(); }

  // 3. Cetak invoice akhir (lunas) — semua pembayaran DP 1..DP 4 + pelunasan
  { const th = 'background:#1e3a5f;color:#fff;padding:7px 9px;font-size:11px;text-align:left', td = 'padding:6px 9px;border-bottom:1px solid #e2e8f0;font-size:12px';
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;color:#1e293b;margin:0;padding:26px 30px;width:794px;box-sizing:border-box}</style></head><body>
    <div style="display:flex;justify-content:space-between;border-bottom:3px solid #1e3a5f;padding-bottom:12px"><div><div style="font-size:18px;font-weight:900;color:#1e3a5f">Simpati Konveksi</div><div style="font-size:10px;color:#64748b">WA admin (contoh)</div></div>
    <div style="text-align:right"><div style="font-size:28px;font-weight:900;color:#1e3a5f">INVOICE</div><div style="font-size:13px;font-weight:700;color:#3b82f6">INV-${N}</div><div style="font-size:11px;color:#64748b">SO-${N} · diperbarui 8 Jan 2027</div>
    <div style="display:inline-block;margin-top:5px;padding:3px 12px;border-radius:20px;font-size:11px;font-weight:900;border:2px solid #16a34a;color:#16a34a">LUNAS</div></div></div>
    <div style="font-size:12px;margin-top:12px">Tagihan untuk <b>Pak Anton (contoh)</b> · SMA 1 Contoh</div>
    <table style="width:100%;border-collapse:collapse;margin-top:10px"><tr><th style="${th}">Barang</th><th style="${th}">Jumlah</th><th style="${th};text-align:right">Harga</th><th style="${th};text-align:right">Total</th></tr>
    ${K.map(k => `<tr><td colspan="4" style="background:#eef2ff;padding:5px 9px;font-size:11px;font-weight:900;color:#1e3a5f">🚚 Kiriman ke-${k.no} · ${k.tgl} · SJ-${N}-${k.no}</td></tr>` + k.isi.map(i => `<tr><td style="${td}">${B[i][2]}</td><td style="${td}">60 pcs</td><td style="${td};text-align:right">${ang(B[i][3])}</td><td style="${td};text-align:right">${ang(sub(B[i][3]))}</td></tr>`).join('')).join('')}</table>
    <div style="display:flex;gap:18px;margin-top:12px;${BARU}padding:6px">
      <div style="flex:1;font-size:12px"><div style="font-weight:900;color:#475569;margin-bottom:4px">RIWAYAT PEMBAYARAN</div>${P.map(x => `<div style="display:flex;justify-content:space-between;border-bottom:1px dashed #cbd5e1;padding:4px 0"><span>${x.tgl} · <b>${x.label}</b> <span style="color:#64748b">(${x.kw})</span></span><b>${rp(x.nominal)}</b></div>`).join('')}</div>
      <div style="width:290px;font-size:12.5px"><div style="display:flex;justify-content:space-between;padding:3px 0"><span>Total</span><b>${rp(TOTAL)}</b></div><div style="display:flex;justify-content:space-between;padding:3px 0;color:#15803d"><span>Sudah dibayar (5×)</span><b>− ${rp(jml(P))}</b></div>
      <div style="display:flex;justify-content:space-between;padding:7px 9px;background:#16a34a;color:#fff;border-radius:6px;margin-top:4px;font-size:14px"><b>Sisa tagihan</b><b>Rp 0 · LUNAS</b></div></div></div></body></html>`;
    const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 794, height: 700 }, deviceScaleFactor: 2 }); await p.setContent(html);
    await p.screenshot({ path: `${OUT}/4-cetak-lunas.jpg`, type: 'jpeg', quality: 85, fullPage: true }); await br.close(); }

  // ---------- halaman preview ----------
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  let dk = 0, db = 0; const lini = LINI.map(([tgl, jenis, i]) => {
    if (jenis === 'kirim') dk += K[i].nilai; else db += P[i].nominal; const s = dk - db;
    const ket = jenis === 'kirim' ? `🚚 Kiriman ke-${K[i].no} (${K[i].isi.map(j => B[j][2]).join(', ')}) ${i === 0 ? '→ <b>INV dibuat</b>' : '→ ditambahkan ke INV'}` : `💵 Customer bayar <b>${P[i].label}</b> (${P[i].kw})`;
    const status = dk === 0 ? `<span style="color:#64748b">belum ada tagihan · uang muka ${rp(db)}</span>` : s > 0 ? `<b style="color:#c2410c">${rp(s)}</b>` : s === 0 && dk === TOTAL ? '<b style="color:#15803d">LUNAS ✅</b>' : s === 0 ? '<b style="color:#15803d">Rp 0</b>' : `<b style="color:#15803d">Rp 0</b> <span style="color:#64748b">(lebih ${rp(-s)} → untuk kiriman berikutnya)</span>`;
    return `<tr><td>${tgl}</td><td>${ket}</td><td style="text-align:right">${jenis === 'bayar' ? rp(P[i].nominal) : ''}</td><td style="text-align:right">${rp(dk)}</td><td style="text-align:right">${rp(db)}</td><td>${status}</td></tr>`; }).join('');
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: pembayaran lewat mana?</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr;gap:16px}.hp img{max-width:360px;margin:auto}b.j{display:block;font-size:14px;margin-bottom:6px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}.alur{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:700;font-size:14px;margin:10px 0}.alur span{background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:8px 12px}@media(max-width:860px){.hp{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>💳 Pembayaran lewat mana: SO atau invoice?</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 + usulan · data contoh · garis biru putus-putus = BARU · belum dikerjakan</div>
<div class="k saran"><b>Saran: tidak perlu memilih. Pembayarannya cuma 1 daftar, milik pesanan (SO), dan otomatis tampil juga di invoice.</b>
<div class="alur"><span>💵 DP 1 · DP 2 · DP 3 · DP 4 · Pelunasan</span>→<span>📋 1 daftar pembayaran SO</span>→<span>tampil di: link customer · detail SO · invoice · kwitansi</span></div>
<ul style="margin:4px 0 0;padding-left:20px"><li><b>Customer</b>: cukup 1 link. Bayar berapa saja kapan saja, lalu upload bukti di link itu. Tidak perlu tahu “ini bayar SO atau invoice”.</li>
<li><b>Kasir</b>: “Catat pembayaran” bisa dari SO <i>atau</i> dari invoice — formnya sama, daftarnya sama, jadi <b>tidak bisa tercatat dobel</b>.</li>
<li><b>Sebutan otomatis</b>: DP 1, DP 2, DP 3, … (bisa diganti). Bila pembayaran itu menutup seluruh sisa pesanan → otomatis “Pelunasan”.</li>
<li><b>Hitungan otomatis</b>: <i>tagihan sekarang</i> = barang yang sudah dikirim − yang sudah dibayar. Bayar sebelum barang dikirim tetap dicatat sebagai uang muka (seperti DP sekarang).</li></ul></div>
<div class="k"><h2>Contoh perjalanan 1 pesanan (total ${rp(TOTAL)})</h2><table class="m"><tr><th>Tanggal</th><th>Kejadian</th><th>Bayar</th><th>Sudah dikirim</th><th>Sudah dibayar</th><th>Tagihan sekarang</th></tr>${lini}</table>
<div style="font-size:13px;color:#64748b;margin-top:6px">Bila customer bayar lebih dari barang yang sudah dikirim, kelebihannya disimpan dan otomatis dipakai untuk kiriman berikutnya.</div></div>
<div class="k"><h2>1. Link customer (HP): 1 daftar pembayaran + bayar/upload</h2><div class="hp"><div><b class="j">Pembayaran Anda</b>${img('1-link-bayar')}</div><div><b class="j">Bayar / upload bukti</b>${img('2-link-upload')}</div></div></div>
<div class="k"><h2>2. Detail SO (kasir): catat DP 4</h2>${img('3-detail-so-catat')}</div>
<div class="k"><h2>3. Invoice akhir: semua pembayaran tercantum</h2><div class="ket">DP 1 sampai pelunasan tercatat rapi di invoice yang sama, masing-masing dengan nomor kwitansinya.</div>${img('4-cetak-lunas')}</div>
<div class="k"><h2>Perbandingan</h2><table class="m"><tr><th></th><th>1 daftar (saran)</th><th>Bayar hanya lewat SO</th><th>Bayar hanya lewat invoice</th></tr>
<tr><td>DP sebelum barang dikirim</td><td>✅ Bisa</td><td>✅ Bisa</td><td>❌ Belum ada invoice</td></tr>
<tr><td>Pembayaran tampil di invoice</td><td>✅ Otomatis</td><td>Perlu dipindah</td><td>✅</td></tr>
<tr><td>Kasir bisa catat dari mana saja</td><td>✅ SO atau invoice</td><td>Hanya SO</td><td>Hanya invoice</td></tr>
<tr><td>Risiko tercatat dobel</td><td>✅ Tidak ada</td><td>Ada (bila dicatat lagi di invoice)</td><td>Ada (DP di SO + invoice)</td></tr>
<tr><td>Customer bingung?</td><td>✅ Tidak, 1 link & 1 daftar</td><td>Sedikit</td><td>Ya, DP & pelunasan terpisah</td></tr></table></div>
<div class="k"><h2>Yang perlu Anda ketahui (jujur)</h2><table class="m"><tr><th>Hal</th><th>Penjelasan</th></tr>
<tr><td>Laporan keuangan</td><td>Uang sebelum barang dikirim = uang muka (Saldo DP), bukan pendapatan — sama seperti sekarang. Setelah dikirim, otomatis dipakai membayar invoice. Kasir tidak perlu memilih.</td></tr>
<tr><td>Kwitansi</td><td>Setiap pembayaran dapat kwitansi sendiri: KW-${N}-1, -2, -3, …</td></tr>
<tr><td>Rencana DP bertahap</td><td>Tetap dipakai (DP 1, DP 2, … dengan target nominal). Pembayaran mengisi tahap berurutan seperti sekarang.</td></tr>
<tr><td>Bukti dari customer</td><td>Tetap dicek kasir dulu (Terima / Tolak).</td></tr>
<tr><td>Hapus pembayaran</td><td>Hanya Super Admin, dan tidak bisa bila bulannya sudah Tutup Buku.</td></tr>
<tr><td>Supabase</td><td>Fungsi upload bukti (so_kirim_bukti) perlu diperbarui 1× supaya customer bisa upload pelunasan. Biaya tidak naik.</td></tr>
<tr><td>Invoice manual & lama</td><td>Tidak berubah, tetap bayar lewat invoice seperti sekarang.</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-pembayaran-satu-daftar.html'), html);
  console.log('selesai', OUT);
})();
