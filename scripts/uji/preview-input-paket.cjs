// Preview langkah input Paket di Sales Order (tampilan HP, aplikasi asli + bagian baru ditempel).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-input-paket'); fs.mkdirSync(OUT, { recursive: true });
const LANGKAH = {
  '1-pilih-jenis': `
    <div style="SC"><b style="font-size:15px">Rincian Pesanan</b>
      <div style="border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px">👕 <b>Kaos Olahraga</b> · 120 pcs<br><span style="color:#6b7280;font-size:12px">S 20 · M 40 · L 40 · XL 20 · Rp 65.000/pcs</span></div>
      <div style="font-size:13px;font-weight:700;margin:14px 0 6px">＋ Tambah barang:</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;BARU">TAG
        <div style="border:2px solid #d1d5db;border-radius:12px;padding:12px;text-align:center"><div style="font-size:26px">👕</div><b>Satuan</b><div style="font-size:11.5px;color:#6b7280">1 jenis barang<br>mis. Kaos 120 pcs</div></div>
        <div style="border:2px solid #7c3aed;background:#faf5ff;border-radius:12px;padding:12px;text-align:center"><div style="font-size:26px">📦</div><b style="color:#5b21b6">Paket</b><div style="font-size:11.5px;color:#6b7280">beberapa barang dijual per set<br>mis. Kemeja + Celana</div></div>
      </div></div>`,
  '2-judul-paket': `
    <div style="SC;BARU;border:2px solid #a78bfa;background:#faf5ff">TAG<b style="font-size:15px;color:#5b21b6">📦 Paket baru</b>
      <div style="LBL;margin-top:10px">Judul paket <span style="font-weight:400;color:#6b7280">(tulis bebas)</span></div>
      <div style="INP;border:2px solid #2563eb;font-weight:700">Setelan PDH Guru<span style="color:#2563eb">|</span></div>
      <div style="font-size:12px;color:#6b7280;margin:6px 0 4px">Pernah dipakai (ketuk untuk pakai lagi):</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px"><span style="CX">Setelan PDH Guru</span><span style="CX">Paket Toga Wisuda</span><span style="CX">Setelan Batik Guru</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
        <div><div style="LBL">Sebutan</div><div style="INP;font-weight:700">Setel ▾</div></div>
        <div><div style="LBL">Jumlah</div><div style="INP;font-weight:700">40 setel</div></div></div>
      <div style="background:#fff;border:1px dashed #c4b5fd;border-radius:10px;padding:8px 10px;margin-top:12px;font-size:12px;color:#4b5563">💡 Judul boleh dikosongkan dulu. Bila tidak ditulis, otomatis jadi <b>"Kemeja PDH + Celana Bahan"</b> (dari isi paket) dan tetap bisa diubah.</div>
      <div style="margin-top:12px;text-align:right"><span style="BP">Lanjut: isi paket →</span></div></div>`,
  '3-isi-paket': `
    <div style="SC;border:2px solid #a78bfa;background:#faf5ff;padding:12px"><div style="display:flex;justify-content:space-between"><b style="color:#5b21b6">📦 Setelan PDH Guru</b><span style="font-size:13px"><b>40</b> setel</span></div>
      ISI1 ISI2
      <div style="BARU;margin-top:12px;padding:10px;border-radius:10px;text-align:center;background:#fff;border:1px dashed #a78bfa;color:#5b21b6;font-weight:700">TAG＋ Tambah isi lagi <div style="font-weight:400;font-size:11.5px;color:#6b7280">mis. dasi, topi, selempang</div></div></div>`,
  '4-harga-simpan': `
    <div style="SC;border:2px solid #a78bfa;background:#faf5ff;padding:12px"><b style="color:#5b21b6">📦 Setelan PDH Guru</b> · 40 setel
      <div style="font-size:12.5px;color:#4b5563;margin-top:4px">① Kemeja PDH 40 pcs · ② Celana Bahan 40 pcs</div>
      <div style="background:#fff;border-radius:10px;border:1px solid #ddd6fe;padding:10px 12px;margin-top:10px;font-size:13.5px;BARU">TAG
        <div style="display:flex;justify-content:space-between"><span>Kemeja PDH</span><span>Rp 175.000</span></div>
        <div style="display:flex;justify-content:space-between"><span>Celana Bahan</span><span>Rp 110.000</span></div>
        <div style="display:flex;justify-content:space-between;border-top:1px solid #e5e7eb;margin-top:6px;padding-top:6px"><b>Harga per setel</b><b>Rp 285.000</b></div>
        <div style="font-size:11.5px;color:#6b7280">otomatis = jumlah harga isi · <span style="color:#2563eb;font-weight:700">✏️ ubah manual</span> (mis. dibulatkan / diskon)</div>
        <div style="display:flex;justify-content:space-between;margin-top:8px"><span>Total 40 setel</span><b>Rp 11.400.000</b></div></div>
      <div style="font-size:12px;color:#4b5563;margin-top:10px">Di Surat Jalan &amp; Invoice tertulis:<br><b>Setelan PDH Guru — 38 setel × Rp 285.000</b></div></div>
    <div style="SC"><div style="display:flex;justify-content:space-between;font-size:14px"><span>Total SO</span><b>Rp 19.200.000</b></div><div style="display:flex;justify-content:space-between;font-size:13px;color:#6b7280"><span>DP</span><span>Rp 3.000.000</span></div>
      <div style="margin-top:10px"><span style="BP;display:block;text-align:center">Simpan Sales Order</span></div></div>`,
};
const isi = (no, nama, ukuran, harga) => `<div style="background:#fff;border:1px solid #ddd6fe;border-radius:10px;padding:10px 12px;margin-top:10px">
  <div style="display:flex;justify-content:space-between;font-size:12px;color:#6b7280"><span>Isi ${no}</span><span style="color:#047857;font-weight:700">${Object.values(ukuran).reduce((a, b) => a + b, 0)}/40 ✓</span></div>
  <div style="LBL;margin-top:4px">Jenis barang</div><div style="INP;font-weight:700">${nama}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><div><div style="LBL">Per setel</div><div style="INP">1</div></div><div><div style="LBL">Harga / pcs</div><div style="INP">${harga}</div></div></div>
  <div style="LBL;margin-top:8px">Ukuran &amp; jumlah</div><div style="display:flex;gap:5px">${Object.entries(ukuran).map(([k, v]) => `<div style="flex:1;text-align:center;font-size:11px;font-weight:700">${k}<div style="INP;min-height:0;padding:5px 0;font-size:13px">${v}</div></div>`).join('')}</div></div>`;
