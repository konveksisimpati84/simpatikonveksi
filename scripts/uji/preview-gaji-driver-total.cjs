// Preview (21 Des): link Rekap Gaji Driver — tampilkan TOTAL GAJI sebelum potongan kasbon.
// Halaman link asli (index.html) dibuka dengan data contoh (angka sama dengan foto pemilik, nama contoh).
// "Sesudah" = usulan, disisipkan ke halaman yang sama (belum ada di kode aplikasi). Hasil: scripts/uji/hasil/preview-gaji-driver-total/
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'preview-gaji-driver-total'); fs.mkdirSync(OUT, { recursive: true });
const HP = { mobile: true, viewport: { width: 400, height: 860 }, dpr: 2, tamu: true };
const REKAP = {
  id: 'DRG-CONTOH-01', driverId: 'D1', driverName: 'Budi (contoh)', tanggalRekap: '2026-12-20', periodeDari: '2026-12-08', periodeSampai: '2026-12-20',
  tripIds: ['T1', 'T2'], jumlahTrip: 2, totalOngkir: 123250, totalTips: 35500, tipsPerTrip: { T1: 20000, T2: 15500 },
  pekerjaanLain: [{ id: 'K1', tanggal: '2026-12-18', uraian: 'Driver', nominal: 90000 }, { id: 'K2', tanggal: '2026-12-12', uraian: 'Driver', nominal: 90000 }], totalPekerjaanLain: 180000,
  apresiasi: 11250, potonganKasbon: 175000, gajiDiterima: 175000, sisaKasbonSebelum: 1405000, sisaKasbonSesudah: 1230000,
  payments: [], createdAt: '2026-12-20T09:00:00.000Z',
};
const DATA = {
  driverRekapGaji: [REKAP],
  driverTransactions: [
    { id: 'T1', date: '2026-12-10', driverId: 'D1', tarifId: 'TR1', ongkir: 61625, note: '-' },
    { id: 'T2', date: '2026-12-17', driverId: 'D1', tarifId: 'TR1', ongkir: 61625, note: '-' },
  ],
  driverTarifs: [{ id: 'TR1', dari: 'Konveksi', ke: 'Pelanggan (contoh)', ongkir: 61625 }],
  drivers: [{ id: 'D1', name: 'Budi (contoh)', vehicle: 'Motor', plateNumber: 'B 0000 XX' }],
  driverKasbon: [{ id: 'KB1', driverId: 'D1', jumlah: 1500000, sudahDipotong: 270000 }],
  templates: { companyName: 'SIMPATI KONVEKSI' },
};
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');

// Usulan: (1) baris TOTAL GAJI sebelum potongan di kotak rincian, (2) keterangan di bawah GAJI DITERIMA, (3) apresiasi "sudah termasuk Total Gaji"
const USULAN = ({ bruto, pot }) => {
  const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const merah = 'outline:3px dashed #dc2626;outline-offset:3px;border-radius:8px';
  const uang = document.querySelector('[data-rg-uang]');
  const barisPot = [...uang.children].find(d => /Potongan kasbon/.test(d.innerText));
  const tot = document.createElement('div');
  tot.setAttribute('style', 'display:flex;justify-content:space-between;align-items:center;border-top:1px dashed #94a3b8;margin-top:6px;padding:8px 6px 6px;background:#f8fafc;' + merah);
  tot.innerHTML = `<span style="font-weight:900;color:#0f172a">TOTAL GAJI<br><small style="font-weight:600;color:#64748b">sebelum potongan</small></span><b style="font-size:20px;color:#0f172a">${rp(bruto)}</b>`;
  uang.insertBefore(tot, barisPot);
  barisPot.style.marginTop = '6px';
  barisPot.querySelector('span').innerText = '💳 Potongan kasbon (cicilan)';
  const dit = document.querySelector('[data-rg-diterima]');
  dit.style.flexWrap = 'wrap';
  const ket = document.createElement('div');
  ket.setAttribute('style', 'flex-basis:100%;font-size:12.5px;font-weight:600;color:#166534;margin-top:2px;' + merah);
  ket.innerHTML = `= Total gaji ${rp(bruto)} − potongan kasbon ${rp(pot)}`;
  dit.appendChild(ket);
  const note = document.querySelector('.aprNote'); if (note) { note.innerText = 'Sudah termasuk dalam Total Gaji'; note.setAttribute('style', merah + ';display:inline-block;padding:0 4px'); note.parentElement.style.textAlign = 'center'; }
};

