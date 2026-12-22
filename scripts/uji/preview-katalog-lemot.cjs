// Preview AUDIT (20 Des): katalog customer di HP — bagian "Zoom & Periksa" terpotong & katalog lebih lambat.
// Kode aplikasi TIDAK diubah: tampilan "sesudah" hanya tiruan CSS di gambar. Hasil: scripts/uji/hasil/preview-katalog-lemot/
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'preview-katalog-lemot'); fs.mkdirSync(OUT, { recursive: true });
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 };
const JUDUL = ['Model depan', 'Model belakang', 'Detail / zoom', 'Foto lain', 'Foto lain', 'Foto lain'];
const pita = (p, teks, warna) => p.evaluate(([t, w]) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = `position:fixed;left:10px;right:10px;top:10px;z-index:99999;background:${w};color:#fff;font:800 14px/1.35 system-ui,Arial;padding:9px 12px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.25);text-align:center`; document.body.appendChild(d); }, [teks, warna]);
(async () => {
  const c = await siapkanContoh();
  const kat = JSON.parse(JSON.stringify(c.katalog));
  // Produk pertama di kategori pertama diberi 6 foto (seperti katalog asli dengan banyak foto)
  const p0 = kat.produk.find(p => p.tampil && p.foto.length && p.kat === kat.kategori[0].id);
  const dasar = p0.foto[0];
  p0.foto = JUDUL.map((j, i) => ({ ...(kat.produk[i % kat.produk.length].foto[0] || dasar), judul: j, titik: i ? [] : dasar.titik }));
  const DATA = { katalog: kat, templates: { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)', companyAddress: 'Alamat contoh', companyLogoMini: '' } };
  for (const [nama, perbaiki] of [['1-hp-zoom-terpotong-sekarang', false], ['2-hp-zoom-sesudah-diperbaiki', true]]) {
    const r = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, ...HP }); const p = r.p;
    await p.evaluate((i) => document.querySelectorAll('[data-katalog-item]')[0] && document.querySelector(`[data-katalog-item="${i}"]`)?.click(), p0.id);
    await p.waitForTimeout(700);
    if (perbaiki) await p.addStyleTag({ content: '.ktg .detail{grid-template-columns:minmax(0,1fr)!important}' });
    await p.waitForTimeout(500);
    const ukur = await p.evaluate(() => ({ layar: innerWidth, kolom: Math.round(parseFloat(getComputedStyle(document.querySelector('.detail')).gridTemplateColumns)), muat: Math.round(document.querySelector('.detail').getBoundingClientRect().width) }));
    await p.evaluate(() => { const e = document.querySelector('[data-katalog-lihat]'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 150); });
    await p.waitForTimeout(500);
    if (perbaiki) await pita(p, `SESUDAH: lebar ${ukur.kolom} px = pas di layar · deretan foto kecil digeser ke samping`, '#16a34a');
    else await pita(p, `SEKARANG: 6 foto kecil membuat kotak zoom ${ukur.kolom} px, padahal muat ${ukur.muat} px → kanan terpotong`, '#dc2626');
    await p.screenshot({ path: path.join(OUT, nama + '.png') });
    console.log(nama, JSON.stringify(ukur));
    await r.b.close();
  }
  // Ringkasan hasil ukur kecepatan (angka dari uji: HP kelas menengah, prosesor diperlambat 6×)
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const bar = (label, dtk, warna, catatan) => `<div style="margin:14px 0"><div style="display:flex;justify-content:space-between;font:700 14px system-ui"><span>${label}</span><b>${dtk.toLocaleString('id-ID')} detik</b></div><div style="height:22px;background:#f1f5f9;border-radius:99px;margin-top:6px;overflow:hidden"><div style="height:100%;width:${Math.min(100, dtk / 9 * 100)}%;background:${warna};border-radius:99px"></div></div><div style="font:500 12.5px/1.4 system-ui;color:#64748b;margin-top:4px">${catatan}</div></div>`;
  await p.setContent(`<body style="margin:0;background:#f6f4f0;font-family:system-ui"><div style="padding:18px">
    <div style="font:900 20px system-ui;color:#10264A">⏱ Katalog customer tampil dalam…</div>
    <div style="font:500 13px/1.5 system-ui;color:#475569;margin-top:4px">Diukur di uji: HP kelas menengah, katalog dibuka lagi sesudah berpindah / muat ulang halaman.</div>
    <div style="background:#fff;border-radius:18px;padding:6px 16px;margin-top:12px;border:1px solid #e5e7eb">
      ${bar('Versi 20-2 (sebelum Tombol kembali)', 1.6, '#64748b', 'Kebetulan permintaan data sudah selesai sebelum pindah halaman.')}
      ${bar('SEKARANG (20-3 s/d 20-5)', 8.4, '#dc2626', 'Permintaan data terputus saat pindah halaman → dikira server bermasalah → "rem darurat" 30 detik → logo/nama usaha dicoba 3× (1+2+4 dtk). Katalog ikut menunggu.')}
      ${bar('SESUDAH diperbaiki (usulan)', 1.5, '#16a34a', 'Putus karena pindah halaman tidak dihitung server bermasalah. Katalog tampil duluan, logo/nama menyusul.')}
    </div>
    <div style="background:#fff7ed;border:1px dashed #f59e0b;border-radius:14px;padding:10px 12px;margin-top:12px;font:600 13px/1.5 system-ui;color:#92400e">Tidak menambah biaya Supabase — justru tidak ada percobaan ulang yang sia-sia.</div>
  </div></body>`);
  await p.screenshot({ path: path.join(OUT, '3-kecepatan-katalog.png'), fullPage: true });
  await b.close();
  console.log('selesai', OUT);
})();
