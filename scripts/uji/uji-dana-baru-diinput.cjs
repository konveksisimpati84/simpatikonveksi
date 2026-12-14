// Uji: Dana Operasional "🕐 Baru diinput" — hanya Super Admin (akun `admin`) yang melihat tombol & tanda waktu input.
// Waktu input dibaca dari nomor transaksi (DO-/BPAY-<waktu>). Akun lain: tampilan sama seperti sebelumnya.
const buka = require('./app.cjs');
const now = Date.now(), MENIT = 60e3, HARI = 864e5;
const t = (ms) => new Date(ms).toISOString();
const D = (id, tanggal, nominal, ket, ms) => ({ id: 'DO-' + ms + '-' + id, karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal, nominal, keterangan: ket, method: 'Transfer', dicatatOleh: 'Admin', _syncUpdatedAt: t(now) });
const E = (id, date, label, amt, ms) => ({ id: 'EXP-' + ms + '-' + id, date, type: 'Uang Keluar', category: 'Operasional', amount: amt, method: 'Tunai', party: '', items: [{ desc: label, qty: 1, unit: 'pcs', price: amt }],
  payments: [{ id: 'BPAY-' + ms + '-' + id, date, amount: amt, method: 'Tunai', operasionalKaryawanId: 'E1', kasAkun: 'dana' }], paymentStatus: 'Lunas', _syncUpdatedAt: t(now) });
const DATA = {
  danaOperasional: [{ id: 'DO-1', karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal: '2026-01-01', nominal: 0, keterangan: 'Terdaftar', type: 'aktivasi', _syncUpdatedAt: t(now) },
    D('lama', '2026-01-05', 3000000, 'Dana lama', now - 40 * HARI), D('baru', '2025-11-25', 1500000, 'Tambahan dana lupa dicatat', now - 2 * MENIT)],
  expenses: [E('k1', '2025-11-28', 'Bensin', 85000, now - 2 * MENIT), E('k2', '2026-01-10', 'Makan', 120000, now - 3 * HARI), E('k3', '2026-01-02', 'Fotokopi', 35000, now - 40 * HARI)],
};
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const bukaDana = async (user) => {
  const { b, p } = await buka({ data: DATA, user });
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Dana Operasional').click());
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.innerText.includes('Karyawan Contoh') && x.getClientRects().length); bs[bs.length - 1].click(); });
  await p.waitForTimeout(800);
  return { b, p };
};
const baris = (p) => p.evaluate(() => ({
  masuk: [...document.querySelectorAll('[data-dana-masuk] [data-hp-kartu="dana"]')].filter(e => e.getClientRects().length).map(e => e.innerText),
  pakai: [...document.querySelectorAll('[data-dana-pakai] [data-dana-pakai-baris]')].filter(e => e.getClientRects().length).map(e => e.innerText),
  tanda: [...document.querySelectorAll('[data-dana-diinput]')].filter(e => e.getClientRects().length).length,
  dd: document.querySelectorAll('[data-input-dd]').length,
}));

(async () => {
  // 1. Super Admin
  { const { b, p } = await bukaDana(null);
    let r = await baris(p);
    cek('Super Admin: ada tombol Baru diinput di dana masuk & penggunaan dana', r.dd === 2, 'jumlah tombol ' + r.dd);
    cek('Super Admin: tanda waktu input di setiap baris (2 masuk + 3 pakai)', r.tanda === 5, 'jumlah tanda ' + r.tanda);
    await p.click('[data-input-dd="masuk"] [data-input-dd-tombol]');
    const nMasuk = await p.locator('[data-input-dd="masuk"] [data-input-pilih="hari"]').innerText();
    cek('Menu dana masuk menghitung 1 transaksi hari ini', /1 transaksi/.test(nMasuk), nMasuk);
    await p.click('[data-input-dd="masuk"] [data-input-pilih="hari"]'); await p.waitForTimeout(300);
    r = await baris(p);
    cek('Diinput hari ini: dana masuk hanya yang baru dicatat (tanggal lama)', r.masuk.length === 1 && /Tambahan dana/.test(r.masuk[0]) && /2025-11-25/.test(r.masuk[0]), JSON.stringify(r.masuk));
    cek('Judul riwayat menampilkan "1 dari 2"', await p.locator('text=/1 dari 2/').count() > 0);
    cek('Keterangan filter dana masuk tampil', await p.locator('[data-input-info="masuk"]').count() === 1);
    await p.click('[data-input-dd="pakai"] [data-input-dd-tombol]');
    const nTujuh = await p.locator('[data-input-dd="pakai"] [data-input-pilih="tujuh"]').innerText();
    cek('Menu penggunaan dana menghitung 2 transaksi 7 hari terakhir', /2 transaksi/.test(nTujuh), nTujuh);
    await p.click('[data-input-dd="pakai"] [data-input-pilih="tujuh"]'); await p.waitForTimeout(300);
    r = await baris(p);
    cek('Diinput 7 hari: penggunaan dana 2 baris, terbaru diinput di atas', r.pakai.length === 2 && /EXP-\d+-k1/.test(r.pakai[0]) && /EXP-\d+-k2/.test(r.pakai[1]), JSON.stringify(r.pakai));
    await p.click('[data-input-dd="pakai"] [data-input-dd-hapus]'); await p.click('[data-input-dd="masuk"] [data-input-dd-hapus]'); await p.waitForTimeout(300);
    r = await baris(p);
    cek('Tombol ✕ mengembalikan semua baris', r.masuk.length === 2 && r.pakai.length === 3, JSON.stringify([r.masuk.length, r.pakai.length]));
    const kartu = await p.evaluate(() => document.body.innerText.match(/TOTAL DIGUNAKAN\s*Rp\s*[\d.]+/i)?.[0] || '');
    cek('Total digunakan tidak berubah (Rp 240.000)', /240\.000/.test(kartu), kartu);
    await b.close(); }
  // 2. Akun lain (role Admin, bukan akun `admin`)
  { const { b, p } = await bukaDana({ id: 'u2', username: 'kasir1', name: 'Kasir Contoh', role: 'Admin' });
    const r = await baris(p);
    cek('Akun lain: tidak ada tombol Baru diinput', r.dd === 0, 'jumlah tombol ' + r.dd);
    cek('Akun lain: tidak ada tanda waktu input', r.tanda === 0, 'jumlah tanda ' + r.tanda);
    cek('Akun lain: semua baris tetap tampil (2 masuk, 3 pakai)', r.masuk.length === 2 && r.pakai.length === 3, JSON.stringify([r.masuk.length, r.pakai.length]));
    await b.close(); }
  const ok = hasil.every(Boolean);
  console.log(ok ? `\nSEMUA LULUS (${hasil.length})` : `\nADA YANG GAGAL (${hasil.filter(x => !x).length}/${hasil.length})`);
  process.exit(ok ? 0 : 1);
})();
