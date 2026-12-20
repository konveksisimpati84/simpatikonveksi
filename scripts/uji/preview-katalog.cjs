// Preview (20 Des): KATALOG untuk customer (konsep 3D seperti video pemilik) + menu admin "🛍️ Katalog" untuk upload.
// Aplikasi & kode TIDAK diubah:
//  - halaman customer = aset-preview/katalog-contoh.html (data & gambar baju contoh, nanti diganti foto asli)
//  - menu admin ditempel ke layar aplikasi asli (index.html) dengan data contoh (garis biru putus-putus + label BARU)
// Hasil: scripts/uji/hasil/preview-katalog/ (gambar, video katalog-3d.mp4, katalog-customer.html yang bisa dicoba)
const { chromium } = require('playwright');
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path'); const { execSync } = require('child_process');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-katalog'); fs.mkdirSync(OUT, { recursive: true });
const HAL = path.join(__dirname, 'aset-preview', 'katalog-contoh.html');
fs.copyFileSync(HAL, OUT + '/katalog-customer.html');
const tunggu = (p, ms) => p.waitForTimeout(ms);
const geserKe = async (p, sel, dy = -70) => { await p.evaluate(({ sel, dy }) => { const e = document.querySelector(sel); scrollTo(0, e.getBoundingClientRect().top + scrollY + dy); }, { sel, dy }); };

async function customer() {
  const b = await chromium.launch(); const errs = [];
  // HP
  let p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + HAL); await tunggu(p, 1200);
  await p.screenshot({ path: OUT + '/1-customer-hp.png' });
  await p.evaluate(() => __katalog.kat('pdh')); await tunggu(p, 900);
  await p.screenshot({ path: OUT + '/1b-customer-hp-pdh.png' });
  await geserKe(p, '#putar', -150); await p.evaluate(() => __katalog.setLangkah(1)); await tunggu(p, 1100);
  await p.screenshot({ path: OUT + '/2-customer-hp-detail-belakang.png' });
  await p.evaluate(() => __katalog.setLangkah(3)); await tunggu(p, 1000);
  await p.screenshot({ path: OUT + '/2b-customer-hp-detail-ukuran.png' });
  await geserKe(p, '#rak', -120); await tunggu(p, 300);
  await p.evaluate(() => { __katalog.tambah('pdh0'); }); await tunggu(p, 350);
  await p.screenshot({ path: OUT + '/3-customer-hp-terbang.png' }); await tunggu(p, 700);
  await p.evaluate(() => { __katalog.tambah('pdh2'); }); await tunggu(p, 900);
  await p.click('#btnDaftar'); await tunggu(p, 600); await p.click('#kirimWa'); await tunggu(p, 300);
  await p.evaluate(() => { const s = document.querySelector('#sheet'); s.scrollTop = 0; });
  await p.screenshot({ path: OUT + '/3b-customer-hp-kirim-wa.png' });
  await p.close();
  // Komputer
  p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + HAL); await tunggu(p, 1200);
  await p.screenshot({ path: OUT + '/4-customer-komputer.png' });
  await geserKe(p, '#rak', -200); await tunggu(p, 300);
  const k = await p.$('.kartu:nth-child(2)'); const r = await k.boundingBox();
  await p.mouse.move(r.x + r.width * 0.85, r.y + r.height * 0.2); await tunggu(p, 400);
  await p.screenshot({ path: OUT + '/4b-customer-komputer-rak.png' });
  await p.close(); await b.close();
  return errs;
}

