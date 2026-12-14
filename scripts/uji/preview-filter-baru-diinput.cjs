// Preview: filter "Baru dibayar" & "Baru diinput" di Biaya dan Dana Operasional (aplikasi asli + bagian BARU).
// Waktu input diambil dari nomor transaksi (EXP-/BPAY-/DO-<waktu>), jadi data lama ikut terbaca.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-filter-baru-diinput'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const ts = (s, h = '10:00') => Date.parse(s + 'T' + h + ':00+07:00');
const now = new Date().toISOString();
const E = (id, date, label, kat, amt, input, bayar, dana) => ({ id: 'EXP-' + ts(...input) + '-' + id, date, type: 'Uang Keluar', category: kat, amount: amt, method: 'Tunai', party: '', note: '', items: [{ desc: label, qty: 1, unit: 'pcs', price: amt }],
  payments: bayar ? [{ id: 'BPAY-' + ts(...bayar) + '-' + id, date: bayar[0], amount: amt, method: 'Tunai', ...(dana ? { operasionalKaryawanId: 'E1', kasAkun: 'dana' } : {}) }] : [], paymentStatus: bayar ? 'Lunas' : 'Belum Dibayar', _syncUpdatedAt: now });
const expenses = [
  E('k1', '2026-11-28', 'Bensin & parkir', 'Transportasi', 85000, ['2026-12-14', '09:12'], ['2026-11-28', '09:12'], true),
  E('k4', '2026-11-30', 'Listrik November', 'Listrik', 1250000, ['2026-12-14', '08:40'], ['2026-12-14', '08:40']),
  E('k2', '2026-12-13', 'Makan lembur', 'Konsumsi', 120000, ['2026-12-13', '19:05'], ['2026-12-13', '19:05'], true),
  E('k5', '2026-12-02', 'Sewa ruko Desember', 'Sewa', 3000000, ['2026-12-02', '10:00'], ['2026-12-14', '11:30']),
  E('k3', '2026-12-08', 'Fotokopi', 'Alat Tulis', 35000, ['2026-12-08', '15:20'], ['2026-12-08', '15:20'], true),
];
const D = (id, tanggal, nominal, ket, input) => ({ id: 'DO-' + ts(...input) + '-' + id, karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal, nominal, keterangan: ket, method: 'Transfer', dicatatOleh: 'Admin', _syncUpdatedAt: now });
const danaOperasional = [{ id: 'DO-1', karyawanId: 'E1', karyawanNama: 'Karyawan Contoh', tanggal: '2026-11-01', nominal: 0, keterangan: 'Terdaftar dana operasional', type: 'aktivasi', _syncUpdatedAt: now },
  D('a', '2026-12-01', 3000000, 'Dana awal Desember', ['2026-12-01', '08:00']), D('b', '2026-11-25', 1500000, 'Tambahan dana (lupa dicatat)', ['2026-12-14', '09:30'])];
const nota = (id, date, vendor, nama, amt, payDate) => ({ id, date, vendor, items: [{ id: id + 'i', name: nama, qty: 10, unit: 'kg', price: amt / 10 }], payments: payDate ? [{ id: 'PAY-' + ts(payDate) + '-x', date: payDate, amount: amt, method: 'Transfer' }] : [], paymentStatus: payDate ? 'Lunas' : 'Belum Dibayar', _syncUpdatedAt: now });
const purchaseNotes = [nota('NB-1', '2026-11-20', 'Toko Kain Contoh', 'Kain Drill', 2500000, '2026-12-14'), nota('NB-2', '2026-12-10', 'Toko Benang Contoh', 'Benang', 400000, '2026-12-10'), nota('NB-3', '2026-12-12', 'Toko Kancing Contoh', 'Kancing', 150000, null)];
const DATA = { expenses, danaOperasional, purchaseNotes };

