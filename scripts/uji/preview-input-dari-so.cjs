// Preview: SO campur satuan + paket (tanpa kolom sebutan) & Input Order "Dari Sales Order" (form asli diisi otomatis). Tampilan HP.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-input-dari-so'); fs.mkdirSync(OUT, { recursive: true });
const isiHalaman = (p, judul, html) => p.evaluate(([judul, html]) => { const s = __st;
  const t = html.replace(/SC/g, s.card + ';padding:14px;margin-bottom:12px').replace(/BARU/g, s.baru).replace(/TAG/g, s.tag).replace(/LBL/g, s.lbl).replace(/INP/g, s.inp).replace(/CX/g, s.chipX).replace(/CV/g, s.chipV).replace(/BP/g, s.btnP).replace(/BO/g, s.btnO);
  document.querySelector('main').children[0].innerHTML = `<div style="font-family:Inter,sans-serif"><div style="font-size:12px;color:#2563eb;font-weight:700">SALES ORDER · SO-2612-0001</div><h2 style="font-size:21px;font-weight:800;margin:2px 0 12px">${judul}</h2>${t}</div>`; }, [judul, html]);
(async () => {
  // 1. SO berisi satuan + paket, tanpa kolom sebutan
  { const { b, p } = await buka({ viewport: { width: 390, height: 1150 }, dpr: 2, mobile: true }); await p.addScriptTag({ content: HELP });
    await isiHalaman(p, 'Rincian Pesanan', `
      <div style="SC"><div style="font-size:12px;color:#6b7280">SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh)</div>
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px"><span style="CX">👕 Satuan</span><br><b>Kaos Olahraga</b> · 120 pcs<br><span style="color:#6b7280;font-size:12px">S 20 · M 40 · L 40 · XL 20 · Rp 65.000/pcs</span></div>
        <div style="BARU;border:2px solid #a78bfa;background:#faf5ff;border-radius:10px;padding:10px 12px;margin-top:12px;font-size:13.5px">TAG<span style="CV">📦 Paket</span>
          <div style="LBL;margin-top:8px">Judul paket</div><div style="INP;font-weight:700">Setelan PDH Guru</div>
          <div style="LBL;margin-top:8px">Jumlah</div><div style="INP;font-weight:700">40</div>
          <div style="font-size:12px;color:#4b5563;margin-top:6px">Di Surat Jalan &amp; Invoice tertulis <b>"40 setel"</b> <span style="color:#6b7280">(otomatis dari judul "Setelan…")</span> · <span style="color:#2563eb;font-weight:700">ubah satuan</span></div>
          <div style="font-size:12.5px;margin-top:8px;border-top:1px solid #ddd6fe;padding-top:8px">① Kemeja PDH lengan panjang · 40 pcs · Rp 175.000<br>② Celana Bahan · 40 pcs · Rp 110.000<br><b>Harga per setel Rp 285.000</b></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><span style="BO;text-align:center">＋ Satuan</span><span style="BO;text-align:center;color:#5b21b6">＋ 📦 Paket</span></div></div>
      <div style="SC;font-size:13.5px"><div style="display:flex;justify-content:space-between"><span>Total SO</span><b>Rp 19.200.000</b></div><div style="font-size:12px;color:#6b7280;margin-top:4px">Satuan & paket dalam 1 Sales Order · ditagih bersama</div></div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/1-so-satuan-dan-paket.png' }); await b.close(); }

  // 2. Input Order ASLI: pilih "Dari Sales Order" → form terisi
  { const { b, p } = await buka({ viewport: { width: 390, height: 2050 }, dpr: 2, mobile: true }); await p.addScriptTag({ content: HELP });
    await p.evaluate(() => [...document.querySelectorAll('button')].find(e => e.innerText.trim() === 'Order').click()); await p.waitForTimeout(1200);
    await p.fill('main input[placeholder="Misal: SMP 1 Harapan"]', 'SMA Negeri 3 (contoh)');
    await p.fill('main input[placeholder="Pilih atau ketik jenis produksi..."]', 'Kemeja PDH lengan panjang'); await p.keyboard.press('Escape');
    await p.fill('main input[placeholder="Nama sales/marketing..."]', 'Rina');
    const tgl = p.locator('main input[type=date]'); await tgl.nth(1).fill('2027-01-15');
    await p.getByText('+ Tambah Kolom Ukuran').click(); await p.waitForTimeout(200);
    const lab = p.locator('main input[placeholder="Ukuran"]'); await lab.nth(4).fill('XXL');
    const q = p.locator('main input[type=number][placeholder="0"]'); for (const [i, v] of [[0, 6], [1, 12], [2, 14], [3, 6], [4, 2]]) await q.nth(i).fill(String(v));
    await p.click('main h2, main h3', { force: true }).catch(() => {}); await p.waitForTimeout(400);
    await p.evaluate(() => { const s = __st;
      const main = document.querySelector('main').children[0]; const h = [...main.querySelectorAll('h1,h2,h3')].find(e => e.textContent.includes('Input Order Produksi'));
      const card = document.createElement('div'); card.style.cssText = s.card + ';' + s.baru + 'padding:14px;margin:6px 0 14px';
      card.innerHTML = s.tag + `<div style="${s.lbl}">Sumber order</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="border:2px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:9px;padding:8px;text-align:center;font-weight:700;font-size:13.5px">● Dari Sales Order</div><div style="border:1px solid #d1d5db;border-radius:9px;padding:8px;text-align:center;font-size:13.5px">Langsung (tanpa SO)</div></div>
        <div style="${s.lbl};margin-top:10px">Sales Order</div><div style="${s.inp};font-weight:700">SO-2612-0001 · SMA Negeri 3 (contoh) ▾</div>
        <div style="${s.lbl};margin-top:10px">Barang yang dibuat ordernya</div>
        <div style="border:1px solid #e5e7eb;border-radius:9px;font-size:13px;overflow:hidden">
          <div style="padding:8px 10px;color:#6b7280">👕 Kaos Olahraga · 120 pcs <span style="float:right;color:#047857;font-weight:700">✓ ORD-414</span></div>
          <div style="padding:8px 10px;border-top:1px solid #e5e7eb;color:#5b21b6;font-weight:700">📦 Setelan PDH Guru · 40 setel</div>
          <div style="padding:8px 10px 8px 26px;border-top:1px solid #e5e7eb;background:#eff6ff;color:#1d4ed8;font-weight:700">● ① Kemeja PDH lengan panjang · 40 pcs <span style="float:right">dipilih</span></div>
          <div style="padding:8px 10px 8px 26px;border-top:1px solid #e5e7eb">○ ② Celana Bahan · 40 pcs <span style="float:right;color:#b45309;font-weight:700">belum</span></div></div>
        <div style="font-size:12px;color:#047857;margin-top:8px">✓ Isian di bawah terisi otomatis dari SO (tanda hijau). Tetap bisa diubah.</div>`;
      h.parentNode.insertBefore(card, h.nextSibling);
      const tanda = (labelTxt, beda) => { const l = [...main.querySelectorAll('label, div, span, p')].find(e => e.children.length === 0 && e.textContent.trim() === labelTxt && e.getClientRects().length); if (!l) return; const t = document.createElement('span');
        t.style.cssText = `margin-left:6px;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 7px;${beda ? 'background:#fef3c7;color:#92400e' : 'background:#dcfce7;color:#166534'}`; t.textContent = beda || 'dari SO'; l.appendChild(t); };
      tanda('Nama Instansi / Sekolah'); tanda('Jenis Produksi'); tanda('Nama Marketing (Opsional)'); tanda('Input Ukuran dan Jumlah (Pcs)'); tanda('Deadline Produksi', 'beda dari SO (20/01)');
      const alur = [...main.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Alur Proses Order');
      if (alur) { const n = document.createElement('div'); n.style.cssText = 'font-size:12px;color:#1d4ed8;font-weight:700;margin:4px 0'; n.textContent = '✍️ Dilengkapi admin produksi (tidak ada di SO): alur, upah borongan, desain, bahan, catatan'; alur.parentNode.insertBefore(n, alur.nextSibling); }
      document.querySelector('main').scrollTop = 0; window.scrollTo(0, 0); });
    await p.waitForTimeout(400); await p.screenshot({ path: OUT + '/2-input-order-dari-so.png' }); await b.close(); }

  // 3. Status SO sesudah order dibuat
  { const { b, p } = await buka({ viewport: { width: 390, height: 900 }, dpr: 2, mobile: true }); await p.addScriptTag({ content: HELP });
    await isiHalaman(p, 'Status pembuatan order', `
      <div style="SC;BARU">TAG<div style="font-size:12px;color:#6b7280">SMA Negeri 3 (contoh) · deadline 20 Jan</div>
        <div style="border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px">👕 <b>Kaos Olahraga</b> · 120 pcs<div style="font-size:12.5px;color:#047857;font-weight:700;margin-top:2px">✓ sudah jadi order ORD-414</div></div>
        <div style="border:2px solid #a78bfa;background:#faf5ff;border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px">📦 <b style="color:#5b21b6">Setelan PDH Guru</b> · 40 setel
          <div style="background:#fff;border-radius:8px;padding:8px 10px;margin-top:8px;font-size:13px">① Kemeja PDH · 40 pcs<div style="color:#047857;font-weight:700;font-size:12.5px">✓ ORD-415</div></div>
          <div style="background:#fff;border-radius:8px;padding:8px 10px;margin-top:6px;font-size:13px;display:flex;justify-content:space-between;align-items:center"><div>② Celana Bahan · 40 pcs<div style="color:#b45309;font-weight:700;font-size:12.5px">belum jadi order</div></div><span style="BP;padding:6px 10px;font-size:12.5px">Buat order</span></div></div>
        <div style="font-size:12px;color:#6b7280;margin-top:10px">"Buat order" membuka Input Order dengan barang ini sudah terpilih & terisi.</div></div>`);
    await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/3-status-order-dari-so.png' }); await b.close(); }
  console.log('selesai');
})();