async function video() {
  const b = await chromium.launch(); const dir = OUT + '/_vid'; fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, recordVideo: { dir, size: { width: 390, height: 760 } } });
  const p = await ctx.newPage(); await p.goto('file://' + HAL); await tunggu(p, 1400);
  for (const n of [3, 4, 3, 2, 1, 0]) { await p.evaluate((n) => __katalog.geser(n), n); await tunggu(p, 850); }
  await p.evaluate(() => __katalog.kat('pdh')); await tunggu(p, 1100);
  for (const n of [3, 4]) { await p.evaluate((n) => __katalog.geser(n), n); await tunggu(p, 850); }
  await p.evaluate(() => __katalog.kat('kaos')); await tunggu(p, 1200);
  await p.evaluate(() => document.querySelector('#putar').scrollIntoView({ behavior: 'smooth', block: 'center' })); await tunggu(p, 900);
  for (const l of [1, 2, 3, 0]) { await p.evaluate((l) => __katalog.setLangkah(l), l); await tunggu(p, 1300); }
  await p.evaluate(() => document.querySelector('#rak').scrollIntoView({ behavior: 'smooth', block: 'start' })); await tunggu(p, 1000);
  await p.evaluate(() => scrollBy(0, -110)); await tunggu(p, 300);
  await p.evaluate(() => __katalog.tambah('kaos0')); await tunggu(p, 1100);
  await p.evaluate(() => __katalog.tambah('kaos2')); await tunggu(p, 1100);
  await p.click('#btnDaftar'); await tunggu(p, 900); await p.click('#kirimWa'); await tunggu(p, 2200);
  await ctx.close(); await b.close();
  const webm = fs.readdirSync(dir).find(f => f.endsWith('.webm'));
  execSync(`ffmpeg -v error -y -i "${dir}/${webm}" -vf "fps=30,scale=780:-2" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${OUT}/katalog-3d.mp4"`);
  fs.rmSync(dir, { recursive: true, force: true });
}