// Dipakai di halaman: menu tarik "Baru diinput" / "Baru dibayar", tanda waktu input, pita filter aktif
const BANTU = `
window.__dd = (judul, isi, warna) => '<div style="position:absolute;top:36px;left:0;z-index:30;background:#fff;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 10px 25px rgba(0,0,0,.12);padding:6px;width:250px;font:13px Inter,sans-serif">'
  + '<div style="padding:8px 10px;border-radius:8px;background:' + warna + ';font-weight:800;margin-bottom:4px">' + judul + '</div>' + isi.map(([t, n]) => '<div style="display:flex;justify-content:space-between;padding:8px 10px;color:#374151"><span>' + t + '</span><b style="color:#6b7280;font-weight:600">' + n + '</b></div>').join('') + '</div>';
window.__chip = (t, c, bg, bd) => '<span style="display:inline-flex;align-items:center;gap:4px;border:1.5px solid ' + bd + ';background:' + bg + ';color:' + c + ';border-radius:999px;padding:5px 12px;font:700 12.5px Inter,sans-serif;white-space:nowrap">' + t + '</span>';
window.__waktu = (t) => '<span data-tanda-input style="display:inline-block;margin-left:6px;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:999px;padding:1px 8px;font:700 10.5px Inter,sans-serif;white-space:nowrap;outline:2px dashed #3b82f6;outline-offset:1px">🕐 diinput ' + t + '</span>';
`;
const siap = async (p, menu) => { await p.addScriptTag({ content: HELP + BANTU }); await go(p, menu); await p.waitForTimeout(1500); };
const foto = async (p, b, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 80 }); await b.close(); };

