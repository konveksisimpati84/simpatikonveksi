// Uji: pencarian di menu Biaya bisa memakai nomor transaksi (EXP-...), utuh maupun sebagian.
// Gagal di versi lama (nomor tidak ikut dicari), lulus di versi baru. Tidak menyentuh database asli.
const buka = require('./app.cjs');
const exp = (id, party, desc, amount) => ({ id, date: '2026-12-10', type: 'Uang Keluar', category: 'Bahan Baku', amount, method: 'Tunai', party, note: '', items: [{ desc, qty: 1, unit: 'pcs', price: amount }], payments: [{ id: id + '-p', date: '2026-12-10', amount, method: 'Tunai' }], paymentStatus: 'Lunas', _syncUpdatedAt: new Date().toISOString() });
const A = 'EXP-1765600000000-a1b2c3', B = 'EXP-1765600000001-zz9x8y';
(async () => {
  const { b, p, errs } = await buka({ data: { expenses: [exp(A, 'Toko Contoh Satu', 'Kain drill', 150000), exp(B, 'Toko Contoh Dua', 'Benang', 40000)] } });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Biaya').click());
  await p.waitForTimeout(1200);
  const tampil = (id) => p.evaluate(id => [...document.querySelectorAll(`[data-biaya-hapus="${id}"],[data-biaya-hapus-hp="${id}"]`)].some(e => e.getClientRects().length), id);
  const cari = async (t) => { await p.locator('input[placeholder*="rincian"]:visible').first().fill(t); await p.waitForTimeout(700); return [await tampil(A), await tampil(B)]; };
  const gagal = [];
  const awal = [await tampil(A), await tampil(B)];
  if (!(awal[0] && awal[1])) gagal.push('data contoh tidak tampil di menu Biaya: ' + awal);
  for (const [kata, harap] of [[A, [true, false]], ['a1b2c3', [true, false]], ['exp-1765600000001', [false, true]], ['Benang', [false, true]], ['tidak-ada-xyz', [false, false]]]) {
    const h = await cari(kata); const ok = h[0] === harap[0] && h[1] === harap[1];
    console.log(`${ok ? '✓' : '✗'} cari "${kata}" → A:${h[0]} B:${h[1]}`); if (!ok) gagal.push(`cari "${kata}" harus A:${harap[0]} B:${harap[1]}`);
  }
  if (errs.length) gagal.push('error halaman: ' + errs.slice(0, 2).join(' | '));
  await b.close();
  if (gagal.length) { console.log('\nGAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('\nLULUS: nomor EXP bisa dicari di menu Biaya.');
})();
