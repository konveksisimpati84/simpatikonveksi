// Uji: Paket 2 — Panduan (❓): sambutan pertama kali, tur sorotan (Lanjut/Kembali/Lewati/Selesai), Pusat Panduan (progres, ADA FITUR BARU,
// sakelar tawaran), tawaran tur saat pertama buka menu, 💬 Tanya (cari, jawaban, ▶ Tunjukkan caranya, tidak ketemu → WA + dicatat),
// tur & tanya mengikuti menu akun (Karyawan di HP), semuanya tanpa menyimpan apa pun ke Supabase.
// Versi sebelum Paket 2: tidak ada tombol ❓ Panduan → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-panduan'); fs.mkdirSync(OUT, { recursive: true });
const iso = new Date().toISOString();
const accounts = [
  { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso },
  { id: 'u2', username: 'budi', name: 'Budi', role: 'Karyawan', _syncUpdatedAt: iso },
];
const data = { accounts, clients: [], templates: { companyName: 'Simpati Konveksi' }, salesOrders: [], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, accounts: iso } };
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const tunggu = (p, sel, ms = 4000) => p.waitForSelector(sel, { state: 'visible', timeout: ms }).then(() => true).catch(() => false);
const simpanan = (p, u) => p.evaluate((u) => { try { return (JSON.parse(localStorage.getItem('simpati_panduan_v1') || '{}') || {})[u] || {}; } catch (e) { return {}; } }, u);
const langkah = (p) => p.evaluate(() => { const t = document.querySelector('[data-panduan-tur]'); return t ? { tur: t.dataset.panduanTur, ke: +t.dataset.panduanLangkah, teks: (document.querySelector('[data-panduan-kotak]') || {}).innerText || '' } : null; });
// Jalankan tur sampai selesai; hasilkan daftar judul langkah yang tampil
const jalankanTur = async (p, maks = 12) => {
  const judul = [];
  for (let n = 0; n < maks; n++) {
    if (!(await tunggu(p, '[data-panduan-kotak]', 9000))) break;
    const l = await langkah(p); if (!l) break;
    judul.push(await p.innerText('[data-panduan-judul]'));
    await p.click('[data-panduan-lanjut]'); await p.waitForTimeout(350);
    if (!(await p.$('[data-panduan-tur]'))) break;
  }
  return judul;
};
const menu = (p, teks) => p.evaluate((t) => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(t) && e.offsetParent); if (b) b.click(); return !!b; }, teks);

