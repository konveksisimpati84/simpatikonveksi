// Uji: Proses Produksi tampilan baru.
// Daftar: ringkasan atas (Sedang dikerjakan / Deadline ≤ 7 hari / Terlambat / Antrean), pilihan ▦ Kartu / ☰ Daftar (diingat per perangkat),
// chip tahap (Cutting / Sablon / Jahit / Finishing / Antrean) dengan jumlah, filter warna dilipat, kartu bergambar desain + tahap + progres + karyawan.
// Detail: langkah tahap di atas, kotak pilih karyawan, popup "TUGASKAN KARYAWAN?" (peringatan bila karyawan sedang di order lain),
// lalu "↩ Batalkan" 5 detik. Versi lama: tidak ada semua ini → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const { DATA: DATA_ASLI } = require('./audit-produksi.cjs');
const OUT = path.join(__dirname, 'hasil', 'uji-produksi-tampilan'); fs.mkdirSync(OUT, { recursive: true });
const kaos = (w, t) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#f1f5f9"/><path d="M140 40 L110 55 L60 95 L85 135 L115 118 L115 270 L285 270 L285 118 L315 135 L340 95 L290 55 L260 40 Q200 80 140 40 Z" fill="${w}"/><text x="200" y="185" font-family="Arial" font-weight="900" font-size="30" fill="#fff" text-anchor="middle">${t}</text></svg>`).toString('base64');
const DATA = JSON.parse(JSON.stringify(DATA_ASLI));
[['#1d4ed8', 'SMA'], ['#dc2626', 'SMP'], ['#0f766e', 'PT'], ['#f59e0b', 'TK']].forEach(([w, t], i) => { DATA.orders[i].designImage1 = kaos(w, t); });
// Order ke-6: Bayu (Cutting) sudah ditugaskan di sana → saat Bayu dipilih di order 0101 muncul peringatan
const o6 = JSON.parse(JSON.stringify(DATA.orders[0])); o6.id = o6.id.replace(/0101$/, '0106'); o6.client = 'SD Contoh Ceria'; o6.type = 'Kaos Olahraga'; delete o6.designImage1;
{ const d = new Date(); d.setDate(d.getDate() + 30); o6.deadline = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
o6.progress = { cutting: { status: 'Belum', employees: ['E3'], workLogs: [] } }; DATA.orders.push(o6);
const O = DATA.orders.map(o => o.id); const [O1, O2, , , O5, O6] = O;
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => e.innerText.trim().startsWith(l) && e.offsetParent); if (b) b.click(); return !!b; }, l);
const teks = (p, sel) => p.innerText(sel).then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '');
const lokal = (p, key) => p.evaluate(async k => { try { const c = window.__simpatiDataCache; let v = c ? await c.get(k) : null; if (v == null) v = localStorage.getItem(k); return typeof v === 'string' ? JSON.parse(v || '[]') : (v || []); } catch (e) { return []; } }, key);
const terlihat = (p, sel) => p.$$eval(sel, es => es.filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length).catch(() => 0);
(async () => {
  try {
    { const { b, p, errs } = await buka({ data: DATA, viewport: { width: 1366, height: 900 } });
      await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(900);
      // Ringkasan atas
      const angka = async (k) => (await teks(p, `[data-prod-ringkas-item="${k}"]`)).match(/\d+/)?.[0];
      cek('Ringkasan: Sedang dikerjakan 5 · Deadline ≤ 7 hari 2 · Terlambat 0 · Antrean 1',
        (await angka('sedang')) === '5' && (await angka('dekat')) === '2' && (await angka('telat')) === '0' && (await angka('antrean')) === '1', await teks(p, '[data-prod-ringkas]'));
      // Kartu (bawaan)
      cek('Bawaan tampilan Kartu (6 kartu)', (await p.getAttribute('[data-prod-tampilan="kartu"]', 'aria-pressed')) === 'true' && (await terlihat(p, '[data-prod-kartu]')) === 6);
      cek('Kartu bergambar desain + "🔍 Perbesar"; order tanpa gambar: "Belum ada gambar desain"',
        (await p.$$(`[data-prod-kartu] [data-desain-buka]`)).length === 4 && /Perbesar/.test(await teks(p, `[data-prod-kartu="${O1}"]`)) && /Belum ada gambar desain/.test(await teks(p, `[data-prod-kartu="${O5}"]`)));
      const k2 = await teks(p, `[data-prod-kartu="${O2}"]`);
      cek('Kartu: status tahap, tahap ✓/●/○, "Tahap 2 dari 4", karyawan aktif', /🎨 Sablon/.test(k2) && /✓ Cutting/.test(k2) && /● Sablon\b.*30%/.test(k2) && /○ Jahit/.test(k2) && /Tahap 2 dari 4/.test(k2) && /👥 Tono \(contoh\)/.test(k2), k2);
      cek('Kartu: deadline "⏰ N hari lagi"', /⏰ 4 hari lagi/.test(await teks(p, `[data-prod-kartu="${O1}"]`)));
      cek('Kartu: 👥 dua karyawan di Cutting', /Budi \(contoh\), Sari \(contoh\)/.test(await teks(p, `[data-prod-kartu="${O1}"]`)));
      // Chip tahap
      const chip = async (k) => (await teks(p, `[data-prod-tahap="${k}"]`)).match(/(\d+)$/)?.[1];
      cek('Chip tahap dengan jumlah: Semua 6 · Cutting 2 · Sablon 1 · Jahit 1 · Finishing 1 · Antrean 1',
        (await chip('semua')) === '6' && (await chip('cutting')) === '2' && (await chip('sablon')) === '1' && (await chip('jahit')) === '1' && (await chip('finishing')) === '1' && (await chip('antrean')) === '1');
      await p.click('[data-prod-tahap="sablon"]'); await p.waitForTimeout(300);
      cek('Chip Sablon → hanya order di Sablon', (await terlihat(p, '[data-prod-kartu]')) === 1 && (await p.$(`[data-prod-kartu="${O2}"]`)) !== null);
      await p.click('[data-prod-tahap="antrean"]'); await p.waitForTimeout(300);
      cek('Chip Antrean → order belum mulai', (await terlihat(p, '[data-prod-kartu]')) === 1 && (await p.$(`[data-prod-kartu="${O5}"]`)) !== null);
      await p.click('[data-prod-tahap="semua"]'); await p.waitForTimeout(300);
      // Warna dilipat
      cek('Filter warna dilipat (muncul setelah "🎨 Warna" diketuk)', (await p.$('[data-prod-warna]')) === null && (await (async () => { await p.click('[data-prod-warna-buka]'); await p.waitForTimeout(200); return (await p.$('[data-prod-warna]')) !== null; })()));
      await p.click('[data-prod-warna] button:has-text("Mendekati Deadline")'); await p.waitForTimeout(300);
      cek('Filter warna tetap bekerja (Mendekati Deadline → 2 order)', (await terlihat(p, '[data-prod-kartu]')) === 2);
      await p.click('[data-prod-warna] button:has-text("✕ Semua")'); await p.waitForTimeout(300);
      await p.screenshot({ path: `${OUT}/pc-kartu.jpg`, type: 'jpeg', quality: 82 });
      // Daftar ke bawah
      await p.click('[data-prod-tampilan="daftar"]'); await p.waitForTimeout(400);
      cek('☰ Daftar: 6 baris dengan gambar kecil, tahap, progres, deadline, karyawan, tombol Update',
        (await terlihat(p, '[data-prod-baris]')) === 6 && (await terlihat(p, '[data-prod-baris] [data-desain-buka]')) === 4 && (await terlihat(p, '[data-prod-baris] button:has-text("Update")')) === 6);
      const b1 = await teks(p, `[data-prod-baris="${O1}"]`);
      cek('Baris daftar berisi klien, ID, Cutting 9%, deadline, karyawan', /SMA Contoh Sepanjang/.test(b1) && b1.includes(O1) && /● Cutting 9%/.test(b1) && /4 hari lagi/.test(b1) && /Budi \(contoh\)/.test(b1), b1);
      cek('Pilihan tampilan diingat di perangkat (localStorage)', (await p.evaluate(() => localStorage.getItem('simpati_prod_tampilan'))) === 'daftar');
      await p.screenshot({ path: `${OUT}/pc-daftar.jpg`, type: 'jpeg', quality: 82 });
      await p.reload(); await p.waitForTimeout(4500); await keMenu(p, 'Proses Produksi'); await p.waitForTimeout(800);
      cek('Sesudah dibuka ulang tetap ☰ Daftar', (await terlihat(p, '[data-prod-baris]')) === 6 && (await p.getAttribute('[data-prod-tampilan="daftar"]', 'aria-pressed')) === 'true');
      // Gambar di daftar bisa diperbesar
      await p.click(`[data-prod-baris="${O1}"] [data-desain-buka]`); await p.waitForTimeout(400);
      cek('Gambar kecil di daftar bisa diperbesar', (await p.$$('img')).length > 0 && /SMA Contoh Sepanjang/.test(await p.innerText('body')) && (await p.evaluate(() => !!document.querySelector('.fixed.inset-0 img'))));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      if (await p.evaluate(() => !!document.querySelector('.fixed.inset-0 img'))) { await p.mouse.click(5, 5); await p.waitForTimeout(300); }
      // Detail order
      await p.click(`[data-prod-baris="${O1}"] [data-panduan="prod-update"]`); await p.waitForTimeout(700);
      const lk = await teks(p, '[data-prod-langkah]');
      cek('Detail: langkah tahap 1–4 (Cutting 9% disetor · Sablon belum · ...) + klien, ukuran, deadline',
        (await p.$$('[data-prod-langkah-tahap]')).length === 4 && /Cutting 9% disetor/.test(lk) && /belum/.test(lk) && /SMA Contoh Sepanjang/.test(lk) && /ukuran S 10 · M 20 · L 15/.test(lk) && /4 hari lagi/.test(lk), lk);
      cek('Detail: kotak karyawan besar ("✓ Ditugaskan" / "Ketuk untuk menugaskan"), nonaktif tidak tampil',
        /Ditugaskan/.test(await teks(p, '[data-prod-karyawan="E1"]')) && /Ketuk untuk menugaskan/.test(await teks(p, '[data-prod-karyawan="E3"]')) && (await p.$('[data-prod-karyawan="E9"]')) === null);
      // Popup tugaskan
      await p.click('[data-prod-karyawan="E3"]'); await p.waitForTimeout(300);
      const pop = await teks(p, '[data-prod-konfirmasi-karyawan="tugas"]');
      cek('Popup "TUGASKAN KARYAWAN?" dengan nama besar, tahap, order, klien, barang', /TUGASKAN KARYAWAN\?/.test(pop) && /Bayu \(contoh\)/.test(pop) && /Tahap ✂️ Cutting/.test(pop) && pop.includes(O1) && /SMA Contoh Sepanjang/.test(pop) && /Kemeja HW · 45 pcs/.test(pop), pop);
      cek('Popup: siapa yang sudah mengerjakan tahap ini', /Sudah mengerjakan tahap ini: Budi \(contoh\), Sari \(contoh\)/.test(pop));
      cek('Popup: peringatan Bayu sedang di order lain', new RegExp(`Bayu juga sedang di ${O6} \\(Cutting\\)`).test(await teks(p, '[data-prod-konfirmasi-peringatan]')));
      cek('Popup: tombol "✅ Ya, tugaskan Bayu"', /Ya, tugaskan Bayu/.test(await teks(p, '[data-prod-konfirmasi-ya]')));
      await p.screenshot({ path: `${OUT}/pc-popup.jpg`, type: 'jpeg', quality: 82 });
      await p.click('[data-prod-konfirmasi-karyawan] button:has-text("Batal")'); await p.waitForTimeout(300);
      const ord = async () => (await lokal(p, 'simpati_orders_sync')).find(o => o.id === O1);
      cek('Batal → Bayu tidak ditugaskan', !(((await ord())?.progress?.cutting?.employees) || []).includes('E3') && /Ketuk untuk menugaskan/.test(await teks(p, '[data-prod-karyawan="E3"]')));
      await p.click('[data-prod-karyawan="E3"]'); await p.waitForTimeout(300);
      await p.click('[data-prod-konfirmasi-ya]'); await p.waitForTimeout(400);
      cek('Ya → Bayu ditugaskan', ((await ord())?.progress?.cutting?.employees || []).includes('E3') && /Ditugaskan/.test(await teks(p, '[data-prod-karyawan="E3"]')));
      cek('Muncul "✅ Bayu (contoh) ditugaskan ke Cutting" + "↩ Batalkan (5)"', /Bayu \(contoh\) ditugaskan ke Cutting/.test(await teks(p, '[data-prod-batal-tugas]')) && /Batalkan \([45]\)/.test(await teks(p, '[data-prod-batal-tugas]')));
      await p.screenshot({ path: `${OUT}/pc-batalkan.jpg`, type: 'jpeg', quality: 82 });
      await p.click('[data-prod-batal-tugas-tombol]'); await p.waitForTimeout(500);
      const o1 = await ord(); const c1 = o1?.progress?.cutting || {};
      cek('↩ Batalkan → kembali seperti semula (tanpa catatan "dilepas")', !(c1.employees || []).includes('E3') && !((c1.employeeLinks || {}).E3) && !((c1.removedEmployees || {}).E3) && /Ketuk untuk menugaskan/.test(await teks(p, '[data-prod-karyawan="E3"]')), JSON.stringify(c1.employees));
      // Tugaskan lagi → tombol Batalkan hilang sendiri sesudah 5 detik
      await p.click('[data-prod-karyawan="E3"]'); await p.waitForTimeout(300); await p.click('[data-prod-konfirmasi-ya]'); await p.waitForTimeout(6500);
      cek('Tombol Batalkan hilang sesudah 5 detik, Bayu tetap ditugaskan', (await p.$('[data-prod-batal-tugas]')) === null && ((await ord())?.progress?.cutting?.employees || []).includes('E3'));
      // Popup lepas tetap merah
      await p.click('[data-prod-karyawan="E1"]'); await p.waitForTimeout(300);
      cek('Lepas karyawan: popup "LEPAS KARYAWAN?"', /LEPAS KARYAWAN\?/.test(await teks(p, '[data-prod-konfirmasi-karyawan="lepas"]')) && /Ya, lepas Budi/.test(await teks(p, '[data-prod-konfirmasi-ya]')));
      await p.click('[data-prod-konfirmasi-karyawan] button:has-text("Batal")'); await p.waitForTimeout(200);
      // Pindah tahap lewat langkah
      await p.click('[data-prod-langkah-tahap="jahit"]'); await p.waitForTimeout(300);
      cek('Ketuk langkah "Jahit" → kotak karyawan Jahit', /Karyawan yang mengerjakan Jahit/.test(await teks(p, '[data-prod-pilih-karyawan]')) && (await p.$('[data-prod-karyawan="E4"]')) !== null);
      cek('Tidak ada error (komputer)', errs.length === 0, errs.join(' | '));
      await b.close(); }
    // HP: daftar ringkas & kartu
    { const { b, p, errs } = await buka({ data: DATA, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
      if (!(await keMenu(p, 'Proses Produksi'))) { await p.click('[data-nav-menu-hp]').catch(() => {}); await p.waitForTimeout(300); await keMenu(p, 'Proses Produksi'); }
      await p.waitForTimeout(800);
      cek('HP: 6 kartu tampil (bawaan) dengan tombol Update Pengerjaan', (await terlihat(p, '[data-prod-kartu]')) === 6 && (await terlihat(p, '[data-prod-kartu] button:has-text("Update Pengerjaan")')) === 6);
      await p.screenshot({ path: `${OUT}/hp-kartu.jpg`, type: 'jpeg', quality: 82 });
      await p.click('[data-prod-tampilan="daftar"]'); await p.waitForTimeout(300);
      const lebar = await p.evaluate(() => document.documentElement.scrollWidth);
      cek('HP: ☰ Daftar ringkas (6 baris, tidak melebar ke samping)', (await terlihat(p, '[data-prod-baris-hp]')) === 6 && (await terlihat(p, '[data-prod-baris]')) === 0 && lebar <= 392, String(lebar));
      const h4 = await teks(p, `[data-prod-baris-hp="${DATA.orders[3].id}"]`);
      cek('HP: baris berisi klien, ⏰ hari, nomor pendek, tahap aktif, %', /TK Contoh Ceria/.test(h4) && /⏰ 2 hr/.test(h4) && /0104 · Kaos Anak · 40 pcs/.test(h4) && /Finishing/.test(h4) && /91%/.test(h4), h4);
      await p.screenshot({ path: `${OUT}/hp-daftar.jpg`, type: 'jpeg', quality: 82 });
      await p.click(`[data-prod-baris-hp="${O1}"]`); await p.waitForTimeout(600);
      cek('HP: ketuk baris → detail order', (await p.$('[data-prod-langkah]')) !== null);
      await p.screenshot({ path: `${OUT}/hp-detail.jpg`, type: 'jpeg', quality: 82, fullPage: true });
      cek('Tidak ada error (HP)', errs.length === 0, errs.join(' | '));
      await b.close(); }
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