(async () => {
  // 1. Contoh yang sudah ada: Nota Pembelian › 💳 Baru dibayar
  { const { b, p } = await buka({ dpr: 2, data: DATA }); await siap(p, 'Pembelian Bahan');
    await p.getByText('💳 Baru dibayar ▾').click(); await p.waitForTimeout(500);
    await p.getByText('💳 Baru dibayar ▾').evaluate(e => e.scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -200));
    await foto(p, b, '1-nota-baru-dibayar-yang-sudah-ada'); }

  // Biaya: pasang tombol filter baru di baris periode + tanda waktu input
  const biaya = async (aktif) => {
    const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 900 }, data: DATA }); await siap(p, 'Biaya');
    await p.evaluate(([aktif, ids]) => {
      const pilih = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Pilih tanggal' && x.getClientRects().length);
      const bar = pilih.parentNode; const w = document.createElement('div'); w.style.cssText = 'display:inline-flex;gap:8px;align-items:center;margin-left:10px;position:relative;outline:2.5px dashed #3b82f6;outline-offset:4px;border-radius:999px';
      if (!aktif) w.innerHTML = __chip('💳 Baru dibayar ▾', '#047857', '#fff', '#a7f3d0') + '<span style="position:relative">' + __chip('🕐 Baru diinput ▾', '#92400e', '#fffbeb', '#f59e0b')
        + __dd('Semua (tidak disaring)', [['Diinput hari ini', '2 transaksi'], ['Diinput 7 hari terakhir', '4 transaksi'], ['Diinput bulan ini', '5 transaksi']], '#fef3c7') + '</span>'
        + '<span style="margin-left:6px;font:600 12.5px Inter,sans-serif;color:#374151">Urut: <span style="border:1px solid #d1d5db;border-radius:8px;padding:4px 10px;background:#fff">📅 Tanggal transaksi ▾</span></span>';
      else w.innerHTML = __chip('💳 Baru dibayar ▾', '#047857', '#fff', '#a7f3d0') + __chip('🕐 Diinput hari ini (2) ✕', '#fff', '#d97706', '#d97706')
        + '<span style="margin-left:6px;font:600 12.5px Inter,sans-serif;color:#374151">Urut: <span style="border:1px solid #d1d5db;border-radius:8px;padding:4px 10px;background:#fff">🕐 Terakhir diinput ▾</span></span>';
      bar.appendChild(w);
      const waktu = { k1: '14/12 09.12', k4: '14/12 08.40' };
      ids.forEach(id => { const k = id.split('-').pop(); const tombol = document.querySelector(`[data-biaya-hapus="${id}"]`); const tr = tombol && tombol.parentElement.parentElement; if (!tr) return;
        if (aktif && !waktu[k]) { tr.style.display = 'none'; return; }
        if (waktu[k]) tr.children[1].insertAdjacentHTML('beforeend', '<div style="margin-top:3px">' + __waktu(waktu[k]) + ' <span style="font:11px Inter,sans-serif;color:#6b7280">tgl transaksi lebih lama</span></div>'); });
      if (aktif) { const tabel = document.querySelector(`[data-biaya-hapus="${ids[0]}"]`).parentElement.parentElement.parentElement; const pita = document.createElement('div');
        pita.style.cssText = 'margin:0 0 10px;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:10px;padding:9px 14px;font:13.5px Inter,sans-serif;color:#78350f;outline:2.5px dashed #3b82f6;outline-offset:3px';
        pita.innerHTML = '🕐 Menampilkan <b>2 transaksi yang diinput hari ini</b>, walaupun tanggal transaksinya lama (28 Nov, 30 Nov). Periode tidak dipakai saat filter ini aktif. <b style="color:#b45309">✕ Tampilkan semua</b>';
        tabel.parentNode.insertBefore(pita, tabel); }
      (aktif ? w : pilih.parentNode.parentNode).scrollIntoView({ block: 'start' }); scrollBy(0, aktif ? -110 : -90);
    }, [aktif, expenses.map(e => e.id)]);
    await foto(p, b, aktif ? '3-biaya-diinput-hari-ini' : '2-biaya-pilihan-filter');
  };
  await biaya(false); await biaya(true);

  // 4. Dana Operasional: urut terakhir diinput + tanda waktu input
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 1250 }, data: DATA }); await siap(p, 'Dana Operasional');
    await p.evaluate(() => { const bs = [...document.querySelectorAll('button')].filter(x => x.innerText.includes('Karyawan Contoh') && x.getClientRects().length); bs[bs.length - 1].click(); });
    await p.waitForTimeout(1000);
    await p.evaluate(() => {
      const judul = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && /^Riwayat Dana Operasional/i.test(e.textContent.trim()));
      let kartu = judul; while (kartu && !String(kartu.className).includes('rounded')) kartu = kartu.parentElement;
      const bar = document.createElement('div'); bar.style.cssText = 'position:relative;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px 16px;margin-bottom:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;outline:2.5px dashed #3b82f6;outline-offset:3px;font-family:Inter,sans-serif';
      bar.innerHTML = __st.tag + '<b style="font-size:13px;color:#374151">Tampilkan:</b>' + __chip('Semua', '#374151', '#fff', '#d1d5db') + __chip('🕐 Diinput hari ini (2) ✕', '#fff', '#d97706', '#d97706') + __chip('Diinput 7 hari', '#374151', '#fff', '#d1d5db') + __chip('Diinput bulan ini', '#374151', '#fff', '#d1d5db')
        + '<span style="margin-left:auto;font:600 13px Inter,sans-serif;color:#374151">Urut: <span style="border:1px solid #d1d5db;border-radius:8px;padding:5px 10px">🕐 Terakhir diinput ▾</span></span>'
        + '<div style="width:100%;font-size:12.5px;color:#92400e">Berlaku untuk <b>dana masuk</b> dan <b>penggunaan dana</b>. Transaksi bertanggal lama yang baru diinput tetap tampil paling atas.</div>';
      kartu.parentNode.insertBefore(bar, kartu);
      // Riwayat dana masuk: hanya yang diinput hari ini
      [...kartu.querySelectorAll('*')].filter(e => e.children.length === 0 && /Dana awal Desember/.test(e.textContent)).forEach(e => { let r = e; while (r && !String(r.className).includes('rounded-xl') && !String(r.className).includes('border')) r = r.parentElement; if (r) r.style.display = 'none'; });
      const tambah = [...kartu.querySelectorAll('*')].find(e => e.children.length === 0 && /Tambahan dana/.test(e.textContent)); if (tambah) tambah.insertAdjacentHTML('beforeend', __waktu('14/12 09.30'));
      // Penggunaan dana: yang diinput hari ini saja (bensin, bertanggal 28 Nov)
      const pakaiJudul = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && /^Penggunaan Dana —/i.test(e.textContent.trim())).pop();
      [judul, pakaiJudul].forEach((h, i) => { h.innerHTML = h.innerHTML.replace(/\((\d+)\)\s*$/, (m, n) => '(1 dari ' + n + ')'); });
      let pk = pakaiJudul; while (pk && !String(pk.className).includes('rounded')) pk = pk.parentElement;
      [...pk.querySelectorAll('*')].filter(e => e.children.length === 0 && /^EXP-/.test(e.textContent.trim())).forEach(e => { let r = e; for (let i = 0; i < 6 && r && !(r.innerText || '').includes('Lihat'); i++) r = r.parentElement;
        if (!r) return; if (/-k1$/.test(e.textContent.trim())) { const baris = [...r.querySelectorAll('*')].find(x => x.children.length === 0 && /^Biaya ·/.test(x.textContent.trim())) || e; baris.parentNode.insertAdjacentHTML('beforeend', __waktu('14/12 09.12') + ' <span style="font:11px Inter,sans-serif;color:#6b7280">tgl transaksi 28 Nov</span>'); } else r.style.display = 'none'; });
      bar.scrollIntoView({ block: 'start' }); scrollBy(0, -90);
    });
    await foto(p, b, '4-dana-operasional-diinput-hari-ini'); }
  console.log('selesai', OUT);
})();