LANGKAH['3-isi-paket'] = LANGKAH['3-isi-paket'].replace('ISI1', isi(1, 'Kemeja PDH lengan panjang', { S: 6, M: 12, L: 14, XL: 6, XXL: 2 }, 'Rp 175.000')).replace('ISI2', isi(2, 'Celana Bahan', { '28': 4, '30': 10, '32': 14, '34': 8, '36': 4 }, 'Rp 110.000'));
(async () => {
  for (const [nama, html] of Object.entries(LANGKAH)) {
    const { b, p } = await buka({ viewport: { width: 390, height: 1000 }, dpr: 2, mobile: true }); await p.addScriptTag({ content: HELP });
    await p.evaluate(([nama, html]) => { const s = __st; const judul = { '1-pilih-jenis': 'Langkah 1 · Pilih jenis', '2-judul-paket': 'Langkah 2 · Judul paket', '3-isi-paket': 'Langkah 3 · Isi paket', '4-harga-simpan': 'Langkah 4 · Harga & simpan' }[nama];
      const t = html.replace(/SC/g, s.card + ';padding:14px;margin-bottom:12px').replace(/BARU/g, s.baru).replace(/TAG/g, s.tag).replace(/LBL/g, s.lbl).replace(/INP/g, s.inp).replace(/CX/g, s.chipX + ';font-size:12px;padding:4px 10px').replace(/BP/g, s.btnP);
      document.querySelector('main').children[0].innerHTML = `<div style="font-family:Inter,sans-serif"><div style="font-size:12px;color:#2563eb;font-weight:700">SALES ORDER BARU · SO-2612-0001</div><h2 style="font-size:21px;font-weight:800;margin:2px 0 12px">${judul}</h2>${t}</div>`;
      document.querySelector('main').scrollTop = 0; }, [nama, html]);
    await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.png` }); await b.close();
  }
  console.log('selesai');
})();
