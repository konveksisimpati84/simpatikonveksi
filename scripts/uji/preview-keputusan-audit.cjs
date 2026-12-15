// Preview sesudah keputusan pemilik (belum dikerjakan):
// A) Barang SO lengkap: terkunci, tanpa "Buat ulang". Tambahan pesanan lewat 📝 Revisi SO → muncul "Order tambahan" di Input Order.
// B) Popup Ambil: hanya keterangan jumlah (tanpa tombol cepat).
// C) Foto bukti wajib (SO & Invoice) + "Dicatat oleh"; tanpa foto hanya Super Admin dengan alasan.
// D) Kwitansi untuk pembayaran yang dicatat admin (tampilan asli).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-keputusan-audit'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SA = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO = `SO-${YYMM}-0001`; const ORD = (h) => `ORD-${YYMM}-0001-${h}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO = { id: 'SO-a1', nomor: NO, tanggal: HARI_INI, deadline: '2027-01-10', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kemeja HW', sizes: sz({ S: 10, M: 20, L: 15 }, 95000) }, { id: 'c', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: sz({ S: 10, M: 10, L: 10 }, 85000) }],
  dpMode: 'persen', dpPersen: 30, status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 1500000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1500000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Dewi (contoh)', at: iso }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }, { at: iso, oleh: 'Super Admin', aksi: 'Disetujui' }], isDeleted: false, _syncUpdatedAt: iso };
const SO_FORM = { ...SO, id: 'SO-f1', nomor: `SO-${YYMM}-0002`, status: 'tungguDp', dpKeputusan: [], dpDiterima: 0 }; // hanya untuk menampilkan form asli
const flow = { materials: false, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const lg = (id, emp, size, qty, cb, ca) => ({ id, empId: emp, size, qty: ca ? qty : 0, takenQty: qty, isReported: false, checkBefore: cb, checkAfter: ca, createdAt: iso, _syncUpdatedAt: iso });
const ord = (h, item, jenis, sizes, status, progress) => ({ id: ORD(h), soId: 'SO-a1', soNomor: NO, soItemId: item, soIsiId: '', soBarang: '👕 ' + jenis, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: jenis, deadline: '2027-01-10',
  sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), status, processFlow: flow, materialStatus: 'Sudah', shipped: {}, progress, _syncUpdatedAt: iso });
const employees = [{ id: 'E1', name: 'Budi (contoh)', divisions: ['Cutting'], status: 'Aktif' }, { id: 'E2', name: 'Sari (contoh)', divisions: ['Cutting'], status: 'Aktif' }];
const orders = [ord('A', 'k', 'Kemeja HW', { S: 10, M: 20, L: 15 }, 'Proses Cutting', { cutting: { status: 'Proses', employees: ['E1', 'E2'], workLogs: [lg('w1', 'E1', 'M', 8, true, false), lg('w2', 'E2', 'S', 4, true, true), lg('w3', 'E2', 'M', 0, false, false)] } }),
  ord('B', 'c', 'Bawahan Kemeja HW', { S: 10, M: 10, L: 10 }, 'Proses Cutting', {})];
const invoices = [{ id: `INV-${YYMM}-0007`, date: HARI_INI, customer: 'Toko Contoh Jaya', marketing: 'Rina (contoh)', invoiceItems: [{ id: 'a', productionType: 'Kaos Event', sizes: [{ size: 'M', qty: 40, pricePerPcs: 45000 }, { size: 'L', qty: 40, pricePerPcs: 45000 }] }],
  payments: [{ id: 'PAY-1', date: HARI_INI, amount: 1000000, method: 'Transfer', note: '' }], _syncUpdatedAt: iso }];
const DATA = { accounts: [SA], employees, orders, invoices, salesOrders: [SO, SO_FORM], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' },
  _timestamps: { accounts: iso, employees: iso, orders: iso, invoices: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 10) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(250);
  const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  const vp = p.viewportSize(); await foto(p, nama, { clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: Math.min(r.w + pad * 2, vp.width), height: Math.min(r.h + pad * 2, vp.height - Math.max(0, r.y - pad)) } }); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const PC = { width: 1366, height: 900 };
