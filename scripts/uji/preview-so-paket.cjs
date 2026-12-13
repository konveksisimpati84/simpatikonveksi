const buka = require('./app.cjs');
const OUT = process.argv[2] || require('path').join(__dirname, 'hasil', 'preview-so-paket'); require('fs').mkdirSync(OUT, { recursive: true });
// gaya bersama untuk bagian baru (ditandai garis putus-putus biru + label BARU)
const HELP = require('fs').readFileSync(__dirname + '/help.js', 'utf8');
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);

(async () => {
  // ========== 1. SALES ORDER (form) ==========
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP });
    await go(p, 'Input Order'); await p.waitForTimeout(1000);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(true); __judul('Sales Order');
      const c = document.querySelector('main').children[0];
      const sz = (o) => Object.entries(o).map(([k, v]) => `<div style="width:62px;text-align:center;font-size:12px;font-weight:700;color:#374151">${k}<div style="${s.inp};min-height:0;padding:6px 0;margin-top:3px;font-weight:600">${v}</div></div>`).join('');
      c.innerHTML = `
      <div style="font-family:Inter,sans-serif">
      <h2 style="font-size:28px;font-weight:700;color:#1f2937;margin:0 0 6px">Sales Order Baru <span style="${s.chipX};font-size:13px;vertical-align:5px">SO-2612-0001</span></h2>
      <div style="color:#6b7280;font-size:14px;margin-bottom:20px">Catat pesanan klien. Setelah disimpan, tiap barang otomatis menjadi order produksi.</div>
      <div style="${s.card}"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px 18px">
        <div><div style="${s.lbl}">Pemesan (yang ditagih)</div><div style="${s.inp}">Koperasi Guru (contoh)</div></div>
        <div><div style="${s.lbl}">Instansi / Sekolah</div><div style="${s.inp}">SMA Negeri 3 (contoh)</div></div>
        <div><div style="${s.lbl}">Marketing</div><div style="${s.inp}">Rina</div></div>
        <div><div style="${s.lbl}">Tanggal</div><div style="${s.inp}">13/12/2026</div></div>
        <div><div style="${s.lbl}">Deadline</div><div style="${s.inp}">20/01/2027</div></div>
        <div><div style="${s.lbl}">DP</div><div style="${s.inp}">Rp 3.000.000 <span style="background:#dcfce7;color:#166534;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700">masuk Saldo DP</span></div></div>
      </div></div>
      <div style="${s.card}">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Rincian Pesanan</b><div><span style="${s.btnO}">＋ Barang satuan</span> <span style="${s.btnS}">📦 ＋ Paket</span></div></div>
        <div style="${s.baru};border:2px solid #a78bfa;background:#faf5ff;padding:14px 16px;margin-top:14px">${s.tag}
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <b style="font-size:15px;color:#5b21b6">📦 Paket PDH Guru</b>
            <div style="font-size:13.5px">Jumlah <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">40</span> paket &nbsp; Harga per paket <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">Rp 285.000</span></div></div>
          <div style="font-size:12.5px;color:#6b7280;margin-top:4px">Nama paket bebas diubah · isi paket diproduksi sebagai order terpisah</div>
          <div style="background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:10px 14px;margin-top:10px">
            <div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px"><span>① Kemeja PDH lengan panjang <span style="${s.chipX}">1 per paket</span></span><span style="color:#047857">40 pcs ✓</span></div>
            <div style="display:flex;gap:8px;margin-top:6px">${sz({ S: 6, M: 12, L: 14, XL: 6, XXL: 2 })}</div></div>
          <div style="background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:10px 14px;margin-top:8px">
            <div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px"><span>② Celana Bahan <span style="${s.chipX}">1 per paket</span></span><span style="color:#047857">40 pcs ✓</span></div>
            <div style="display:flex;gap:8px;margin-top:6px">${sz({ '28': 4, '30': 10, '32': 14, '34': 8, '36': 4 })}</div>
            <div style="font-size:12px;color:#6b7280;margin-top:6px">Ukuran tiap isi boleh berbeda. Total harus = jumlah paket × isi per paket.</div></div>
          <div style="margin-top:10px;font-size:14px"><span style="${s.btnO}">＋ Isi lain</span> &nbsp; Total: <b>40 paket × Rp 285.000 = Rp 11.400.000</b></div>
        </div>
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:12px 14px;margin-top:12px;display:flex;justify-content:space-between;font-size:14px"><span>👕 Kaos Olahraga (barang satuan) · 120 pcs × Rp 65.000</span><b>Rp 7.800.000</b></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:15px"><div>Total SO <b>Rp 19.200.000</b> · DP Rp 3.000.000 · Sisa <b>Rp 16.200.000</b></div><div><span style="${s.btnO}">Cetak / WA konfirmasi</span> <span style="${s.btnP}">Simpan Sales Order</span></div></div>
      </div>`; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/1-sales-order.png' }); await b.close(); }

  // ========== 2. PROSES PRODUKSI (tanda paket) ==========
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP });
    await go(p, 'Proses Produksi'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const tandai = (id, html) => { const el = __byText(id); const card = __kartu(id); const info = [...card.querySelectorAll('*')].filter(e => /^DL:/.test(e.textContent.trim()) && e.getClientRects().length).pop();
        const d = document.createElement('div'); d.style.cssText = s.baru + 'margin:8px 0 4px;padding:2px'; d.innerHTML = s.tag.replace('top:-11px', 'top:-9px').replace('left:12px','right:6px;left:auto') + html; info.parentNode.insertBefore(d, info.nextSibling); };
      tandai('ORD-412', `<span style="${s.chipV}">📦 Paket PDH Guru · isi 1/2</span>`);
      tandai('ORD-413', `<span style="${s.chipV}">📦 Paket PDH Guru · isi 2/2</span>`);
      tandai('ORD-414', `<span style="${s.chipX}">🧾 SO-2612-0001</span>`);
      const t = document.createElement('div'); t.style.cssText = 'position:fixed;top:78px;right:24px;background:#059669;color:#fff;font:600 14px Inter,sans-serif;padding:12px 18px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18);z-index:99'; t.textContent = '✓ SO-2612-0001 disimpan · 3 order produksi dibuat otomatis'; document.body.appendChild(t);
      const card = __kartu('ORD-413'); const pop = document.createElement('div');
      pop.style.cssText = s.card + ';' + s.baru + 'margin-top:18px;max-width:720px'; pop.innerHTML = s.tag + `<b style="font-size:15px;color:#5b21b6">📦 Paket PDH Guru</b> <span style="${s.chipX}">SO-2612-0001</span> <span style="font-size:12.5px;color:#6b7280">· muncul bila tanda 📦 diketuk</span>
        <table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:10px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px">Isi</td><td>Order</td><td>Tahap</td><td style="text-align:right">Setor finishing</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:7px 6px">Kemeja PDH</td><td>ORD-412</td><td>Siap Kirim</td><td style="text-align:right;color:#047857;font-weight:700">40/40</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:7px 6px">Celana Bahan</td><td>ORD-413</td><td>Proses Finishing</td><td style="text-align:right;color:#b45309;font-weight:700">38/40</td></tr></table>
        <div style="margin-top:8px;font-size:13.5px">Paket lengkap: <b style="color:#047857">38 paket</b> siap kirim</div>`;
      let g = card; while (g && !(g.innerText.includes('ORD-412') && g.innerText.includes('ORD-414'))) g = g.parentElement; g.parentNode.insertBefore(pop, g.nextSibling); pop.style.marginTop = '22px'; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/2-proses-produksi.png' }); await b.close(); }

  // ========== 3. PENGIRIMAN (per paket) ==========
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP });
    await go(p, 'Pengiriman'); await p.waitForTimeout(1000);
    await p.locator('text=SMA Negeri 3 (contoh)').locator('visible=true').first().click(); await p.waitForTimeout(800);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const row = __byText('ORD-412').closest('tr, div[class*="border-l"]') || __byText('ORD-412').parentNode.parentNode;
      const box = document.createElement(row.tagName === 'TR' ? 'tr' : 'div');
      const inner = `<div style="${s.baru};background:#faf5ff;border:2px solid #a78bfa;padding:12px 16px;margin:10px 12px;font-family:Inter,sans-serif">${s.tag}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div><b style="color:#5b21b6;font-size:15px">📦 Paket PDH Guru</b> <span style="${s.chipX}">SO-2612-0001</span><br>
          <span style="font-size:13px;color:#374151">Kemeja 40/40 · Celana <b style="color:#b45309">38/40</b> → siap kirim <b style="color:#047857">38 paket</b> (dibatasi celana)</span></div>
          <div style="font-size:13.5px">Kirim <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">38</span> paket &nbsp;<span style="${s.btnP}">🚚 Buat Surat Jalan Paket</span> <span style="${s.btnO}">Kirim satuan… <span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:0 6px;font-size:11px">Admin</span></span></div></div>
        <div style="font-size:12px;color:#6b7280;margin-top:6px">ORD-412 & ORD-413 di bawah ini ikut paket ini. Tidak bisa dicentang satuan kecuali lewat "Kirim satuan".</div></div>`;
      if (box.tagName === 'TR') { box.innerHTML = `<td colspan="9" style="padding:0">${inner}</td>`; } else box.innerHTML = inner;
      row.parentNode.insertBefore(box, row);
      ['ORD-412', 'ORD-413'].forEach(id => { const el = __byText(id); const sp = document.createElement('span'); sp.style.cssText = s.chipV + ';margin-left:8px;font-size:10.5px'; sp.textContent = '📦 Paket PDH Guru'; el.appendChild(sp); });
      document.querySelector('main').scrollTop = 380; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/3-pengiriman.png' }); await b.close(); }

  // ========== 4. INVOICE (Siap Ditagih) ==========
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP });
    await go(p, 'Invoice'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const tabD = __byText('Daftar Invoice'); const tabBtn = tabD.closest('button') || tabD; const bar = tabBtn.parentNode;
      const nt = tabBtn.cloneNode(true); const off = __byText('Price List').closest('button') || __byText('Price List');
      tabBtn.className = off.className; nt.textContent = ''; nt.innerHTML = 'Siap Ditagih <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:1px 8px;font-size:11.5px;margin-left:4px">2</span>'; nt.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:-3px'; bar.insertBefore(nt, tabBtn.nextSibling);
      const form = __byText('Buat Invoice Baru').closest('div[class*="rounded"]'); while (form.nextSibling) form.parentNode.removeChild(form.nextSibling);
      const d = document.createElement('div'); d.style.cssText = s.card + ';' + s.baru; d.innerHTML = s.tag + `<b style="font-size:16px">Surat Jalan yang belum ditagih</b> <span style="font-size:13px;color:#6b7280">· SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh)</span>
        <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:12px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase;background:#f9fafb"><td style="padding:8px">☑</td><td>Surat Jalan</td><td>Barang</td><td style="text-align:right">Jumlah</td><td style="text-align:right">Harga</td><td style="text-align:right;padding-right:8px">Subtotal</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 8px">☑</td><td>SJ-2612-0031</td><td><b>📦 Paket PDH Guru</b><br><span style="font-size:12px;color:#6b7280">Kemeja PDH + Celana Bahan</span></td><td style="text-align:right">38 paket</td><td style="text-align:right">Rp 285.000</td><td style="text-align:right;padding-right:8px">Rp 10.830.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 8px">☑</td><td>SJ-2612-0030</td><td>Kaos Olahraga</td><td style="text-align:right">120 pcs</td><td style="text-align:right">Rp 65.000</td><td style="text-align:right;padding-right:8px">Rp 7.800.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td colspan="5" style="text-align:right;padding:9px 0">Potong DP (SO-2612-0001)</td><td style="text-align:right;padding-right:8px">− Rp 3.000.000</td></tr>
        <tr style="border-top:1px solid #e5e7eb"><td colspan="5" style="text-align:right;padding:9px 0"><b>Total tagihan</b></td><td style="text-align:right;padding-right:8px"><b>Rp 15.630.000</b></td></tr></table>
        <div style="margin-top:12px"><span style="${s.btnP};background:#059669">Buat Invoice dari yang dicentang</span> <span style="font-size:12.5px;color:#6b7280">&nbsp;Klien hanya melihat harga per paket.</span></div>`;
      form.parentNode.replaceChild(d, form);
      document.querySelector('main').scrollTop = 330; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/4-invoice.png' }); await b.close(); }

  // ========== 5. PENGATURAN (sebutan) ==========
  { const { b, p } = await buka({ dpr: 2 }); await p.addScriptTag({ content: HELP });
    await go(p, 'Pengaturan Cetak'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false);
      const mc = __byText('Mode Cetak (Ketajaman Warna)').closest('div[class*="rounded"]');
      const opt = (t, on) => `<span style="display:inline-block;border:${on ? '2px solid #2563eb' : '1px solid #d1d5db'};background:${on ? '#eff6ff' : '#fff'};color:${on ? '#1d4ed8' : '#374151'};border-radius:9px;padding:8px 16px;font-size:14px;font-weight:600;margin-right:8px">${on ? '● ' : ''}${t}</span>`;
      const d = document.createElement('div'); d.style.cssText = s.card + ';' + s.baru; d.innerHTML = s.tag + `<b style="font-size:18px">Sales Order · Sebutan pesanan berisi beberapa barang</b>
        <div style="border-top:1px solid #e5e7eb;margin:12px 0"></div>
        <div style="margin-top:4px">${opt('Setelan')}${opt('Paket', true)}${opt('Set')}${opt('Tulis sendiri: ______')}</div>
        <div style="background:#f9fafb;border:1px dashed #cbd5e1;border-radius:10px;padding:10px 14px;margin-top:12px;font-size:13.5px;line-height:2">
          <b>Contoh dengan "Paket":</b><br><span style="${s.btnS}">📦 ＋ Paket</span> tombol di Sales Order &nbsp; · &nbsp; <span style="${s.chipV}">📦 Paket PDH Guru · isi 1/2</span> tanda di order<br>Surat Jalan & Invoice: "<b>38 paket</b>"</div>
        <div style="font-size:12.5px;color:#6b7280;margin-top:8px">Hanya Admin. Mengubah sebutan hanya mengubah tulisan; data pesanan tidak berubah. Nama tiap paket (mis. "Paket Toga Wisuda") tetap bebas diisi di Sales Order.</div>`;
      mc.parentNode.insertBefore(d, mc); });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/5-pengaturan.png' }); await b.close(); }

  // ========== 6. HP Marketing ==========
  { const { b, p } = await buka({ viewport: { width: 390, height: 844 }, dpr: 3, mobile: true }); await p.addScriptTag({ content: HELP });
    await p.evaluate(() => { const s = __st; const c = document.querySelector('main').children[0];
      c.innerHTML = `<div style="font-family:Inter,sans-serif">
        <h2 style="font-size:22px;font-weight:700;margin:4px 0 12px">Sales Order <span style="background:#2563eb;color:#fff;font-size:10px;padding:2px 7px;border-radius:6px;vertical-align:4px">BARU</span></h2>
        <div style="${s.inp};color:#9ca3af;margin-bottom:12px">Cari SO, instansi, pemesan…</div>
        <div style="${s.card};padding:14px">
          <div style="display:flex;justify-content:space-between;font-size:13px"><b>SO-2612-0001</b><span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:700">Produksi</span></div>
          <div style="font-size:15px;font-weight:700;margin-top:2px">SMA Negeri 3 (contoh)</div><div style="font-size:12px;color:#6b7280">Pemesan: Koperasi Guru (contoh) · DL 20 Jan</div>
          <div style="border-top:1px solid #e5e7eb;margin-top:10px;padding-top:8px;font-size:13px">📦 <b>Paket PDH Guru</b> · 40 paket<br><span style="color:#6b7280;font-size:12px">Kemeja 40/40 · Celana 38/40 · terkirim 0</span></div>
          <div style="font-size:13px;margin-top:8px">👕 Kaos Olahraga · 120 pcs<br><span style="color:#6b7280;font-size:12px">Jahit 50/120</span></div>
          <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:13px"><span>Sisa tagihan</span><b>Rp 16.200.000</b></div>
          <div style="margin-top:10px;display:flex;gap:6px"><span style="${s.btnO};flex:1;text-align:center">WA klien</span><span style="${s.btnP};flex:1;text-align:center;padding:7px">Buka</span></div></div>
        <div style="${s.card};padding:14px;opacity:.75"><div style="display:flex;justify-content:space-between;font-size:13px"><b>SO-2612-0002</b><span style="background:#dcfce7;color:#166534;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:700">Selesai</span></div>
          <div style="font-size:15px;font-weight:700;margin-top:2px">Kampus Contoh</div><div style="font-size:13px;margin-top:6px">📦 Paket Toga Wisuda · 250 paket</div></div></div>`;
      const h = [...document.querySelectorAll('h1,h2,span,div')].find(e => e.children.length === 0 && e.textContent.trim() === 'Dashboard' && e.getBoundingClientRect().top < 80 && e.getBoundingClientRect().height > 0); if (h) h.textContent = 'Sales Order'; });
    await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/6-hp-marketing.png' }); await b.close(); }
  console.log('selesai');
})();
