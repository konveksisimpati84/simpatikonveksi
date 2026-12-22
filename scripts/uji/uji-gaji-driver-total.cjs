// Uji (21 Des): link Rekap Gaji Driver, Cetak/PDF & pesan WA menampilkan TOTAL GAJI sebelum potongan kasbon.
// Gagal di v2026.12.21-1 (hanya Gaji Diterima yang tampil). Data contoh, tanpa database asli.
const buka = require('./app.cjs');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const rek = (x) => ({
  id: 'DRG-UJI-1', driverId: 'D1', driverName: 'Budi (contoh)', tanggalRekap: '2026-12-20', periodeDari: '2026-12-08', periodeSampai: '2026-12-20',
  tripIds: ['T1', 'T2'], jumlahTrip: 2, totalOngkir: 123250, totalTips: 35500, tipsPerTrip: { T1: 20000, T2: 15500 },
  pekerjaanLain: [{ id: 'K1', tanggal: '2026-12-18', uraian: 'Driver', nominal: 90000 }, { id: 'K2', tanggal: '2026-12-12', uraian: 'Driver', nominal: 90000 }], totalPekerjaanLain: 180000,
  apresiasi: 11250, potonganKasbon: 175000, gajiDiterima: 175000, sisaKasbonSebelum: 1405000, sisaKasbonSesudah: 1230000, payments: [], createdAt: '2026-12-20T09:00:00.000Z', ...x,
});
const dasar = (rekap) => ({
  driverRekapGaji: [rekap],
  driverTransactions: [{ id: 'T1', date: '2026-12-10', driverId: 'D1', tarifId: 'TR1', ongkir: 61625 }, { id: 'T2', date: '2026-12-17', driverId: 'D1', tarifId: 'TR1', ongkir: 61625 }],
  driverTarifs: [{ id: 'TR1', dari: 'Konveksi', ke: 'Pelanggan (contoh)', ongkir: 61625 }],
  drivers: [{ id: 'D1', name: 'Budi (contoh)', phone: '081200000000', vehicle: 'Motor' }],
  driverKasbon: [{ id: 'KB1', driverId: 'D1', jumlah: 1500000, sudahDipotong: 270000 }],
  templates: { companyName: 'SIMPATI KONVEKSI' },
});
const HP = { mobile: true, viewport: { width: 400, height: 860 }, dpr: 1, tamu: true, tunggu: 5000 };
// Tangkap isi nota PDF (srcdoc bingkai) & link WA; pustaka PDF tiruan (pembuatan PDF sendiri tidak diuji di sini)
const TANGKAP = `(() => {
  window.__nota = ''; window.__wa = [];
  Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', { configurable: true, set(v) { window.__nota = String(v); this.setAttribute('srcdoc', v); }, get() { return this.getAttribute('srcdoc'); } });
  window.jspdf = { jsPDF: function () { throw new Error('PDF tiruan (uji)'); } };
  window.html2canvas = async () => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; return c; };
  window.open = (u) => { window.__wa.push(String(u)); return null; };
})();`;
const bacaLink = async (rekap) => {
  const r = await buka({ data: dasar(rekap), hash: '#driver-rekap-gaji=' + rekap.id, init: TANGKAP, ...HP }); const p = r.p;
  const d = await p.evaluate(() => {
    const q = (s) => document.querySelector(s); const t = (s) => (q(s) ? q(s).innerText.replace(/\s+/g, ' ').trim() : null);
    const uang = q('[data-rg-uang]'); const tot = q('[data-rg-total-gaji]'); const pot = [...(uang ? uang.children : [])].find(e => /Potongan kasbon/.test(e.innerText));
    return { total: t('[data-rg-total-gaji]'), rumus: t('[data-rg-rumus]'), diterima: t('[data-rg-diterima]'), apr: t('.aprNote'),
      urutan: tot && pot ? (tot.compareDocumentPosition(pot) & Node.DOCUMENT_POSITION_FOLLOWING ? 'total-dulu' : 'pot-dulu') : null,
      lebar: document.documentElement.scrollWidth };
  });
  // Cetak / Simpan PDF → isi nota
  await p.evaluate(() => { const b = [...document.querySelectorAll('[data-rg-pdf-wadah] button')][0]; if (b) b.click(); });
  await p.waitForFunction(() => window.__nota && window.__nota.length > 200, null, { timeout: 15000 }).catch(() => {});
  d.nota = await p.evaluate(() => { const x = document.createElement('div'); x.innerHTML = (window.__nota || '').replace(/^[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, ''); return x.textContent.replace(/\s+/g, ''); });
  d.errs = r.errs; await r.b.close(); return d;
};
const bacaWa = async (rekap) => {
  const r = await buka({ data: dasar(rekap), init: TANGKAP, viewport: { width: 1366, height: 900 }, tunggu: 5000 }); const p = r.p;
  await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'SIJEK').click());
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Gaji & Kasbon/.test(e.innerText)); if (b) b.click(); });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const b = document.querySelector('[data-eks-slip]'); if (b) b.click(); });
  await p.waitForTimeout(600);
  const wa = await p.evaluate(() => window.__wa[0] || '');
  await r.b.close();
  try { return decodeURIComponent((wa.split('text=')[1] || '').split('&')[0]).replace(/\u2060/g, ''); } catch (e) { return ''; }
};