(async () => {
  const errs = [];
  const bruto = REKAP.totalOngkir + REKAP.totalPekerjaanLain + REKAP.totalTips + REKAP.apresiasi;
  for (const [nama, ubah] of [['1-sekarang', false], ['2-usulan', true]]) {
    const r = await buka({ data: DATA, hash: '#driver-rekap-gaji=' + REKAP.id, ...HP, tunggu: 5000 }); const p = r.p;
    if (ubah) await p.evaluate(USULAN, { bruto, pot: REKAP.potonganKasbon });
    await p.evaluate(() => { const el = document.querySelector('[data-rg-apresiasi]') || document.querySelector('[data-rg-uang]'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 12); });
    await p.waitForTimeout(400);
    const a = await p.evaluate(() => { const t = document.querySelector('[data-rg-apresiasi]').getBoundingClientRect(); const k = document.querySelector('[data-rg-kasbon]').getBoundingClientRect(); return { y: t.top + window.scrollY - 12, h: k.bottom - t.top + 24 }; });
    await p.screenshot({ path: path.join(OUT, nama + '.png'), clip: { x: 0, y: a.y, width: 400, height: a.h }, fullPage: true });
    errs.push(...r.errs); await r.b.close();
  }
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  fs.writeFileSync(path.join(OUT, 'preview.html'), `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Preview total gaji driver</title><style>
body{margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#f1f5f9;color:#0f172a}.w{max-width:900px;margin:0 auto;padding:20px 14px}
h1{font-size:21px;margin:0 0 4px}.sub{color:#475569;margin:0 0 12px;font-size:14px}.pita{background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:8px 12px;font-size:13.5px;margin-bottom:14px}
.g{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}.k{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px}.k h2{font-size:15px;margin:0 0 8px}.k img{width:100%;border-radius:10px;border:1px solid #e2e8f0}
.c{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px 16px;margin-top:16px;font-size:14px}.c h3{margin:0 0 6px;font-size:15px}ol,ul{margin:4px 0 0;padding-left:20px}li{margin:3px 0}
.wa{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;background:#dcfce7;border-radius:10px;padding:10px 12px;white-space:pre-wrap}.n{color:#dc2626;font-weight:700}
</style></head><body><div class="w">
<h1>💰 Link Gaji Driver — tampilkan Total Gaji sebelum potongan</h1>
<p class="sub">Contoh memakai angka dari foto (nama contoh). Total gaji = 123.250 + 180.000 + 35.500 + 11.250 = <b>${rp(bruto)}</b>; dipotong kasbon ${rp(REKAP.potonganKasbon)} → diterima ${rp(REKAP.gajiDiterima)}.</p>
<div class="pita">🔎 <b>PREVIEW</b> — belum ada yang diubah. Garis merah putus-putus = bagian baru.</div>
<div class="g"><div class="k"><h2>Sekarang</h2><img src="${img('1-sekarang.png')}"></div><div class="k"><h2>Usulan</h2><img src="${img('2-usulan.png')}"></div></div>
<div class="c"><h3>Yang akan diubah</h3><ol>
<li><b>Baris TOTAL GAJI (sebelum potongan)</b> di kotak rincian, tepat sebelum potongan kasbon — driver langsung melihat pendapatan sebenarnya ${rp(bruto)}.</li>
<li>Di bawah <b>GAJI DITERIMA</b>: keterangan kecil "= Total gaji ${rp(bruto)} − potongan kasbon ${rp(REKAP.potonganKasbon)}".</li>
<li>Kotak apresiasi: "Sudah termasuk dalam <b>Total Gaji</b>".</li>
<li>Sama juga di <b>Cetak / Simpan PDF</b> (struk) dan <b>pesan WA</b>:</li></ol>
<div class="wa">• Total ongkir: Rp123.250
• Pekerjaan lain: Rp180.000
• Tip: Rp35.500
• Apresiasi: Rp11.250
<span class="n">💵 *Total gaji: Rp350.000*</span>
• Potong kasbon: −Rp175.000

💰 *Gaji diterima: Rp175.000*</div>
<ul style="margin-top:8px"><li>Hanya muncul bila ada potongan kasbon (tanpa potongan, Total Gaji = Gaji Diterima, tidak perlu baris tambahan).</li>
<li>Angka dihitung dari rekap yang sudah tersimpan (rumus sama dengan Laporan Keuangan); tidak ada data baru, tidak menambah kuota Supabase. Rekap lama ikut tampil benar.</li>
<li>Slip gaji karyawan konveksi (bukan driver) tidak diubah.</li></ul></div>
</div></body></html>`);
  console.log('selesai', OUT, errs.length ? errs : 'tanpa error');
})();
