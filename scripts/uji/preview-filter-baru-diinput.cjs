// Preview (14 Des): 1) Biaya — cari nomor EXP (fitur v2026.12.13-1, tampilan asli)
//                   2) Pembelian Bahan — "💳 Baru dibayar" (yang sudah ada, sebagai contoh)
//                   3) Dana Operasional — usulan "🕐 Baru diinput" bergaya sama, untuk dana masuk & penggunaan dana.
// Waktu input diambil dari nomor transaksi (EXP-/BPAY-/DO-<waktu>), jadi data lama ikut terbaca.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-filter-baru-diinput'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const ts = (s, h = '10:00') => Date.parse(s + 'T' + h + ':00+07:00');
const now = new Date().toISOString();
const E = (id, date, label, kat, amt, input, dana) => ({ id: 'EXP-' + ts(...input) + '-' + id, date, type: 'Uang Keluar', category: kat, amount: amt, method: 'Tunai', party: '', note: '', items: [{ desc: label, qty: 1, unit: 'pcs', price: amt }],
  payments: [{ id: 'BPAY-' + ts(...input) + '-' + id, date, amount: amt, method: 'Tunai', ...(dana ? { operasionalKaryawanId: 'E1', kasAkun: 'dana' } : {}) }], paymentStatus: 'Lunas', _syncUpdatedAt: now });
const expenses = [
  E('k1', '2026-11-28', 'Bensin & parkir', 'Transportasi', 85000, ['2026-12-14', '09:12'], true),
  E('k2', '2026-12-13', 'Makan lembur', 'Konsumsi', 120000, ['2026-12-13', '19:05'], true),
  E('k3', '2026-12-08', 'Fotokopi', 'Alat Tulis', 35000, ['2026-12-08', '15:20'], true),
  E('k4', '2026-11-30', 'Listrik November', 'Listrik', 1250000, ['2026-12-14', '08:40']),
];
const D = (id, tanggal, nominal, ket, input) => ({ id: 'DO-' + ts(...input) + '-' + id, karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal, nominal, keterangan: ket, method: 'Transfer', dicatatOleh: 'Admin', _syncUpdatedAt: now });
const danaOperasional = [{ id: 'DO-1', karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal: '2026-11-01', nominal: 0, keterangan: 'Terdaftar dana operasional', type: 'aktivasi', _syncUpdatedAt: now },
  D('a', '2026-12-01', 3000000, 'Dana awal Desember', ['2026-12-01', '08:00']), D('b', '2026-11-25', 1500000, 'Tambahan dana (lupa dicatat)', ['2026-12-14', '09:30'])];
const nota = (id, date, vendor, nama, amt, payDate) => ({ id, date, vendor, items: [{ id: id + 'i', name: nama, qty: 10, unit: 'kg', price: amt / 10 }], payments: payDate ? [{ id: 'PAY-' + ts(payDate) + '-x', date: payDate, amount: amt, method: 'Transfer' }] : [], paymentStatus: payDate ? 'Lunas' : 'Belum Dibayar', _syncUpdatedAt: now });
const purchaseNotes = [nota('NB-1', '2026-11-20', 'Toko Kain Contoh', 'Kain Drill', 2500000, '2026-12-14'), nota('NB-2', '2026-12-10', 'Toko Benang Contoh', 'Benang', 400000, '2026-12-10'), nota('NB-3', '2026-12-12', 'Toko Kancing Contoh', 'Kancing', 150000, null)];
const DATA = { expenses, danaOperasional, purchaseNotes };

// Tombol & menu tarik meniru persis "💳 Baru dibayar" di Pembelian Bahan (ukuran, warna, isi)
const BANTU = `
window.__btn = (aktif, teks) => '<span style="display:inline-flex;align-items:center;gap:4px;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:12px;position:relative">'
  + '<span style="padding:8px 12px;font:700 11px Inter,sans-serif;border-radius:12px;border:1px solid ' + (aktif ? '#047857;background:#047857;color:#fff' : '#e5e7eb;background:#fff;color:#374151') + ';white-space:nowrap">🕐 ' + teks + ' ▾</span>'
  + (aktif ? '<span style="width:28px;height:28px;border-radius:999px;color:#065f46;font:900 12px Inter,sans-serif;display:inline-flex;align-items:center;justify-content:center">✕</span>' : '') + '</span>';
window.__menuDd = (isi) => '<div style="position:absolute;top:100%;margin-top:4px;left:0;z-index:30;width:240px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);padding:4px;font-family:Inter,sans-serif">'
  + isi.map(([t, n], i) => '<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 12px;border-radius:8px;font-size:13px;' + (i === 0 ? 'margin-bottom:4px;border-bottom:1px solid #f3f4f6;background:#ecfdf5;color:#065f46;font-weight:900' : 'color:#374151') + '"><span>' + t + '</span>' + (n ? '<span style="font-size:12px;font-weight:700;color:#6b7280;white-space:nowrap">' + n + '</span>' : '') + '</div>').join('') + '</div>';
window.__info = (t) => '<div style="font:11px Inter,sans-serif;color:#065f46;padding:4px 2px 0;outline:2px dashed #3b82f6;outline-offset:2px;border-radius:6px">' + t + '</div>';
window.__lencana = (t) => '<span style="display:inline-block;margin:4px 0 0;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;border-radius:8px;padding:2px 8px;font:700 11px Inter,sans-serif;outline:2px dashed #3b82f6;outline-offset:1px">🕐 Diinput ' + t + '</span>';
window.__daun = (re, akar) => [...(akar || document).querySelectorAll('*')].filter(e => e.children.length === 0 && re.test(e.textContent.trim()));
window.__kartuDari = (el) => { let k = el; while (k && !String(k.className).includes('rounded')) k = k.parentElement; return k; };
`;
const siap = async (p, menu) => { await p.addScriptTag({ content: HELP + BANTU }); await go(p, menu); await p.waitForTimeout(1500); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 80 }); await b.close(); };

