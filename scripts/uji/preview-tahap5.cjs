// Preview Tahap 5 Sales Order: pengiriman per setel, nomor SJ/INV/KW ikut SO, Invoice "Siap Ditagih", detail SO dikirim & ditagih.
// Layar asli aplikasi v2026.12.15-7 + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tahap5'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const N = `${YYMM}-0001`;
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const logs = (s) => Object.entries(s).map(([size, qty], i) => ({ id: 'wl-' + size + i + Math.random().toString(36).slice(2, 6), empId: 'E1', size, qty, isReported: false, checkBefore: true, checkAfter: true, createdAt: iso, _syncUpdatedAt: iso }));
const ord = (id, type, sizes, fin, extra) => ({ id, date: iso.slice(0, 10), client: 'AMM Sepanjang (contoh)', type, deadline: '2027-01-11', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina (contoh)', processFlow: flow, tahapPisah: true,
  status: 'Proses Finishing', materialStatus: 'Sudah', shipped: {}, progress: { cutting: { status: 'Selesai', workLogs: logs(sizes) }, jahit: { status: 'Selesai', workLogs: logs(sizes) }, finishing: { status: 'Proses', workLogs: logs(fin) } },
  soId: 'SO-s1', soNomor: `SO-${N}`, approval: 'disetujui', _syncUpdatedAt: iso, ...extra });
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const so1 = { id: 'SO-s1', nomor: `SO-${N}`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Admin', dpDiterima: 1860000, dpKeputusan: [{ id: 'k1', status: 'diterima', nominal: 1860000, tanggal: iso.slice(0, 10), metode: 'Transfer', oleh: 'Admin', at: iso }],
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kemeja PDH', sizes: [...sz({ S: 5, M: 10, L: 10 }, 95000), ...sz({ XL: 5 }, 105000)] },
    { id: 'b', tipe: 'paket', judul: 'Setelan Olah Raga', satuan: 'setel', jumlahSetel: 30, hargaSetelManual: false, isi: [{ id: 'i1', jenis: 'Kaos Olahraga', perSetel: 1, harga: 45000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }, { id: 'i2', jenis: 'Training Olahraga', perSetel: 1, harga: 65000, sizes: sz({ S: 10, M: 10, L: 10 }, 0) }] }],
  dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const orders = [
  ord(`ORD-${N}-A`, 'Kemeja PDH', { S: 5, M: 10, L: 10, XL: 5 }, { S: 5, M: 10, L: 10, XL: 5 }, { soItemId: 'a', status: 'Siap Kirim' }),
  ord(`ORD-${N}-B`, 'Kaos Olahraga', { S: 10, M: 10, L: 10 }, { S: 10, M: 10, L: 10 }, { soItemId: 'b', soIsiId: 'i1', paketJudul: 'Setelan Olah Raga' }),
  ord(`ORD-${N}-C`, 'Training Olahraga', { S: 10, M: 10, L: 10 }, { S: 10, M: 7, L: 5 }, { soItemId: 'b', soIsiId: 'i2', paketJudul: 'Setelan Olah Raga' }),
];
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)', clientDpPayments: [] }], templates: { companyName: 'Simpati Konveksi' },
  salesOrders: [so1], soBukti: [], orders, employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Finishing'] }], invoices: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso, orders: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const keMenu = (p, nama) => p.evaluate((nama) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(nama)).click(), nama);
const PC = { viewport: { width: 1366, height: 900 }, dpr: 2 };
const F = 'font-family:Inter,sans-serif';

