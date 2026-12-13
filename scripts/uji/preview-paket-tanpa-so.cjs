// Preview: produk Paket / Setelan di aplikasi yang sekarang (TANPA Sales Order). Layar PC, aplikasi asli + bagian BARU.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-paket-tanpa-so'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const siap = async (p, menu) => { await p.addScriptTag({ content: HELP }); await go(p, menu); await p.waitForTimeout(1200); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 80 }); await b.close(); };

(async () => {
  // 1. Input Order: pilih Paket, isi ① sudah tersimpan, sekarang mengisi isi ②
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 1200 } }); await siap(p, 'Input Order');
    await p.fill('main input[placeholder="Misal: SMP 1 Harapan"]', 'SMA Negeri 3 (contoh)');
    await p.fill('main input[placeholder="Pilih atau ketik jenis produksi..."]', 'Celana Bahan'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="Nama sales/marketing..."]', 'Rina'); await p.locator('main input[type=date]').nth(1).fill('2027-01-20');
    await p.getByText('+ Tambah Kolom Ukuran').click(); await p.waitForTimeout(200);
    const lab = p.locator('main input[placeholder="Ukuran"]'); for (const [i, v] of [[0, '28'], [1, '30'], [2, '32'], [3, '34'], [4, '36']]) await lab.nth(i).fill(v);
    const q = p.locator('main input[type=number][placeholder="0"]'); for (const [i, v] of [[0, 4], [1, 10], [2, 14], [3, 8], [4, 4]]) await q.nth(i).fill(String(v));
    await p.evaluate(() => { const s = __st; const main = document.querySelector('main').children[0];
      const h = [...main.querySelectorAll('h1,h2,h3')].find(e => e.textContent.includes('Input Order Produksi'));
      const card = document.createElement('div'); card.style.cssText = s.card + ';' + s.baru;
      card.innerHTML = s.tag + `<div style="display:grid;grid-template-columns:230px 1fr 1.25fr;gap:18px">
        <div><div style="${s.lbl}">Jenis order</div><div style="border:1px solid #d1d5db;border-radius:9px;padding:8px;font-size:13.5px;margin-bottom:6px">○ 👕 Satuan (seperti biasa)</div><div style="border:2px solid #7c3aed;background:#f5f3ff;color:#5b21b6;border-radius:9px;padding:8px;font-weight:700;font-size:13.5px">● 📦 Paket / Setelan</div></div>
        <div><div style="${s.lbl}">Judul paket (tulis bebas)</div><div style="${s.inp};font-weight:700;color:#5b21b6">Setelan PDH Guru</div>
          <div style="display:flex;gap:10px;margin-top:8px"><div style="flex:1"><div style="${s.lbl}">Jumlah</div><div style="${s.inp}">40 setel</div></div><div style="flex:1"><div style="${s.lbl}">No. paket</div><div style="${s.inp};color:#6b7280;font-size:13px;white-space:nowrap">PKT-2612-0001</div></div></div></div>
        <div><div style="${s.lbl}">Isi paket (diisi satu per satu)</div><div style="border:1px solid #e5e7eb;border-radius:9px;font-size:13px;overflow:hidden">
          <div style="padding:8px 10px;color:#374151;display:flex;justify-content:space-between;gap:8px"><span>① Kemeja PDH · 40 pcs</span><span style="color:#047857;font-weight:700">✓ ORD-412</span></div>
          <div style="padding:8px 10px;border-top:1px solid #e5e7eb;background:#f5f3ff;color:#5b21b6;font-weight:700;display:flex;justify-content:space-between;gap:8px"><span>● ② Celana Bahan · 40 pcs</span><span>sedang diisi ↓</span></div>
          <div style="padding:8px 10px;border-top:1px solid #e5e7eb;color:#2563eb;font-weight:600">＋ Tambah isi (rompi, dasi, dll)</div></div>
          <div style="font-size:12px;color:#6b7280;margin-top:6px">Instansi, marketing, deadline ikut dari isi ①. Ukuran tiap isi boleh beda (kemeja S–XL, celana 28–36), totalnya harus 40.</div></div></div>`;
      h.parentNode.insertBefore(card, h.nextSibling);
      const jenis = [...main.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Jenis Produksi' && e.getClientRects().length);
      if (jenis) { const t = document.createElement('span'); t.style.cssText = 'margin-left:6px;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 7px;background:#ede9fe;color:#5b21b6'; t.textContent = '📦 isi ② dari Setelan PDH Guru'; jenis.appendChild(t); }
      document.querySelector('main').scrollTop = 0; });
    await foto(p, b, '1-input-order-paket'); }

  // 2. Proses Produksi: tanda paket saja, produksi tetap per order
  { const { b, p } = await buka({ dpr: 2 }); await siap(p, 'Proses Produksi');
    await p.evaluate(() => { const s = __st;
      const tandai = (id, html) => { const card = __kartu(id); const info = [...card.querySelectorAll('*')].filter(e => /^DL:/.test(e.textContent.trim()) && e.getClientRects().length).pop();
        const d = document.createElement('div'); d.style.cssText = s.baru + 'margin:8px 0 4px;padding:2px'; d.innerHTML = s.tag.replace('top:-11px', 'top:-9px').replace('left:12px', 'right:6px;left:auto') + html; info.parentNode.insertBefore(d, info.nextSibling); };
      tandai('ORD-412', `<span style="${s.chipV}">📦 Setelan PDH Guru · isi 1/2</span>`); tandai('ORD-413', `<span style="${s.chipV}">📦 Setelan PDH Guru · isi 2/2</span>`); });
    await foto(p, b, '2-proses-produksi'); }

  // 3. Pengiriman: dikirim per setel lengkap
  { const { b, p } = await buka({ dpr: 2 }); await siap(p, 'Pengiriman');
    await p.locator('text=SMA Negeri 3 (contoh)').locator('visible=true').first().click(); await p.waitForTimeout(800);
    await p.evaluate(() => { const s = __st;
      const row = __byText('ORD-412').closest('tr, div[class*="border-l"]') || __byText('ORD-412').parentNode.parentNode;
      const box = document.createElement(row.tagName === 'TR' ? 'tr' : 'div');
      const inner = `<div style="${s.baru};background:#faf5ff;border:2px solid #a78bfa;padding:12px 16px;margin:10px 12px;font-family:Inter,sans-serif">${s.tag}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div><b style="color:#5b21b6;font-size:15px">📦 Setelan PDH Guru</b> <span style="${s.chipX}">PKT-2612-0001</span><br><span style="font-size:13px;color:#374151">Kemeja 40/40 · Celana <b style="color:#b45309">38/40</b> → siap kirim <b style="color:#047857">38 setel</b></span></div>
          <div style="font-size:13.5px">Kirim <span style="${s.inp};display:inline-block;min-height:0;padding:4px 12px;font-weight:700">38</span> setel &nbsp;<span style="${s.btnP}">🚚 Buat Surat Jalan</span> <span style="${s.btnO}">Kirim satuan… <span style="background:#fef3c7;color:#92400e;border-radius:999px;padding:0 6px;font-size:11px">Admin</span></span></div></div>
        <div style="font-size:12px;color:#6b7280;margin-top:6px">Di Surat Jalan tertulis: <b>Setelan PDH Guru 38 setel</b> (isi: Kemeja PDH, Celana Bahan) + rincian ukuran.</div></div>`;
      if (box.tagName === 'TR') box.innerHTML = `<td colspan="9" style="padding:0">${inner}</td>`; else box.innerHTML = inner; row.parentNode.insertBefore(box, row);
      ['ORD-412', 'ORD-413'].forEach(id => { const el = __byText(id); const sp = document.createElement('span'); sp.style.cssText = s.chipV + ';margin-left:8px;font-size:10.5px'; sp.textContent = '📦 Setelan PDH Guru'; el.appendChild(sp); });
      document.querySelector('main').scrollTop = 380; });
    await foto(p, b, '3-pengiriman'); }

  // 4. Invoice: tambah baris paket di Rincian Produksi
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 1100 } }); await siap(p, 'Invoice');
    await p.fill('main input[placeholder="Nama instansi/customer"]', 'SMA Negeri 3 (contoh)'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="Marketing"]', 'Rina'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="Jenis produksi 1"]', 'Kaos Olahraga'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="M / L / XL"]', 'S-XL'); const nol = p.locator('main input[placeholder="0"]:visible');
    await nol.nth(0).fill('65000'); await nol.nth(2).fill('120');
    await p.evaluate(() => { const s = __st;
      const rp = __byText('Rincian Produksi'); let sec = rp; for (let i = 0; i < 6 && sec && !sec.innerText.includes('+ Tambah Jenis Produksi'); i++) sec = sec.parentElement;
      const tombol = __byText('+ Tambah Jenis Produksi'); const btn = tombol.closest('button') || tombol;
      const nb = document.createElement('span'); nb.style.cssText = s.btnO + ';margin-left:8px;outline:2.5px dashed #3b82f6;outline-offset:2px;color:#5b21b6;border-color:#c4b5fd'; nb.textContent = '＋ Tambah Paket / ambil dari Pengiriman'; btn.parentNode.insertBefore(nb, btn.nextSibling);
      const d = document.createElement('div'); d.style.cssText = s.baru + ';background:#faf5ff;border:2px solid #a78bfa;padding:14px 16px;margin:14px 0;font-family:Inter,sans-serif';
      d.innerHTML = s.tag + `<div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap">
          <span style="${s.chipV};margin-bottom:10px">📦 Paket</span>
          <div style="flex:1;min-width:220px"><div style="${s.lbl}">Judul paket</div><div style="${s.inp};font-weight:700;color:#5b21b6">Setelan PDH Guru</div></div>
          <div style="width:170px"><div style="${s.lbl}">Harga per setel</div><div style="${s.inp}">Rp 285.000</div></div>
          <div style="width:220px"><div style="${s.lbl}">Isi (ikut tercetak)</div><div style="${s.inp};font-size:13px;color:#374151">① Kemeja PDH · ② Celana Bahan</div></div></div>
        <div style="display:flex;gap:8px;margin-top:10px;align-items:flex-end">${[['S', 8], ['M', 13], ['L', 11], ['XL', 6]].map(([k, v]) => `<div style="width:70px;text-align:center;font-size:12px;font-weight:700;color:#374151">${k}<div style="${s.inp};min-height:0;padding:5px 0;margin-top:3px">${v}</div></div>`).join('')}
          <div style="margin-left:auto;text-align:right;font-size:14px">38 setel × Rp 285.000<br><b style="font-size:16px">Rp 10.830.000</b></div></div>
        <div style="font-size:12px;color:#047857;margin-top:8px">✓ Diisi otomatis dari Surat Jalan SJ-2612-0031 (38 setel) — tetap bisa diubah. Sumber ukuran: ukuran kemeja.</div>`;
      let kartu = document.querySelector('main input[placeholder="Jenis produksi 1"]'); while (kartu && !kartu.innerText?.includes('Tambah Size')) kartu = kartu.parentElement;
      kartu.parentNode.insertBefore(d, kartu.nextSibling);
      document.querySelector('main').scrollTop = 0; d.scrollIntoView({ block: 'center' }); });
    await foto(p, b, '4-invoice-paket'); }
  console.log('selesai', OUT);
})();