// ===== Menu admin "🛍️ Katalog" (ditempel ke aplikasi asli) =====
const st = { kartu: 'background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px 18px', lbl: 'font-size:12px;font-weight:700;color:#374151;margin-bottom:4px', inp: 'border:1px solid #d1d5db;border-radius:8px;padding:8px 11px;font-size:13.5px;background:#fff' };
const PRODUK = [
  ['Almamater Navy', 'Jas Almamater', 'Rp 185.000', '#1f2f6b', '#dbe3ff', true, 'Terlaris'],
  ['Almamater Maroon', 'Jas Almamater', 'Rp 185.000', '#7a1f2b', '#f6dade', true, ''],
  ['PDH Khaki', 'Kemeja PDH', 'Rp 135.000', '#b59b6a', '#f1e8d6', true, ''],
  ['PDH Hitam', 'Kemeja PDH', 'Rp 135.000', '#2b2f36', '#e3e5e8', true, 'Baru'],
  ['Seragam Kantor Biru', 'Seragam Kerja', 'Rp 120.000', '#3b6fd8', '#dce8fd', true, ''],
  ['Kaos Olahraga Merah', 'Kaos & Polo', 'Rp 65.000', '#d7262e', '#fbdcdc', false, ''],
];
const ikon = (w, t) => `<div style="width:46px;height:54px;border-radius:10px;background:${t};display:flex;align-items:flex-end;justify-content:center;overflow:hidden"><div style="width:30px;height:40px;background:${w};border-radius:8px 8px 3px 3px;clip-path:polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%)"></div></div>`;
const tog = (on) => `<span style="display:inline-flex;width:38px;height:22px;border-radius:99px;background:${on ? '#16a34a' : '#d1d5db'};position:relative"><i style="position:absolute;top:3px;${on ? 'right' : 'left'}:3px;width:16px;height:16px;border-radius:50%;background:#fff"></i></span>`;
const slotFoto = (judul, isi, warna) => `<div style="flex:1;min-width:0"><div style="border:2px dashed ${isi ? '#86efac' : '#cbd5e1'};border-radius:12px;height:92px;display:flex;align-items:center;justify-content:center;background:${isi ? '#f0fdf4' : '#f8fafc'};position:relative">${isi ? `<div style="width:44px;height:58px;background:${warna};border-radius:9px 9px 3px 3px;clip-path:polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%)"></div><span style="position:absolute;bottom:4px;right:6px;font-size:10px;color:#15803d;font-weight:800">✓ 96 KB</span>` : '<span style="font-size:12px;color:#64748b;font-weight:700;text-align:center">📷<br>Upload</span>'}</div><div style="font-size:11.5px;font-weight:700;color:#475569;text-align:center;margin-top:4px">${judul}</div></div>`;
const ADMIN = (hp) => `<div style="font-family:Inter,sans-serif;color:#1f2937">
 <div style="display:flex;${hp ? 'flex-direction:column;gap:10px' : 'align-items:center;justify-content:space-between'};margin-bottom:14px">
  <div><div style="font-size:${hp ? 22 : 26}px;font-weight:900">🛍️ Katalog Produk</div><div style="font-size:13px;color:#6b7280">Foto & info produk untuk customer. Customer membuka lewat link, tanpa login.</div></div>
  <div style="display:flex;gap:8px;flex-wrap:${hp ? 'wrap' : 'nowrap'};white-space:nowrap">
   <span style="display:inline-block;background:#fff;color:#374151;border:1px solid #d1d5db;border-radius:9px;padding:8px 13px;font-size:13px;font-weight:800">🔗 Salin link katalog</span>
   <span style="display:inline-block;background:#fff;color:#374151;border:1px solid #d1d5db;border-radius:9px;padding:8px 13px;font-size:13px;font-weight:800">👁 Lihat sebagai customer</span>
   <span style="display:inline-block;background:#16a34a;color:#fff;border-radius:9px;padding:8px 13px;font-size:13px;font-weight:800">💬 Bagikan ke WA</span>
   <span style="display:inline-block;background:#2563eb;color:#fff;border-radius:9px;padding:8px 14px;font-size:13px;font-weight:800">＋ Produk Baru</span>
  </div>
 </div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
  ${[['Semua', 26, 1], ['Jas Almamater', 5], ['Kemeja PDH', 5], ['Seragam Kerja', 4], ['Kaos & Polo', 5], ['Jaket & Hoodie', 4], ['Rompi', 3]].map(([n, c, on]) => `<span style="border-radius:99px;padding:6px 12px;font-size:12.5px;font-weight:800;${on ? 'background:#0f172a;color:#fff' : 'background:#fff;border:1px solid #e5e7eb;color:#334155'}">${n} <span style="opacity:.55">${c}</span></span>`).join('')}
  <span style="border-radius:99px;padding:6px 12px;font-size:12.5px;font-weight:800;border:1.5px dashed #94a3b8;color:#475569">⚙ Atur kategori</span>
 </div>
 <div style="display:grid;grid-template-columns:${hp ? '1fr' : '1.05fr 1fr'};gap:14px;align-items:start">
  <div style="${st.kartu};padding:6px 6px">
   ${PRODUK.map(([n, k, h, w, t, on, lab], i) => `<div style="display:flex;align-items:center;gap:12px;padding:9px 10px;border-radius:10px;${i === 3 ? 'background:#eff6ff;outline:1.5px solid #bfdbfe' : ''};${i ? 'border-top:1px solid #f1f5f9' : ''}">
     <span style="color:#cbd5e1;font-size:14px">⋮⋮</span>${ikon(w, t)}
     <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">${n} ${lab ? `<span style="background:${lab === 'Baru' ? '#dbeafe;color:#1d4ed8' : '#fee2e2;color:#b91c1c'};border-radius:99px;padding:1px 7px;font-size:10.5px;margin-left:4px">${lab}</span>` : ''}</div><div style="font-size:12px;color:#64748b">${k} · mulai ${h} · 3 foto</div></div>
     <div style="text-align:center;font-size:10.5px;color:#64748b;font-weight:700">${tog(on)}<div>${on ? 'Tampil' : 'Disembunyikan'}</div></div>
   </div>`).join('')}
   <div style="font-size:11.5px;color:#64748b;padding:8px 10px">⋮⋮ geser untuk mengatur urutan tampil di katalog</div>
  </div>
  <div style="${st.kartu};position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px">
   <div style="font-weight:900;font-size:16px;margin-bottom:10px">✏️ Edit Produk · PDH Hitam</div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
    <div><div style="${st.lbl}">Nama produk</div><div style="${st.inp}">PDH Hitam</div></div>
    <div><div style="${st.lbl}">Kategori</div><div style="${st.inp};display:flex;justify-content:space-between">Kemeja PDH <span style="color:#9ca3af">▾</span></div></div>
   </div>
   <div style="${st.lbl};margin-top:12px">Foto (otomatis diperkecil ± 100 KB · latar polos/putih paling bagus)</div>
   <div style="display:flex;gap:8px">${slotFoto('Depan', 1, '#2b2f36')}${slotFoto('Belakang', 1, '#3a3f47')}${slotFoto('Detail / bahan', 0)}</div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
    <div><div style="${st.lbl}">Harga mulai (opsional)</div><div style="${st.inp}">Rp 135.000</div></div>
    <div><div style="${st.lbl}">Minimal order</div><div style="${st.inp}">24 pcs</div></div>
    <div><div style="${st.lbl}">Bahan</div><div style="${st.inp}">American Drill</div></div>
    <div><div style="${st.lbl}">Lama pengerjaan</div><div style="${st.inp}">± 14–21 hari</div></div>
   </div>
   <div style="${st.lbl};margin-top:12px">Ukuran tersedia</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap">${['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'].map((u, i) => `<span style="border-radius:8px;padding:4px 10px;font-size:12.5px;font-weight:800;${i < 6 ? 'background:#0f172a;color:#fff' : 'border:1px solid #d1d5db;color:#64748b'}">${u}</span>`).join('')}</div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
    <div><div style="${st.lbl}">Warna panggung 3D</div><div style="${st.inp};display:flex;align-items:center;gap:8px"><i style="width:18px;height:18px;border-radius:5px;background:#e3e5e8;border:1px solid #cbd5e1"></i>Otomatis dari foto</div></div>
    <div><div style="${st.lbl}">Label</div><div style="${st.inp}">Baru ▾</div></div>
   </div>
   <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px solid #f1f5f9">
    <span style="font-size:13px;font-weight:700;display:flex;align-items:center;gap:8px">${tog(1)} Tampil di katalog</span>
    <span style="display:inline-block;background:#2563eb;color:#fff;border-radius:9px;padding:9px 18px;font-size:13.5px;font-weight:800">Simpan</span>
   </div>
  </div>
 </div>
 <div style="margin-top:14px;${st.kartu};display:flex;${hp ? 'flex-direction:column' : 'align-items:center'};gap:12px;background:#f8fafc">
  <div style="flex:1"><div style="font-weight:900;font-size:14px">⚙ Pengaturan katalog</div><div style="font-size:12.5px;color:#64748b">Nomor WA tujuan pesanan customer · judul & kalimat pembuka · tampilkan harga atau tidak</div></div>
  <div style="${st.inp}">WA admin: 0812-0000-0000 (contoh)</div>
 </div>
</div>`;