(async () => {
  try {
    // ===== 1. Ada potongan kasbon (angka sama dengan foto pemilik) =====
    const a = await bacaLink(rek({}));
    cek('Link: baris TOTAL GAJI sebelum potongan = Rp 350.000', a.total && /TOTAL GAJI/.test(a.total) && /sebelum potongan/.test(a.total) && /Rp\s?350\.000/.test(a.total), a.total);
    cek('Link: TOTAL GAJI tampil sebelum baris potongan kasbon', a.urutan === 'total-dulu', a.urutan);
    cek('Link: GAJI DITERIMA tetap Rp 175.000', /GAJI DITERIMA Rp\s?175\.000/.test(a.diterima || ''), a.diterima);
    cek('Link: keterangan "= Total gaji Rp 350.000 − potongan kasbon Rp 175.000"', /= Total gaji Rp\s?350\.000 − potongan kasbon Rp\s?175\.000/.test(a.rumus || ''), a.rumus);
    cek('Link: apresiasi "Sudah termasuk dalam Total Gaji"', a.apr === 'Sudah termasuk dalam Total Gaji', a.apr);
    cek('Link: layar HP tidak melebar (400 px)', a.lebar <= 400, a.lebar);
    cek('Cetak/PDF: baris Total Gaji (sebelum potongan) Rp 350.000 sebelum Potongan Kasbon', /TotalGaji\(sebelumpotongan\)Rp350\.000PotonganKasbon-Rp175\.000GajiDiterimaRp175\.000/.test(a.nota), a.nota.slice(0, 600));
    cek('Tanpa error halaman', !a.errs.length, a.errs.join(' | '));

    // ===== 2. Tanpa potongan kasbon → tampilan seperti sebelumnya =====
    const b = await bacaLink(rek({ potonganKasbon: 0, gajiDiterima: 350000, sisaKasbonSebelum: 0, sisaKasbonSesudah: 0 }));
    cek('Tanpa potongan: tidak ada baris TOTAL GAJI & keterangan (Gaji Diterima = Rp 350.000)', b.total === null && b.rumus === null && /Rp\s?350\.000/.test(b.diterima || ''), JSON.stringify(b));
    cek('Tanpa potongan: apresiasi tetap "Sudah termasuk dalam Gaji Diterima"', b.apr === 'Sudah termasuk dalam Gaji Diterima', b.apr);
    cek('Tanpa potongan: cetak/PDF tanpa baris Total Gaji', b.nota.length > 100 && !/TotalGaji\(sebelumpotongan\)/.test(b.nota), b.nota.slice(0, 300));

    // ===== 3. Rekap lama (hanya ongkir & potongan, tanpa tip/pekerjaan lain/apresiasi) =====
    const c = await bacaLink(rek({ totalTips: 0, tipsPerTrip: {}, pekerjaanLain: [], totalPekerjaanLain: 0, apresiasi: 0, potonganKasbon: 23250, gajiDiterima: 100000, sisaKasbonSebelum: null, sisaKasbonSesudah: null }));
    cek('Rekap lama: Total gaji = total ongkir Rp 123.250, keterangan benar', /Rp\s?123\.250/.test(c.total || '') && /= Total gaji Rp\s?123\.250 − potongan kasbon Rp\s?23\.250/.test(c.rumus || ''), JSON.stringify({ t: c.total, r: c.rumus }));

    // ===== 4. Angka tersimpan tidak cocok dengan rincian → keterangan rumus tidak ditampilkan (tidak menyesatkan) =====
    const d = await bacaLink(rek({ gajiDiterima: 170000 }));
    cek('Angka tidak cocok: Total Gaji tetap tampil, keterangan rumus disembunyikan', /Rp\s?350\.000/.test(d.total || '') && d.rumus === null && /Rp\s?170\.000/.test(d.diterima || ''), JSON.stringify({ t: d.total, r: d.rumus, dt: d.diterima }));

    // ===== 5. Pesan WA dari menu SIJEK =====
    const w = await bacaWa(rek({}));
    cek('WA: "💵 *Total gaji: Rp350.000*" sebelum potong kasbon, lalu Gaji diterima', /• Apresiasi: Rp\s?11\.250[^\n]*\n💵 \*Total gaji: Rp\s?350\.000\*\n• Potong kasbon: −Rp\s?175\.000\n\n💰 \*Gaji diterima: Rp\s?175\.000\*/.test(w), w.slice(0, 500));
    const w2 = await bacaWa(rek({ potonganKasbon: 0, gajiDiterima: 350000, sisaKasbonSebelum: 0, sisaKasbonSesudah: 0 }));
    cek('WA tanpa potongan: tidak ada baris Total gaji', /Gaji diterima: Rp\s?350\.000/.test(w2) && !/Total gaji/.test(w2), w2.slice(0, 400));
  } catch (e) { console.error(e); hasil.push(false); }
  const g = hasil.filter(x => !x).length;
  console.log(g ? `\nGAGAL: ${g} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(g ? 1 : 0);
})();
