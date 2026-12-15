// Preview: panduan tur untuk pengguna baru (sorotan langkah demi langkah), tombol "❓ Panduan", Pusat Panduan.
// Layar asli aplikasi v2026.12.15-10 (sesudah Paket 1) + bagian BARU yang disuntikkan. Data contoh. Belum dikerjakan (Paket 2).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-panduan-tur'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const SO_NO = `SO-${YYMM}-0001`, SJ = (n) => `SJ-${YYMM}-0001-${n}`;
const sj = (n, pcs) => ({ id: SJ(n), date: HARI, client: 'SMA Contoh', items: [{ orderId: 'ORD-x', type: 'Kaos', details: `M: ${pcs}`, total: pcs }], total: pcs, soId: 'SO-p1', soNomor: SO_NO, kirimanKe: n, soKirim: [{ itemId: 'K', tipe: 'satuan', jenis: 'Kaos', orderIds: ['ORD-x'], sizes: { M: pcs } }], nilai: pcs * 100000, _syncUpdatedAt: iso });
const AKUN = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  salesOrders: [
    { id: 'SO-p1', nomor: SO_NO, tanggal: HARI, deadline: '2099-01-20', pemesan: 'Pak Contoh', clientId: 'C1', instansi: 'SMA Contoh', marketing: 'Rina', status: 'sebagian', dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, riwayat: [], _syncUpdatedAt: iso,
      items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }], dpDiterima: 300000,
      dpKeputusan: [{ id: 'SOK-1', status: 'diterima', nominal: 300000, tanggal: HARI, metode: 'Transfer', dpId: 'DP-1', oleh: 'Sari', at: iso }],
      kirimRekap: [{ sjId: SJ(1), ke: 1, date: HARI, pcs: 4, nilai: 400000 }, { sjId: SJ(2), ke: 2, date: HARI, pcs: 3, nilai: 300000 }] },
    { id: 'SO-p2', nomor: `SO-${YYMM}-0002`, tanggal: HARI, deadline: '2099-02-01', pemesan: 'Bu Contoh', instansi: 'TK Contoh', marketing: 'Rina', status: 'menunggu', riwayat: [], _syncUpdatedAt: iso,
      items: [{ id: 'J', tipe: 'satuan', jenis: 'Jaket', sizes: [{ id: 'l', size: 'L', qty: 20, harga: 150000 }] }] }],
  riwayatPengiriman: [sj(1, 4), sj(2, 3)],
  clients: [{ id: 'C1', name: 'Pak Contoh', clientDpPayments: [{ id: 'DP-1', date: HARI, amount: 300000, method: 'Transfer', orderId: SO_NO, soId: 'SO-p1' }], _syncUpdatedAt: iso }],
  _timestamps: { salesOrders: iso, riwayatPengiriman: iso, clients: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';
const TAG = '<span style="background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle">BARU</span>';

// alat suntik: sorotan (spotlight) + gelembung penjelasan, sambutan, tombol Panduan, Pusat Panduan
const ALAT = () => {
  const F = 'font-family:Inter,system-ui,sans-serif;';
  window.__bersih = () => document.querySelectorAll('[data-pv-tur]').forEach(e => e.remove());
  window.__spot = (el, o) => {
    const r = el.getBoundingClientRect(), pad = o.pad ?? 6, vw = innerWidth, vh = innerHeight, w = Math.min(o.w || 350, vw - 24);
    const hole = document.createElement('div'); hole.dataset.pvTur = 1;
    hole.style.cssText = `position:fixed;left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;border-radius:${o.rad || 12}px;box-shadow:0 0 0 9999px rgba(15,23,42,.62),0 0 0 3px #60a5fa,0 0 22px 6px rgba(96,165,250,.55);z-index:99998;pointer-events:none`;
    document.body.appendChild(hole);
    const dots = Array.from({ length: o.total }, (_, i) => `<i style="width:${i + 1 === o.no ? 18 : 7}px;height:7px;border-radius:9px;background:${i + 1 === o.no ? '#2563eb' : i + 1 < o.no ? '#93c5fd' : '#e2e8f0'};display:inline-block"></i>`).join('');
    const b = document.createElement('div'); b.dataset.pvTur = 1;
    b.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span style="font-size:11px;font-weight:800;color:#2563eb;letter-spacing:.03em">${o.label || 'TUR PENGENALAN'} · LANGKAH ${o.no} DARI ${o.total}</span><span style="font-size:12px;color:#64748b;font-weight:600;white-space:nowrap">Lewati ✕</span></div>
      <div style="font-size:17px;font-weight:900;color:#0f172a;margin:4px 0 4px">${o.judul}</div><div style="font-size:14px;color:#334155;line-height:1.5">${o.isi}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px"><div style="display:flex;gap:4px">${dots}</div>
      <div style="display:flex;gap:8px;align-items:center;white-space:nowrap">${o.no > 1 ? '<span style="font-size:13px;border:1px solid #cbd5e1;border-radius:9px;padding:6px 10px;font-weight:700;color:#334155">← Kembali</span>' : ''}<span style="font-size:13px;background:#2563eb;color:#fff;border-radius:9px;padding:7px 12px;font-weight:800">${o.no === o.total ? 'Selesai ✓' : 'Lanjut →'}</span></div></div>`;
    let x, y; const pos = o.pos || 'right';
    if (pos === 'right') { x = r.right + pad + 16; y = r.top + r.height / 2 - 70; }
    if (pos === 'left') { x = r.left - pad - 16 - w; y = r.top + r.height / 2 - 70; }
    if (pos === 'bottom') { x = r.left + r.width / 2 - w / 2; y = r.bottom + pad + 16; }
    if (pos === 'top') { x = r.left + r.width / 2 - w / 2; y = null; }
    x = Math.max(12, Math.min(x, vw - w - 12));
    b.style.cssText = F + `position:fixed;left:${x}px;${y === null ? `bottom:${vh - r.top + pad + 16}px` : `top:${Math.max(12, y)}px`};width:${w}px;box-sizing:border-box;background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 18px 40px rgba(0,0,0,.35);z-index:99999;${BARU_}`;
    document.body.appendChild(b);
  };
  window.__sambut = (nama, hp) => {
    const d = document.createElement('div'); d.dataset.pvTur = 1;
    d.style.cssText = F + 'position:fixed;inset:0;background:rgba(15,23,42,.62);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px';
    d.innerHTML = `<div style="background:#fff;border-radius:22px;max-width:420px;width:100%;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4);${BARU_}">
      <div style="background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;padding:22px 22px 18px;text-align:center"><div style="font-size:44px">👋</div><div style="font-size:21px;font-weight:900">Selamat datang, ${nama}!</div><div style="font-size:14px;opacity:.9">Ini pertama kali Anda membuka Simpati Konveksi${hp ? ' di HP ini' : ''}.</div></div>
      <div style="padding:16px 22px 20px"><div style="font-size:14.5px;color:#334155;margin-bottom:10px">Mau ikut <b>tur singkat ±1 menit</b>? Kami tunjukkan menu-menu yang penting untuk tugas Anda:</div>
      <div style="font-size:14px;line-height:1.9">🧭 Cara pindah menu<br>📄 Mencatat pesanan (Sales Order)<br>🏭 Mengecek proses produksi<br>🧾 Menagih & mencatat pembayaran</div>
      <div style="display:flex;gap:10px;margin-top:16px"><span style="flex:1;text-align:center;border:1px solid #cbd5e1;border-radius:12px;padding:11px;font-weight:700;color:#475569">Nanti saja</span><span style="flex:1.4;text-align:center;background:#2563eb;color:#fff;border-radius:12px;padding:11px;font-weight:800">Mulai tur →</span></div>
      <div style="font-size:12px;color:#64748b;text-align:center;margin-top:10px">Bisa dibuka lagi kapan saja lewat tombol <b>❓ Panduan</b> di atas.</div></div></div>`;
    document.body.appendChild(d);
  };
  window.__tombolPanduan = (hp) => {
    const ref0 = [...document.querySelectorAll('button')].find(b => b.offsetParent && (/Refresh/.test(b.title || '') || /^Refresh$/.test(b.innerText.trim())));
    let ref = ref0; while (ref.parentElement && !(getComputedStyle(ref.parentElement).display.includes('flex') && getComputedStyle(ref.parentElement).flexDirection === 'row')) ref = ref.parentElement;
    const t = document.createElement('span'); t.dataset.pvTur = 1; t.dataset.pvPanduan = 1;
    t.style.cssText = F + `display:inline-flex;align-items:center;gap:5px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:10px;padding:${hp ? '5px 8px' : '7px 12px'};font-weight:800;font-size:${hp ? 12 : 13}px;margin-right:8px;${BARU_}`;
    t.innerHTML = hp ? '❓' : '❓ Panduan';
    ref.parentElement.insertBefore(t, ref);
    return t;
  };
  window.__pusat = (anchor) => {
    const r = anchor.getBoundingClientRect(); const p = document.createElement('div'); p.dataset.pvTur = 1;
    const baris = [['🚀', 'Tur pengenalan aplikasi', '7 langkah', 'selesai'], ['📄', 'Sales Order', '5 langkah', 'selesai'], ['🏭', 'Input Order & Proses Produksi', '5 langkah', ''], ['🚚', 'Pengiriman per setel', '4 langkah', 'baru'], ['🧾', 'Invoice & pembayaran SO', '5 langkah', 'baru'], ['📊', 'Laporan Keuangan', '3 langkah', ''], ['💰', 'Dana Operasional', '3 langkah', '']];
    p.style.cssText = F + `position:fixed;top:${r.bottom + 10}px;right:${Math.max(12, innerWidth - r.right - 60)}px;width:360px;background:#fff;border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.25);z-index:99999;overflow:hidden;${BARU_}`;
    p.innerHTML = `<div style="padding:14px 16px;border-bottom:1px solid #e2e8f0"><div style="font-weight:900;font-size:16px">❓ Pusat Panduan</div><div style="font-size:12.5px;color:#64748b">Pilih tur. Isinya mengikuti menu yang Anda punya.</div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px"><div style="flex:1;height:7px;background:#e2e8f0;border-radius:9px"><div style="width:29%;height:7px;background:#22c55e;border-radius:9px"></div></div><span style="font-size:12px;font-weight:700;color:#15803d">2 dari 7 selesai</span></div></div>
      ${baris.map(([ik, n, l, s]) => `<div style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #f1f5f9"><span style="font-size:20px">${ik}</span><div style="flex:1"><div style="font-weight:700;font-size:14px">${n}${s === 'baru' ? ' <span style="background:#fef3c7;color:#b45309;font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px">ADA FITUR BARU</span>' : ''}</div><div style="font-size:12px;color:#64748b">${l}</div></div>${s === 'selesai' ? '<span style="font-size:12px;font-weight:800;color:#15803d">✓ Selesai</span>' : '<span style="font-size:12px;font-weight:800;color:#fff;background:#2563eb;border-radius:8px;padding:5px 10px">Mulai</span>'}</div>`).join('')}
      <div style="padding:11px 16px;display:flex;justify-content:space-between;align-items:center;font-size:13px;background:#f8fafc"><span>💡 Tawarkan tur saat buka menu baru</span><span style="width:38px;height:22px;border-radius:99px;background:#2563eb;position:relative"><i style="position:absolute;right:3px;top:3px;width:16px;height:16px;border-radius:99px;background:#fff"></i></span></div>`;
    document.body.appendChild(p);
  };
  window.__tawar = () => {
    const h = [...document.querySelectorAll('main h1, main h2')].find(e => e.offsetParent && /Sales Order/.test(e.innerText)); const kotak = h.closest('div').parentElement;
    const d = document.createElement('div'); d.dataset.pvTur = 1;
    d.style.cssText = F + `display:flex;align-items:center;gap:12px;background:linear-gradient(90deg,#eff6ff,#eef2ff);border:1px solid #bfdbfe;border-radius:14px;padding:10px 14px;margin:0 0 14px;${BARU_}`;
    d.innerHTML = `<span style="font-size:22px">💡</span><div style="flex:1;font-size:14px"><b>Baru pertama buka Sales Order?</b> Lihat tur singkat 5 langkah.</div><span style="background:#2563eb;color:#fff;border-radius:9px;padding:7px 12px;font-weight:800;font-size:13px">Lihat tur</span><span style="color:#64748b;font-size:13px;font-weight:600">Nanti</span><span style="color:#94a3b8">✕</span>`;
    kotak.parentElement.insertBefore(d, kotak);
  };
};
const pasang = (p) => p.evaluate(`window.BARU_=${JSON.stringify(BARU)};(${ALAT.toString()})()`);
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 84 });
const klikMenu = (p, nama) => p.evaluate((n) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(n)).click(), nama);

