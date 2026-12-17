// Preview alur lengkap Sales Order → Input Order → Produksi → Pengiriman → Invoice (tampilan PC, aplikasi asli + bagian baru).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-alur-lengkap'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const EXTRA = `
window.__t = (html) => { const s = __st; return html.replace(/SC/g, s.card).replace(/BARU/g, s.baru).replace(/TAG/g, s.tag).replace(/LBL/g, s.lbl).replace(/INP/g, s.inp).replace(/CX/g, s.chipX).replace(/CV/g, s.chipV).replace(/BPP/g, s.btnP).replace(/BOO/g, s.btnO).replace(/BSS/g, s.btnS); };
window.__halamanSO = (html) => { __tambahMenuSO(true); __judul('Sales Order'); document.querySelector('main').children[0].innerHTML = '<div style="font-family:Inter,sans-serif">' + __t(html) + '</div>'; };
window.__sz = (o) => Object.entries(o).map(([k, v]) => '<div style="width:58px;text-align:center;font-size:12px;font-weight:700;color:#374151">' + k + '<div style="' + __st.inp + ';min-height:0;padding:5px 0;margin-top:3px;font-weight:600">' + v + '</div></div>').join('');
`;
const siap = async (p, menu) => { await p.addScriptTag({ content: HELP + EXTRA }); if (menu) { await go(p, menu); await p.waitForTimeout(1200); } };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.png` }); await b.close(); };
const B = () => buka({ dpr: 2 });