(async () => {
  // 0) Uji lain: panduan dimatikan → tidak ada sambutan yang menutupi layar
  {
    const { b, p } = await buka({ data });
    await p.waitForTimeout(1800);
    cek('Tanpa opts.panduan (uji lain): sambutan tidak muncul', !(await p.$('[data-panduan-sambut]')));
    cek('Tombol ❓ Panduan ada di atas (PC)', !!(await p.$('header [data-panduan-tombol]')));
    await b.close();
  }
  // 1) PC — Super Admin
  {
    const { b, p, errs } = await buka({ data, panduan: true, viewport: { width: 1366, height: 860 } });
    const tulis = []; p.on('request', r => { if (r.url().includes('supabase.co') && r.method() !== 'GET') tulis.push(r.method() + ' ' + (r.postData() || '').slice(0, 80)); });
    cek('Sambutan muncul saat pertama kali', await tunggu(p, '[data-panduan-sambut]'));
    cek('Sambutan menyebut nama akun', /Selamat datang, Super Admin/.test(await p.innerText('[data-panduan-sambut]')));
    await p.screenshot({ path: `${OUT}/pc-1-sambutan.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-panduan-sambut-mulai]');
    cek('Mulai tur → langkah 1 dari 7 dengan sorotan', await tunggu(p, '[data-panduan-kotak]') && /langkah 1 dari 7/i.test((await langkah(p)).teks), JSON.stringify(await langkah(p)));
    await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pc-2-tur-langkah1.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-panduan-lanjut]'); await p.waitForTimeout(400);
    const l2 = await langkah(p);
    cek('Lanjut → langkah 2 (Sales Order disorot)', l2 && l2.ke === 2 && /Sales Order/.test(l2.teks), JSON.stringify(l2));
    await p.screenshot({ path: `${OUT}/pc-3-tur-langkah2.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-panduan-kembali]'); await p.waitForTimeout(400);
    cek('Kembali → langkah 1', (await langkah(p) || {}).ke === 1);
    const sisa = await jalankanTur(p);
    cek('Tur pengenalan berjalan sampai Selesai (7 langkah)', sisa.length === 7 && !(await p.$('[data-panduan-tur]')), sisa.join(' | '));
    const s1 = await simpanan(p, 'admin');
    cek('Status "selesai" & sambutan disimpan di perangkat (localStorage)', s1.sambut && s1.selesai && s1.selesai.kenal, JSON.stringify(s1));
    // 💬 Tanya
    await p.click('header [data-panduan-tombol]');
    cek('Tombol ❓ membuka Pusat Panduan tab 💬 Tanya', await tunggu(p, '[data-panduan-panel="tanya"]'));
    cek('Peta ALUR LENGKAP tampil (8 tahap)', (await p.$$('[data-tanya-alur]')).length === 8);
    await p.screenshot({ path: `${OUT}/pc-4-tanya.jpg`, type: 'jpeg', quality: 80 });
    await p.fill('[data-tanya-cari]', 'cara menagih kiriman'); await p.waitForTimeout(250);
    const cocok = await p.evaluate(() => [...document.querySelectorAll('[data-tanya-pilih]')].map(e => e.dataset.tanyaPilih));
    cek('Cari "cara menagih kiriman" → jawaban "menagih barang yang sudah dikirim" paling atas', cocok[0] === 'inv-tagih', cocok.join(','));
    await p.click('[data-tanya-pilih="inv-tagih"]'); await p.waitForTimeout(200);
    const jwb = await p.innerText('[data-tanya-jawab]');
    cek('Jawaban berisi langkah bernomor, tips, tombol Tunjukkan & Buka menu', /Siap Ditagih/.test(jwb) && /💡/.test(jwb) && !!(await p.$('[data-tanya-tunjuk]')) && !!(await p.$('[data-tanya-buka-menu="invoice"]')), jwb.slice(0, 200));
    await p.screenshot({ path: `${OUT}/pc-5-jawaban.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-tanya-suka="1"]'); await p.waitForTimeout(100);
    cek('👍 dicatat di perangkat', ((await simpanan(p, 'admin')).suka || {})['inv-tagih'] === 1);
    await p.click('[data-tanya-tunjuk]');
    cek('▶ Tunjukkan caranya → pindah ke menu Invoice & sorotan tampil', await tunggu(p, '[data-panduan-kotak]') && /Dari pertanyaan Anda/i.test((await langkah(p) || {}).teks) && /Invoice/.test(await p.innerText('header h2')), JSON.stringify(await langkah(p)));
    await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pc-6-tunjukkan.jpg`, type: 'jpeg', quality: 80 });
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    cek('Esc menutup sorotan', !(await p.$('[data-panduan-tur]')));
    cek('Tur mini dari pertanyaan tidak dihitung sebagai tur selesai', !((await simpanan(p, 'admin')).selesai || {})['tanya-inv-tagih']);
    // Tidak ketemu → WA + dicatat
    await p.click('header [data-panduan-tombol]'); await tunggu(p, '[data-tanya-cari]');
    await p.fill('[data-tanya-cari]', 'zebra terbang qwerty'); await p.waitForTimeout(250);
    cek('Pertanyaan tidak dikenal → "Belum ada jawaban" + tombol Tanya Admin (WA)', !!(await p.$('[data-tanya-kosong]')) && /api\.whatsapp\.com\/send\?text=.*zebra%20terbang/.test(await p.getAttribute('[data-tanya-wa]', 'href')));
    await p.screenshot({ path: `${OUT}/pc-7-tidak-ketemu.jpg`, type: 'jpeg', quality: 80 });
    await p.evaluate(() => { const a = document.querySelector('[data-tanya-wa]'); a.addEventListener('click', e => e.preventDefault()); a.click(); });
    cek('Pertanyaan tak terjawab dicatat di perangkat', ((await simpanan(p, 'admin')).belum || [])[0] === 'zebra terbang qwerty');
    // 🧭 Tur: progres, fitur baru, sakelar
    await p.click('[data-panduan-tab="tur"]'); await p.waitForTimeout(150);
    const jmlTur = (await p.$$('[data-panduan-daftar-tur]')).length;
    cek('Daftar tur Admin = 7, progres "1 dari 7 selesai"', jmlTur === 7 && /1 dari 7 selesai/.test(await p.innerText('[data-panduan-progres]')), jmlTur + ' / ' + await p.innerText('[data-panduan-progres]'));
    cek('Tur baru ditandai "ADA FITUR BARU" (Pengiriman & Invoice)', /ADA FITUR BARU/.test(await p.innerText('[data-panduan-daftar-tur="kirim"]')) && /ADA FITUR BARU/.test(await p.innerText('[data-panduan-daftar-tur="invoice"]')) && !/ADA FITUR BARU/.test(await p.innerText('[data-panduan-daftar-tur="so"]')));
    cek('Tur pengenalan bertanda ✓ Selesai & tombol Ulangi', /Selesai/.test(await p.innerText('[data-panduan-daftar-tur="kenal"]')) && /Ulangi/.test(await p.innerText('[data-panduan-mulai="kenal"]')));
    await p.screenshot({ path: `${OUT}/pc-8-daftar-tur.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-panduan-tutup]'); await p.waitForTimeout(200);
    // Tawaran saat pertama buka menu Sales Order
    await menu(p, 'Sales Order');
    cek('Buka Sales Order pertama kali → tawaran tur kecil', await tunggu(p, '[data-panduan-tawar="so"]', 3000));
    await p.screenshot({ path: `${OUT}/pc-9-tawaran.jpg`, type: 'jpeg', quality: 80 });
    await p.click('[data-panduan-tawar-mulai]');
    const so1 = (await tunggu(p, '[data-panduan-kotak]')) && await langkah(p);
    cek('Tur Sales Order mulai: menyorot ＋ Sales Order Baru', so1 && so1.tur === 'so' && /Buat Sales Order/.test(so1.teks), JSON.stringify(so1));
    await p.click('[data-panduan-lewati]'); await p.waitForTimeout(250);
    cek('Lewati → tur ditutup, tidak ditandai selesai', !(await p.$('[data-panduan-tur]')) && !((await simpanan(p, 'admin')).selesai || {}).so);
    await menu(p, 'Dashboard'); await p.waitForTimeout(300); await menu(p, 'Sales Order'); await p.waitForTimeout(1600);
    cek('Tawaran hanya sekali per menu', !(await p.$('[data-panduan-tawar]')));
    // Sakelar mati → menu baru tidak ditawari
    await p.click('header [data-panduan-tombol]'); await p.click('[data-panduan-tab="tur"]');
        await p.click('[data-panduan-tawar-sakelar]'); await p.click('[data-panduan-tutup]');
    await menu(p, 'Pengiriman'); await p.waitForTimeout(1700);
    cek('Sakelar "Tawarkan tur" dimatikan → Pengiriman tidak ditawari', !(await p.$('[data-panduan-tawar]')) && (await simpanan(p, 'admin')).tawarMati === true);
    // Tanya mengikuti menu yang sedang dibuka
    await p.click('header [data-panduan-tombol]'); await p.click('[data-panduan-tab="tanya"]'); await p.waitForTimeout(150);
    cek('Di menu Pengiriman: "PERTANYAAN DI MENU PENGIRIMAN"', /PERTANYAAN DI MENU PENGIRIMAN/.test(await p.innerText('[data-panduan-panel]')) && !!(await p.$('[data-tanya-pilih="kirim-buat"]')));
    cek('Admin melihat daftar pertanyaan yang belum terjawab', /zebra terbang qwerty/.test(await p.innerText('[data-tanya-belum]').catch(() => '')));
    await p.click('[data-panduan-tutup]');
    // Pusat Panduan → mulai tur Invoice dari daftar (tanpa data invoice: langkah yang tidak ada dilewati tanpa error)
    await p.click('header [data-panduan-tombol]'); await p.click('[data-panduan-tab="tur"]'); await p.click('[data-panduan-mulai="invoice"]');
    const inv = await jalankanTur(p);
    cek('Tur Invoice tanpa data: langkah yang elemennya tidak ada dilewati, tur tetap selesai', inv.length >= 2 && inv.length < 5 && !(await p.$('[data-panduan-tur]')) && ((await simpanan(p, 'admin')).selesai || {}).invoice, inv.join(' | '));
    cek('Panduan tidak menyimpan apa pun ke Supabase', tulis.length === 0, tulis.join(' | '));
    // Muat ulang → sambutan tidak muncul lagi
    await p.reload(); await p.waitForTimeout(6500);
    cek('Setelah muat ulang: sambutan tidak muncul lagi', !(await p.$('[data-panduan-sambut]')));
    cek('Tidak ada error di halaman (PC)', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  // 2) HP — Karyawan: tur & tanya hanya untuk menu miliknya
  {
    const { b, p, errs } = await buka({ data, panduan: true, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2, user: { id: 'u2', username: 'budi', name: 'Budi', role: 'Karyawan' } });
    cek('HP: sambutan muncul', await tunggu(p, '[data-panduan-sambut]'));
    await p.screenshot({ path: `${OUT}/hp-1-sambutan.jpg`, type: 'jpeg', quality: 70 });
    await p.click('[data-panduan-sambut-mulai]');
    await tunggu(p, '[data-panduan-kotak]'); await p.waitForTimeout(400);
    const l1 = await langkah(p);
    const lebar = await p.evaluate(() => { const r = document.querySelector('[data-panduan-kotak]').getBoundingClientRect(); return { l: r.left, r: r.right, w: window.innerWidth }; });
    cek('HP: langkah 1 menyorot ☰ Menu, kotak penjelasan muat di layar', /Pindah menu/.test(l1.teks) && /☰ Menu/.test(l1.teks) && lebar.l >= 0 && lebar.r <= lebar.w, JSON.stringify(lebar));
    cek('HP: sorotan tepat di tombol ☰ Menu', await p.evaluate(() => { const n = document.querySelector('[data-nav-menu-hp]').getBoundingClientRect(); const h = document.querySelector('[data-panduan-tur] > div').getBoundingClientRect(); return Math.abs(h.top - (n.top - 6)) < 2 && Math.abs(h.left - (n.left - 6)) < 2; }));
    await p.screenshot({ path: `${OUT}/hp-2-tur.jpg`, type: 'jpeg', quality: 70 });
    const jml = +(/dari (\d+)/i.exec(l1.teks) || [])[1];
    const jalan = await jalankanTur(p);
    cek('Karyawan: langkah menu yang tidak dimiliki dilewati (tanpa Sales Order/Invoice)', jml < 7 && jalan.length === jml && !jalan.some(j => /Sales Order|Invoice/.test(j)), jml + ': ' + jalan.join(' | '));
    cek('Karyawan: langkah produksi memakai nama "Pekerjaan Saya"', jalan.some(j => /Pekerjaan Saya/.test(j)), jalan.join(' | '));
    await p.click('[data-panduan-tombol]');
    cek('HP: Pusat Panduan tampil dari bawah', await tunggu(p, '[data-panduan-panel="tanya"]'));
    await p.fill('[data-tanya-cari]', 'cara membuat sales order'); await p.waitForTimeout(250);
    cek('Karyawan: pertanyaan Sales Order tidak tampil (menu tidak dimiliki)', !(await p.$('[data-tanya-pilih="so-buat"]')));
    await p.fill('[data-tanya-cari]', 'update pengerjaan'); await p.waitForTimeout(250);
    cek('Karyawan: cari "update pengerjaan" → jawaban produksi', !!(await p.$('[data-tanya-pilih="prod-update"]')));
    await p.screenshot({ path: `${OUT}/hp-3-tanya.jpg`, type: 'jpeg', quality: 70 });
    await p.click('[data-panduan-tab="tur"]'); await p.waitForTimeout(150);
    const daftarK = await p.evaluate(() => [...document.querySelectorAll('[data-panduan-daftar-tur]')].map(e => e.dataset.panduanDaftarTur));
    cek('Karyawan: daftar tur tanpa SO/Invoice/Keuangan/Dana', !daftarK.some(x => ['so', 'invoice', 'keuangan', 'dana'].includes(x)) && daftarK.includes('kenal'), daftarK.join(','));
    cek('HP: tidak ada scroll ke samping', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    cek('HP: tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close();
  }
  console.log(`\n${hasil.filter(Boolean).length}/${hasil.length} lulus`); process.exit(hasil.every(Boolean) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