(async () => {
  // ---------- PC ----------
  { const { b, p, errs } = await buka({ viewport: { width: 1366, height: 820 }, dpr: 2, data: AKUN }); await pasang(p);
    await p.evaluate(() => { __tombolPanduan(false); __sambut('Admin', false); }); await foto(p, 'pc-1-sambut');
    await p.evaluate(() => { document.querySelectorAll('[data-pv-tur]:not([data-pv-panduan])').forEach(e => e.remove());
      __spot([...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')), { no: 2, total: 7, pos: 'right', judul: '📄 Sales Order', isi: 'Mulai dari sini setiap ada <b>pesanan baru</b>. Catat barang, ukuran, harga, lalu kirim link ke customer untuk disetujui & bayar DP.' }); });
    await foto(p, 'pc-2-menu');
    await p.evaluate(() => __bersih()); await klikMenu(p, 'Sales Order'); await p.waitForTimeout(1200);
    await p.evaluate(() => { __tombolPanduan(false); __tawar(); }); await foto(p, 'pc-3-tawar');
    await p.evaluate(() => { document.querySelectorAll('[data-pv-tur]:not([data-pv-panduan])').forEach(e => e.remove());
      __spot(document.querySelector('[data-so-baru]'), { label: 'TUR SALES ORDER', no: 1, total: 5, pos: 'bottom', w: 340, judul: '➕ Buat Sales Order', isi: 'Tekan tombol ini saat customer memesan. Isi nama pemesan, instansi, barang & harga. Nomor SO dibuat otomatis.' }); });
    await foto(p, 'pc-4-so-langkah');
    await p.evaluate(() => { document.querySelectorAll('[data-pv-tur]:not([data-pv-panduan])').forEach(e => e.remove());
      __spot(document.querySelector('[data-so-kelompok="perlu"]') || document.querySelector('[data-so-baris]'), { label: 'TUR SALES ORDER', no: 2, total: 5, pos: 'top', w: 380, judul: '⚡ Perlu tindakan', isi: 'SO yang menunggu Anda (approval, cek bukti DP, kirim, tagih) selalu di paling atas. Tulisan di kanan memberi tahu <b>langkah berikutnya</b>.' }); });
    await foto(p, 'pc-4b-so-perlu');
    await p.evaluate(() => __bersih()); await p.click(`[data-so-filter="semua"]`).catch(() => {}); await p.click('[data-so-baris$="0001"]'); await p.waitForTimeout(700);
    await p.evaluate(() => { __tombolPanduan(false); const k = document.querySelector('[data-so-tagihan]'); k.scrollIntoView({ block: 'center' });
      setTimeout(() => __spot(k, { label: 'TUR SALES ORDER', no: 4, total: 5, pos: 'bottom', w: 420, judul: '📦 Pengiriman & tagihan', isi: '5 angka ini menjawab semua: <b>total pesanan, sudah dikirim, sudah dibayar, tagihan sekarang, sisa</b>. Tagihan sekarang = dikirim − dibayar.' }), 300); });
    await p.waitForTimeout(700); await foto(p, 'pc-6-so-detail');
    await p.evaluate(() => __bersih()); await klikMenu(p, 'Invoice'); await p.waitForTimeout(1200);
    await p.evaluate(() => { __tombolPanduan(false); __spot(document.querySelector('[data-inv-tab="siap_tagih"]'), { label: 'TUR INVOICE & PEMBAYARAN SO', no: 1, total: 5, pos: 'bottom', w: 380, judul: '📦 Siap Ditagih', isi: 'Setiap barang SO dikirim, kirimannya muncul di sini. Tekan <b>🧾 Tagihkan</b> → masuk ke invoice SO (1 nomor INV untuk 1 SO).' }); });
    await foto(p, 'pc-7-invoice');
    await p.evaluate(() => { document.querySelectorAll('[data-pv-tur]:not([data-pv-panduan])').forEach(e => e.remove()); __pusat(document.querySelector('[data-pv-panduan]')); });
    await foto(p, 'pc-5-pusat');
    if (errs.length) console.log('errs pc', errs); await b.close(); }
  // ---------- HP ----------
  { const { b, p, errs } = await buka({ mobile: true, viewport: { width: 390, height: 844 }, data: AKUN }); await pasang(p);
    await p.evaluate(() => { __tombolPanduan(true); __sambut('Admin', true); }); await foto(p, 'hp-1-sambut');
    await p.evaluate(() => { document.querySelectorAll('[data-pv-tur]:not([data-pv-panduan])').forEach(e => e.remove());
      const m = [...document.querySelectorAll('.app-bottom-nav button')].find(e => /Menu/.test(e.innerText));
      __spot(m, { no: 3, total: 7, pos: 'top', judul: '☰ Semua menu', isi: 'Menu lain (Sales Order, Pengiriman, Biaya, dll.) ada di sini. Tekan <b>Menu</b> untuk membukanya.' }); });
    await foto(p, 'hp-2-menu');
    await p.evaluate(() => { __bersih(); document.querySelector('.app-bottom-nav button:nth-child(3)').click(); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { __tombolPanduan(true);
      const t = [...document.querySelectorAll('main button')].find(e => /Update Pengerjaan/.test(e.innerText) && e.offsetParent) || [...document.querySelectorAll('main button')].find(e => e.offsetParent && e.getBoundingClientRect().top > 200);
      t.scrollIntoView({ block: 'center' });
      setTimeout(() => __spot(t, { label: 'TUR PROSES PRODUKSI', no: 2, total: 5, pos: 'top', judul: '✅ Update pengerjaan', isi: 'Setelah selesai mengerjakan, tekan tombol ini lalu isi <b>jumlah per ukuran</b>. Progres order langsung bertambah.' }), 300); });
    await p.waitForTimeout(700); await foto(p, 'hp-3-produksi');
    if (errs.length) console.log('errs hp', errs); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: panduan tur</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:16px}.hp{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.hp img{max-width:330px;margin:auto}b.j{display:block;font-size:14px;margin-bottom:6px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:860px){.dua,.hp{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>🧭 Paket 2 — Panduan tur untuk pengguna baru</h1><div class="t">Tampilan asli aplikasi v2026.12.15-10 (sesudah Paket 1) + usulan · data contoh · garis biru putus-putus = BARU · belum dikerjakan</div>
<div class="k saran"><b>Jawaban: bisa.</b> Seperti aplikasi pada umumnya: layar digelapkan, satu bagian <b>disorot</b>, lalu ada kotak penjelasan singkat dengan tombol <b>Lanjut / Kembali / Lewati</b>.
<ul style="margin:8px 0 0;padding-left:20px"><li><b>Pertama kali masuk</b> → muncul sambutan + tawaran tur ±1 menit (boleh “Nanti saja”).</li>
<li><b>Pertama kali buka sebuah menu</b> → muncul tawaran kecil “Lihat tur 4 langkah” di menu itu (tidak memaksa).</li>
<li>Tombol <b>❓ Panduan</b> di bagian atas → buka lagi tur apa saja, kapan saja.</li>
<li>Isi tur <b>mengikuti peran</b>: karyawan produksi hanya diajari menu produksi, kasir menu kasir, dst.</li></ul></div>
<div class="k"><h2>1. Pertama kali masuk (PC)</h2><div class="dua"><div><b class="j">Sambutan</b>${img('pc-1-sambut')}</div><div><b class="j">Tur: sorotan menu satu per satu</b>${img('pc-2-menu')}</div></div></div>
<div class="k"><h2>2. Tur per menu (contoh Sales Order)</h2><div class="ket">Muncul hanya saat menu itu dibuka pertama kali. Bisa ditutup.</div><div class="dua"><div><b class="j">Tawaran tur di menu</b>${img('pc-3-tawar')}</div><div><b class="j">Langkah 1: buat SO</b>${img('pc-4-so-langkah')}</div><div><b class="j">Langkah 2: Perlu tindakan</b>${img('pc-4b-so-perlu')}</div><div><b class="j">Langkah 4: 5 angka di detail SO</b>${img('pc-6-so-detail')}</div></div></div>
<div class="k"><h2>2b. Tur fitur baru Paket 1 (contoh Invoice)</h2><div class="ket">Pengguna lama yang sudah biasa memakai aplikasi juga ditawari tur pendek untuk fitur baru (tanda “ADA FITUR BARU”).</div>${img('pc-7-invoice')}</div>
<div class="k"><h2>3. Tombol ❓ Panduan → Pusat Panduan</h2>${img('pc-5-pusat')}</div>
<div class="k"><h2>4. Di HP</h2><div class="hp"><div><b class="j">Sambutan</b>${img('hp-1-sambut')}</div><div><b class="j">Sorotan tombol Menu</b>${img('hp-2-menu')}</div><div><b class="j">Tur untuk karyawan produksi</b>${img('hp-3-produksi')}</div></div></div>
<div class="k"><h2>Isi tur menurut peran (usulan)</h2><table class="m"><tr><th>Peran</th><th>Yang diajarkan</th></tr>
<tr><td>Admin / pemilik</td><td>Pindah menu, Sales Order, Input Order, Proses Produksi, Pengiriman, Invoice & pembayaran, Laporan, Backup</td></tr>
<tr><td>Kasir</td><td>Catat pembayaran, Invoice, Biaya, Dana Operasional</td></tr>
<tr><td>Marketing</td><td>Buat Sales Order, kirim link ke customer, cek status pesanan, komisi</td></tr>
<tr><td>Karyawan produksi / Mandor</td><td>Cari order, Update Pengerjaan (jumlah per ukuran), absensi</td></tr>
<tr><td>Driver</td><td>Daftar kiriman, surat jalan, konfirmasi terkirim</td></tr></table>
<div style="font-size:13px;color:#64748b;margin-top:6px">Langkah yang menunya tidak dimiliki peran tersebut dilewati otomatis.</div></div>
<div class="k"><h2>Yang perlu Anda ketahui (jujur)</h2><table class="m"><tr><th>Hal</th><th>Penjelasan</th></tr>
<tr><td>Kecepatan</td><td>Tidak pakai pustaka tambahan. Kode tur baru dimuat saat tur dibuka, jadi aplikasi tidak jadi lambat.</td></tr>
<tr><td>Biaya Supabase</td><td>Tidak naik. Tanda “tur sudah selesai” disimpan di HP/komputer masing-masing, bukan di database.</td></tr>
<tr><td>Ganti HP / browser</td><td>Tawaran tur muncul lagi sekali di perangkat baru (cukup tekan “Nanti saja”).</td></tr>
<tr><td>Fitur baru</td><td>Saat ada fitur baru, tur menu itu diberi tanda “ADA FITUR BARU” di Pusat Panduan.</td></tr>
<tr><td>Teks tur</td><td>Saya tulis dalam bahasa sederhana. Bila ada istilah yang mau diganti, cukup beri tahu.</td></tr>
<tr><td>Tampilan berubah nanti</td><td>Bila sebuah layar diubah lagi, teks turnya ikut saya perbarui. Bila bagian yang mau disorot tidak ada di layar (mis. belum ada data), langkah itu dilewati, tidak error.</td></tr></table></div>
<div class="k"><h2>Rincian yang akan dikerjakan (Paket 2)</h2><table class="m"><tr><th>Tur</th><th>Langkah</th><th>Untuk</th></tr>
<tr><td>🚀 Pengenalan aplikasi</td><td>1 sambutan · 2 pindah menu (☰ di HP) · 3 Sales Order · 4 Proses Produksi · 5 Pengiriman · 6 Invoice · 7 tombol ❓ Panduan</td><td>Semua (langkah menyesuaikan menu yang dimiliki)</td></tr>
<tr><td>📄 Sales Order</td><td>1 ＋ SO baru · 2 ⚡ Perlu tindakan · 3 ajukan approval & link customer · 4 5 angka Pengiriman & tagihan · 5 catat pembayaran / kwitansi</td><td>Admin, Kasir, Marketing</td></tr>
<tr><td>🏭 Input Order & Produksi</td><td>1 order dari SO · 2 cari order · 3 Update Pengerjaan per ukuran · 4 di Finishing · 5 Siap Kirim</td><td>Admin, Mandor, Karyawan produksi</td></tr>
<tr><td>🚚 Pengiriman per setel <b>(baru)</b></td><td>1 pilih order 1 SO · 2 isi setel per ukuran · 3 nomor SJ-…-n · 4 Riwayat & batal kirim terakhir</td><td>Admin, Gudang, Driver</td></tr>
<tr><td>🧾 Invoice & pembayaran SO <b>(baru)</b></td><td>1 Siap Ditagih · 2 Tagihkan · 3 cetak invoice gabungan · 4 Bayar (dibagi otomatis) · 5 sebutan DP / Pelunasan</td><td>Admin, Kasir</td></tr>
<tr><td>📊 Laporan Keuangan</td><td>1 Ringkasan · 2 Pesanan berjalan (bukan laba) · 3 Download Backup</td><td>Admin</td></tr>
<tr><td>💰 Dana Operasional</td><td>1 terima dana · 2 catat penggunaan · 3 saldo per karyawan</td><td>Admin, Kasir</td></tr></table>
<ul style="font-size:14px;margin:10px 0 0;padding-left:20px"><li>Tombol <b>❓ Panduan</b> di header (PC & HP) + Pusat Panduan (daftar tur, progres, tanda ADA FITUR BARU, sakelar tawaran).</li>
<li>Sambutan saat pertama masuk; tawaran kecil saat pertama buka menu yang punya tur.</li>
<li>Status “tur selesai” disimpan di perangkat (tanpa data baru di Supabase); kode tur dimuat hanya saat tur dibuka.</li>
<li>Uji otomatis: tur berjalan di PC & HP, Lewati/Kembali/Selesai, langkah tanpa menu dilewati, tanpa error, tidak mengubah data.</li></ul>
<div style="margin-top:8px;font-size:14px"><b>Paket 1 sudah selesai</b>, jadi tur langsung menjelaskan tampilan terbaru. Tombol back HP tetap ditunda (tidak termasuk Paket 2).</div></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-panduan-tur.html'), html);
  console.log('selesai', OUT);
})();