const BUAT_FOTO = `(() => { const c = document.createElement('canvas'); c.width = 180; c.height = 240; const g = c.getContext('2d'); g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 180, 240); g.fillStyle = '#1d4ed8'; g.fillRect(0, 0, 180, 40);
  g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText('m-Banking', 12, 26); g.fillStyle = '#16a34a'; g.beginPath(); g.arc(90, 80, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('✓', 81, 88);
  g.fillStyle = '#0f172a'; g.font = 'bold 13px sans-serif'; g.fillText('Transfer Berhasil', 34, 125); g.font = 'bold 17px sans-serif'; g.fillText('Rp 1.000.000', 36, 152); return c.toDataURL('image/jpeg', 0.8); })()`;

(async () => {
  // ===== A1. Input Order: barang lengkap terkunci, tambahan dari revisi =====
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: PC, dpr: 2 });
    await keMenu(p, 'Input Order'); await p.waitForTimeout(600);
    await p.click('[data-io-sumber-btn="so"]'); await p.selectOption('[data-io-pilih-so]', 'SO-a1'); await p.waitForTimeout(300);
    await p.evaluate(([ORDA, ORDB, T]) => { const e = document.querySelector('[data-io-barang-so]'); e.parentElement.parentElement.id = 'pv1';
      const ganti = (k, label, info, tombol) => { const r = document.querySelector(`[data-io-barang="${k}"]`); if (label) r.querySelector('.flex-1').firstElementChild.nextElementSibling.textContent = label; r.querySelector('[data-io-sudah]')?.remove(); r.querySelector('.flex-1').insertAdjacentHTML('beforeend', info); r.querySelector('[data-io-pakai]').outerHTML = tombol; };
      ganti('k|', null, `<div style="font-size:11.5px;font-weight:700;color:#047857">✓ ${ORDA} · 45/45 pcs sudah diorder (lengkap)</div><div style="font-size:11px;color:#64748b">Ada tambahan pesanan? Buat <b>📝 Revisi SO</b> dulu.</div>`,
        `<span style="padding:6px 12px;border-radius:8px;background:#ecfdf5;border:1px solid #a7f3d0;color:#047857;font-size:12px;font-weight:800;${T}">🔒 Sudah lengkap</span>`);
      ganti('c|', '· 40 pcs (S 10, M 10, L 20)', `<div style="font-size:11.5px;font-weight:700;color:#b45309">✓ ${ORDB} · 30/40 pcs · <b>tambahan L 10</b> dari <b>Revisi 1</b> (disetujui 16 Des) belum diorder</div>`,
        `<span style="padding:6px 12px;border-radius:8px;background:#eff6ff;border:1px solid #93c5fd;color:#1d4ed8;font-size:12px;font-weight:800;${T}">＋ Order tambahan 10 pcs</span>`);
    }, [ORD('A'), ORD('B'), T]);
    await fotoEl(p, '#pv1', 'a1-input-order');
    await b.close(); }

  // ===== A2. Revisi SO: tombol di detail + form (form asli SO, ditandai mode revisi) + menunggu approval =====
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: { width: 1366, height: 1000 }, dpr: 1.5 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    await p.evaluate((T) => { const cetak = document.querySelector('[data-so-cetak]'); cetak.insertAdjacentHTML('afterend', `<span style="display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:12px;background:#7c3aed;color:#fff;font-weight:800;font-size:14px;${T}">📝 Revisi SO</span>`);
      document.querySelector('main').scrollTo(0, 0); }, T);
    await foto(p, 'a2-detail-tombol', { clip: { x: 250, y: 60, width: 1116, height: 640 } });
    // form asli (SO lain yang masih boleh diubah) dipakai sebagai gambaran form revisi
    await p.click('[data-so-kembali], button[aria-label="Kembali ke daftar SO"]').catch(() => {}); await p.waitForTimeout(500);
    await p.click(`[data-so-baris="SO-${YYMM}-0002"]`); await p.waitForTimeout(700); await p.click('[data-so-ubah]'); await p.waitForTimeout(700);
    await p.evaluate(([T, NO]) => {
      const form = document.querySelector('[data-so-bagian-form="barang"]');
      form.insertAdjacentHTML('beforebegin', `<div id="pvrev" style="background:#f5f3ff;border:2px solid #c4b5fd;border-radius:16px;padding:12px 16px;margin-bottom:16px;${T}"><b style="color:#5b21b6;font-size:15px">📝 Revisi 1 — ${NO} (sedang produksi)</b><div style="font-size:13px;color:#4c1d95;margin-top:2px">Boleh: <b>tambah pcs</b> & <b>tambah barang baru</b>. Tidak boleh: mengurangi pcs yang sudah jadi order. Setelah disimpan, revisi <b>menunggu approval Super Admin</b>; order yang sedang berjalan tidak terganggu.</div></div>`);
      const isi = { S: [10, 10, 'sudah diorder 10'], M: [10, 10, 'sudah diorder 10'], L: [20, 10, '+10 tambahan'] };
      const bar = [...document.querySelectorAll('[data-so-ukuran-tabel]')][1];
      if (bar) bar.querySelectorAll('[data-so-ukuran-qty]').forEach(inp => { const tr = inp.closest('tr') || inp.parentElement; const lb = tr.querySelector('[data-so-ukuran-label]'); const k = lb ? (lb.value || lb.textContent).trim() : ''; const x = isi[k]; if (!x) return;
        inp.value = x[0]; inp.style.cssText += k === 'L' ? 'background:#ede9fe;font-weight:900;color:#5b21b6' : ''; inp.insertAdjacentHTML('afterend', `<div style="font-size:10.5px;font-weight:700;color:${k === 'L' ? '#6d28d9' : '#64748b'}">${k === 'L' ? '+10 tambahan' : 'min 10 (sudah diorder)'}</div>`); });
      const ss = document.querySelector('[data-so-bar-simpan]'); if (ss) { const btn = ss.querySelector('[data-so-simpan-ajukan]') || ss.querySelector('button:last-child'); if (btn) { btn.textContent = '📝 Simpan revisi (minta approval)'; btn.style.cssText += 'background:#7c3aed'; }
        ss.insertAdjacentHTML('afterbegin', `<span style="font-size:12.5px;background:#4c1d95;border-radius:10px;padding:4px 10px;${T}">Tambah: <b>+10 pcs · +Rp 850.000</b></span>`); }
      document.querySelectorAll('[data-so-ajukan-catatan]').forEach(e => e.remove());
      const ganti = (a, b2) => { const w = document.createTreeWalker(form, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.includes(a)) n.nodeValue = n.nodeValue.replace(a, b2); };
      const gantiRe = (re, b2) => { const w = document.createTreeWalker(form, NodeFilter.SHOW_TEXT); const ns = []; let n; while ((n = w.nextNode())) ns.push(n); ns.forEach(n => { if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, b2); }); };
      gantiRe(/Rp\s2\.550\.000/, 'Rp 3.400.000'); const kecil = (re) => [...form.querySelectorAll('*')].filter(e => re.test(e.textContent.replace(/\s+/g, ' ').trim()) && ![...e.children].some(c => re.test(c.textContent.replace(/\s+/g, ' ').trim())));
      kecil(/^30 pcs · Rp 3\.400\.000$/).forEach(e => { e.textContent = '40 pcs · Rp 3.400.000'; });
      kecil(/75 pcs/).forEach(e => { e.innerHTML = e.innerHTML.replace(/75(<!--.*?-->)?(\s|&nbsp;)*pcs/, '85 pcs'); }); gantiRe(/Rp\s6\.825\.000/, 'Rp 7.675.000');
      [...form.querySelectorAll('button')].filter(x => x.textContent.trim() === 'Hapus').forEach(x => { x.textContent = '🔒 sudah diorder'; x.style.cssText += 'color:#64748b;font-size:11px'; });
    }, [T, NO]);
    await p.evaluate(() => { const m = document.querySelector('main'); m.scrollTo(0, m.scrollTop + document.querySelector('#pvrev').getBoundingClientRect().top - 80); }); await p.waitForTimeout(250);
    const rr = await p.evaluate(() => { const a = document.querySelector('#pvrev').getBoundingClientRect(), f = document.querySelector('[data-so-bagian-form="barang"]').getBoundingClientRect(); return { x: a.x - 10, y: a.y - 10, width: a.width + 20, height: Math.min(f.bottom - a.y + 20, 1000 - a.y + 10) }; });
    await foto(p, 'a2-form-revisi', { clip: rr });
    await b.close(); }
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: { width: 1366, height: 1000 }, dpr: 1.5 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    await p.evaluate((T) => { const h = document.querySelector('[data-so-hero]'); h.insertAdjacentHTML('afterend', `<div style="margin-top:16px;border:2px solid #c4b5fd;background:#faf5ff;border-radius:18px;padding:14px 16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;${T}">
      <span style="font-size:26px">📝</span><div style="flex:1;min-width:240px"><b style="color:#5b21b6;font-size:15px">Revisi 1 menunggu approval Super Admin</b><div style="font-size:13px;color:#4c1d95">Diajukan Rina (contoh) · 16 Des, 09.12 — <b>Bawahan Kemeja HW +10 pcs (L)</b> · total SO <b>Rp 6.825.000 → Rp 7.675.000</b> (+Rp 850.000). DP tidak dihitung ulang; tambahan masuk ke sisa tagihan.</div></div>
      <span style="background:#16a34a;color:#fff;border-radius:10px;padding:8px 14px;font-weight:800;font-size:13px">✅ Setujui revisi</span><span style="background:#fff;border:1px solid #fca5a5;color:#b91c1c;border-radius:10px;padding:8px 14px;font-weight:800;font-size:13px">✖ Tolak</span></div>`);
      document.querySelector('main').scrollTo(0, 0); }, T);
    await foto(p, 'a3-revisi-menunggu', { clip: { x: 250, y: 60, width: 1116, height: 760 } });
    // ===== D. Kwitansi pembayaran yang dicatat admin (asli) =====
    await p.evaluate(() => { window.__kw = ''; window.open = () => ({ closed: false, document: { open() {}, write(h) { window.__kw += h; }, close() {} }, focus() {} }); });
    await p.click('[data-so-kwitansi]'); await p.waitForTimeout(300);
    const kw = (await p.evaluate(() => window.__kw)).replace(/<script>[\s\S]*?<\/script>/g, '');
    const q = await b.newPage({ viewport: { width: 820, height: 600 }, deviceScaleFactor: 2 }); await q.setContent(kw); await q.waitForTimeout(300);
    await q.screenshot({ path: `${OUT}/d-kwitansi.jpg`, type: 'jpeg', quality: 84, fullPage: true }); console.log('foto d-kwitansi');
    await b.close(); }

  // ===== B. Popup Ambil: hanya keterangan =====
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: PC, dpr: 2 });
    await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(700);
    await p.locator('main div').filter({ hasText: ORD('A') }).filter({ has: p.locator('button', { hasText: 'Update Pengerjaan' }) }).last().locator('button', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(700);
    await p.evaluate(() => { const i = [...document.querySelectorAll('main label')].filter(x => x.innerText.trim() === 'Ambil').map(x => x.querySelector('input')).find(i => !i.checked && !i.disabled); i.click(); }); await p.waitForTimeout(500);
    await p.evaluate((T) => { const box = document.querySelector('.fixed.inset-0 .max-w-md'); const isi = box.children[1];
      isi.firstElementChild.insertAdjacentHTML('afterend', `<div style="border:2px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:10px 12px;${T}"><div style="font-size:12px;font-weight:800;color:#1e40af;margin-bottom:6px">📊 Ukuran M · tahap Cutter</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center">${[['Target', 20, '#0f172a'], ['Sudah diambil', 8, '#15803d'], ['Sisa', 12, '#dc2626']].map(([l, v, c]) => `<div style="background:#fff;border-radius:9px;padding:6px 2px"><div style="font-size:10.5px;color:#64748b;font-weight:700">${l}</div><div style="font-size:20px;font-weight:900;color:${c}">${v}</div></div>`).join('')}</div>
        <div style="font-size:11.5px;color:#475569;margin-top:6px">Sudah diambil: <b>Budi (contoh) 8 pcs</b></div></div>`); }, T);
    await foto(p, 'b-popup-ambil', { clip: { x: 380, y: 0, width: 606, height: 900 } });
    await b.close(); }

  // ===== C1. Catat pembayaran SO: admin biasa & Super Admin tanpa foto =====
  const formFoto = (sa) => `<div data-pv-foto style="margin-top:10px;${T}"><label style="display:block;font-size:12px;font-weight:800;color:#374151;margin-bottom:4px">📷 Foto bukti pembayaran <span style="color:#dc2626">* wajib</span></label>
    <div style="font-size:11.5px;color:#64748b;margin-bottom:6px">Transfer: screenshot / struk. Tunai: foto kwitansi bertanda tangan / uang diterima. Sampai 3 foto.</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><span style="flex:1;min-width:140px;border:2px dashed #93c5fd;background:#eff6ff;border-radius:10px;padding:10px;text-align:center;color:#1d4ed8;font-weight:800;font-size:13px">📸 Ambil foto</span><span style="flex:1;min-width:140px;border:2px dashed #cbd5e1;background:#fff;border-radius:10px;padding:10px;text-align:center;color:#475569;font-weight:800;font-size:13px">🖼 Pilih dari galeri</span></div>
    ${sa ? `<div style="margin-top:8px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:8px 10px"><label style="font-size:12px;font-weight:800;color:#9a3412"><input type="checkbox" checked> Tidak ada foto (khusus Super Admin)</label><input placeholder="Alasan wajib, mis. pembayaran tunai lama, kwitansi hilang" value="Bayar tunai di toko, kwitansi manual hilang" style="margin-top:6px;width:100%;border:1px solid #fdba74;border-radius:8px;padding:6px 9px;font-size:12.5px;background:#fff"><div style="font-size:11px;color:#9a3412;margin-top:3px">Tercatat di riwayat: “tanpa foto — alasan …” oleh Super Admin.</div></div>` : ''}
    <div style="margin-top:8px;font-size:11.5px;color:#475569;background:#f1f5f9;border-radius:8px;padding:6px 9px">👤 Dicatat oleh <b>${sa ? 'Super Admin' : 'Dewi (contoh)'}</b> · otomatis dari akun yang login</div></div>`;
  for (const sa of [false, true]) {
    const user = sa ? SA : { id: 'u2', username: 'dewi', name: 'Dewi (contoh)', role: 'Kasir', cekBuktiDp: true, _syncUpdatedAt: iso };
    const { b, p } = await buka({ data: { ...DATA, accounts: [SA, { id: 'u2', username: 'dewi', name: 'Dewi (contoh)', role: 'Kasir', cekBuktiDp: true, _syncUpdatedAt: iso }] }, user, viewport: { width: 1366, height: 1000 }, dpr: 2 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    const ada = await p.locator('[data-so-catat-dp]').count(); if (!ada) { console.log('tidak ada tombol catat untuk', user.name); await b.close(); continue; }
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(400);
    await p.evaluate(([html, sa]) => { const form = document.querySelector('[data-so-form-cek-dp="manual"]'); form.querySelector('[data-so-dp-terima-catatan]').parentElement.insertAdjacentHTML('afterend', html);
      const ok = form.querySelector('[data-so-terima-dp]'); if (!sa) { ok.style.opacity = '.45'; ok.parentElement.insertAdjacentHTML('afterend', '<div style="font-size:11.5px;color:#b91c1c;font-weight:700;margin-top:4px">Tambahkan foto bukti dulu — tombol baru aktif setelah ada foto.</div>'); } }, [formFoto(sa), sa]);
    await fotoEl(p, '[data-so-form-cek-dp="manual"]', sa ? 'c1-so-superadmin' : 'c1-so-admin', 14);
    await b.close();
  }

  // ===== C2. Invoice → Bayar: foto wajib + dicatat oleh =====
  { const { b, p } = await buka({ data: DATA, user: SA, viewport: PC, dpr: 2 });
    await keMenu(p, 'Invoice'); await p.waitForTimeout(900);
    await foto(p, 'c2-inv-daftar-cek');
    await p.click(`[data-inv-bayar-buka="INV-${YYMM}-0007"]`); await p.waitForTimeout(500);
    const box = '.fixed.inset-0 .max-w-lg'; await p.evaluate(s => { document.querySelector(s).id = 'pvinv'; }, box);
    await foto(p, 'c2-inv-lama', { clip: await p.evaluate(() => { const r = document.querySelector('#pvinv').getBoundingClientRect(); return { x: r.x - 8, y: Math.max(0, r.y - 8), width: r.width + 16, height: Math.min(r.height + 16, 900) }; }) });
    const f = await p.evaluate(BUAT_FOTO);
    await p.evaluate(([T, f]) => { const m = document.querySelector('#pvinv');
      const row = [...m.querySelectorAll('.bg-gray-50.border')].find(r => /1\.000\.000/.test(r.textContent));
      if (row) { const w = document.createElement('div'); row.parentElement.insertBefore(w, row); w.appendChild(row); w.insertAdjacentHTML('beforeend', `<div style="display:flex;align-items:center;gap:8px;margin:4px 0 0 6px;font-size:11.5px;color:#475569;${T}"><img src="${f}" style="width:26px;height:34px;object-fit:cover;border-radius:4px;border:1px solid #cbd5e1">👤 Dicatat oleh <b>Dewi (contoh)</b> · ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}, 10.05</div>`); }
      const lbl = [...m.querySelectorAll('label')].find(l => l.textContent.trim() === 'Bukti Transfer');
      if (lbl) { const blok = lbl.parentElement; blok.style.cssText += T; lbl.innerHTML = '📷 Foto bukti pembayaran <span style="color:#dc2626">* wajib</span> <span style="font-weight:400;color:#64748b">(transfer / tunai, sampai 3 foto)</span>';
        blok.insertAdjacentHTML('beforeend', '<div style="margin-top:6px;font-size:11.5px;color:#475569;background:#f1f5f9;border-radius:8px;padding:6px 9px">👤 Dicatat oleh <b>Super Admin</b> · otomatis dari akun yang login · <u style="color:#c2410c">Tidak ada foto? (khusus Super Admin, wajib alasan)</u></div>'); }
      const sim = m.querySelector('[data-inv-bayar-simpan]'); if (sim) { sim.style.opacity = '.45'; sim.parentElement.insertAdjacentHTML('afterend', '<div style="font-size:11.5px;color:#b91c1c;font-weight:700;margin-top:6px;text-align:right">Tambahkan foto bukti dulu.</div>'); } }, [T, f]);
    await foto(p, 'c2-inv-baru', { clip: await p.evaluate(() => { const r = document.querySelector('#pvinv').getBoundingClientRect(); return { x: r.x - 8, y: Math.max(0, r.y - 8), width: r.width + 16, height: Math.min(r.height + 16, 900) }; }) });
    await b.close(); }

  // ===== halaman preview =====
  const img = (n) => fs.existsSync(`${OUT}/${n}.jpg`) ? `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">` : '<i>(gambar tidak tersedia)</i>';
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview sesudah keputusan: revisi SO, popup, foto wajib, kwitansi</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}
.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:19px;margin:0 0 8px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block;margin:6px 0 14px}
.j{display:inline-block;font-size:12px;font-weight:800;border-radius:6px;padding:2px 9px;margin-top:6px}.lama{background:#fee2e2;color:#991b1b}.baru{background:#dbeafe;color:#1e40af}.asli{background:#dcfce7;color:#166534}
.cek{background:#fff7ed;border-left:4px solid #f97316;padding:10px 14px;border-radius:8px;margin:8px 0}.saran{background:#eff6ff;border-left:4px solid #3b82f6;padding:10px 14px;border-radius:8px;margin:8px 0}.ok{background:#f0fdf4;border-left:4px solid #22c55e;padding:10px 14px;border-radius:8px;margin:8px 0}
.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:760px){.dua{grid-template-columns:1fr}}
table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 9px;text-align:left;vertical-align:top}table.m th{background:#f9fafb}.q{background:#fef9c3;border-radius:10px;padding:12px 16px}</style></head><body><div class="w">
<h1>✅ Preview sesudah keputusan Anda</h1><div class="t">Tampilan asli aplikasi v2026.12.15-12 · data contoh · garis biru putus-putus = bagian baru · <b>belum dikerjakan</b></div>

<div class="k"><h2>Ringkasan keputusan</h2><table class="m"><tr><th>No</th><th>Keputusan</th><th>Yang akan dikerjakan</th></tr>
<tr><td>1</td><td>Tidak ada “Buat ulang”. Tambahan lewat revisi SO.</td><td>Barang lengkap dikunci. <b>Fitur baru: 📝 Revisi SO</b> (lihat bagian A). Untuk barang rusak tetap pakai <b>Revisi barang rusak</b> di order (sudah ada).</td></tr>
<tr><td>2</td><td>Detail SO ringkas sesuai saran</td><td>Pesanan fokus, bagian lain jadi baris ringkas (dropdown) di komputer. HP/iPad tetap tab.</td></tr>
<tr><td>3</td><td>Popup tanpa tombol cepat</td><td>Hanya keterangan Target · Sudah diambil · Sisa + siapa yang ambil (bagian B).</td></tr>
<tr><td>4</td><td>Invoice juga wajib foto + siapa yang input</td><td>Bagian C.</td></tr>
<tr><td>5</td><td>Tanpa foto hanya Super Admin + alasan</td><td>Bagian C.</td></tr>
<tr><td>6</td><td>“Dicatat oleh”</td><td>Dipakai di SO, Invoice, dan riwayat.</td></tr>
<tr><td>7</td><td>Kwitansi untuk input admin?</td><td>Sudah ada (bagian D).</td></tr>
<tr><td>—</td><td>HPP simpan otomatis</td><td>Sesuai preview sebelumnya.</td></tr></table></div>

<div class="k"><h2>A. Tambahan pesanan lewat 📝 Revisi SO</h2>
<div class="cek"><b>Hasil cek (penting):</b> sekarang SO <b>tidak bisa diubah</b> setelah disetujui. Tombol ✏️ Ubah hanya ada saat Draf / Menunggu approval / Revisi / Tunggu DP. Jadi supaya tambahan bisa “lewat SO” seperti keinginan Anda, perlu <b>fitur baru: Revisi SO</b>.</div>
<div class="saran"><b>Usulan alur:</b><br>1. Di detail SO (status Siap produksi / Produksi) ada tombol <b>📝 Revisi SO</b>.<br>2. Form SO terbuka dalam mode revisi: boleh <b>tambah pcs</b> dan <b>tambah barang baru</b>; pcs yang sudah jadi order <b>tidak bisa dikurangi</b>.<br>3. Simpan → <b>Revisi 1 menunggu approval Super Admin</b> (kalau Super Admin sendiri yang merevisi, langsung berlaku). Order yang sedang berjalan tidak terganggu.<br>4. Disetujui → total SO naik, tambahan masuk ke <b>sisa tagihan</b> (DP tidak dihitung ulang), tercatat di riwayat, link customer & cetak SO ikut berubah (tertulis “Revisi 1”).<br>5. Di Input Order muncul <b>＋ Order tambahan N pcs</b> → nomor order baru berikutnya (mis. ORD-…-C).</div>
<span class="j baru">Usulan — tombol 📝 Revisi SO di detail</span>${img('a2-detail-tombol')}
<span class="j baru">Usulan — form revisi (form SO yang sama, ditandai)</span>${img('a2-form-revisi')}
<span class="j baru">Usulan — revisi menunggu approval Super Admin</span>${img('a3-revisi-menunggu')}
<span class="j baru">Usulan — Input Order: barang lengkap dikunci, tambahan dari revisi bisa diorder</span>${img('a1-input-order')}</div>

<div class="k"><h2>B. Popup Ambil — hanya keterangan jumlah</h2>
<div class="saran">Kotak <b>Target · Sudah diambil · Sisa</b> + nama yang sudah mengambil. Jumlah tetap diketik sendiri oleh admin (tanpa tombol cepat). Popup Setor sama: Diambil · Sudah setor · Belum setor.</div>
${img('b-popup-ambil')}</div>

<div class="k"><h2>C. Foto bukti wajib & “Dicatat oleh” (SO dan Invoice)</h2>
<div class="saran">• Admin biasa: tombol simpan baru aktif setelah ada foto.<br>• Super Admin: ada pilihan <b>“Tidak ada foto”</b> dengan <b>alasan wajib</b>; alasan tercatat di riwayat.<br>• Setiap pembayaran menampilkan <b>👤 Dicatat oleh … · tanggal & jam</b> + foto kecil.<br>• Berlaku untuk <b>semua</b> pembayaran Invoice (invoice dari SO maupun invoice biasa).<br>• Pembayaran lama tidak diubah; yang belum ada foto ditandai “Belum ada foto · + Tambah foto”. Nama pencatat pembayaran Invoice lama tidak diketahui (dulu tidak disimpan), jadi tampil “—”.</div>
<div class="dua"><div><span class="j baru">SO — akun Admin / Kasir</span>${img('c1-so-admin')}</div><div><span class="j baru">SO — akun Super Admin (tanpa foto + alasan)</span>${img('c1-so-superadmin')}</div></div>
<div class="dua"><div><span class="j lama">Invoice → Bayar, sekarang</span>${img('c2-inv-lama')}</div><div><span class="j baru">Invoice → Bayar, usulan</span>${img('c2-inv-baru')}</div></div></div>

<div class="k"><h2>D. Kwitansi untuk pembayaran yang dicatat admin</h2>
<div class="ok"><b>Sudah ada.</b> Setiap pembayaran yang dicatat admin di SO langsung punya nomor <b>KW-…-n</b> dan tombol <b>🖨 Kwitansi</b> (detail SO → Pembayaran). Customer juga bisa mengunduh kwitansinya lewat <b>link customer</b>. Di Invoice, tiap pembayaran punya tombol cetak kwitansi, dan setelah Lunas ada Kwitansi Pelunasan.</div>
<span class="j asli">Kwitansi asli dari pembayaran yang dicatat admin (data contoh)</span>${img('d-kwitansi')}</div>

<div class="k"><h2>Pengaruh</h2><table class="m"><tr><th>Bagian</th><th>Kecepatan</th><th>Biaya Supabase</th><th>Risiko</th></tr>
<tr><td>Revisi SO</td><td>Sama</td><td>Tidak naik</td><td>Sedang (fitur baru menyentuh total SO & tagihan) → diuji khusus: total, sisa tagihan, invoice, link customer, cetak SO.</td></tr>
<tr><td>Kunci barang lengkap</td><td>Sama</td><td>Tidak naik</td><td>Rendah</td></tr>
<tr><td>Popup jumlah</td><td>Sama</td><td>Tidak naik</td><td>Rendah</td></tr>
<tr><td>Foto wajib</td><td>Sama (foto dikecilkan, dibuka saat perlu)</td><td>Penyimpanan naik sedikit (± 20 MB / 100 pembayaran)</td><td>Rendah</td></tr>
<tr><td>Detail SO ringkas, HPP</td><td>Sama / sedikit lebih ringan</td><td>Tidak naik</td><td>Rendah</td></tr></table></div>

<div class="k q"><b>Pertanyaan untuk Anda (Revisi SO):</b><br>1. Revisi oleh Admin perlu <b>approval Super Admin</b> dulu? (saran: <b>ya</b>)<br>2. Jika revisi menambah tagihan, apakah perlu <b>DP tambahan</b>, atau cukup masuk sisa tagihan (saran: <b>masuk sisa tagihan</b>)?<br>3. Boleh <b>mengurangi pcs</b> yang <b>belum</b> diorder lewat revisi? (saran: <b>boleh</b>; yang sudah diorder tidak boleh)<br><br><b>Tambahan (opsional):</b> di kwitansi sekarang hanya tertulis “Hormat Kami, Simpati Konveksi”. Perlu ditambah tulisan kecil <b>“Dicatat oleh: Dewi”</b> di kwitansi? (saran: <b>tidak perlu</b>, cukup di aplikasi — kwitansi untuk customer)</div>
</div></body></html>`;
  const tujuan = path.join(__dirname, '..', '..', 'docs', 'preview-keputusan-audit.html'); fs.writeFileSync(tujuan, html);
  console.log('selesai', tujuan, Math.round(html.length / 1024) + ' KB');
})();