async function admin() {
  const out = [];
  for (const hp of [false, true]) {
    const { b, p, errs } = await buka(hp ? { mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 } : { viewport: { width: 1366, height: 900 }, dpr: 1.5 });
    await p.addScriptTag({ content: HELP });
    await p.evaluate(({ html, hp }) => {
      if (!hp) {
        const ref = __menu('Pengiriman'); const n = ref.cloneNode(true);
        [...document.querySelectorAll('aside button, nav button')].forEach(e => { if (e.className.includes('bg-blue-600')) { e.className = ref.className; } });
        n.className = ref.className.replace(/text-gray-\d+|hover:\S+/g, '') + ' bg-blue-600 text-white shadow';
        const sp = n.querySelectorAll('span'); (sp[sp.length - 1] || n).textContent = 'Katalog';
        const ic = n.querySelector('svg'); if (ic) ic.outerHTML = '<span style="width:20px;text-align:center">🛍️</span>';
        n.style.cssText = 'outline:2.5px dashed #60a5fa;outline-offset:-3px;position:relative';
        n.insertAdjacentHTML('beforeend', '<span style="position:absolute;top:-8px;right:8px;background:#2563eb;color:#fff;font:800 9.5px Inter,sans-serif;padding:1px 6px;border-radius:6px">BARU</span>');
        ref.parentNode.parentNode.insertBefore(Object.assign(document.createElement('li'), {}), ref.parentNode.nextSibling).appendChild(n);
        const h = document.querySelector('header h2, header h1'); if (h) h.textContent = 'Katalog';
      }
      const main = document.querySelector('main'); main.innerHTML = `<div style="padding:${hp ? '14px 12px 90px' : '26px 30px'}">${html}</div>`; main.scrollTop = 0; scrollTo(0, 0);
    }, { html: ADMIN(hp), hp });
    await tunggu(p, 400);
    await p.screenshot({ path: OUT + (hp ? '/6-admin-hp.png' : '/5-admin-komputer.png'), fullPage: false });
    if (hp) { await p.evaluate(() => { const m = document.querySelector('main'); m.scrollTop = 620; scrollTo(0, 620); }); await tunggu(p, 300); await p.screenshot({ path: OUT + '/6b-admin-hp-edit.png' }); }
    out.push(...errs); await b.close();
  }
  return out;
}

(async () => {
  const e1 = await customer(); await video(); const e2 = await admin();
  console.log('selesai', OUT, [...e1, ...e2].length ? [...e1, ...e2] : 'tanpa error');
})();
