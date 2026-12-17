// Uji dasar: buka aplikasi ASLI (index.html) dengan data contoh, kunjungi menu utama,
// pastikan tidak ada error halaman dan data contoh tampil. Tidak menyentuh database asli.
// Pakai: node scripts/uji/cek-dasar.cjs   (jalankan scripts/uji/siapkan.sh sekali dulu)
const buka = require('./app.cjs');
const MENU = ['Dashboard', 'Input Order', 'Proses Produksi', 'Monitor Antrean', 'Pembelian Bahan', 'Pengiriman', 'Invoice', 'Biaya', 'Laporan Kinerja', 'Laporan Keuangan', 'Laporan Per Order', 'Data Master', 'Pengaturan Cetak'];
(async () => {
  const { b, p, errs } = await buka();
  const gagal = [];
  const ada = (t) => p.evaluate(t => [...document.querySelectorAll('*')].some(e => e.children.length === 0 && e.textContent.trim() === t && e.getClientRects().length), t);
  const versi = await p.evaluate(() => (document.body.innerText.match(/v\d{4}\.\d{2}\.\d{2}-\d+/) || [''])[0]);
  console.log('Versi:', versi || '(tidak terbaca)'); if (!versi) gagal.push('nomor versi tidak tampil');
  for (const m of MENU) {
    const ok = await p.evaluate(l => { const el = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l); if (!el) return false; el.click(); return true; }, m);
    await p.waitForTimeout(900);
    const jml = errs.length;
    console.log(`${ok ? '✓' : '✗'} ${m}${jml ? '  (error: ' + errs[jml - 1].slice(0, 80) + ')' : ''}`);
    if (!ok) gagal.push('menu tidak ada: ' + m);
    if (m === 'Proses Produksi' && !(await ada('ORD-412'))) gagal.push('ORD-412 tidak tampil di Proses Produksi');
    if (m === 'Pengiriman' && !(await p.evaluate(() => document.body.innerText.includes('SMA Negeri 3 (contoh)')))) gagal.push('order contoh tidak tampil di Pengiriman');
  }
  if (errs.length) gagal.push(errs.length + ' error halaman: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (gagal.length) { console.log('\nGAGAL:\n- ' + gagal.join('\n- ')); process.exit(1); }
  console.log('\nLULUS: semua menu terbuka tanpa error, data contoh tampil.');
})();
