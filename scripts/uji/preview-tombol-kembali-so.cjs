// Preview: audit tombol kembali (back) — HP & komputer. Layar asli aplikasi + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tombol-kembali'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const so1 = { id: 'SO-s1', nomor: `SO-${YYMM}-0001`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Admin',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kemeja PDH', sizes: sz({ S: 5, M: 10, L: 10, XL: 5 }, 95000) }], dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)' }], templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so1], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const gulir = (p, y) => p.evaluate((y) => { window.scrollTo(0, y); const m = document.querySelector('main'); if (m) m.scrollTo(0, y); }, y);
const HP = { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 };
// judul menu di header HP (usulan)
const judulMenu = (teks) => (p) => p.evaluate(([teks, BARU]) => { const ada = document.querySelector('[data-pv-judul]'); if (ada) { ada.textContent = teks; return; } const h = document.querySelector('[data-judul-atas]'); if (!h) return; h.outerHTML = `<div style="line-height:1.15;${BARU}"><div style="font:900 15px Inter,sans-serif;color:#ef4444;letter-spacing:.03em">Simpati Konveksi</div><div data-pv-judul style="font:800 12.5px Inter,sans-serif;color:#e2e8f0">${teks}</div></div>`; }, [teks, BARU]);

(async () => {
  // 1. Proses Produksi: detail order — sekarang & usulan
  { const { b, p, errs } = await buka({ ...HP, data });
    await p.click('.app-bottom-nav button:has-text("Produksi")'); await p.waitForTimeout(800);
    await p.locator('button:visible', { hasText: 'Update Pengerjaan' }).first().click(); await p.waitForTimeout(900);
    await gulir(p, 0); await foto(p, '1-produksi-detail-atas');
    await gulir(p, 1300); await foto(p, '2-produksi-detail-digulir-lama');
    await p.evaluate((BARU) => {
      const btn = [...document.querySelectorAll('main button')].find(x => /Kembali ke Daftar Produksi/.test(x.textContent));
      const wadah = btn.parentElement; const judul = [...wadah.querySelectorAll('h2')].find(h => /Produksi:/.test(h.textContent)); if (judul) judul.style.display = 'none';
      btn.outerHTML = `<div style="position:sticky;top:-16px;z-index:20;margin:-16px -16px 12px;padding:10px 12px;background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;gap:10px;font-family:Inter,sans-serif;${BARU}">
        <span style="width:38px;height:38px;border-radius:12px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900">←</span>
        <div style="flex:1;min-width:0"><div style="font-weight:900;font-size:15px">ORD-414 · Kaos Olahraga</div><div style="font-size:11.5px;color:#64748b">Proses Produksi › Update pengerjaan</div></div>
        <span style="background:#dbeafe;color:#1e40af;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800">Jahit</span></div>`;
    }, BARU);
    await judulMenu('Proses Produksi')(p);
    await gulir(p, 1300); await foto(p, '3-produksi-detail-digulir-baru');
    if (errs.length) console.log(errs); await b.close(); }

  // 2. Detail SO: digulir — sekarang & usulan (bar menempel)
  { const { b, p } = await buka({ ...HP, data });
    await p.click('text=Menu'); await p.waitForTimeout(400); await p.locator('button:visible', { hasText: 'Sales Order' }).first().click(); await p.waitForTimeout(700);
    await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(700);
    await gulir(p, 700); await foto(p, '4-so-detail-digulir-lama');
    await p.evaluate((BARU) => {
      const btn = [...document.querySelectorAll('main button')].find(x => /Daftar SO/.test(x.textContent)); const baris = btn.parentElement.parentElement;
      baris.style.cssText = `position:sticky;top:-16px;z-index:20;margin:-16px -16px 12px;padding:10px 12px;background:#fff;border-bottom:1px solid #e2e8f0;${BARU}`;
      btn.textContent = '←'; btn.style.cssText = 'width:38px;height:38px;border-radius:12px;font-size:20px;padding:0';
      const h = baris.querySelector('h2'); if (h) h.style.fontSize = '17px';
      const tombol = baris.children[1]; if (tombol) tombol.style.display = 'none';
    }, BARU);
    await judulMenu('Sales Order')(p);
    await gulir(p, 700); await foto(p, '5-so-detail-digulir-baru');
    await b.close(); }

  // 3. Header HP: nama menu tidak terlihat → usulan nama menu di bawah logo
  { const { b, p } = await buka({ ...HP, data });
    await p.click('text=Menu'); await p.waitForTimeout(400); await p.locator('button:visible', { hasText: 'Pengiriman' }).first().click(); await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/6-header-lama.jpg`, type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 390, height: 260 } });
    await judulMenu('🚚 Pengiriman')(p); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/7-header-baru.jpg`, type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 390, height: 260 } });
    // 4. Beranda: tekan back → "tekan sekali lagi untuk keluar"
    await p.click('.app-bottom-nav button:has-text("Beranda")'); await p.waitForTimeout(800);
    await judulMenu('Beranda')(p);
    await p.evaluate((BARU) => document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;left:50%;transform:translateX(-50%);bottom:96px;z-index:999;background:#0f172a;color:#fff;border-radius:999px;padding:11px 18px;font:700 14px Inter,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.3);white-space:nowrap;${BARU}">Tekan ← sekali lagi untuk keluar</div>`), BARU);
    await foto(p, '8-beranda-keluar');
    await b.close(); }

  // 5. Form SO berisi: tekan back → tanya dulu
  { const { b, p } = await buka({ ...HP, data });
    await p.click('text=Menu'); await p.waitForTimeout(400); await p.locator('button:visible', { hasText: 'Sales Order' }).first().click(); await p.waitForTimeout(700);
    await p.locator('button:visible', { hasText: 'Sales Order Baru' }).first().click(); await p.waitForTimeout(700);
    await judulMenu('Sales Order › SO baru')(p);
    await p.evaluate((BARU) => document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;font-family:Inter,sans-serif"><div style="background:#fff;border-radius:20px 20px 0 0;padding:18px 18px 26px;width:100%;${BARU}">
      <div style="font-weight:900;font-size:17px">Isian SO belum disimpan</div><div style="font-size:14px;color:#475569;margin:6px 0 14px">Kalau keluar sekarang, isian yang sudah diketik hilang.</div>
      <div style="display:flex;gap:8px"><span style="flex:1;text-align:center;border:1px solid #cbd5e1;border-radius:12px;padding:12px;font-weight:800;color:#b91c1c">Buang & keluar</span><span style="flex:1;text-align:center;background:#2563eb;color:#fff;border-radius:12px;padding:12px;font-weight:800">Lanjut mengisi</span></div></div></div>`), BARU);
    await foto(p, '9-form-belum-disimpan');
    await b.close(); }

  // Bukti: tombol back HP sekarang menutup aplikasi
  let bukti = '';
  { const { b, p } = await buka({ ...HP, data });
    await p.click('text=Menu'); await p.waitForTimeout(400); await p.locator('button:visible', { hasText: 'Sales Order' }).first().click(); await p.waitForTimeout(700);
    await p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await p.waitForTimeout(700);
    const pj = await p.evaluate(() => history.length); await p.goBack({ timeout: 4000 }).catch(() => {}); bukti = `riwayat halaman = ${pj} → setelah back: ${p.url() === 'about:blank' ? 'aplikasi tertutup (halaman kosong)' : p.url()}`;
    await b.close(); }
  console.log('bukti:', bukti);

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: tombol kembali (back)</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.merah{background:#fef2f2;border:2px solid #ef4444;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:820px}b.j{display:block;font-size:13px;margin-bottom:4px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}.alur{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;font-size:14px}.alur span{background:#eef2ff;border:1px solid #c7d2fe;border-radius:10px;padding:7px 11px}.alur i{font-style:normal;color:#64748b}@media(max-width:760px){.hp,.dua{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>↩️ Audit tombol kembali (back) — HP & komputer</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 · data contoh · garis biru putus-putus = usulan BARU · belum dikerjakan</div>
<div class="k merah"><b>Penyebab utama (sudah saya cek):</b> aplikasi tidak mencatat “riwayat halaman”. Saat pindah menu, buka detail, atau buka popup, alamat halaman tidak berubah. Akibatnya tombol/geser <b>back di HP langsung menutup aplikasi</b>, dari layar mana pun — termasuk saat sedang mengisi form (isian bisa hilang).<br>
<span style="font-size:13px;color:#7f1d1d">Hasil uji: buka Sales Order → buka detail SO → tekan back: ${bukti}.</span></div>
<div class="k"><h2>Temuan</h2><table class="m"><tr><th>#</th><th>Masalah</th><th>Di mana</th><th>Usulan</th></tr>
<tr><td>1</td><td>Back HP menutup aplikasi</td><td>Semua menu</td><td>Back HP bekerja seperti aplikasi biasa (urutan di bawah)</td></tr>
<tr><td>2</td><td>Tombol “← Kembali” hanya di paling atas; hilang saat layar digulir</td><td>Proses Produksi (update pengerjaan), Sales Order (detail & form)</td><td>Bar kembali <b>menempel di atas</b> saat digulir, berisi nomor order/SO</td></tr>
<tr><td>3</td><td>Di HP tidak terlihat sedang di menu apa</td><td>Header HP (hanya nama perusahaan)</td><td>Nama menu tampil di bawah “Simpati Konveksi”</td></tr>
<tr><td>4</td><td>Form belum disimpan bisa hilang karena back</td><td>Form SO, Input Order, Invoice, Biaya, dll.</td><td>Back → tanya dulu “Isian belum disimpan”</td></tr>
<tr><td>5</td><td>Tombol kembali beda-beda gaya (teks biru, tombol abu, ✕)</td><td>Produksi, SO, Dana Operasional, popup</td><td>Satu gaya: tombol ← kotak di kiri atas</td></tr>
<tr><td>6</td><td>Komputer: tombol back browser / mouse juga keluar dari aplikasi</td><td>Semua menu</td><td>Ikut perbaikan #1</td></tr></table></div>
<div class="k saran"><h2 style="margin-top:0">Urutan tombol back HP (usulan)</h2>
<div class="alur"><span>Popup terbuka</span><i>→ ditutup</i> · <span>Menu ☰ terbuka</span><i>→ ditutup</i> · <span>Detail / form</span><i>→ kembali ke daftar</i> · <span>Menu lain</span><i>→ menu sebelumnya</i> · <span>Beranda</span><i>→ “tekan sekali lagi untuk keluar”</i></div>
<div style="font-size:13.5px;margin-top:8px">Komputer: tombol back browser & tombol samping mouse mengikuti urutan yang sama. Refresh tetap membuka menu terakhir.</div></div>
<div class="k"><h2>1. Proses Produksi → Update pengerjaan</h2><div class="ket">Sekarang tombol “← Kembali ke Daftar Produksi” hanya di atas. Setelah mengisi ukuran di bawah, harus menggulir jauh ke atas lagi.</div>
<div class="hp"><div><b class="j">Sekarang (atas)</b>${img('1-produksi-detail-atas')}</div><div><b class="j">Sekarang (digulir) — tombol hilang</b>${img('2-produksi-detail-digulir-lama')}</div><div><b class="j">Usulan (digulir) — bar tetap di atas</b>${img('3-produksi-detail-digulir-baru')}</div></div></div>
<div class="k"><h2>2. Sales Order → Detail SO</h2><div class="dua"><div><b class="j">Sekarang (digulir)</b>${img('4-so-detail-digulir-lama')}</div><div><b class="j">Usulan (digulir)</b>${img('5-so-detail-digulir-baru')}</div></div></div>
<div class="k"><h2>3. Header HP: nama menu terlihat</h2><div class="dua"><div><b class="j">Sekarang (di menu Pengiriman)</b>${img('6-header-lama')}</div><div><b class="j">Usulan</b>${img('7-header-baru')}</div></div></div>
<div class="k"><h2>4. Back di Beranda & di form yang belum disimpan</h2><div class="dua"><div><b class="j">Di Beranda: tidak langsung keluar</b>${img('8-beranda-keluar')}</div><div><b class="j">Di form berisi: tanya dulu</b>${img('9-form-belum-disimpan')}</div></div></div>
<div class="k"><h2>Catatan</h2><table class="m"><tr><th>Hal</th><th>Keterangan</th></tr>
<tr><td>Cakupan</td><td>Semua menu & sub-halaman (detail/form). Popup: yang sering dipakai ikut tertutup dengan back; popup lain tidak lagi menutup aplikasi (cukup tekan ✕ / Batal).</td></tr>
<tr><td>Data & biaya</td><td>Tidak mengubah data. Tidak ada pengambilan data tambahan. Kecepatan sama.</td></tr>
<tr><td>Link customer / share</td><td>Link <code>#so=…</code>, tracking, dll. tetap jalan seperti sekarang.</td></tr>
<tr><td>Risiko</td><td>Perubahan ini menyentuh semua menu, jadi akan diuji per menu (HP & komputer) dengan uji otomatis.</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-tombol-kembali.html'), html);
  console.log('selesai', OUT);
})();