(async () => {
  // 1. Pengiriman: pilih order dari SO → modal kirim + kotak per setel
  { const { b, p, errs } = await buka({ ...PC, data });
    await keMenu(p, 'Pengiriman'); await p.waitForTimeout(900);
    await p.locator('div.font-black', { hasText: 'AMM Sepanjang (contoh)' }).first().click(); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll('main input[type=checkbox]').forEach(c => { if (!c.disabled && !c.checked) c.click(); }));
    await p.waitForTimeout(300);
    await p.locator('button:visible', { hasText: /Kirim \(\d+ Order\)/ }).first().click(); await p.waitForTimeout(800);
    await foto(p, '1-kirim-lama');
    await p.evaluate(([BARU, TAG, N, F]) => {
      const modal = [...document.querySelectorAll('.fixed')].filter(x => x.offsetParent !== null || getComputedStyle(x).position === 'fixed').pop();
      const isi = modal.querySelector('.overflow-y-auto') || modal.querySelector('div > div:nth-child(2)');
      const td = 'padding:6px 8px;border-top:1px solid #e2e8f0;text-align:center';
      isi.insertAdjacentHTML('afterbegin', `<div style="${F};background:#f5f3ff;border:1px solid #c4b5fd;border-radius:12px;padding:12px 14px;margin:0 0 12px;${BARU}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><b style="color:#5b21b6;font-size:15px">📦 Setelan Olah Raga · dikirim per setel ${TAG}</b><span style="font-size:13px">SO-${N}</span></div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:8px"><tr style="color:#64748b;font-size:11.5px"><th style="text-align:left;padding:4px 8px">Isi setel</th><th>S</th><th>M</th><th>L</th></tr>
        <tr><td style="${td};text-align:left">Kaos Olahraga · siap</td><td style="${td}">10</td><td style="${td}">10</td><td style="${td}">10</td></tr>
        <tr><td style="${td};text-align:left">Training Olahraga · siap</td><td style="${td}">10</td><td style="${td};color:#b45309;font-weight:800">7</td><td style="${td};color:#b45309;font-weight:800">5</td></tr>
        <tr style="background:#ede9fe;font-weight:900"><td style="${td};text-align:left">✅ Setel lengkap dikirim</td><td style="${td}">10</td><td style="${td}">7</td><td style="${td}">5</td></tr></table>
        <div style="font-size:13px;margin-top:8px"><b>22 setel</b> dikirim sekarang · sisa <b>8 setel</b> menunggu Training selesai. Kaos yang belum berpasangan (M 3, L 5) <b>ditahan</b> supaya tidak terkirim sepotong.</div>
        <div style="font-size:12px;color:#64748b;margin-top:4px">Kirim satuan (tanpa pasangan) hanya oleh Admin + alasan.</div></div>`);
      const judul = [...modal.querySelectorAll('h3,h2,b,div')].find(x => x.children.length === 0 && /Kirim|Surat Jalan/i.test(x.textContent)); 
    }, [BARU, TAG, N, F]);
    await foto(p, '2-kirim-per-setel');
    if (errs.length) console.log('errs1', errs); await b.close(); }

  // 2. Riwayat pengiriman: nomor SJ ikut SO
  { const { b, p } = await buka({ ...PC, data });
    await keMenu(p, 'Pengiriman'); await p.waitForTimeout(800);
    await p.locator('button:visible', { hasText: 'Riwayat Pengiriman' }).first().click(); await p.waitForTimeout(700);
    await p.evaluate(([BARU, TAG, N, F]) => {
      const h = [...document.querySelectorAll('main h2')].find(x => /Riwayat Pengiriman/.test(x.textContent)) || document.querySelector('main h2');
      const kartu = (no, tgl, isi, tagih) => `<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px">
        <div><div style="font-weight:900;color:#1d4ed8">${no} <span style="font-weight:700;color:#64748b;font-size:12px">· 📄 SO-${N}</span></div><div style="font-size:13px;color:#334155">${tgl} · AMM Sepanjang (contoh)</div><div style="font-size:12.5px;color:#64748b">${isi}</div></div>${tagih}</div>`;
      const kosong = [...document.querySelectorAll('main *')].find(x => x.children.length === 0 && /Belum ada riwayat pengiriman/.test(x.textContent));
      const tbl = kosong.closest('table') || kosong.parentElement; const rek = [...document.querySelectorAll('main *')].find(x => x.children.length === 0 && /Rekap Per Klien/.test(x.textContent)); if (rek) { let c = rek; while (c.parentElement && !/rounded/.test(c.className)) c = c.parentElement; c.style.display = 'none'; }
      tbl.insertAdjacentHTML('beforebegin', `<div style="${F};margin:12px 0;${BARU}">
        ${kartu(`SJ-${N}-2`, '20 Des', 'Setelan Olah Raga 22 setel', '<span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:4px 11px;font-size:12px;font-weight:800">🧾 Belum ditagih</span>')}
        ${kartu(`SJ-${N}-1`, '18 Des', 'Kemeja PDH 30 pcs', `<span style="background:#dcfce7;color:#166534;border-radius:999px;padding:4px 11px;font-size:12px;font-weight:800">✅ INV-${N}</span>`)}
        <div style="font-size:12.5px;color:#64748b">${TAG} Nomor surat jalan ikut nomor SO: -1, -2 = pengiriman ke-1, ke-2. Surat jalan lama tetap nomor lama.</div></div>`);
      tbl.style.display = 'none'; window.scrollTo(0, 0); document.querySelector('main').scrollTo(0, 0);
    }, [BARU, TAG, N, F]);
    await foto(p, '3-riwayat-sj');
    await b.close(); }

  // 3. Invoice → tab Siap Ditagih + buat invoice dari surat jalan
  { const { b, p, errs } = await buka({ ...PC, data });
    await keMenu(p, 'Invoice'); await p.waitForTimeout(900);
    await p.evaluate(([BARU, TAG, N, F]) => {
      const tab = [...document.querySelectorAll('main button')].find(x => x.textContent.trim() === 'Daftar Invoice');
      const nav = tab.parentElement; [...nav.children].forEach(x => { x.className = x.className.replace('bg-white text-blue-700 shadow', 'text-gray-500'); });
      nav.insertAdjacentHTML('afterbegin', `<span style="flex:1;text-align:center;padding:8px 12px;border-radius:8px;background:#fff;color:#b45309;font:800 14px Inter,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.12);${BARU}">📦 Siap Ditagih <span style="background:#f59e0b;color:#fff;border-radius:999px;padding:1px 8px;font-size:12px">2</span></span>`);
      // ganti isi bawah tab
      let el = nav.nextElementSibling; while (el) { const n = el.nextElementSibling; el.style.display = 'none'; el = n; }
      const sj = (no, so, inst, isi, rp, dp, cek) => `<label style="display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid ${cek ? '#93c5fd' : '#e2e8f0'};border-radius:14px;padding:12px 14px;margin-bottom:8px">
        <span style="width:20px;height:20px;border-radius:6px;flex:none;margin-top:2px;background:${cek ? '#2563eb' : '#fff'};border:2px solid ${cek ? '#2563eb' : '#cbd5e1'};color:#fff;font-size:13px;text-align:center;line-height:16px">${cek ? '✓' : ''}</span>
        <div style="flex:1"><div style="display:flex;justify-content:space-between"><b style="color:#1d4ed8">${no}</b><b>${rp}</b></div><div style="font-size:13px">${inst} · <span style="color:#64748b">📄 ${so}</span></div><div style="font-size:12.5px;color:#64748b">${isi}</div>${dp ? `<div style="font-size:12.5px;color:#047857;font-weight:700;margin-top:2px">${dp}</div>` : ''}</div></label>`;
      nav.insertAdjacentHTML('afterend', `<div style="${F};display:grid;grid-template-columns:1.3fr 1fr;gap:16px;align-items:start;${BARU}">
        <div><div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:10px 14px;font-size:13.5px;margin-bottom:10px">Surat jalan yang <b>sudah dikirim tapi belum ditagih</b>. Centang lalu <b>Buat invoice</b>. Satu invoice = satu SO.</div>
          ${sj(`SJ-${N}-2`, `SO-${N}`, 'AMM Sepanjang (contoh)', '20 Des · Setelan Olah Raga 22 setel × Rp 110.000', 'Rp 2.420.000', '', true)}
          ${sj(`SJ-${N.slice(0,4)}-0003-1`, `SO-${N.slice(0,4)}-0003`, 'SMP 5 Contoh', '19 Des · Kemeja PDH 60 pcs · Celana 60 pcs', 'Rp 9.300.000', '💰 Saldo DP SO ini Rp 2.790.000', false)}</div>
        <div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;box-shadow:0 4px 14px rgba(0,0,0,.06)">
          <div style="font-weight:900;font-size:16px">🧾 Invoice baru · INV-${N}-2</div><div style="font-size:12.5px;color:#64748b;margin-bottom:8px">Harga diambil dari SO-${N} · tidak perlu diketik ulang</div>
          <table style="width:100%;border-collapse:collapse;font-size:13px"><tr><td style="padding:5px 0"><b>📦 Setelan Olah Raga</b><div style="color:#64748b;font-size:12px">↳ Kaos Olahraga · Training Olahraga<br>↳ S 10 · M 7 · L 5</div></td><td style="text-align:right;vertical-align:top">22 setel × 110.000<br><b>Rp 2.420.000</b></td></tr>
          <tr style="border-top:1px solid #e2e8f0"><td style="padding:6px 0">Subtotal</td><td style="text-align:right"><b>Rp 2.420.000</b></td></tr>
          <tr><td style="padding:2px 0;color:#047857">Potong DP (Saldo DP SO-${N})</td><td style="text-align:right;color:#047857">− Rp 0</td></tr>
          <tr style="border-top:2px solid #0f172a;font-size:15px"><td style="padding:6px 0"><b>Sisa tagihan</b></td><td style="text-align:right"><b>Rp 2.420.000</b></td></tr></table>
          <div style="font-size:12px;color:#64748b;margin:6px 0 10px">DP SO ini Rp 1.860.000 sudah dipotong di INV-${N} (kiriman ke-1). Setelah dibuat, SJ ini <b>tidak bisa ditagih dua kali</b>.</div>
          <span style="display:block;text-align:center;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border-radius:12px;padding:11px;font-weight:800">Buat Invoice</span></div></div>`);
    }, [BARU, TAG, N, F]);
    await foto(p, '4-invoice-siap-ditagih');
    if (errs.length) console.log('errs3', errs); await b.close(); }

  // 4. Detail SO: dikirim & ditagih
  { const { b, p } = await buka({ ...PC, data });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="SO-${N}"]`); await p.waitForTimeout(800);
    await p.evaluate(([BARU, TAG, N, F]) => {
      const k = document.querySelector('[data-so-order-barang]') || document.querySelector('[data-so-detail] > div:nth-child(3)');
      const td = 'padding:7px 8px;border-top:1px solid #e2e8f0';
      const bar = (v) => `<div style="height:7px;background:#e2e8f0;border-radius:9px;overflow:hidden;width:110px;display:inline-block;vertical-align:middle"><i style="display:block;height:100%;width:${v}%;background:#16a34a"></i></div>`;
      let kk = k; while (kk.parentElement && !kk.parentElement.hasAttribute('data-so-detail')) kk = kk.parentElement;
      kk.insertAdjacentHTML('beforebegin', `<div style="${F};background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;${BARU}">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">🚚 Pengiriman & tagihan ${TAG}</b><span style="font-size:13px">Dikirim <b>52 / 60</b> · Ditagih <b>Rp 2.900.000</b> dari Rp 6.200.000</span></div>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:8px"><tr style="color:#64748b;font-size:11.5px;text-align:left"><th style="padding:4px 8px">Barang</th><th>Dikirim</th><th></th><th>Ditagih</th></tr>
        <tr><td style="${td}"><b>👔 Kemeja PDH</b></td><td style="${td}">30 / 30 pcs</td><td style="${td}">${bar(100)}</td><td style="${td};color:#15803d;font-weight:700">✅ INV-${N}</td></tr>
        <tr><td style="${td}"><b>📦 Setelan Olah Raga</b></td><td style="${td}">22 / 30 setel</td><td style="${td}">${bar(73)}</td><td style="${td};color:#b45309;font-weight:700">🧾 Siap ditagih (SJ-${N}-2)</td></tr></table>
        <div style="font-size:13px;margin-top:8px;color:#334155">📄 Dokumen: SJ-${N}-1 · SJ-${N}-2 · INV-${N} · KW-${N}-1 (DP) — ketik <b>${N}</b> di kolom cari untuk menemukan semuanya.</div>
        <div style="font-size:12.5px;color:#64748b;margin-top:4px">Status SO otomatis: <b>Sebagian dikirim</b> → <b>Selesai</b> bila semua barang sudah dikirim dan ditagih.</div></div>`);
      kk.previousElementSibling.scrollIntoView({ block: 'start' }); document.querySelector('main').scrollBy(0, -20);
    }, [BARU, TAG, N, F]);
    await foto(p, '5-detail-so-kirim-tagih');
    await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const cetak = `<div style="border:1px solid #cbd5e1;border-radius:10px;padding:14px 16px;max-width:640px;font-size:13px;background:#fff"><div style="display:flex;justify-content:space-between"><b style="font-size:16px">INVOICE</b><span>INV-${N}-2 · SO-${N}</span></div>
    <table style="width:100%;border-collapse:collapse;margin-top:8px"><tr style="background:#f1f5f9"><th style="text-align:left;padding:6px">Barang</th><th>Jumlah</th><th style="text-align:right;padding:6px">Harga</th><th style="text-align:right;padding:6px">Total</th></tr>
    <tr><td style="padding:6px"><b>Setelan Olah Raga</b><br><span style="color:#64748b">• Kaos Olahraga<br>• Training Olahraga<br>Ukuran S 10 · M 7 · L 5</span></td><td style="text-align:center">22 setel</td><td style="text-align:right;padding:6px">110.000</td><td style="text-align:right;padding:6px"><b>2.420.000</b></td></tr>
    <tr style="border-top:2px solid #0f172a"><td colspan="3" style="padding:6px;text-align:right"><b>Sisa tagihan</b></td><td style="text-align:right;padding:6px"><b>Rp 2.420.000</b></td></tr></table>
    <div style="color:#64748b;margin-top:6px">Surat jalan: SJ-${N}-2 (20 Des)</div></div>`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview Tahap 5: kirim per setel & Siap Ditagih</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.alur{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;font-size:14px}.alur span{background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:7px 11px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}</style></head><body><div class="w">
<h1>🚚 Tahap 5 Sales Order: kirim per setel · Siap Ditagih · nomor dokumen ikut SO</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 · data contoh · garis biru putus-putus = usulan BARU · belum dikerjakan</div>
<div class="k saran"><b>Alur lengkap setelah Tahap 5</b>
<div class="alur" style="margin-top:8px"><span>📄 SO-${N}</span>→<span>💰 DP · KW-${N}-1</span>→<span>🏭 ORD-${N}-A/B/C</span>→<span>🚚 SJ-${N}-1, -2</span>→<span>📦 Siap Ditagih</span>→<span>🧾 INV-${N}</span>→<span>✅ SO Selesai</span></div>
<div style="font-size:13.5px;margin-top:8px">Sekarang: setelah barang dikirim, invoice dibuat manual (harga diketik ulang, DP dipotong manual) dan surat jalan bisa lupa ditagih / tertagih dua kali. Setelan bisa terkirim sepotong (kaos saja).</div></div>
<div class="k"><h2>1. Pengiriman: setelan dikirim per setel lengkap</h2><div class="ket">Yang siap dikirim = ukuran yang <b>kedua isinya</b> sudah selesai finishing. Contoh: Training M baru 7 → setel M yang dikirim 7. Barang satuan (kemeja) tetap seperti sekarang.</div>
<b>Sekarang</b>${img('1-kirim-lama')}<br><b>Usulan</b>${img('2-kirim-per-setel')}</div>
<div class="k"><h2>2. Riwayat Pengiriman: nomor surat jalan ikut SO + status tagih</h2>${img('3-riwayat-sj')}</div>
<div class="k"><h2>3. Invoice → tab baru “📦 Siap Ditagih”</h2><div class="ket">Berisi surat jalan dari SO yang belum ditagih. Centang → harga dari SO, DP SO dipotong otomatis lewat Saldo DP. Bisa beberapa surat jalan dari SO yang sama dalam 1 invoice. Invoice manual tetap bisa.</div>${img('4-invoice-siap-ditagih')}</div>
<div class="k"><h2>4. Cetak invoice: baris setelan + isinya</h2>${cetak}</div>
<div class="k"><h2>5. Detail SO: dikirim, ditagih, dokumen terkait</h2>${img('5-detail-so-kirim-tagih')}</div>
<div class="k"><h2>Nomor dokumen (sesuai yang sudah disepakati)</h2><table class="m"><tr><th>Dokumen</th><th>Nomor baru</th><th>Keterangan</th></tr>
<tr><td>Surat Jalan</td><td>SJ-${N}-1, -2</td><td>angka = pengiriman ke-1, ke-2</td></tr>
<tr><td>Invoice</td><td>INV-${N} (tagihan ke-2: INV-${N}-2)</td><td>1 invoice = 1 SO</td></tr>
<tr><td>Kwitansi</td><td>KW-${N}-1, -2</td><td>pembayaran / DP ke-1, ke-2</td></tr>
<tr><td>Order langsung (tanpa SO)</td><td>ORD-${YYMM}-0002 → SJ-${YYMM}-0002-1 → INV-${YYMM}-0002</td><td>ikut urutan yang sama</td></tr>
<tr><td>Data lama</td><td>tidak diubah</td><td>SJ/INV lama tetap nomor lama & tetap bisa dicari</td></tr></table></div>
<div class="k"><h2>Aturan & yang tidak berubah</h2><table class="m"><tr><th>Hal</th><th>Usulan</th></tr>
<tr><td>Kirim setelan tidak lengkap</td><td>Hanya Admin, wajib alasan (dicatat di surat jalan).</td></tr>
<tr><td>Tagih dua kali</td><td>Surat jalan yang sudah masuk invoice hilang dari “Siap Ditagih”. Invoice dihapus → surat jalan kembali ke daftar.</td></tr>
<tr><td>Surat jalan lama</td><td>Tidak otomatis masuk “Siap Ditagih” (supaya tidak tertagih dobel).</td></tr>
<tr><td>Keuangan</td><td>Pendapatan tetap diakui saat invoice; DP tetap lewat Saldo DP; Tutup Buku tetap berlaku.</td></tr>
<tr><td>Daftar invoice</td><td>Nomor invoice tampil di daftar + filter Semua / Dari SO / Tanpa SO.</td></tr>
<tr><td>Kecepatan & biaya</td><td>Memakai data yang sudah ada (order, surat jalan, invoice). Tidak ada pengambilan data tambahan.</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-tahap5.html'), html);
  console.log('selesai', OUT);
})();