(async () => {
  // 1. Biaya: cari nomor EXP (sebagian) — fitur yang sudah jadi di v2026.12.13-1
  { const { b, p } = await buka({ dpr: 2, data: DATA }); await siap(p, 'Biaya');
    const kotak = p.locator('input[placeholder*="rincian"]:visible').first();
    await kotak.fill('1797214320'); await p.waitForTimeout(800);
    await kotak.evaluate(e => { e.scrollIntoView({ block: 'start' }); scrollBy(0, -120); });
    await foto(p, b, '1-biaya-cari-nomor-exp'); }

  // 2. Contoh yang sudah ada: Pembelian Bahan › 💳 Baru dibayar
  { const { b, p } = await buka({ dpr: 2, data: DATA }); await siap(p, 'Pembelian Bahan');
    await p.getByText('💳 Baru dibayar ▾').click(); await p.waitForTimeout(500);
    await p.getByText('💳 Baru dibayar ▾').evaluate(e => { e.scrollIntoView({ block: 'start' }); scrollBy(0, -200); });
    await foto(p, b, '2-nota-baru-dibayar-yang-sudah-ada'); }

  // 3 & 4. Dana Operasional: tombol "🕐 Baru diinput" di Riwayat Dana (masuk) dan Penggunaan Dana (keluar)
  const dana = async (aktif) => {
    const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: aktif ? 1180 : 1250 }, data: DATA }); await siap(p, 'Dana Operasional');
    await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.innerText.includes('Karyawan Contoh') && x.getClientRects().length); bs[bs.length - 1].click(); });
    await p.waitForTimeout(1000);
    await p.evaluate((aktif) => {
      const hRiwayat = __daun(/^Riwayat Dana Operasional/i)[0], kRiwayat = __kartuDari(hRiwayat);
      const hPakai = __daun(/^Penggunaan Dana —/i).pop(), kPakai = __kartuDari(hPakai);
      // Riwayat (dana masuk): tombol di bawah judul
      const baris = document.createElement('div'); baris.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:-4px 0 12px;position:relative';
      baris.innerHTML = __btn(aktif, aktif ? 'Diinput hari ini (1)' : 'Baru diinput');
      hRiwayat.parentElement.insertAdjacentElement('afterend', baris);
      if (aktif) baris.parentElement.insertAdjacentHTML('afterend', '<div style="margin:0 0 12px">' + __info('🕐 Menampilkan dana masuk yang <b>diinput hari ini</b> menurut waktu input (termasuk yang bertanggal bulan lalu).') + '</div>');
      // Penggunaan dana: tombol di baris chip Semua / Biaya
      const chipSemua = [...kPakai.querySelectorAll('button')].find(x => /^Semua/.test(x.innerText.trim()));
      const wadah = document.createElement('span'); wadah.style.cssText = 'position:relative;display:inline-flex;margin-left:6px;vertical-align:middle';
      wadah.innerHTML = __btn(aktif, aktif ? 'Diinput hari ini (1)' : 'Baru diinput')
        + (aktif ? '' : __menuDd([['Semua (tidak disaring)'], ['Diinput hari ini', '1 transaksi'], ['Diinput 7 hari terakhir', '3 transaksi'], ['Diinput bulan ini', '3 transaksi']]));
      chipSemua.parentElement.appendChild(wadah);
      if (aktif) chipSemua.parentElement.insertAdjacentHTML('afterend', '<div style="margin:6px 0 10px">' + __info('🕐 Menampilkan penggunaan dana yang <b>diinput hari ini</b> menurut waktu input (termasuk yang bertanggal bulan lalu).') + '</div>');
      // Lencana waktu input + saring baris saat aktif
      const rDana = (re) => { const e = __daun(re, kRiwayat)[0]; let r = e; while (r && !String(r.className).includes('border')) r = r.parentElement; return [e, r]; };
      const [eB] = rDana(/Tambahan dana/); eB.insertAdjacentHTML('afterend', '<br>' + __lencana('14/12 09.30'));
      const [eA, rA] = rDana(/Dana awal Desember/); if (aktif) rA.style.display = 'none'; else eA.insertAdjacentHTML('afterend', '<br>' + __lencana('01/12 08.00'));
      const waktu = { k1: '14/12 09.12', k2: '13/12 19.05', k3: '08/12 15.20' };
      __daun(/^EXP-/, kPakai).forEach(e => { const k = e.textContent.trim().split('-').pop(); let r = e; for (let i = 0; i < 6 && r && !(r.innerText || '').includes('Lihat'); i++) r = r.parentElement;
        if (aktif && k !== 'k1') { r.style.display = 'none'; return; } e.insertAdjacentHTML('afterend', __lencana(waktu[k])); });
      if (aktif) [hRiwayat, hPakai].forEach(h => { h.innerHTML = h.innerHTML.replace(/\((\d+)\)\s*$/, (m, n) => '(1 dari ' + n + ')'); });
      __kartuDari(hRiwayat).scrollIntoView({ block: 'start' }); scrollBy(0, -90);
    }, aktif);
    await foto(p, b, aktif ? '4-dana-diinput-hari-ini' : '3-dana-pilihan-baru-diinput');
  };
  await dana(false); await dana(true);
  console.log('selesai', OUT);
})();
