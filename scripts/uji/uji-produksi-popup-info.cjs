// Uji: popup Ambil / Setor di Proses Produksi menampilkan keterangan jumlah (tanpa harus menutup popup).
// Ambil: Target / Sudah diambil / Sisa ukuran itu + siapa yang sudah ambil. Setor: Diambil / Sudah setor / Belum setor.
// Tanpa tombol cepat; kolom jumlah Ambil tetap diisi sendiri oleh admin. Versi lama: hanya "Maks" → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-produksi-popup-info'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ORD = `ORD-${YYMM}-0101`;
const flow = { materials: false, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const lg = (id, emp, size, qty, cb, ca) => ({ id, empId: emp, size, qty, ...(ca ? { submittedQty: qty } : {}), isReported: false, checkBefore: cb, checkAfter: ca, createdAt: iso, _syncUpdatedAt: iso });
const data = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso }],
  employees: [{ id: 'E1', name: 'Budi (contoh)', divisions: ['Cutting'], status: 'Aktif' }, { id: 'E2', name: 'Sari (contoh)', divisions: ['Cutting'], status: 'Aktif' }],
  orders: [{ id: ORD, date: HARI_INI, client: 'SMA Contoh Sepanjang', type: 'Kemeja HW', deadline: '2027-01-10', sizes: { S: 10, M: 20, L: 15 }, total: 45, status: 'Proses Cutting', processFlow: flow, materialStatus: 'Sudah', shipped: {},
    progress: { cutting: { status: 'Proses', employees: ['E1', 'E2'], workLogs: [lg('w1', 'E1', 'M', 8, true, false), lg('w2', 'E2', 'S', 4, true, true), lg('w3', 'E2', 'M', 0, false, false)] } }, _syncUpdatedAt: iso }],
  _timestamps: { accounts: iso, employees: iso, orders: iso },
};
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => e.innerText.trim().startsWith(l) && e.offsetParent); if (b) b.click(); return !!b; }, l);
const POP = '.fixed.inset-0 .max-w-md';
const bukaUpdate = (p) => p.locator('main div').filter({ hasText: ORD }).filter({ has: p.locator('button', { hasText: 'Update Pengerjaan' }) }).last().locator('button', { hasText: 'Update Pengerjaan' }).first().click();
const klikCentang = (p, lb) => p.evaluate(lb => { const i = [...document.querySelectorAll('main label')].filter(x => x.innerText.trim() === lb).map(x => x.querySelector('input')).find(i => !i.checked && !i.disabled); i.click(); }, lb);
(async () => {
  try {
    { const { b, p, errs } = await buka({ data, viewport: { width: 1366, height: 900 } });
      await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(800);
      await bukaUpdate(p); await p.waitForTimeout(700);
      // Ambil: Sari ukuran M (Budi sudah ambil 8 dari 20)
      await klikCentang(p, 'Ambil'); await p.waitForTimeout(400);
      const tAmbil = (await p.innerText(`${POP} [data-prod-info="ambil"]`).catch(() => '')).replace(/\s+/g, ' ');
      cek('Popup Ambil: Target 20 · Sudah diambil 8 · Sisa 12 (ukuran M)', /Target 20/.test(tAmbil) && /Sudah diambil 8/.test(tAmbil) && /Sisa 12/.test(tAmbil), tAmbil);
      cek('Popup Ambil: siapa yang sudah ambil (Budi (contoh) 8 pcs)', /Budi \(contoh\) 8 pcs/.test(await p.innerText('[data-prod-info-pengambil]').catch(() => '')));
      cek('Popup Ambil: jumlah tidak diisi otomatis, tanpa tombol cepat', (await p.inputValue(`${POP} input[type=number]`)) === '' && (await p.$$(`${POP} button`)).length === 2);
      await p.screenshot({ path: `${OUT}/pc-ambil.jpg`, type: 'jpeg', quality: 84 });
      await p.click(`${POP} button:has-text("Batal")`); await p.waitForTimeout(300);
      // Setor: Budi ukuran M (ambil 8, belum setor)
      await klikCentang(p, 'Setor'); await p.waitForTimeout(400);
      const tSetor = (await p.innerText(`${POP} [data-prod-info="setor"]`).catch(() => '')).replace(/\s+/g, ' ');
      cek('Popup Setor: Diambil 8 · Sudah setor 0 · Belum setor 8', /Diambil 8/.test(tSetor) && /Sudah setor 0/.test(tSetor) && /Belum setor 8/.test(tSetor), tSetor);
      await p.screenshot({ path: `${OUT}/pc-setor.jpg`, type: 'jpeg', quality: 84 });
      cek('Tidak ada error', errs.length === 0, errs.join(' | '));
      await b.close(); }
    // HP: popup tetap muat di layar
    { const { b, p, errs } = await buka({ data, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
      if (!(await keMenu(p, 'Proses Produksi'))) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await keMenu(p, 'Proses Produksi'); }
      await p.waitForTimeout(800);
      await bukaUpdate(p); await p.waitForTimeout(700);
      await klikCentang(p, 'Ambil'); await p.waitForTimeout(400);
      cek('HP: keterangan jumlah tampil di popup', /Sisa/.test(await p.innerText('[data-prod-info="ambil"]').catch(() => '')));
      await p.screenshot({ path: `${OUT}/hp-ambil.jpg`, type: 'jpeg', quality: 84 });
      cek('HP: tidak ada error', errs.length === 0, errs.join(' | ')); await b.close(); }
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
