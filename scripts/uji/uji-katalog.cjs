// Uji: menu "Katalog" (admin) + halaman katalog untuk customer (/katalog & link pribadi /katalog/<marketing>) + Unduh QR.
// Gagal di v2026.12.20-1 (belum ada katalog: /katalog membuka halaman login), lulus mulai versi Katalog.
// Semua data & foto = contoh; Supabase & Storage tiruan (scripts/uji/app.cjs), tidak menyentuh database asli.
const buka = require('./app.cjs');
const { siapkanContoh } = require('./katalog-contoh.cjs');
const { chromium } = require('playwright');
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const tangkapBuka = () => { window.__dibuka = []; window.open = (u) => { window.__dibuka.push(String(u)); return {}; }; };
const HP = { mobile: true, viewport: { width: 390, height: 844 } };
const keKatalog = (p) => p.evaluate(() => { const m = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Katalog'); if (!m) return false; m.click(); return true; });
const katalogTerakhir = (rek) => { const t = rek.tulis.filter(x => x.id === 'katalog'); return t.length ? t[t.length - 1].data : null; };

(async () => {
  const c = await siapkanContoh();
  const TPL = { companyName: 'SIMPATI KONVEKSI', companyContact: 'Telp: 0812-0000-0000 (contoh)' };
  const DATA = { katalog: c.katalog, employees: c.employees, templates: TPL, orders: [], invoices: [{ id: 'INV-1', client: 'Klien Rahasia Contoh', total: 999 }] };

  // ===== 1. Halaman customer /katalog (HP) =====
  { const { b, p, errs, rek } = await buka({ tamu: true, path: '/katalog', data: DATA, storage: c.storage, init: tangkapBuka, ...HP });
    const ada = await p.locator('[data-katalog-publik]').count();
    cek('/katalog membuka halaman katalog (tanpa login)', ada === 1, 'halaman katalog tidak ada (mungkin halaman login)');
    if (!ada) { await b.close(); const g = hasil.filter(x => !x).length; console.log(`\nGAGAL: ${g} dari ${hasil.length} cek`); process.exit(1); }
    const teks = await p.evaluate(() => document.body.innerText);
    const chips = await p.$$eval('[data-katalog-kat]', es => es.map(e => e.getAttribute('data-katalog-kat')));
    cek('Kategori yang tampil hanya yang punya produk tampil (jas, pdh, seragam, kaos)', JSON.stringify(chips) === JSON.stringify(['jas', 'pdh', 'seragam', 'kaos']), JSON.stringify(chips));
    cek('Produk disembunyikan & produk tanpa foto tidak tampil', !teks.includes('Produk Rahasia Contoh') && !teks.includes('Rompi Tanpa Foto Contoh'), 'masih tampil');
    cek('Tidak ada harga (Rp) di halaman customer', !/Rp\s?\d/.test(teks), 'ada teks Rp');
    const tim = await p.$$eval('[data-katalog-mk]', es => es.map(e => e.getAttribute('data-katalog-mk')));
    cek('Tim marketing: hanya yang Tampil & punya WA (rina, dimas, sari)', JSON.stringify(tim) === JSON.stringify(['rina', 'dimas', 'sari']), JSON.stringify(tim));
    const baca = [...new Set(rek.baca)];
    cek('Customer hanya mengunduh data katalog & nama/logo usaha (bukan order/karyawan/invoice)', baca.every(k => ['katalog', 'templates'].includes(k)) && baca.includes('katalog'), JSON.stringify(baca));
    cek('Data karyawan (gaji/komisi) tidak ada di halaman', !/3\.?000\.?000|komisi|gajiPokok/i.test(teks) && !teks.includes('Andi'), 'ada data karyawan');
    cek('Produk aktif pertama = tengah kategori Jas (Almamater Maroon)', (await p.textContent('[data-katalog-nama-aktif]')).trim() === 'Almamater Maroon', await p.textContent('[data-katalog-nama-aktif]'));
    await p.click('[data-katalog-panggung] .navbtn.kanan'); await p.waitForTimeout(300);
    cek('Tombol › menggeser ke model berikutnya', (await p.textContent('[data-katalog-nama-aktif]')).trim() === 'Almamater Hijau', await p.textContent('[data-katalog-nama-aktif]'));
    await p.click('[data-katalog-kat="pdh"]'); await p.waitForTimeout(300);
    const rak = await p.$$eval('[data-katalog-kartu]', es => es.map(e => e.getAttribute('data-katalog-kartu')));
    cek('Pilih kategori Kemeja PDH → rak berisi 3 PDH', JSON.stringify(rak) === JSON.stringify(['KP-pdh1', 'KP-pdh2', 'KP-pdh3']), JSON.stringify(rak));
    const nDetail = await p.locator('[data-katalog-detail]').count();
    cek('Daftar "Detail desain" = jumlah titik produk aktif (PDH Hitam: 2)', nDetail === 2, 'jumlah ' + nDetail);
    await p.evaluate(() => document.querySelector('[data-katalog-lihat]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    const z0 = Number(await p.getAttribute('[data-katalog-lihat]', 'data-zoom'));
    await p.click('[data-katalog-titik="0"]'); await p.waitForTimeout(800);
    const z1 = Number(await p.getAttribute('[data-katalog-lihat]', 'data-zoom'));
    const besar = await p.$$eval('[data-katalog-besar]', es => es.map(e => e.getAttribute('src')));
    cek('Ketuk titik detail → foto di-zoom (2,8×)', z0 === 1 && z1 > 2.5, `${z0} → ${z1}`);
    cek('Foto besar baru diunduh saat di-zoom', besar.length === 1 && /-b\.jpg$/.test(besar[0]), JSON.stringify(besar));
    { const r = await p.locator('[data-katalog-lihat]').boundingBox(); await p.touchscreen.tap(r.x + 60, r.y + 60); await p.waitForTimeout(120); await p.touchscreen.tap(r.x + 60, r.y + 60); await p.waitForTimeout(600); }
    cek('Ketuk 2× → kembali normal (1×)', Number(await p.getAttribute('[data-katalog-lihat]', 'data-zoom')) === 1, await p.getAttribute('[data-katalog-lihat]', 'data-zoom'));
    await p.click('[data-katalog-tanya-kartu="KP-pdh2"]'); await p.waitForTimeout(400);
    const pilihan = await p.$$eval('[data-katalog-pilih-mk]', es => es.map(e => e.getAttribute('data-katalog-pilih-mk')));
    cek('Tanya → muncul pilihan 3 marketing', JSON.stringify(pilihan) === JSON.stringify(['rina', 'dimas', 'sari']), JSON.stringify(pilihan));
    await p.click('[data-katalog-pilih-mk="dimas"]'); await p.waitForTimeout(200);
    const wa = await p.evaluate(() => window.__dibuka.slice(-1)[0] || '');
    const pesan = decodeURIComponent((wa.split('text=')[1] || '').replace(/\+/g, ' '));
    cek('Pilih Dimas → WhatsApp Dimas terbuka (nomor Dimas)', wa.startsWith('https://api.whatsapp.com/send?phone=6281200000002&'), wa);
    cek('Pesan WA otomatis berisi nama produk & kategori', pesan.includes('Halo Kak Dimas') && pesan.includes('*PDH Hitam* (Kemeja PDH)') && !/Rp/.test(pesan), pesan);
    cek('Halaman tidak melebar ke samping di HP', (await p.evaluate(() => document.documentElement.scrollWidth)) <= 392, String(await p.evaluate(() => document.documentElement.scrollWidth)));
    cek('Halaman customer: tanpa error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 2. Link pribadi marketing /katalog/rina =====
  { const { b, p, errs } = await buka({ tamu: true, path: '/katalog/rina', data: DATA, storage: c.storage, init: tangkapBuka, ...HP });
    const bar = await p.locator('[data-katalog-dilayani]').innerText().catch(() => '');
    cek('Link pribadi: tampil "Anda dilayani oleh Rina"', bar.includes('Anda dilayani oleh') && bar.includes('Rina'), bar);
    const tim = await p.$$eval('[data-katalog-mk]', es => es.map(e => e.getAttribute('data-katalog-mk')));
    cek('Link pribadi: hanya Rina yang tampil', JSON.stringify(tim) === JSON.stringify(['rina']), JSON.stringify(tim));
    await p.click('[data-katalog-tanya-panggung]'); await p.waitForTimeout(300);
    const wa = await p.evaluate(() => window.__dibuka.slice(-1)[0] || '');
    const sheet = await p.locator('[data-katalog-sheet]').count();
    cek('Link pribadi: Tanya langsung membuka WA Rina (tanpa memilih)', sheet === 0 && wa.startsWith('https://api.whatsapp.com/send?phone=6281200000001&') && decodeURIComponent(wa).includes('Almamater Maroon'), wa);
    cek('Link pribadi: tanpa error', errs.length === 0, errs.join(' | '));
    await b.close(); }
  { const { b, p } = await buka({ tamu: true, path: '/katalog/bayu', data: DATA, storage: c.storage, ...HP });
    const bar = await p.locator('[data-katalog-dilayani]').count();
    const tim = await p.$$eval('[data-katalog-mk]', es => es.map(e => e.getAttribute('data-katalog-mk')));
    cek('Link marketing yang disembunyikan (Bayu) → tampil katalog umum', bar === 0 && tim.length === 3, `bar ${bar}, tim ${tim}`);
    await b.close(); }
  { const { b, p, errs } = await buka({ tamu: true, path: '/katalog', data: { templates: TPL }, ...HP });
    cek('Katalog kosong → "Katalog sedang disiapkan", tanpa error', (await p.locator('[data-katalog-kosong]').count()) === 1 && errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 3. Menu admin (komputer) =====
  { const { b, p, errs, rek } = await buka({ data: DATA, storage: c.storage, simpan: true, viewport: { width: 1366, height: 900 }, init: tangkapBuka });
    cek('Admin: menu Katalog ada', await keKatalog(p), 'menu tidak ada');
    await p.waitForTimeout(1200);
    const baris = await p.$$eval('[data-katalog-baris]', es => es.map(e => e.getAttribute('data-katalog-baris')));
    cek('Admin: semua produk tampil di daftar (12, termasuk yang disembunyikan)', baris.length === 12, 'jumlah ' + baris.length);
    await p.click('[data-katalog-tampil="KP-rhs"]'); await p.waitForTimeout(600);
    let k = katalogTerakhir(rek);
    cek('Admin: tombol Tampil menyimpan produk jadi tampil', k && k.produk.find(x => x.id === 'KP-rhs').tampil === true, JSON.stringify(k && k.produk.find(x => x.id === 'KP-rhs')));
    await p.click('[data-katalog-tampil="KP-kosong"]'); await p.waitForTimeout(600); /* tadinya Tampil tanpa foto → disembunyikan */
    await p.click('[data-katalog-tampil="KP-kosong"]'); await p.waitForTimeout(400);
    const toast = await p.evaluate(() => document.body.innerText);
    cek('Admin: produk tanpa foto tidak bisa ditampilkan', toast.includes('Upload minimal 1 foto') && katalogTerakhir(rek).produk.find(x => x.id === 'KP-kosong').tampil === false, 'tidak ada peringatan');
    // Produk baru + upload foto + titik detail
    await p.click('[data-katalog-produk-baru]'); await p.waitForTimeout(300);
    await p.fill('[data-katalog-nama]', 'Kemeja PDH Coklat Contoh');
    await p.selectOption('[data-katalog-kategori]', 'pdh');
    await p.fill('[data-katalog-desk]', 'PDH coklat dengan saku tutup.');
    const foto = c.storage['contoh/KP-pdh1-depan-b.jpg'];
    const bBesar = await chromium.launch(); const pg = await bBesar.newPage({ viewport: { width: 2400, height: 3200 } });
    await pg.setContent(`<img src="data:image/jpeg;base64,${foto.toString('base64')}" style="width:2400px;height:3200px;display:block">`); const fotoHp = await pg.screenshot({ type: 'jpeg', quality: 95 }); await bBesar.close();
    await p.setInputFiles('[data-katalog-upload]', { name: 'foto-hp.jpg', mimeType: 'image/jpeg', buffer: fotoHp });
    await p.waitForSelector('[data-katalog-foto="0"]', { timeout: 15000 }).catch(() => {});
    const up = rek.unggah;
    cek('Upload foto: dibuat 2 ukuran (kecil & besar) JPEG', up.length === 2 && up.some(u => /-k\.jpg$/.test(u.path)) && up.some(u => /-b\.jpg$/.test(u.path)) && up.every(u => u.type === 'image/jpeg'), JSON.stringify(up));
    const kecil = up.find(u => /-k\.jpg$/.test(u.path)) || {}, bsr = up.find(u => /-b\.jpg$/.test(u.path)) || {};
    cek('Upload foto: kecil ≤ 130 KB, besar ≤ 380 KB (foto HP asli ' + Math.round(fotoHp.length / 1024) + ' KB)', kecil.size > 0 && kecil.size <= 130000 && bsr.size <= 380000 && bsr.size > kecil.size, `kecil ${kecil.size}, besar ${bsr.size}`);
    const kotak = await p.locator('[data-katalog-titik-foto]').boundingBox();
    await p.mouse.click(kotak.x + kotak.width * 0.5, kotak.y + kotak.height * 0.35); await p.waitForTimeout(200);
    await p.fill('[data-katalog-titik-nama]', 'Saku tutup');
    await p.click('[data-katalog-simpan]'); await p.waitForTimeout(800);
    k = katalogTerakhir(rek);
    const baru = k && k.produk.find(x => x.nama === 'Kemeja PDH Coklat Contoh');
    cek('Simpan produk baru: tersimpan dengan foto, kategori & keterangan', baru && baru.kat === 'pdh' && baru.desk === 'PDH coklat dengan saku tutup.' && baru.foto.length === 1 && /-k\.jpg$/.test(baru.foto[0].k) && /-b\.jpg$/.test(baru.foto[0].b) && baru.foto[0].w > 0, JSON.stringify(baru));
    const t = baru && baru.foto[0].titik[0];
    cek('Simpan produk baru: titik detail di posisi yang diketuk + namanya', t && Math.abs(t.x - 0.5) < 0.03 && Math.abs(t.y - 0.35) < 0.03 && t.t === 'Saku tutup', JSON.stringify(t));
    cek('Simpan produk baru: langsung Tampil & urutan paling akhir', baru && baru.tampil === true && baru.urut === 13, JSON.stringify(baru && { tampil: baru.tampil, urut: baru.urut }));
    cek('Data katalog tidak berisi harga', !JSON.stringify(k).match(/harga|"price"|Rp/i), 'ada harga');
    // QR
    cek('QR: pustaka QR belum dimuat sebelum tombol ditekan', await p.evaluate(() => typeof window.qrcode === 'undefined'), 'sudah dimuat');
    await p.click('[data-katalog-unduh-qr]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }).catch(() => {});
    const qr = await p.evaluate(() => ({ src: (document.querySelector('[data-katalog-qr-gambar]') || {}).src || '', unduh: (document.querySelector('[data-katalog-qr-unduh]') || {}).download || '', teks: (document.querySelector('[data-katalog-qr]') || {}).innerText || '' }));
    cek('Unduh QR: gambar QR dibuat (PNG) + tombol unduh', qr.src.startsWith('data:image/png') && qr.src.length > 20000 && qr.unduh === 'qr-katalog.png', JSON.stringify({ n: qr.src.length, unduh: qr.unduh }));
    cek('Unduh QR: berisi link /katalog', qr.teks.includes('/katalog'), qr.teks);
    await p.keyboard.press('Escape'); await p.evaluate(() => { const x = [...document.querySelectorAll('[data-katalog-qr] button')].find(e => e.innerText.trim() === '×'); x && x.click(); });
    // Tim marketing
    await p.click('[data-katalog-tab="tim"]'); await p.waitForTimeout(300);
    const mk = await p.$$eval('[data-katalog-mk-baris]', es => es.map(e => e.getAttribute('data-katalog-mk-baris')));
    cek('Tim Marketing: semua karyawan divisi Marketing tampil (5), karyawan lain tidak', JSON.stringify(mk) === JSON.stringify(['Rina', 'Dimas', 'Sari', 'Bayu', 'Andi']), JSON.stringify(mk));
    await p.click('[data-katalog-mk-atur="Andi"]'); await p.waitForTimeout(200);
    cek('Atur Andi: nomor WA terisi dari Data Master', (await p.inputValue('[data-katalog-mk-wa]')) === '081200000005', await p.inputValue('[data-katalog-mk-wa]'));
    await p.fill('[data-katalog-mk-ahli]', 'Seragam sekolah');
    await p.click('[data-katalog-mk-simpan]'); await p.waitForTimeout(700);
    k = katalogTerakhir(rek);
    const andi = k && k.marketing.find(m => m.nama === 'Andi');
    cek('Simpan Andi: kode link "andi", WA 62…, tampil', andi && andi.id === 'andi' && andi.wa === '6281200000005' && andi.tampil === true && andi.ahli === 'Seragam sekolah', JSON.stringify(andi));
    cek('Data marketing di katalog tanpa gaji/komisi', andi && !('gajiPokok' in andi) && !('commissionValue' in andi) && Object.keys(andi).every(x => ['id', 'empId', 'nama', 'foto', 'wa', 'ahli', 'jam', 'tampil'].includes(x)), JSON.stringify(andi));
    await p.click('[data-katalog-mk-link="rina"]'); await p.waitForTimeout(300);
    const t2 = await p.evaluate(() => document.body.innerText);
    cek('Salin link pribadi Rina → http://app.local/katalog/rina', t2.includes('http://app.local/katalog/rina'), 'tidak ada');
    await p.click('[data-katalog-mk-qr="rina"]'); await p.waitForSelector('[data-katalog-qr-gambar]', { timeout: 10000 }).catch(() => {});
    const qr2 = await p.evaluate(() => ({ teks: (document.querySelector('[data-katalog-qr]') || {}).innerText || '', unduh: (document.querySelector('[data-katalog-qr-unduh]') || {}).download || '' }));
    cek('QR pribadi Rina: link /katalog/rina', qr2.teks.includes('/katalog/rina') && qr2.unduh === 'qr-katalog-rina.png', JSON.stringify(qr2));
    cek('Admin komputer: tanpa error', errs.length === 0, errs.join(' | '));
    await b.close();
    // Produk baru langsung terlihat customer (data yang sama)
    const r2 = await buka({ tamu: true, path: '/katalog', data: { ...DATA, katalog: k }, storage: c.storage, ...HP });
    await r2.p.click('[data-katalog-kat="pdh"]'); await r2.p.waitForTimeout(300);
    const rak2 = await r2.p.$$eval('[data-katalog-kartu]', es => es.map(e => e.innerText));
    cek('Produk baru langsung tampil di link customer (tanpa kirim ulang link)', rak2.some(t => t.includes('Kemeja PDH Coklat Contoh')), JSON.stringify(rak2));
    const tim2 = await r2.p.$$eval('[data-katalog-mk]', es => es.map(e => e.getAttribute('data-katalog-mk')));
    cek('Andi ikut tampil di tim marketing customer', tim2.includes('andi'), JSON.stringify(tim2));
    await r2.b.close(); }

  // ===== 4. Tempat foto belum disiapkan → panduan SQL =====
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, storageGagal: true, viewport: { width: 1366, height: 900 } });
    await keKatalog(p); await p.waitForTimeout(1000);
    await p.click('[data-katalog-produk-baru]'); await p.waitForTimeout(200);
    await p.setInputFiles('[data-katalog-upload]', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: c.storage['contoh/KP-jas1-depan-k.jpg'] });
    await p.waitForSelector('[data-katalog-perlu-sql]', { timeout: 10000 }).catch(() => {});
    const sql = await p.locator('[data-katalog-perlu-sql]').innerText().catch(() => '');
    cek('Storage belum siap → muncul kotak SQL (bucket katalog, sekali saja)', sql.includes("insert into storage.buckets") && sql.includes("'katalog'") && sql.includes('for insert'), sql.slice(0, 120));
    cek('Kode SQL tidak memberi izin hapus/ubah foto', !/for (delete|update|all)/i.test(sql), 'ada izin hapus/ubah');
    cek('Storage belum siap: tanpa error halaman', errs.length === 0, errs.join(' | '));
    await b.close(); }

  // ===== 5. Akun tanpa izin & HP =====
  { const { b, p } = await buka({ data: DATA, user: { id: 'u2', username: 'staf', name: 'Staf Contoh', role: 'Staff' }, viewport: { width: 1366, height: 900 } });
    cek('Akun Staff (tanpa centang Katalog): menu Katalog tidak ada', !(await keKatalog(p)), 'menu ada');
    await b.close(); }
  { const { b, p, errs } = await buka({ data: DATA, storage: c.storage, ...HP });
    await keKatalog(p); await p.waitForTimeout(1000);
    const lebar1 = await p.evaluate(() => document.documentElement.scrollWidth);
    await p.click('[data-katalog-baris="KP-jas1"] > button'); await p.waitForTimeout(300);
    const editTetap = await p.evaluate(() => { const e = document.querySelector('[data-katalog-edit]'); return e && getComputedStyle(e.parentElement).position; });
    cek('HP: daftar tidak melebar & edit produk tampil sebagai pop-up', lebar1 <= 392 && editTetap === 'fixed', `lebar ${lebar1}, posisi ${editTetap}`);
    cek('HP admin: tanpa error', errs.length === 0, errs.join(' | '));
    await b.close(); }

  const gagal = hasil.filter(x => !x).length;
  console.log(gagal ? `\nGAGAL: ${gagal} dari ${hasil.length} cek` : `\nLULUS: semua ${hasil.length} cek`);
  process.exit(gagal ? 1 : 0);
})();