(async () => {
  // 1. Daftar Sales Order
  { const { b, p } = await B(); await siap(p, 'Input Order');
    await p.evaluate(() => __halamanSO(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><div><h2 style="font-size:28px;font-weight:700;margin:0">Sales Order</h2><div style="color:#6b7280">Pesanan klien sebelum masuk produksi</div></div><span style="BPP">＋ Sales Order Baru</span></div>
      <div style="SC;padding:12px 16px;display:flex;gap:8px;align-items:center"><div style="INP;flex:1;color:#9ca3af">Cari SO, instansi, pemesan, marketing…</div><span style="BSS">Semua</span><span style="BOO">Baru</span><span style="BOO">Produksi</span><span style="BOO">Sebagian dikirim</span><span style="BOO">Selesai</span></div>
      <div style="SC;padding:0;overflow:hidden"><table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:#f9fafb;color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:10px 16px">Sales Order</td><td>Instansi / Pemesan</td><td>Barang</td><td>Deadline</td><td style="text-align:right">Total</td><td style="text-align:right">Sisa tagihan</td><td style="text-align:center">Status</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:12px 16px"><b>SO-2612-0001</b><br><span style="font-size:12px;color:#6b7280">13 Des · Rina</span></td><td>SMA Negeri 3 (contoh)<br><span style="font-size:12px;color:#6b7280">Koperasi Guru (contoh)</span></td><td>👕 Kaos Olahraga 120 pcs<br>📦 Setelan PDH Guru 40 setel</td><td>20 Jan 2027</td><td style="text-align:right">Rp 19.200.000</td><td style="text-align:right">Rp 16.200.000</td><td style="text-align:center"><span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">Produksi</span></td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:12px 16px"><b>SO-2612-0002</b><br><span style="font-size:12px;color:#6b7280">2 Des · Dimas</span></td><td>Kampus Contoh<br><span style="font-size:12px;color:#6b7280">Kampus Contoh</span></td><td>📦 Paket Toga Wisuda 250 paket</td><td>15 Des 2026</td><td style="text-align:right">Rp 31.250.000</td><td style="text-align:right">Rp 0</td><td style="text-align:center"><span style="background:#dcfce7;color:#166534;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">Selesai</span></td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:12px 16px"><b>SO-2612-0003</b><br><span style="font-size:12px;color:#6b7280">13 Des · Rina</span></td><td>SMP Contoh<br><span style="font-size:12px;color:#6b7280">SMP Contoh</span></td><td>👕 Kemeja PDL 60 pcs</td><td>10 Jan 2027</td><td style="text-align:right">Rp 7.200.000</td><td style="text-align:right">Rp 5.200.000</td><td style="text-align:center"><span style="background:#f3f4f6;color:#374151;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">Baru</span></td></tr></table></div>`));
    await foto(p, b, '1-daftar-sales-order'); }

  // 2. Sales Order baru: satuan + paket
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 1500 } }); await siap(p, 'Input Order');
    await p.evaluate(() => __halamanSO(`
      <h2 style="font-size:26px;font-weight:700;margin:0 0 4px">Sales Order Baru <span style="CX;font-size:13px;vertical-align:5px">SO-2612-0001</span></h2>
      <div style="color:#6b7280;margin-bottom:16px">Diisi Marketing / Admin. Belum masuk produksi.</div>
      <div style="SC"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px 18px">
        <div><div style="LBL">Pemesan (yang ditagih)</div><div style="INP">Koperasi Guru (contoh)</div></div><div><div style="LBL">Instansi / Sekolah</div><div style="INP">SMA Negeri 3 (contoh)</div></div><div><div style="LBL">Marketing</div><div style="INP">Rina</div></div>
        <div><div style="LBL">Tanggal</div><div style="INP">13/12/2026</div></div><div><div style="LBL">Deadline</div><div style="INP">20/01/2027</div></div><div><div style="LBL">DP</div><div style="INP">Rp 3.000.000 <span style="background:#dcfce7;color:#166534;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700">masuk Saldo DP</span></div></div></div></div>
      <div style="SC"><b style="font-size:16px">Rincian Pesanan</b>
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:12px 14px;margin-top:12px;display:flex;justify-content:space-between;align-items:center"><div><span style="CX">👕 Satuan</span> <b style="font-size:15px">Kaos Olahraga</b><div style="display:flex;gap:6px;margin-top:6px">SZK</div></div><div style="text-align:right;font-size:14px">120 pcs × Rp 65.000<br><b>Rp 7.800.000</b></div></div>
        <div style="BARU;border:2px solid #a78bfa;background:#faf5ff;padding:14px 16px;margin-top:16px">TAG
          <div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap"><span style="CV;margin-bottom:10px">📦 Paket</span>
            <div style="flex:1;min-width:260px"><div style="LBL">Judul paket (tulis bebas)</div><div style="INP;font-weight:700;color:#5b21b6">Setelan PDH Guru</div></div>
            <div style="width:130px"><div style="LBL">Jumlah</div><div style="INP;font-weight:700">40</div></div>
            <div style="font-size:12.5px;color:#4b5563;margin-bottom:10px">tertulis <b>"40 setel"</b> (otomatis dari judul) · <span style="color:#2563eb;font-weight:700">ubah satuan</span></div></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
            <div style="background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:10px 12px"><div style="display:flex;justify-content:space-between;font-size:12px;color:#6b7280"><span>Isi 1</span><span style="color:#047857;font-weight:700">40/40 ✓</span></div><b>Kemeja PDH lengan panjang</b><div style="font-size:13px;color:#374151">1 per setel · Rp 175.000/pcs</div><div style="display:flex;gap:6px;margin-top:6px">SZM</div></div>
            <div style="background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:10px 12px"><div style="display:flex;justify-content:space-between;font-size:12px;color:#6b7280"><span>Isi 2</span><span style="color:#047857;font-weight:700">40/40 ✓</span></div><b>Celana Bahan</b><div style="font-size:13px;color:#374151">1 per setel · Rp 110.000/pcs</div><div style="display:flex;gap:6px;margin-top:6px">SZC</div></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:8px"><span style="BOO;color:#5b21b6">＋ Tambah isi (dasi, topi, …)</span>
            <div style="font-size:14px">Harga per setel <b>Rp 285.000</b> <span style="font-size:12px;color:#6b7280">(= 175.000 + 110.000)</span> · <span style="color:#2563eb;font-weight:700;font-size:13px">✏️ ubah</span> &nbsp; → <b>40 setel = Rp 11.400.000</b></div></div></div>
        <div style="display:flex;gap:8px;margin-top:14px"><span style="BOO">＋ 👕 Satuan</span><span style="BOO;color:#5b21b6">＋ 📦 Paket</span></div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:15px"><div>Total SO <b>Rp 19.200.000</b> · DP Rp 3.000.000 · Sisa <b>Rp 16.200.000</b></div><div><span style="BOO">Cetak / WA konfirmasi + kuitansi DP</span> <span style="BPP">Simpan Sales Order</span></div></div>`
      .replace('SZK', __sz({ S: 20, M: 40, L: 40, XL: 20 })).replace('SZM', __sz({ S: 6, M: 12, L: 14, XL: 6, XXL: 2 })).replace('SZC', __sz({ '28': 4, '30': 10, '32': 14, '34': 8, '36': 4 }))));
    await foto(p, b, '2-sales-order-baru'); }

  // 3. Input Order ASLI dari Sales Order (Celana)
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 1250 } }); await siap(p, 'Input Order');
    await p.fill('main input[placeholder="Misal: SMP 1 Harapan"]', 'SMA Negeri 3 (contoh)');
    await p.fill('main input[placeholder="Pilih atau ketik jenis produksi..."]', 'Celana Bahan'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="Nama sales/marketing..."]', 'Rina'); await p.locator('main input[type=date]').nth(1).fill('2027-01-20');
    await p.getByText('+ Tambah Kolom Ukuran').click(); await p.waitForTimeout(200);
    const lab = p.locator('main input[placeholder="Ukuran"]'); for (const [i, v] of [[0, '28'], [1, '30'], [2, '32'], [3, '34'], [4, '36']]) await lab.nth(i).fill(v);
    const q = p.locator('main input[type=number][placeholder="0"]'); for (const [i, v] of [[0, 4], [1, 10], [2, 14], [3, 8], [4, 4]]) await q.nth(i).fill(String(v));
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false); const main = document.querySelector('main').children[0];
      const h = [...main.querySelectorAll('h1,h2,h3')].find(e => e.textContent.includes('Input Order Produksi'));
      const card = document.createElement('div'); card.style.cssText = s.card + ';' + s.baru;
      card.innerHTML = s.tag + `<div style="display:grid;grid-template-columns:260px 1fr 1.3fr;gap:18px">
        <div><div style="${s.lbl}">Sumber order</div><div style="border:2px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:9px;padding:8px;font-weight:700;font-size:13.5px;margin-bottom:6px">● Dari Sales Order</div><div style="border:1px solid #d1d5db;border-radius:9px;padding:8px;font-size:13.5px">○ Langsung (tanpa SO)</div></div>
        <div><div style="${s.lbl}">Sales Order</div><div style="${s.inp};font-weight:700">SO-2612-0001 · SMA Negeri 3 (contoh) ▾</div><div style="font-size:12px;color:#047857;margin-top:8px">✓ Isian di bawah terisi otomatis dari SO (tanda hijau), tetap bisa diubah.<br>Harga jual tidak tampil di Input Order / SPK.</div></div>
        <div><div style="${s.lbl}">Barang yang dibuat ordernya</div><div style="border:1px solid #e5e7eb;border-radius:9px;font-size:13px;overflow:hidden">
          <div style="padding:7px 10px;color:#6b7280">👕 Kaos Olahraga · 120 pcs <span style="float:right;color:#047857;font-weight:700">✓ ORD-414</span></div>
          <div style="padding:7px 10px;border-top:1px solid #e5e7eb;color:#5b21b6;font-weight:700">📦 Setelan PDH Guru · 40 setel</div>
          <div style="padding:7px 10px 7px 26px;border-top:1px solid #e5e7eb;color:#6b7280">① Kemeja PDH lengan panjang · 40 pcs <span style="float:right;color:#047857;font-weight:700">✓ ORD-412</span></div>
          <div style="padding:7px 10px 7px 26px;border-top:1px solid #e5e7eb;background:#eff6ff;color:#1d4ed8;font-weight:700">● ② Celana Bahan · 40 pcs <span style="float:right">dipilih</span></div></div></div></div>`;
      h.parentNode.insertBefore(card, h.nextSibling);
      const tanda = (txt) => { const l = [...main.querySelectorAll('label, div, span, p, h3, h4')].find(e => e.children.length === 0 && e.textContent.trim() === txt && e.getClientRects().length); if (!l) return; const t = document.createElement('span'); t.style.cssText = 'margin-left:6px;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 7px;background:#dcfce7;color:#166534'; t.textContent = 'dari SO'; l.appendChild(t); };
      ['Deadline Produksi', 'Nama Instansi / Sekolah', 'Jenis Produksi', 'Nama Marketing (Opsional)', 'Input Ukuran dan Jumlah (Pcs)'].forEach(tanda);
      const alur = [...main.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Alur Proses Order');
      if (alur) { const n = document.createElement('span'); n.style.cssText = 'margin-left:10px;font-size:12px;color:#1d4ed8;font-weight:700'; n.textContent = '✍️ dilengkapi admin produksi: alur, upah, desain, bahan, catatan'; alur.appendChild(n); }
      document.querySelector('main').scrollTop = 0; });
    await foto(p, b, '3-input-order-dari-so'); }

  // 4. Proses Produksi: tanda setelan
  { const { b, p } = await B(); await siap(p, 'Proses Produksi');
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const tandai = (id, html) => { const card = __kartu(id); const info = [...card.querySelectorAll('*')].filter(e => /^DL:/.test(e.textContent.trim()) && e.getClientRects().length).pop();
        const d = document.createElement('div'); d.style.cssText = s.baru + 'margin:8px 0 4px;padding:2px'; d.innerHTML = s.tag.replace('top:-11px', 'top:-9px').replace('left:12px', 'right:6px;left:auto') + html; info.parentNode.insertBefore(d, info.nextSibling); };
      tandai('ORD-412', `<span style="${s.chipV}">📦 Setelan PDH Guru · isi 1/2</span>`); tandai('ORD-413', `<span style="${s.chipV}">📦 Setelan PDH Guru · isi 2/2</span>`); tandai('ORD-414', `<span style="${s.chipX}">🧾 SO-2612-0001</span>`);
      const card = __kartu('ORD-413'); const pop = document.createElement('div'); pop.style.cssText = s.card + ';' + s.baru + 'margin-top:22px;max-width:760px';
      pop.innerHTML = s.tag + `<b style="font-size:15px;color:#5b21b6">📦 Setelan PDH Guru</b> <span style="${s.chipX}">SO-2612-0001</span> <span style="font-size:12.5px;color:#6b7280">· muncul bila tanda 📦 diketuk</span>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:10px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px">Isi</td><td>Order</td><td>Tahap</td><td style="text-align:right">Setor finishing</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:7px 6px">Kemeja PDH</td><td>ORD-412</td><td>Siap Kirim</td><td style="text-align:right;color:#047857;font-weight:700">40/40</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:7px 6px">Celana Bahan</td><td>ORD-413</td><td>Proses Finishing</td><td style="text-align:right;color:#b45309;font-weight:700">38/40</td></tr></table>
        <div style="margin-top:8px;font-size:13.5px">Setel lengkap: <b style="color:#047857">38 setel</b> siap kirim</div>`;
      let g = card; while (g && !(g.innerText.includes('ORD-412') && g.innerText.includes('ORD-414'))) g = g.parentElement; g.parentNode.insertBefore(pop, g.nextSibling); });
    await foto(p, b, '4-proses-produksi'); }

  // 5. Pengiriman per setel
  { const { b, p } = await B(); await siap(p, 'Pengiriman');
    await p.locator('text=SMA Negeri 3 (contoh)').locator('visible=true').first().click(); await p.waitForTimeout(800);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const row = __byText('ORD-412').closest('tr, div[class*="border-l"]') || __byText('ORD-412').parentNode.parentNode;
      const box = document.createElement(row.tagName === 'TR' ? 'tr' : 'div');
      const inner = `<div style="${s.baru};background:#faf5ff;border:2px solid #a78bfa;padding:12px 16px;margin:10px 12px;font-family:Inter,sans-serif">${s.tag}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div><b style="color:#5b21b6;font-size:15px">📦 Setelan PDH Guru</b> <span style="${s.chipX}">SO-2612-0001</span><br><span style="font-size:13px;color:#374151">Kemeja 40/40 · Celana <b style="color:#b45309">38/40</b> → siap kirim <b style="color:#047857">38 setel</b> (dibatasi celana)</span></div>
          <div style="font-size:13.5px">Kirim <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">38</span> setel &nbsp;<span style="${s.btnP}">🚚 Buat Surat Jalan</span> <span style="${s.btnO}">Kirim satuan… <span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:0 6px;font-size:11px">Admin</span></span></div></div>
        <div style="font-size:12px;color:#6b7280;margin-top:6px">ORD-412 &amp; ORD-413 ikut setelan ini: dikirim per setel. Kirim satuan hanya Admin, wajib alasan.</div></div>`;
      if (box.tagName === 'TR') box.innerHTML = `<td colspan="9" style="padding:0">${inner}</td>`; else box.innerHTML = inner; row.parentNode.insertBefore(box, row);
      ['ORD-412', 'ORD-413'].forEach(id => { const el = __byText(id); const sp = document.createElement('span'); sp.style.cssText = s.chipV + ';margin-left:8px;font-size:10.5px'; sp.textContent = '📦 Setelan PDH Guru'; el.appendChild(sp); });
      const r4 = __byText('ORD-414'); const sp = document.createElement('span'); sp.style.cssText = s.chipX + ';margin-left:8px;font-size:10.5px'; sp.textContent = '🧾 SO-2612-0001'; r4.appendChild(sp);
      document.querySelector('main').scrollTop = 380; });
    await foto(p, b, '5-pengiriman'); }

  // 6. Invoice › Siap Ditagih
  { const { b, p } = await B(); await siap(p, 'Invoice');
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const tabD = __byText('Daftar Invoice'); const tabBtn = tabD.closest('button') || tabD; const bar = tabBtn.parentNode; const nt = tabBtn.cloneNode(true); const off = __byText('Price List').closest('button') || __byText('Price List');
      tabBtn.className = off.className; nt.innerHTML = 'Siap Ditagih <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:1px 8px;font-size:11.5px;margin-left:4px">2</span>'; nt.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:-3px'; bar.insertBefore(nt, tabBtn.nextSibling);
      const form = __byText('Buat Invoice Baru').closest('div[class*="rounded"]'); while (form.nextSibling) form.parentNode.removeChild(form.nextSibling);
      const d = document.createElement('div'); d.style.cssText = s.card + ';' + s.baru; d.innerHTML = s.tag + `<b style="font-size:16px">Surat Jalan yang belum ditagih</b> <span style="font-size:13px;color:#6b7280">· SMA Negeri 3 (contoh) · ditagih ke Koperasi Guru (contoh)</span>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase;background:#f9fafb"><td style="padding:8px">☑</td><td>Surat Jalan</td><td>Barang</td><td style="text-align:right">Jumlah</td><td style="text-align:right">Harga</td><td style="text-align:right;padding-right:8px">Subtotal</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 8px">☑</td><td>SJ-2612-0031</td><td><b>📦 Setelan PDH Guru</b><br><span style="font-size:12px;color:#6b7280">Kemeja PDH + Celana Bahan</span></td><td style="text-align:right">38 setel</td><td style="text-align:right">Rp 285.000</td><td style="text-align:right;padding-right:8px">Rp 10.830.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 8px">☑</td><td>SJ-2612-0030</td><td>Kaos Olahraga</td><td style="text-align:right">120 pcs</td><td style="text-align:right">Rp 65.000</td><td style="text-align:right;padding-right:8px">Rp 7.800.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td colspan="5" style="text-align:right;padding:9px 0">Potong DP (SO-2612-0001)</td><td style="text-align:right;padding-right:8px">− Rp 3.000.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td colspan="5" style="text-align:right;padding:9px 0"><b>Total tagihan</b></td><td style="text-align:right;padding-right:8px"><b>Rp 15.630.000</b></td></tr></table>
        <div style="margin-top:12px"><span style="${s.btnP};background:#059669">Buat Invoice dari yang dicentang</span> <span style="font-size:12.5px;color:#6b7280">&nbsp;Boleh per Surat Jalan atau digabung. SJ yang sudah ditagih hilang dari daftar ini (tidak bisa tertagih dua kali).</span></div>`;
      form.parentNode.replaceChild(d, form); document.querySelector('main').scrollTop = 330; });
    await foto(p, b, '6-invoice-siap-ditagih'); }

  // 7. Daftar Invoice: lama & baru
  { const { b, p } = await B(); await siap(p, 'Invoice');
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const kosong = __byText('Belum ada invoice.'); let box = kosong; for (let i = 0; i < 3; i++) box = box.parentElement;
      const r = (no, tgl, kl, brg, so, tot, st, c) => `<tr style="border-top:1px solid #e5e7eb"><td style="padding:10px 14px"><b>${no}</b><br><span style="font-size:12px;color:#6b7280">${tgl}</span></td><td>${kl}</td><td>${brg}</td><td>${so}</td><td style="text-align:right">${tot}</td><td style="text-align:center"><span style="background:${c[0]};color:${c[1]};border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">${st}</span></td></tr>`;
      const so = `<span style="${s.chipV}">🧾 SO-2612-0001</span>`, tanpa = `<span style="${s.chipX};color:#6b7280">tanpa SO</span>`;
      const d = document.createElement('div'); d.style.cssText = 'padding:0 0 8px;font-family:Inter,sans-serif';
      d.innerHTML = `<div style="padding:12px 16px;display:flex;gap:8px;align-items:center;${s.baru};margin:10px 14px 4px">${s.tag}<span style="font-size:13px;font-weight:600;color:#374151">Tampilkan:</span><span style="${s.btnS}">Semua</span><span style="${s.btnO}">Dari Sales Order</span><span style="${s.btnO}">Tanpa SO (lama/manual)</span></div>
        <table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase;background:#f9fafb"><td style="padding:8px 14px">Invoice</td><td>Customer</td><td>Barang</td><td>Sales Order</td><td style="text-align:right">Total</td><td style="text-align:center">Status</td></tr>
        ${r('INV-2612-0045', '18 Des 2026 · baru', 'Koperasi Guru (contoh)', '📦 Setelan PDH Guru 38 setel, Kaos Olahraga 120', so, 'Rp 15.630.000', 'Belum Lunas', ['#fee2e2', '#991b1b'])}
        ${r('INV-2611-0032', '28 Nov 2026 · lama', 'SMP Contoh', 'Kemeja PDL 60 pcs', tanpa, 'Rp 7.200.000', 'Lunas', ['#dcfce7', '#166534'])}
        ${r('INV-2611-0028', '20 Nov 2026 · lama', 'Kampus Contoh', 'Toga 250 pcs', tanpa, 'Rp 31.250.000', 'Termin', ['#ffedd5', '#9a3412'])}</table>
        <div style="font-size:12.5px;color:#6b7280;padding:10px 16px">Invoice lama tetap di sini, <b>tidak dipindah &amp; tidak diubah</b>. Pembayaran, piutang, laporan keuangan tetap sama.</div>`;
      box.parentNode.replaceChild(d, box); document.querySelector('main').scrollTop = 99999; });
    await foto(p, b, '7-daftar-invoice'); }

  // 8. Detail Sales Order (akhir)
  { const { b, p } = await B(); await siap(p, 'Input Order');
    await p.evaluate(() => __halamanSO(`
      <div style="font-size:13px;color:#2563eb;font-weight:600;margin-bottom:6px">← Daftar Sales Order</div>
      <h2 style="font-size:26px;font-weight:700;margin:0">SO-2612-0001 <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:2px 10px;font-size:13px;vertical-align:5px">Sebagian dikirim</span></h2>
      <div style="color:#6b7280;margin:2px 0 14px">SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh) · marketing Rina · deadline 20 Jan 2027</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px">${[['Total SO', 'Rp 19.200.000'], ['DP', 'Rp 3.000.000'], ['Sudah ditagih', 'Rp 18.630.000'], ['Belum ditagih', 'Rp 570.000']].map(([a, v]) => `<div style="SC;margin:0;padding:12px 16px"><div style="font-size:12px;color:#6b7280">${a}</div><div style="font-size:19px;font-weight:800">${v}</div></div>`).join('')}</div>
      <div style="SC"><b style="font-size:16px">Rincian & order produksi</b>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px 0">Barang</td><td>Order produksi</td><td style="text-align:right">Dipesan</td><td style="text-align:right">Dikirim</td><td style="text-align:right">Ditagih</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">👕 Kaos Olahraga</td><td><span style="color:#047857;font-weight:700">✓ ORD-414</span></td><td style="text-align:right">120 pcs</td><td style="text-align:right">120</td><td style="text-align:right">120</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">📦 <b style="color:#5b21b6">Setelan PDH Guru</b><br><span style="font-size:12px;color:#6b7280;padding-left:22px">① Kemeja PDH · ② Celana Bahan</span></td><td><span style="color:#047857;font-weight:700">✓ ORD-412 · ✓ ORD-413</span></td><td style="text-align:right">40 setel</td><td style="text-align:right">38</td><td style="text-align:right">38</td></tr></table></div>
      <div style="SC;BARU">TAG<b style="font-size:16px">Invoice terkait</b> <span style="font-size:13px;color:#6b7280">· tautan saja, invoicenya tetap di menu Invoice</span>
        <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #e5e7eb;border-radius:10px;padding:10px 14px;margin-top:10px"><div><b>INV-2612-0045</b> · 18 Des 2026<br><span style="font-size:13px;color:#6b7280">SJ-2612-0030, SJ-2612-0031 · potong DP Rp 3.000.000</span></div><div style="text-align:right"><b>Rp 15.630.000</b><br><span style="background:#fee2e2;color:#991b1b;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700">Belum Lunas</span></div><span style="BOO">Buka di menu Invoice →</span></div>
        <div style="font-size:13px;color:#6b7280;margin-top:10px">Sisa 2 setel belum dikirim → setelah dikirim muncul di <b>Invoice › Siap Ditagih</b>. SO otomatis <b>Selesai</b> bila semua terkirim & tertagih.</div></div>`));
    await foto(p, b, '8-detail-sales-order'); }
  console.log('selesai');
})();
