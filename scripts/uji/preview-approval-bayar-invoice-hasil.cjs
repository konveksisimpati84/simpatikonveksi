// Gambar HASIL (aplikasi asli, data contoh): foto bukti wajib + Cek Pembayaran Super Admin.
// Hasil: docs/hasil-approval-bayar-invoice.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const os = require('os'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'approval-bayar-invoice-hasil'); fs.mkdirSync(OUT, { recursive: true });
const pad = (n) => String(n).padStart(2, '0'); const d0 = new Date(); const HARI_INI = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
const t = (m) => new Date(Date.now() - m * 60e3).toISOString();
(async () => {
  // Foto contoh (bukan bukti asli)
  const b0 = await chromium.launch(); const q = await b0.newPage({ viewport: { width: 300, height: 420 } });
  await q.setContent(`<body style="margin:0;font-family:Arial;background:#fff"><div style="background:#0060af;color:#fff;padding:12px;text-align:center;font-weight:bold">m-Transfer (CONTOH)</div><div style="text-align:center;padding:16px 10px"><div style="font-size:40px;color:#16a34a">✔</div><b>Transfer Berhasil</b><div style="font-size:24px;font-weight:bold;margin:8px 0">Rp 1.000.000</div><div style="font-size:12px;color:#555;line-height:1.6">Ke: SIMPATI KONVEKSI (contoh)<br>Dari: SMA NEGERI 3 (contoh)</div></div><div style="margin:10px;border:1px dashed #94a3b8;color:#94a3b8;font-size:11px;text-align:center;padding:6px">GAMBAR CONTOH</div></body>`);
  const FOTO = 'data:image/jpeg;base64,' + (await q.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
  const lembar = (c, tx, r) => `<div style="position:absolute;left:${15 + r * 6}px;top:${30 + r * 40}px;width:250px;height:100px;border-radius:6px;background:${c};border:2px solid rgba(0,0,0,.15);transform:rotate(${r * 4 - 6}deg);display:flex;align-items:center;justify-content:center;font:bold 24px Arial;color:rgba(0,0,0,.5)">${tx}</div>`;
  await q.setContent(`<body style="margin:0;background:#8b6b4a;position:relative;height:420px;overflow:hidden">${lembar('#f9a8d4', '100.000', 0)}${lembar('#93c5fd', '50.000', 1)}${lembar('#f9a8d4', '100.000', 2)}${lembar('#93c5fd', '50.000', 3)}${lembar('#f9a8d4', '100.000', 4)}${lembar('#93c5fd', '50.000', 5)}</body>`);
  const UANG = 'data:image/jpeg;base64,' + (await q.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'); await b0.close();
  const fotoFile = path.join(os.tmpdir(), 'hasil-bukti.jpg'); fs.writeFileSync(fotoFile, Buffer.from(FOTO.split(',')[1], 'base64'));
  const inv = (id, customer, qty, harga, extra = {}) => ({ id, date: HARI_INI, dueDate: HARI_INI, customer, invoiceItems: [{ id: 'IT' + id, productionType: 'Kemeja PDH', sizes: [{ id: 'S' + id, size: 'All size', qty, pricePerPcs: harga }] }], invoiceDp: { date: HARI_INI, amount: 0, method: 'Transfer' }, payments: [], _syncUpdatedAt: t(900), ...extra });
  const pay = (id, amount, method, foto, extra = {}) => ({ id, date: HARI_INI, amount, method, note: '', proofImage: foto, dicatatOleh: 'Kasir (contoh)', dicatatAt: t(35), ...extra });
  const DATA = { invoices: [
    inv('INV-2612-0045', 'SMA Negeri 3 (contoh)', 120, 165000, { invoiceDp: { date: HARI_INI, amount: 3000000, method: 'Transfer', proofImage: FOTO, dpId: 'DP-1', dicatatOleh: 'Kasir (contoh)', diinputAt: t(50), cek: { status: 'setuju', oleh: 'Admin', at: t(45) } },
      payments: [pay('P1', 1000000, 'Transfer', FOTO, { cek: { status: 'menunggu' } }), pay('P0', 4500000, 'Transfer', FOTO, { isDeleted: true, cek: { status: 'tolak', oleh: 'Admin', at: t(20), alasan: 'nominal di foto Rp 4.000.000, bukan Rp 4.500.000 — mohon dicek ulang' } })] }),
    inv('INV-2612-0041', 'SMP Contoh', 60, 120000, { invoiceDp: { date: HARI_INI, amount: 2000000, method: 'QRIS', proofImage: FOTO, dpId: 'DP-2', dicatatOleh: 'Kasir (contoh)', diinputAt: t(25), cek: { status: 'menunggu' } } }),
    inv('INV-2612-0039', 'Toko Contoh', 10, 75000, { payments: [pay('P3', 750000, 'Tunai', UANG, { dicatatOleh: 'Admin Toko (contoh)', cek: { status: 'menunggu' } })] }),
  ], clients: [{ id: 'C1', name: 'SMA Negeri 3 (contoh)' }, { id: 'C2', name: 'SMP Contoh' }, { id: 'C3', name: 'Toko Contoh' }], templates: { companyName: 'SIMPATI KONVEKSI' } };
  const KASIR = { id: 'u3', username: 'kasir1', name: 'Kasir (contoh)', role: 'Kasir', menuAccess: ['dashboard', 'invoice'] };
  const kePage = async (user, vp) => { const r = await buka({ data: DATA, user, dpr: 2, viewport: vp || { width: 1280, height: 900 } }); await r.p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Invoice').click()); await r.p.waitForTimeout(1500); return r; };
  const modalBox = (p) => p.evaluate(() => { const m = [...document.querySelectorAll('.fixed')].map(e => e.firstElementChild).find(e => e && /Pembayaran Invoice/.test(e.innerText) && e.getClientRects().length); m.scrollTop = 0; const k = m.getBoundingClientRect(); return { x: k.left - 4, y: k.top - 4, width: k.width + 8, height: k.height + 8 }; });
  // A. Kasir: input pembayaran
  { const r = await kePage(KASIR); const p = r.p;
    await p.click('[data-inv-bayar-buka="INV-2612-0045"]'); await p.waitForTimeout(500);
    await p.fill('input[type="number"][min="1"]', '2000000'); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, 'a1.png'), clip: await modalBox(p) });
    await p.setInputFiles('[data-bayar-foto]', fotoFile); await p.waitForTimeout(700);
    await p.evaluate(() => { const m = [...document.querySelectorAll('.fixed')].map(e => e.firstElementChild).find(e => e && /Pembayaran Invoice/.test(e.innerText)); m.scrollTop = m.scrollHeight; });
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, 'a2.png'), clip: await p.evaluate(() => { const m = [...document.querySelectorAll('.fixed')].map(e => e.firstElementChild).find(e => e && /Pembayaran Invoice/.test(e.innerText)); const k = m.getBoundingClientRect(); return { x: k.left - 4, y: k.top - 4, width: k.width + 8, height: k.height + 8 }; }) });
    await p.click('[data-bayar-simpan]'); await p.waitForTimeout(700);
    const box = await p.evaluate(() => { const r0 = document.querySelector('[data-inv-bayar-buka]').closest('.rounded-2xl'); r0.scrollIntoView({ block: 'start' }); const k = r0.getBoundingClientRect(); const a = document.querySelector('aside'); const x = a ? a.getBoundingClientRect().right : 0; return { x, y: Math.max(0, k.top - 6), width: 1280 - x, height: Math.min(k.height + 12, 880) }; });
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'b.png'), clip: box });
    // D. DP wajib foto (edit invoice SMP: DP menunggu → ubah nominal)
    await p.evaluate(() => { const r0 = [...document.querySelectorAll('.border-l-4')].find(x => x.innerText.includes('Toko Contoh')); r0.querySelector('button[title="Edit Invoice"]').click(); }); await p.waitForTimeout(800);
    await p.fill('[data-inv-dp-nominal]', '1500000'); await p.waitForTimeout(300);
    const bd = await p.evaluate(() => { const s = document.querySelector('[data-inv-dp-bagian]'); s.scrollIntoView({ block: 'center' }); const k = s.getBoundingClientRect(); return { x: k.left - 10, y: k.top - 10, width: k.width + 20, height: k.height + 20 }; });
    await p.waitForTimeout(200); await p.screenshot({ path: path.join(OUT, 'd.png'), clip: bd });
    if (r.errs.length) console.log('galat kasir', r.errs); await r.b.close(); }
  // C. Super Admin
  { const r = await kePage(null, { width: 1100, height: 1300 }); const p = r.p;
    await p.click('[data-inv-tab="cek_bayar"]'); await p.waitForTimeout(800);
    const box = await p.evaluate(() => { const tab = document.querySelector('[data-inv-tab="cek_bayar"]').parentElement; const h = document.querySelector('[data-cek-bayar-halaman]'); tab.scrollIntoView({ block: 'start' }); const a = tab.getBoundingClientRect(), b = h.getBoundingClientRect(); return { x: a.left - 6, y: Math.max(0, a.top - 6), width: a.width + 12, height: b.bottom - a.top + 12 }; });
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'c.png'), clip: box });
    await p.click('[data-cek-tolak="INV-2612-0039|P3"]'); await p.waitForTimeout(300); await p.fill('[data-tolak-alasan]', 'uang di foto kurang jelas, mohon foto ulang');
    await p.screenshot({ path: path.join(OUT, 'c2.png'), clip: await p.evaluate(() => { const k = document.querySelector('[data-tolak-dialog]').firstElementChild.getBoundingClientRect(); return { x: k.left - 6, y: k.top - 6, width: k.width + 12, height: k.height + 12 }; }) });
    await p.click('[data-tolak-dialog] button:has-text("Batal")');
    await p.click('[data-cek-buka-invoice="INV-2612-0045"]'); await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(OUT, 'c3.png'), clip: await modalBox(p) });
    if (r.errs.length) console.log('galat SA', r.errs); await r.b.close(); }
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><style>body{margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a}.w{max-width:1240px;margin:0 auto;padding:18px 14px}h1{font-size:22px;margin:0 0 4px}.sub{color:#475569;margin:0 0 12px;font-size:14px}.k{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:14px}.k h2{font-size:16px;margin:0 0 8px}.k img{max-width:100%;border-radius:10px;border:1px solid #e2e8f0;display:block}.g{display:grid;gap:14px;align-items:start}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}</style></head><body><div class="w">
  <h1>✅ HASIL — Pembayaran Invoice: foto bukti wajib + Cek Pembayaran Super Admin</h1><p class="sub">Aplikasi asli versi baru dengan data contoh (nama, angka & foto hanya contoh).</p>
  <div class="g g3"><div class="k"><h2>1. Kasir: belum ada foto → Simpan terkunci</h2><img src="${img('a1.png')}"></div><div class="k"><h2>2. Foto diupload → Simpan aktif</h2><img src="${img('a2.png')}"></div><div class="k"><h2>3. Super Admin: 📄 Buka Invoice (setujui/tolak juga bisa di sini)</h2><img src="${img('c3.png')}"></div></div>
  <div class="k"><h2>4. Daftar Invoice: tanda ⏳ menunggu cek & ❌ ditolak (klik untuk lihat alasan)</h2><img src="${img('b.png')}"></div>
  <div class="g g2"><div class="k"><h2>5. DP diubah tanpa foto → invoice belum bisa disimpan</h2><img src="${img('d.png')}"></div><div class="k"><h2>6. ❌ Tolak: alasan wajib (terlihat oleh kasir)</h2><img src="${img('c2.png')}"></div></div>
  <div class="k"><h2>7. Super Admin: tab ✅ Cek Pembayaran</h2><img src="${img('c.png')}"></div>
  </div></body></html>`;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1240, height: 800 }, deviceScaleFactor: 1.5 }); await pg.setContent(html); await pg.waitForTimeout(400);
  await pg.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'hasil-approval-bayar-invoice.jpg'), fullPage: true, type: 'jpeg', quality: 78 }); await b.close();
  console.log('selesai');
})();
