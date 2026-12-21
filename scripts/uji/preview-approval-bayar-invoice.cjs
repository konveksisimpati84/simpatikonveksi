// Preview (21 Des): pembayaran invoice — foto bukti WAJIB + persetujuan (approval) Super Admin.
// A & B = aplikasi asli (index.html) dengan data contoh + bagian baru disisipkan (garis merah). C = halaman baru (gambaran).
// Hasil: scripts/uji/hasil/preview-approval-bayar-invoice/ + docs/preview-approval-bayar-invoice.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'preview-approval-bayar-invoice'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);

(async () => {
  // Gambar bukti transfer contoh (bukan bukti asli)
  const b0 = await chromium.launch(); const q = await b0.newPage({ viewport: { width: 300, height: 520 } });
  await q.setContent(`<body style="margin:0;font-family:Arial;background:#fff"><div style="background:#0060af;color:#fff;padding:14px;text-align:center;font-weight:bold">m-Transfer (CONTOH)</div><div style="text-align:center;padding:18px 10px"><div style="font-size:44px;color:#16a34a">✔</div><div style="font-weight:bold;font-size:17px">Transfer Berhasil</div><div style="font-size:26px;font-weight:bold;margin:10px 0">Rp 5.000.000</div><div style="font-size:12px;color:#555;line-height:1.7">21/12/2026 10:12 WIB<br>Ke: SIMPATI KONVEKSI (contoh)<br>No. rek: 000-000-0000<br>Dari: SMA NEGERI 3 (contoh)<br>Berita: DP INV-2612-0045</div></div><div style="margin:10px;border:1px dashed #94a3b8;color:#94a3b8;font-size:11px;text-align:center;padding:6px">GAMBAR CONTOH UNTUK PREVIEW</div></body>`);
  const fotoContoh = 'data:image/png;base64,' + (await q.screenshot()).toString('base64');
  const lembar = (c, t, r) => `<div style="position:absolute;left:${20 + r * 6}px;top:${40 + r * 46}px;width:250px;height:110px;border-radius:6px;background:${c};border:2px solid rgba(0,0,0,.15);transform:rotate(${r * 4 - 6}deg);box-shadow:0 3px 8px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;font:bold 26px Arial;color:rgba(0,0,0,.55)">${t}</div>`;
  await q.setContent(`<body style="margin:0;background:#8b6b4a;position:relative;height:520px;overflow:hidden;font-family:Arial">${lembar('#f9a8d4', '100.000', 0)}${lembar('#f9a8d4', '100.000', 1)}${lembar('#93c5fd', '50.000', 2)}${lembar('#93c5fd', '50.000', 3)}${lembar('#f9a8d4', '100.000', 4)}${lembar('#f9a8d4', '100.000', 5)}${lembar('#93c5fd', '50.000', 6)}<div style="position:absolute;left:10px;right:10px;bottom:10px;background:rgba(255,255,255,.85);border:1px dashed #64748b;color:#334155;font-size:12px;text-align:center;padding:6px">FOTO UANG CONTOH · Rp 750.000</div></body>`);
  const fotoUang = 'data:image/png;base64,' + (await q.screenshot()).toString('base64'); await b0.close();

  const sz = (s, qty, h) => ({ size: s, qty, pricePerPcs: h });
  const inv = (id, date, customer, items, extra = {}) => ({ id, date, dueDate: '2027-01-20', customer, invoiceItems: items.map((it, i) => ({ id: 'IT' + i, productionType: it[0], sizes: it[1] })), invoiceDp: {}, payments: [], ...extra });
  const DATA = {
    invoices: [
      inv('INV-2612-0045', '2026-12-18', 'SMA Negeri 3 (contoh)', [['Kemeja PDH', [sz('M', 40, 165000), sz('L', 38, 165000)]], ['Kaos Olahraga', [sz('All size', 120, 75000)]]],
        { payments: [{ id: 'PAY-1', date: '2026-12-18', amount: 3000000, method: 'Transfer', note: 'DP', proofImage: fotoContoh }] }),
      inv('INV-2612-0041', '2026-12-15', 'SMP Contoh', [['Kemeja PDL', [sz('All size', 60, 120000)]]]),
      inv('INV-2611-0032', '2026-11-28', 'Kampus Contoh', [['Toga', [sz('All size', 250, 125000)]]], { payments: [{ id: 'PAY-2', date: '2026-12-01', amount: 31250000, method: 'Transfer', proofImage: fotoContoh }] }),
    ],
    clients: [{ id: 'C1', name: 'SMA Negeri 3 (contoh)' }, { id: 'C2', name: 'SMP Contoh' }, { id: 'C3', name: 'Kampus Contoh' }],
    templates: { companyName: 'SIMPATI KONVEKSI' },
  };
  const MERAH = 'outline:3px dashed #dc2626;outline-offset:3px;border-radius:8px';

  // ===== A. Form pembayaran (kasir) =====
  { const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: 980 } }); const p = r.p;
    await go(p, 'Invoice'); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('[data-inv-bayar-buka="INV-2612-0045"]').click()); await p.waitForTimeout(800);
    await p.evaluate(({ MERAH, foto }) => {
      const byText = (t) => [...document.querySelectorAll('label, div, span, button')].filter(e => e.children.length <= 2 && e.innerText && e.innerText.trim().startsWith(t));
      // Baris pembayaran lama: badge status cek
      const baris = [...document.querySelectorAll('div')].find(d => d.className.includes('bg-gray-50') && /3\.000\.000/.test(d.innerText) && d.children.length >= 4);
      if (baris) { const s = document.createElement('span'); s.setAttribute('style', 'background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 8px;font-weight:800;white-space:nowrap;' + MERAH); s.textContent = '⏳ Menunggu cek'; baris.insertBefore(s, baris.children[3]); }
      // Isi form contoh
      const nom = document.querySelector('input[type="number"][min="1"]'); if (nom) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(nom, '5000000'); nom.dispatchEvent(new Event('input', { bubbles: true })); }
      const lblB = [...document.querySelectorAll('label')].find(l => l.innerText.trim() === 'Bukti Transfer');
      if (lblB) {
        lblB.innerHTML = 'Bukti Pembayaran <span style="color:#dc2626">* wajib</span> <span style="font-weight:600;color:#6b7280">(semua cara bayar)</span><div style="font-weight:500;color:#6b7280;font-size:11.5px;margin-top:2px">Transfer / QRIS / Debit: foto bukti transfer · Tunai: foto uangnya</div>';
        const wadah = lblB.parentElement; wadah.setAttribute('style', 'padding:8px;background:#fef2f2;' + MERAH);
        const up = wadah.querySelector('label.cursor-pointer'); if (up) up.innerHTML = '📷 Foto / pilih gambar bukti';
        const info = document.createElement('div'); info.setAttribute('style', 'font-size:12px;color:#b91c1c;margin-top:6px;font-weight:600'); info.textContent = '⚠ Belum ada foto bukti — tombol Simpan terkunci sampai foto diupload.'; wadah.appendChild(info);
      }
      const simpan = [...document.querySelectorAll('button')].find(b => /Simpan Pembayaran|Catat Pembayaran|Simpan/.test(b.innerText) && b.offsetParent && b.closest('.fixed'));
      if (simpan) { simpan.style.opacity = '.45'; const n = document.createElement('div'); n.setAttribute('style', 'font-size:12.5px;background:#eff6ff;color:#1e3a8a;border-radius:8px;padding:8px 10px;margin-top:8px;' + MERAH); n.innerHTML = 'ℹ Setelah disimpan, pembayaran langsung mengurangi sisa tagihan dengan tanda <b>⏳ Menunggu cek</b> sampai disetujui Super Admin.'; simpan.parentElement.parentElement.appendChild(n); }
    }, { MERAH, foto: fotoContoh });
    await p.waitForTimeout(400);
    const box = await p.evaluate(() => { const m = [...document.querySelectorAll('.fixed')].map(e => e.firstElementChild).find(e => e && /Pembayaran Invoice/.test(e.innerText)); const k = m.getBoundingClientRect(); return { x: k.left, y: k.top, w: k.width, h: k.height }; });
    await p.screenshot({ path: path.join(OUT, 'a-form-kasir.png'), clip: { x: box.x - 6, y: Math.max(0, box.y - 6), width: box.w + 12, height: Math.min(box.h + 12, 980) } });
    if (r.errs.length) console.log('galat A:', r.errs); await r.b.close(); }

  // ===== B. Daftar invoice: tanda menunggu cek =====
  { const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: 900 } }); const p = r.p;
    await go(p, 'Invoice'); await p.waitForTimeout(1500);
    const box = await p.evaluate((MERAH) => {
      const btn = document.querySelector('[data-inv-bayar-buka="INV-2612-0045"]');
      const baris = btn.closest('.border-l-4'); const kartu = baris.closest('.rounded-2xl');
      const info = baris.firstElementChild || baris; const kiri = info.firstElementChild || info;
      const s = document.createElement('span'); s.setAttribute('style', 'display:inline-block;margin:6px 0 0;background:#fef3c7;color:#92400e;border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;' + MERAH); s.textContent = '⏳ 1 bayar menunggu cek';
      kiri.appendChild(s);
      const bar = document.createElement('div'); bar.setAttribute('style', 'display:flex;justify-content:flex-end;padding:10px 14px');
      bar.innerHTML = '<button style="background:#fff;border:1.5px solid #f59e0b;color:#92400e;border-radius:10px;padding:6px 12px;font-weight:800;font-size:13px;' + MERAH + '">✅ Cek Pembayaran <span style="background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;margin-left:4px">3</span></button>';
      kartu.parentElement.insertBefore(bar, kartu);
      bar.scrollIntoView({ block: 'start' });
      const t = bar.getBoundingClientRect(), k = kartu.getBoundingClientRect(); const aside = document.querySelector('aside'); const x0 = aside ? aside.getBoundingClientRect().right : 0;
      return { x: x0, y: Math.max(0, t.top - 4), w: 1280 - x0, h: Math.min(k.bottom - t.top + 10, 880) };
    }, MERAH);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, 'b-daftar.png'), clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
    if (r.errs.length) console.log('galat B:', r.errs); await r.b.close(); }

  // ===== D. Buat invoice baru: DP wajib foto =====
  { const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: 900 } }); const p = r.p;
    await go(p, 'Invoice'); await p.waitForTimeout(1500);
    const box = await p.evaluate((MERAH) => {
      const jud = [...document.querySelectorAll('span')].find(e => /Pembayaran Invoice \(Tunai/.test(e.textContent));
      const sek = jud.parentElement.parentElement; const grid = sek.querySelector('.grid');
      const nom = grid.querySelector('input[type="number"]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(nom, '3000000'); nom.dispatchEvent(new Event('input', { bubbles: true }));
      const w = document.createElement('div'); w.setAttribute('style', 'margin-top:12px;padding:10px;background:#fef2f2;' + MERAH);
      w.innerHTML = '<div style="font-size:13px;font-weight:700;color:#374151">Bukti Pembayaran DP <span style="color:#dc2626">* wajib</span> <span style="font-weight:500;color:#6b7280;font-size:12px">(Transfer/QRIS/Debit: foto bukti transfer · Tunai: foto uangnya)</span></div>'
        + '<div style="display:inline-block;margin-top:8px;border:1px dashed #9ca3af;border-radius:8px;padding:6px 12px;font-size:13px;color:#4b5563;background:#fff">📷 Foto / pilih gambar bukti</div>'
        + '<div style="font-size:12px;color:#b91c1c;margin-top:6px;font-weight:600">⚠ Nominal DP diisi tapi belum ada foto — invoice belum bisa disimpan.</div>'
        + '<div style="font-size:12px;color:#1e3a8a;margin-top:4px">Setelah invoice disimpan, DP ini masuk daftar <b>✅ Cek Pembayaran</b> Super Admin dengan tanda ⏳ Menunggu cek.</div>';
      sek.appendChild(w); sek.scrollIntoView({ block: 'center' });
      const k = sek.getBoundingClientRect(); return { x: k.left - 12, y: k.top - 12, w: k.width + 24, h: k.height + 24 };
    }, MERAH);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, 'd-dp-invoice-baru.png'), clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
    if (r.errs.length) console.log('galat D:', r.errs); await r.b.close(); }

  // ===== C. Halaman baru: Cek Pembayaran (khusus Super Admin) + kasir melihat ditolak + tombol Buka Invoice =====
  const kartu = (no, kl, nom, tgl, cara, kasir, waktu, sisa, foto, st, jenis) => `<div class="k ${st || ''}">${foto ? `<div class="ft" style="background-image:url('${foto}')"><span>🔍</span></div>` : `<div class="ft" style="display:flex;align-items:center;justify-content:center;text-align:center;font-size:11.5px;color:#64748b;background:#f8fafc">💵<br>Tunai<br>tanpa foto</div>`}<div class="isi"><div class="r1"><b>${no}</b><span class="cust">${kl}</span>${jenis ? `<span class="jn">${jenis}</span>` : ''}</div><div class="nom">${nom}</div><div class="meta">📅 ${tgl} · ${cara}<br>👤 dicatat <b>${kasir}</b> · ${waktu}<br>Sisa tagihan sesudah ini: <b>${sisa}</b></div>${st === 'tolak' ? '<div class="alasan">❌ Ditolak: nominal di foto Rp 4.500.000, bukan Rp 5.000.000 — mohon dicek ulang</div>' : st === 'ok' ? '<div class="okk">✅ Disetujui · Direktur · 21/12 11.02</div>' : '<div class="tb"><span class="t1">✅ Setujui</span><span class="t2">❌ Tolak…</span><span class="t3">📄 Buka Invoice</span></div>'}</div></div>`;
  const htmlC = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;font-family:Inter,system-ui,Segoe UI,Roboto,sans-serif;background:#f3f4f6;color:#111827}.w{padding:14px}
  .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}.hd h2{margin:0;font-size:20px}.pill{border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700;border:1px solid #d1d5db;background:#fff}.pill.on{background:#f59e0b;border-color:#f59e0b;color:#fff}
  .k{display:flex;gap:12px;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:10px;margin-bottom:10px}.k.tolak{border-color:#fecaca;background:#fff7f7}.k.ok{border-color:#bbf7d0}
  .ft{width:92px;height:132px;border-radius:10px;background-size:cover;background-position:top;border:1px solid #e5e7eb;position:relative;flex:none}.ft span{position:absolute;right:4px;bottom:4px;background:#fff;border-radius:8px;padding:1px 5px;font-size:13px}
  .isi{flex:1;min-width:0}.r1{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.cust{color:#6b7280;font-size:13px}.nom{font-size:22px;font-weight:900;color:#15803d;margin:2px 0}
  .meta{font-size:12.5px;color:#4b5563;line-height:1.55}.tb{display:flex;gap:8px;margin-top:8px}.t1,.t2,.t3{border-radius:10px;padding:7px 14px;font-weight:800;font-size:13px}.t1{background:#16a34a;color:#fff}.t3{background:#eff6ff;border:1.5px solid #3b82f6;color:#1d4ed8;margin-left:auto;outline:3px dashed #dc2626;outline-offset:2px}.jn{background:#ede9fe;color:#5b21b6;border-radius:999px;padding:1px 8px;font-size:11.5px;font-weight:800}.t2{background:#fff;border:1.5px solid #ef4444;color:#dc2626}
  .alasan{margin-top:6px;background:#fee2e2;color:#991b1b;border-radius:8px;padding:6px 8px;font-size:12.5px;font-weight:600}.okk{margin-top:6px;color:#166534;font-weight:700;font-size:12.5px}
  .grid{display:grid;grid-template-columns:1.25fr 1fr;gap:16px;align-items:start}.panel{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px}.panel h3{margin:0 0 8px;font-size:15px}
  .dlg{border:1px solid #e5e7eb;border-radius:12px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,.12)}.ta{border:1px solid #d1d5db;border-radius:8px;padding:8px;font-size:13px;color:#374151;min-height:44px;margin:6px 0}
  .ck{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin:6px 0}.ck i{width:16px;height:16px;border-radius:4px;border:1.5px solid #6b7280;flex:none;margin-top:2px;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center}.ck i.on{background:#2563eb;border-color:#2563eb;color:#fff}
  </style></head><body><div class="w">
  <div class="grid"><div>
    <div class="hd"><h2>✅ Cek Pembayaran Invoice</h2><span style="font-size:12px;color:#6b7280">👑 khusus Super Admin</span></div>
    <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap"><span class="pill on">⏳ Menunggu (3)</span><span class="pill">✅ Disetujui</span><span class="pill">❌ Ditolak</span><span class="pill">☑ Setujui yang dipilih</span></div>
    ${kartu('INV-2612-0045', 'SMA Negeri 3 (contoh)', 'Rp 5.000.000', '21 Des 2026', '🏦 Transfer → Bank BCA', 'Kasir (contoh)', '21/12 10.15', 'Rp 13.870.000', fotoContoh)}
    ${kartu('INV-2612-0041', 'SMP Contoh', 'Rp 2.000.000', '21 Des 2026', '📱 QRIS → Bank BCA', 'Kasir (contoh)', '21/12 09.40', 'Rp 5.200.000', fotoContoh, '', 'DP · invoice baru')}
    ${kartu('INV-2612-0039', 'Toko Contoh', 'Rp 750.000', '20 Des 2026', '💵 Tunai → Kas Tunai', 'Admin Toko (contoh)', '20/12 16.05', 'Lunas', fotoUang)}
  </div><div>
    <div class="panel"><h3>❌ Tolak pembayaran</h3><div class="dlg"><b>INV-2612-0045 · Rp 5.000.000</b><div style="font-size:12.5px;color:#6b7280;margin-top:2px">Alasan wajib diisi (terlihat oleh kasir)</div><div class="ta">nominal di foto Rp 4.500.000, bukan Rp 5.000.000 — mohon dicek ulang</div><div style="display:flex;gap:8px;justify-content:flex-end"><span class="pill">Batal</span><span class="t2" style="background:#dc2626;color:#fff;border:0">Tolak</span></div></div>
      <div style="font-size:12.5px;color:#4b5563;margin-top:8px">Ditolak = pembayaran dibatalkan: sisa tagihan & kas kembali seperti sebelum dicatat.</div></div>
    <div class="panel" style="margin-top:12px"><h3>Yang dilihat kasir</h3>${kartu('INV-2612-0045', 'SMA Negeri 3 (contoh)', 'Rp 5.000.000', '21 Des 2026', '🏦 Transfer → Bank BCA', 'Kasir (contoh)', '21/12 10.15', '—', fotoContoh, 'tolak')}</div>
    <div class="panel" style="margin-top:12px"><h3>📄 Tombol "Buka Invoice"</h3><div style="font-size:13px;color:#374151;line-height:1.6">Menuju invoice tersebut dan langsung membuka <b>jendela Pembayaran Invoice</b> (total, riwayat bayar, sisa). Tombol <b>✕</b> / kembali mengantar lagi ke daftar Cek Pembayaran.</div></div>
    <div class="panel" style="margin-top:12px"><h3>👑 Siapa yang bisa menyetujui?</h3><div style="font-size:13px;color:#374151;line-height:1.6"><b>Hanya Super Admin.</b> Halaman & tombol ✅ Setujui / ❌ Tolak tidak muncul di akun lain (Direktur, kasir, admin). Akun lain hanya melihat status ⏳ Menunggu cek / ✅ Disetujui / ❌ Ditolak di invoice.<br>Pembayaran yang diinput Super Admin sendiri langsung tercatat ✅ Disetujui.</div></div>
  </div></div></div></body></html>`;
  { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 2 }); await pg.setContent(htmlC); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(OUT, 'c-cek-pembayaran.png'), fullPage: true }); await b.close(); }

  // ===== Gabung =====
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>
  body{margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a}.w{max-width:1180px;margin:0 auto;padding:20px 14px}
  h1{font-size:22px;margin:0 0 4px}.sub{color:#475569;margin:0 0 12px;font-size:14px}.pita{background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:8px 12px;font-size:13.5px;margin-bottom:14px}
  .k{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:14px}.k h2{font-size:16px;margin:0 0 8px}.k img{max-width:100%;border-radius:10px;border:1px solid #e2e8f0;display:block}
  .dua{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:14px;align-items:start}ol,ul{margin:4px 0 0;padding-left:20px;font-size:14px}li{margin:3px 0}
  </style></head><body><div class="w">
  <h1>🧾 Pembayaran Invoice: foto bukti wajib + persetujuan Super Admin</h1>
  <p class="sub">Kasir mencatat pembayaran + foto bukti → Super Admin mengecek foto & nominal → ✅ Setujui atau ❌ Tolak (dengan alasan).</p>
  <div class="pita">🔎 <b>PREVIEW</b> — belum ada yang diubah. Garis merah putus-putus = bagian baru. <b>Revisi:</b> Tunai wajib foto uang · DP wajib foto · hanya Super Admin · tombol 📄 Buka Invoice. Gambar bukti transfer, nama & angka hanya contoh.</div>
  <div class="dua"><div class="k"><h2>A. Kasir: input pembayaran (foto wajib)</h2><img src="${img('a-form-kasir.png')}"></div>
  <div><div class="k"><h2>B. Daftar Invoice: tanda menunggu cek + tombol Cek Pembayaran</h2><img src="${img('b-daftar.png')}"></div>
  <div class="k"><h2>D. Buat Invoice Baru: DP juga wajib foto</h2><img src="${img('d-dp-invoice-baru.png')}"></div>
  <div class="k"><h2>Alur</h2><ol><li>Kasir isi pembayaran / DP. <b>Foto wajib untuk semua cara bayar</b>: Transfer/QRIS/Debit = foto bukti transfer, <b>Tunai = foto uangnya</b>.</li><li>Tersimpan dengan tanda <b>⏳ Menunggu cek</b> + nama kasir & jam input (langsung mengurangi sisa tagihan).</li><li><b>Hanya Super Admin</b> membuka <b>✅ Cek Pembayaran</b>: lihat foto, nominal, rekening tujuan. Tombol <b>📄 Buka Invoice</b> untuk melihat invoicenya.</li><li><b>✅ Setujui</b> → terkunci: kasir tidak bisa ubah/hapus. <b>❌ Tolak</b> + alasan → pembayaran batal, kasir melihat alasannya.</li></ol></div></div></div>
  <div class="k"><h2>C. Halaman baru: ✅ Cek Pembayaran (khusus Super Admin)</h2><img src="${img('c-cek-pembayaran.png')}"></div>
  </div></body></html>`;
  fs.writeFileSync(path.join(OUT, 'preview.html'), html);
  { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 1.5 }); await pg.setContent(html); await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'preview-approval-bayar-invoice.jpg'), fullPage: true, type: 'jpeg', quality: 80 }); await b.close(); }
  console.log('selesai', OUT);
})();
