const buka = require('./app.cjs'); const fs = require('fs');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8'); const OUT = process.argv[2] || require('path').join(__dirname, 'hasil', 'preview-invoice-sebutan'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
(async () => {
  // A. Daftar Invoice: lama & baru tetap di menu Invoice
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP }); await go(p, 'Invoice'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const kosong = __byText('Belum ada invoice.'); let box = kosong; for (let i = 0; i < 3; i++) box = box.parentElement;
      const r = (no, tgl, kl, brg, so, tot, st, stc) => `<tr style="border-top:1px solid #e5e7eb"><td style="padding:10px 14px"><b>${no}</b><br><span style="font-size:12px;color:#6b7280">${tgl}</span></td><td>${kl}</td><td>${brg}</td><td>${so}</td><td style="text-align:right">${tot}</td><td style="text-align:center"><span style="background:${stc[0]};color:${stc[1]};border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">${st}</span></td></tr>`;
      const soChip = (t) => `<span style="${s.chipV}">🧾 ${t}</span>`, tanpa = `<span style="${s.chipX};color:#6b7280">tanpa SO</span>`;
      const d = document.createElement('div'); d.style.cssText = 'padding:0 0 8px;font-family:Inter,sans-serif';
      d.innerHTML = `<div style="padding:12px 16px;display:flex;gap:8px;align-items:center;${s.baru};margin:10px 14px 4px">${s.tag}<span style="font-size:13px;font-weight:600;color:#374151">Tampilkan:</span><span style="${s.btnS}">Semua</span><span style="${s.btnO}">Dari Sales Order</span><span style="${s.btnO}">Tanpa SO (lama/manual)</span></div>
        <table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase;background:#f9fafb"><td style="padding:8px 14px">Invoice</td><td>Customer</td><td>Barang</td><td>Sales Order</td><td style="text-align:right">Total</td><td style="text-align:center">Status</td></tr>
        ${r('INV-2612-0045', '18 Des 2026 · baru', 'SMA Negeri 3 (contoh)', '📦 Paket PDH Guru 38 paket, Kaos Olahraga 120', soChip('SO-2612-0001'), 'Rp 15.630.000', 'Belum Lunas', ['#fee2e2', '#991b1b'])}
        ${r('INV-2611-0032', '28 Nov 2026 · lama', 'SMP Contoh', 'Kemeja PDL 60 pcs', tanpa, 'Rp 7.200.000', 'Lunas', ['#dcfce7', '#166534'])}
        ${r('INV-2611-0028', '20 Nov 2026 · lama', 'Kampus Contoh', 'Toga 250 pcs', tanpa, 'Rp 31.250.000', 'Termin', ['#ffedd5', '#9a3412'])}</table>
        <div style="font-size:12.5px;color:#6b7280;padding:10px 16px">Invoice lama <b>tidak dipindah & tidak diubah</b>. Pembayaran, piutang, laporan keuangan tetap sama.</div>`;
      box.parentNode.replaceChild(d, box);
      const dl = __byText('Daftar Invoice'); const ttl = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Daftar Invoice' && e.tagName !== 'BUTTON' && e !== dl && e.getClientRects().length);
      document.querySelector('main').scrollTop = 99999; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/a-invoice-daftar.png' }); await b.close(); }

  // B. Detail Sales Order: invoice terkait (hanya tautan)
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP }); await go(p, 'Input Order'); await p.waitForTimeout(900);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(true); __judul('Sales Order'); const c = document.querySelector('main').children[0];
      c.innerHTML = `<div style="font-family:Inter,sans-serif"><div style="font-size:13px;color:#2563eb;font-weight:600;margin-bottom:6px">← Daftar Sales Order</div>
      <h2 style="font-size:26px;font-weight:700;margin:0">SO-2612-0001 <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:2px 10px;font-size:13px;vertical-align:5px">Sebagian dikirim</span></h2>
      <div style="color:#6b7280;margin:2px 0 16px">SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh) · marketing Rina</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:12px;margin-bottom:16px">
        ${[['Total SO', 'Rp 19.200.000'], ['DP', 'Rp 3.000.000'], ['Sudah ditagih', 'Rp 18.630.000'], ['Belum ditagih', 'Rp 570.000']].map(([a, v]) => `<div style="${s.card};margin:0;padding:12px 16px"><div style="font-size:12px;color:#6b7280">${a}</div><div style="font-size:19px;font-weight:800">${v}</div></div>`).join('')}</div>
      <div style="${s.card}"><b style="font-size:16px">Rincian</b>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px 0">Barang</td><td>Order</td><td style="text-align:right">Dipesan</td><td style="text-align:right">Dikirim</td><td style="text-align:right">Ditagih</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">📦 <b>Paket PDH Guru</b></td><td>ORD-412, ORD-413</td><td style="text-align:right">40 paket</td><td style="text-align:right">38</td><td style="text-align:right">38</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">👕 Kaos Olahraga</td><td>ORD-414</td><td style="text-align:right">120 pcs</td><td style="text-align:right">120</td><td style="text-align:right">120</td></tr></table></div>
      <div style="${s.card};${s.baru}">${s.tag}<b style="font-size:16px">Invoice terkait</b> <span style="font-size:13px;color:#6b7280">· hanya tautan, invoicenya tetap di menu Invoice</span>
        <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #e5e7eb;border-radius:10px;padding:10px 14px;margin-top:10px"><div><b>INV-2612-0045</b> · 18 Des 2026<br><span style="font-size:13px;color:#6b7280">SJ-2612-0030, SJ-2612-0031 · potong DP Rp 3.000.000</span></div><div style="text-align:right"><b>Rp 15.630.000</b><br><span style="background:#fee2e2;color:#991b1b;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700">Belum Lunas</span></div><span style="${s.btnO}">Buka di menu Invoice →</span></div>
        <div style="font-size:13px;color:#6b7280;margin-top:10px">Sisa 2 paket belum dikirim → akan muncul di <b>Invoice › Siap Ditagih</b> setelah dikirim.</div></div></div>`; });
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/b-so-invoice-terkait.png' }); await b.close(); }

  // C. Sebutan dipilih langsung saat input
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP }); await go(p, 'Input Order'); await p.waitForTimeout(900);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(true); __judul('Sales Order'); const c = document.querySelector('main').children[0];
      const pilih = (t, on) => `<div style="padding:7px 12px;font-size:13.5px;${on ? 'background:#eff6ff;color:#1d4ed8;font-weight:700' : ''}">${on ? '✓ ' : '&nbsp;&nbsp;&nbsp;'}${t}</div>`;
      const pk = (nama, sebut, jml, harga, isi, buka) => `<div style="${s.baru};border:2px solid #a78bfa;background:#faf5ff;padding:14px 16px;margin-top:16px">${s.tag}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="display:flex;gap:10px;align-items:center"><div><div style="${s.lbl}">Nama</div><div style="${s.inp};min-width:230px;font-weight:700;color:#5b21b6">📦 ${nama}</div></div>
          <div style="position:relative"><div style="${s.lbl}">Sebutan</div><div style="${s.inp};min-width:150px;font-weight:700;border:2px solid #2563eb">${sebut} ▾</div>
          ${buka ? `<div style="position:absolute;top:66px;left:0;width:200px;background:#fff;border:1px solid #d1d5db;border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.15);z-index:9;overflow:hidden">${pilih('Paket')}${pilih('Setel', true)}${pilih('Set')}${pilih('Stel')}<div style="padding:7px 12px;font-size:13.5px;border-top:1px solid #e5e7eb;color:#6b7280">✏️ Tulis sendiri…</div></div>` : ''}</div></div>
          <div style="font-size:13.5px">Jumlah <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">${jml}</span> <b>${sebut.toLowerCase()}</b> &nbsp; Harga per ${sebut.toLowerCase()} <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">${harga}</span></div></div>
        <div style="font-size:13px;color:#374151;margin-top:10px">Isi: ${isi}</div></div>`;
      c.innerHTML = `<div style="font-family:Inter,sans-serif"><h2 style="font-size:26px;font-weight:700;margin:0 0 4px">Sales Order Baru</h2><div style="color:#6b7280;margin-bottom:6px">Sebutan dipilih langsung di tiap paket — <b>tidak perlu ke Pengaturan</b>.</div>
      <div style="${s.card}"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Rincian Pesanan</b><div><span style="${s.btnO}">＋ Barang satuan</span> <span style="${s.btnS}">📦 ＋ Paket / Setel</span></div></div>
      ${pk('Setelan PDH Guru', 'Setel', '40', 'Rp 285.000', 'Kemeja PDH (1) + Celana Bahan (1)', true)}
      ${pk('Paket Toga Wisuda', 'Paket', '250', 'Rp 125.000', 'Toga (1) + Topi (1) + Selempang (1)', false)}
      <div style="font-size:12.5px;color:#6b7280;margin-top:10px">Pilihan bawaan = sebutan yang terakhir dipakai. Pilihan "tulis sendiri" diingat untuk berikutnya.</div></div>
      <div style="${s.card}"><b>Hasilnya di Surat Jalan & Invoice</b>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px 0">Barang</td><td style="text-align:right">Jumlah</td><td style="text-align:right">Harga</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0"><b>Setelan PDH Guru</b> <span style="font-size:12px;color:#6b7280">(Kemeja PDH + Celana Bahan)</span></td><td style="text-align:right"><b>38 setel</b></td><td style="text-align:right">Rp 285.000 / setel</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0"><b>Paket Toga Wisuda</b> <span style="font-size:12px;color:#6b7280">(Toga + Topi + Selempang)</span></td><td style="text-align:right"><b>250 paket</b></td><td style="text-align:right">Rp 125.000 / paket</td></tr></table></div></div>`; });
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/c-sebutan-saat-input.png' }); await b.close(); }
  console.log('selesai');
})();
