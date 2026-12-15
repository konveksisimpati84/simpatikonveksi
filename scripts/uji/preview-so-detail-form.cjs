// Preview: Detail SO & form input SO yang lebih menarik dan mudah dipahami (iPad, HP, komputer).
// Layar asli aplikasi (header, menu, navigasi bawah). Isi detail / form diganti RANCANGAN BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-detail-form'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const tgl = (d) => { const x = new Date(now); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const NO = `SO-${YYMM}-0001`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i + h, size, qty, harga: h }));
const items = [
  { id: 'a', tipe: 'satuan', jenis: 'Bawahan Kemeja HW', sizes: [...sz({ S: 5, M: 5, L: 5 }, 20000), ...sz({ XL: 10 }, 25000)] },
  { id: 'b', tipe: 'satuan', jenis: 'Kemeja PDH', sizes: sz({ S: 5, M: 5, L: 5, XL: 10 }, 42000) },
];
const so = (n, extra) => ({ id: 'SO-p' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: tgl(0), deadline: tgl(16), pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '',
  items, dpMode: 'nominal', dpNominal: 600000, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const keSO = (p) => p.evaluate(() => { const b = [...document.querySelectorAll('aside button, nav button, button')].find(e => /^Sales Order/.test(e.innerText.trim()) && e.offsetParent); if (b) b.click(); return !!b; });
const keSOHp = async (p) => { if (!(await keSO(p))) { await p.click('[data-nav-menu-hp]'); await p.waitForTimeout(300); await keSO(p); } };
const gulir = (p, y) => p.evaluate((y) => { const m = document.querySelector('main') || document.scrollingElement; m.scrollTo(0, y); }, y);

const CSS = `
.pv{font-family:Inter,system-ui,sans-serif;color:#0f172a;font-size:14px}.pv *{box-sizing:border-box}
.pv-baru{outline:2.5px dashed #3b82f6;outline-offset:3px}
.pv-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pv-mut{color:#64748b;font-size:12.5px}
.pv-pill{border-radius:999px;padding:4px 11px;font-size:12px;font-weight:800;white-space:nowrap}
.p-siap{background:#dcfce7;color:#166534}.p-draf{background:#f1f5f9;color:#475569}
.pv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:12px;padding:10px 16px;font-weight:800;font-size:14px;white-space:nowrap;border:0}
.pv-pri{background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.28)}
.pv-sec{background:#fff;color:#334155;border:1px solid #cbd5e1}.pv-wa{background:#16a34a;color:#fff}.pv-amber{background:#f59e0b;color:#fff}
.pv-kartu{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:14px 16px;margin-bottom:12px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
.pv-kartu h4{margin:0 0 10px;font-size:15.5px;font-weight:900;display:flex;align-items:center;gap:8px}
.pv-bar-atas{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:9px 12px;margin-bottom:12px}
.pv-back{width:38px;height:38px;border-radius:12px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;flex:none}
.pv-hero{border-radius:22px;padding:16px 18px;color:#fff;background:linear-gradient(135deg,#1e3a8a,#4338ca 60%,#7c3aed);margin-bottom:12px}
.pv-hero .no{font-size:12px;font-weight:800;color:#c7d2fe}.pv-hero .inst{font-size:22px;font-weight:900;line-height:1.2;margin-top:2px}.pv-hero .sub{font-size:13px;color:#e0e7ff;margin-top:3px}
.pv-dl{background:rgba(255,255,255,.14);border-radius:14px;padding:6px 12px;text-align:center;flex:none}.pv-dl b{display:block;font-size:18px}.pv-dl small{font-size:11px;color:#c7d2fe}
.pv-step{display:flex;align-items:center;margin:14px 0 4px}
.pv-step .d{width:24px;height:24px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;flex:none;background:rgba(255,255,255,.22);color:#e0e7ff}
.pv-step .d.ok{background:#22c55e;color:#fff}.pv-step .d.now{background:#fff;color:#4338ca;box-shadow:0 0 0 4px rgba(255,255,255,.3)}
.pv-step .l{flex:1;height:3px;background:rgba(255,255,255,.22);margin:0 2px}.pv-step .l.ok{background:#22c55e}
.pv-stepl{display:flex;justify-content:space-between;font-size:11px;color:#c7d2fe;font-weight:700}.pv-stepl .now{color:#fff}.pv-stepl .ok{color:#bbf7d0}
.pv-uang{margin-top:14px;background:rgba(255,255,255,.1);border-radius:14px;padding:10px 12px}
.pv-uang .bar{height:10px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;display:flex;margin:6px 0}
.pv-uang .bar i{display:block;height:100%;background:#4ade80}
.pv-3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.pv-3 small{display:block;font-size:11px;color:#c7d2fe;font-weight:700}.pv-3 b{font-size:15.5px;white-space:nowrap}
.pv-langkah{border:2px solid #f59e0b;background:#fffbeb;border-radius:18px;padding:12px 14px;margin-bottom:12px;display:flex;align-items:center;gap:12px}
.pv-langkah .ik{width:42px;height:42px;border-radius:12px;background:#fde68a;display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}
.pv-tabs{display:flex;gap:4px;background:#e2e8f0;border-radius:14px;padding:4px;margin-bottom:12px}
.pv-tabs span{flex:1;text-align:center;font-size:12.5px;font-weight:800;color:#475569;padding:9px 2px;border-radius:10px;white-space:nowrap}
.pv-tabs span.on{background:#fff;color:#1d4ed8;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.pv-tabs em{font-style:normal;background:#16a34a;color:#fff;border-radius:99px;padding:0 6px;font-size:10.5px;margin-left:3px}
.pv-item{border:1px solid #e2e8f0;border-radius:16px;padding:12px 14px;margin-bottom:10px;background:#fff}
.pv-item .nm{font-weight:900;font-size:15px}.pv-item .rp{font-weight:900;font-size:15px}
.pv-uk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pv-uk span{background:#f1f5f9;border-radius:9px;padding:5px 10px;font-size:12.5px;font-weight:800;color:#334155}.pv-uk span i{font-style:normal;color:#64748b;font-weight:700;margin-right:4px}
.pv-hg{display:flex;justify-content:space-between;font-size:13px;color:#475569;margin-top:6px;border-top:1px dashed #e2e8f0;padding-top:6px}
.pv-tot{display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border-radius:14px;padding:10px 14px;font-size:14px;margin-top:4px}
.pv-info{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.pv-info div{background:#f8fafc;border-radius:12px;padding:8px 10px}.pv-info small{display:block;font-size:11px;color:#64748b;font-weight:700}.pv-info b{font-size:13.5px}
.pv-tl{position:relative;padding-left:26px}.pv-tl:before{content:'';position:absolute;left:9px;top:6px;bottom:6px;width:2px;background:#e2e8f0}
.pv-tl .t{position:relative;margin-bottom:12px}.pv-tl .t:before{content:'';position:absolute;left:-23px;top:14px;width:14px;height:14px;border-radius:99px;background:#16a34a;box-shadow:0 0 0 3px #dcfce7}
.pv-tl .t.nanti:before{background:#fff;border:2px dashed #94a3b8;box-shadow:none}
.pv-bayar{border:1px solid #bbf7d0;background:#f0fdf4;border-radius:14px;padding:10px 12px;display:flex;gap:12px;align-items:center}
.pv-bayar .th{width:52px;height:68px;border-radius:9px;border:1px solid #cbd5e1;background:#fff center/cover;flex:none}
.pv-tag{display:inline-block;background:#16a34a;color:#fff;border-radius:8px;padding:2px 9px;font-weight:900;font-size:12px}
.pv-kcl{display:inline-flex;align-items:center;gap:4px;border-radius:9px;padding:5px 10px;font-size:12px;font-weight:800;background:#fff;border:1px solid #cbd5e1;color:#334155}
.pv-nanti{border:2px dashed #cbd5e1;border-radius:14px;padding:10px 12px;color:#64748b;font-size:13px}
.pv-plus{display:flex;align-items:center;justify-content:center;gap:6px;border:2px dashed #86efac;border-radius:14px;padding:11px;font-weight:900;color:#15803d;background:#f0fdf4}
.pv-alur{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;flex-wrap:wrap}
.pv-alur span{background:#f1f5f9;border-radius:10px;padding:6px 10px}.pv-alur span.ok{background:#dcfce7;color:#166534}.pv-alur span.now{background:#dbeafe;color:#1d4ed8}
.pv-aksi-bawah{display:flex;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:8px;margin-top:8px;box-shadow:0 -4px 14px rgba(15,23,42,.06)}
.pv-aksi-bawah .pv-btn{flex:1;padding:11px 6px;font-size:13.5px}
.pv-2kol{display:grid;grid-template-columns:1.45fr 1fr;gap:16px;align-items:start}
/* form */
.pv-fstep{display:flex;gap:6px;margin-bottom:12px}.pv-fstep span{flex:1;text-align:center;border-radius:12px;padding:8px 4px;font-size:12.5px;font-weight:800;background:#fff;border:1px solid #e2e8f0;color:#64748b;white-space:nowrap}
.pv-fstep span.ok{background:#dcfce7;border-color:#bbf7d0;color:#166534}.pv-fstep span.now{background:#2563eb;border-color:#2563eb;color:#fff}
.pv-sek{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:14px 16px;margin-bottom:12px}
.pv-sek h4{margin:0 0 12px;font-size:16px;font-weight:900;display:flex;align-items:center;gap:10px}
.pv-sek h4 .n{width:28px;height:28px;border-radius:99px;background:#2563eb;color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}
.pv-sek h4 .n.ok{background:#16a34a}
.pv-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.pv-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px 12px}
.pv-f label{display:block;font-size:12px;font-weight:800;color:#475569;margin-bottom:4px}
.pv-in{border:1.5px solid #cbd5e1;border-radius:12px;padding:10px 12px;font-size:14.5px;background:#fff;min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:6px}
.pv-in.isi{border-color:#93c5fd}.pv-in.kosong{color:#94a3b8}
.pv-hint{font-size:12px;margin-top:4px;font-weight:700}.ok-t{color:#15803d}.warn-t{color:#b45309}
.pv-chipk{display:inline-block;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:800;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;margin:4px 4px 0 0}
.pv-pilih{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
.pv-pilih div{border:2px solid #e2e8f0;border-radius:16px;padding:10px 12px;display:flex;gap:10px;align-items:center}.pv-pilih div.on{border-color:#2563eb;background:#eff6ff}
.pv-pilih b{display:block;font-size:14px}.pv-pilih i{font-style:normal;font-size:26px}
.pv-ukg{display:grid;gap:6px;margin-top:10px}
.pv-ukg .h,.pv-ukg .c{text-align:center;font-size:13px;font-weight:800;border-radius:10px;padding:8px 2px}
.pv-ukg .h{background:#1e3a8a;color:#fff}.pv-ukg .c{border:1.5px solid #cbd5e1;background:#fff}.pv-ukg .c.b{border-color:#f59e0b;background:#fffbeb}
.pv-ukg .lb{font-size:11.5px;font-weight:800;color:#64748b;display:flex;align-items:center}
.pv-ukg .tm{border:1.5px dashed #94a3b8;color:#64748b;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:900}
.pv-ringkas-it{display:flex;align-items:center;gap:10px;border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin-top:10px;background:#f8fafc}
.pv-seg{display:flex;gap:6px;flex-wrap:wrap}.pv-seg span{border:1.5px solid #cbd5e1;border-radius:12px;padding:9px 14px;font-weight:800;font-size:13.5px;background:#fff}.pv-seg span.on{border-color:#2563eb;background:#2563eb;color:#fff}
.pv-dpbar{height:12px;border-radius:99px;background:#e2e8f0;overflow:hidden;display:flex;margin:10px 0 6px}.pv-dpbar i{display:block;height:100%}
.pv-cek div{font-size:13.5px;padding:5px 0}
.pv-simpan{display:flex;align-items:center;gap:10px;background:#0f172a;color:#fff;border-radius:18px;padding:10px 12px 10px 16px;box-shadow:0 8px 24px rgba(15,23,42,.25)}
.pv-simpan .tt{flex:1;min-width:0}.pv-simpan small{display:block;color:#94a3b8;font-size:11.5px;font-weight:700}.pv-simpan b{font-size:18px}
`;
const STEP = ['Draf', 'Approval', 'DP', 'Produksi', 'Kirim', 'Selesai'];
const stepper = (now) => `<div class="pv-step">${STEP.map((s, i) => `${i ? `<div class="l ${i <= now ? 'ok' : ''}"></div>` : ''}<div class="d ${i < now ? 'ok' : i === now ? 'now' : ''}">${i < now ? '✓' : i + 1}</div>`).join('')}</div>
  <div class="pv-stepl">${STEP.map((s, i) => `<span class="${i < now ? 'ok' : i === now ? 'now' : ''}">${s}</span>`).join('')}</div>`;
const hero = (hp) => `<div class="pv-hero pv-baru"><div class="pv-row" style="align-items:flex-start">
    <div style="min-width:0"><div class="no">${NO} · dibuat ${new Date(tgl(0)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div><div class="inst">SMA Contoh Sepanjang</div><div class="sub">👤 Bapak Andi (contoh) · 📣 Rina</div></div>
    <div class="pv-dl"><small>Deadline</small><b>16 hari</b><small>${new Date(tgl(16)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</small></div></div>
  ${stepper(3)}
  <div class="pv-uang"><div class="pv-3" style="${hp ? 'font-size:12px' : ''}"><div><small>Total pesanan</small><b>${hp ? 'Rp 1,6 jt' : 'Rp 1.600.000'}</b></div><div><small>Sudah dibayar</small><b style="color:#86efac">${hp ? 'Rp 600 rb' : 'Rp 600.000'}</b></div><div><small>Sisa</small><b style="color:#fde68a">${hp ? 'Rp 1 jt' : 'Rp 1.000.000'}</b></div></div>
    <div class="bar"><i style="width:37.5%"></i></div><div style="font-size:11.5px;color:#c7d2fe">Sudah dibayar 37% · barang dikirim 0%${hp ? '' : ' · DP diminta Rp 600.000 ✓ lunas'}</div></div></div>`;
const langkah = (hp) => `<div class="pv-langkah pv-baru" style="${hp ? 'flex-wrap:wrap' : ''}"><div class="ik">👉</div><div style="flex:1;min-width:0"><div style="font-weight:900;color:#92400e">Langkah berikutnya</div>
  <div style="font-size:13.5px;color:#78350f">DP sudah masuk ✓. Jadikan <b>2 barang</b> order produksi.</div></div><span class="pv-btn pv-amber" style="${hp ? 'width:100%' : ''}">🏭 Buat order produksi</span></div>`;
const tabs = (on, hp) => `<div class="pv-tabs pv-baru">${[['pesanan', '📋 Pesanan'], ['bayar', '💰 Bayar<em>1</em>'], ['kirim', hp ? '🚚 Kirim' : '🚚 Kirim & tagih'], ['link', '🔗 Link'], ['riwayat', hp ? '🕘' : '🕘 Riwayat']].map(([k, l]) => `<span class="${k === on ? 'on' : ''}">${l}</span>`).join('')}</div>`;
const pesanan = `<div class="pv-item"><div class="pv-row"><span class="nm">👖 Bawahan Kemeja HW</span><span class="rp">Rp 550.000</span></div>
    <div class="pv-mut">25 pcs · 2 harga · <span style="color:#b45309;font-weight:800">⏳ belum jadi order</span> <span class="pv-kcl" style="color:#1d4ed8;border-color:#93c5fd">＋ Buat order</span></div>
    <div class="pv-uk"><span><i>S</i>5</span><span><i>M</i>5</span><span><i>L</i>5</span><span><i>XL</i>10</span></div>
    <div class="pv-hg"><span>S · M · L — 15 pcs × Rp 20.000</span><b>Rp 300.000</b></div><div class="pv-hg" style="border:0;padding-top:2px"><span>XL — 10 pcs × Rp 25.000</span><b>Rp 250.000</b></div></div>
  <div class="pv-item"><div class="pv-row"><span class="nm">👔 Kemeja PDH</span><span class="rp">Rp 1.050.000</span></div>
    <div class="pv-mut">25 pcs × Rp 42.000 · <span style="color:#b45309;font-weight:800">⏳ belum jadi order</span> <span class="pv-kcl" style="color:#1d4ed8;border-color:#93c5fd">＋ Buat order</span></div>
    <div class="pv-uk"><span><i>S</i>5</span><span><i>M</i>5</span><span><i>L</i>5</span><span><i>XL</i>10</span></div></div>
  <div class="pv-tot"><span>Total pesanan · 50 pcs</span><b style="font-size:17px">Rp 1.600.000</b></div>`;
const info = (kol) => `<div class="pv-kartu"><h4>👤 Data pemesan</h4><div class="pv-info" style="grid-template-columns:repeat(${kol},1fr)">
  <div><small>Pemesan (yang ditagih)</small><b>Bapak Andi (contoh)</b></div><div><small>Instansi / sekolah</small><b>SMA Contoh Sepanjang</b></div><div><small>Marketing</small><b>Rina (contoh)</b></div>
  <div><small>Tanggal SO</small><b>${new Date(tgl(0)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</b></div><div><small>Deadline</small><b>${new Date(tgl(16)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</b></div>
  <div><small>No. HP customer</small><b style="color:#b45309">belum diisi · ＋ isi</b></div></div></div>`;
const bayar = `<div class="pv-tl">
  <div class="t"><div class="pv-bayar"><div class="th" style="background-image:url(__BUKTI__)"></div><div style="flex:1;min-width:0">
    <div class="pv-row"><span><span class="pv-tag">DP 1</span> <b style="font-size:16px;margin-left:4px">Rp 600.000</b></span><span style="color:#15803d;font-weight:900;font-size:13px">✓ diterima</span></div>
    <div class="pv-mut" style="margin-top:3px">Transfer · ${new Date(tgl(0)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} · dicek Super Admin · KW-${YYMM}-0001-1</div>
    <div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap"><span class="pv-kcl">🖨 Kwitansi</span><span class="pv-kcl">🔍 Bukti</span><span class="pv-kcl">⋯ Lainnya</span></div></div></div></div>
  <div class="t nanti"><div class="pv-nanti"><b style="color:#334155">Pelunasan · Rp 1.000.000</b><br>Ditagih saat barang dikirim (menu Invoice → 📦 Siap Ditagih)</div></div></div>
  <div class="pv-plus">＋ Catat pembayaran (tunai / transfer)</div>`;
const kirim = `<div class="pv-alur"><span class="ok">✓ DP masuk</span>→<span class="now">🏭 Produksi</span>→<span>🚚 Kirim</span>→<span>🧾 Tagih</span>→<span>💵 Lunas</span></div>
  <div class="pv-g3" style="margin-top:12px"><div class="pv-info" style="display:block"><div><small>Sudah dikirim</small><b>Rp 0</b><div class="pv-mut">0 dari 50 pcs</div></div></div>
  <div class="pv-info" style="display:block"><div><small>Tagihan sekarang</small><b>Rp 0</b><div class="pv-mut">dikirim − dibayar</div></div></div>
  <div class="pv-info" style="display:block"><div><small>Uang muka tersisa</small><b style="color:#15803d">Rp 600.000</b><div class="pv-mut">dipakai kiriman ke-1</div></div></div></div>
  <div class="pv-nanti" style="margin-top:12px">📦 Belum ada kiriman. Barang dikirim lewat menu <b>Pengiriman</b> (per setel) → muncul di sini dengan tanda <b>Ditagih</b> / <b>Siap ditagih</b>.</div>`;
const link = `<div class="pv-row" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:14px;padding:10px 12px"><div style="min-width:0"><b style="color:#166534">🔗 Link customer aktif</b><div class="pv-mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">…/#so=SOL-•••••• · customer bisa lihat status & upload bukti</div></div><span class="pv-kcl">📋 Salin</span></div>
  <div style="display:flex;gap:8px;margin-top:10px"><span class="pv-btn pv-wa" style="flex:1">💬 Kirim via WhatsApp</span><span class="pv-btn pv-sec">📋 Salin pesan</span></div>
  <div style="margin-top:10px;font-size:13px;font-weight:800;color:#1d4ed8">▾ Lihat isi pesan WA</div>
  <div class="pv-mut" style="margin-top:8px">🔄 Ganti link · ⛔ Cabut link</div>`;
const riwayat = `<div class="pv-mut" style="line-height:1.9;font-size:13px">${new Date(tgl(0)).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} 09.26 · ✅ DP 1 diterima (Super Admin)<br>09.20 · 📸 Customer upload bukti transfer<br>08.50 · 🔗 Link customer dibuat<br>08.45 · ✅ Disetujui Super Admin<br>08.30 · 📤 Diajukan · ✍️ Dibuat oleh Admin</div>`;
const aksiBawah = `<div class="pv-aksi-bawah pv-baru"><span class="pv-btn pv-sec">🖨 Cetak SO</span><span class="pv-btn pv-wa">💬 WA</span><span class="pv-btn pv-sec">✏️ Ubah</span><span class="pv-btn pv-sec" style="flex:0 0 52px">⋯</span></div>`;
const barAtas = `<div class="pv-bar-atas pv-baru"><span class="pv-back">←</span><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:15px">${NO}</div><div class="pv-mut" style="font-size:11.5px">Sales Order › Detail</div></div><span class="pv-pill p-siap">🟢 Siap produksi</span></div>`;
const isiTab = { pesanan: pesanan + '<div style="height:12px"></div>' + info(2), bayar: `<div class="pv-kartu"><h4>💰 Pembayaran <span class="pv-mut" style="margin-left:auto;font-weight:700">Dibayar <b style="color:#15803d">Rp 600.000</b> · sisa <b>Rp 1.000.000</b></span></h4>${bayar}</div>`,
  kirim: `<div class="pv-kartu"><h4>🚚 Kirim & tagih</h4>${kirim}</div>`, link: `<div class="pv-kartu"><h4>🔗 Link customer</h4>${link}</div><div class="pv-kartu"><h4>🕘 Riwayat</h4>${riwayat}</div>` };
const detailTab = (tab, hp) => `<div class="pv">${barAtas}${hero(hp)}${langkah(hp)}${tabs(tab, hp)}${isiTab[tab]}${aksiBawah}</div>`;
const detailPc = `<div class="pv"><div class="pv-row" style="margin-bottom:12px"><div style="display:flex;align-items:center;gap:10px"><span class="pv-back pv-baru">←</span><div><div style="font-weight:900;font-size:18px">${NO} <span class="pv-pill p-siap" style="vertical-align:middle;margin-left:6px">🟢 Siap produksi</span></div><div class="pv-mut">Sales Order › Detail</div></div></div>
  <div style="display:flex;gap:8px" class="pv-baru"><span class="pv-btn pv-sec">🖨 Cetak SO</span><span class="pv-btn pv-wa">💬 Kirim WA</span><span class="pv-btn pv-sec">✏️ Ubah</span><span class="pv-btn pv-sec" style="color:#b91c1c;border-color:#fecaca">✖ Batalkan</span></div></div>
  <div class="pv-2kol"><div>${hero(false)}${langkah(false)}<div class="pv-kartu"><h4>📋 Barang pesanan</h4>${pesanan}</div>${info(3)}</div>
  <div><div class="pv-kartu pv-baru"><h4>💰 Pembayaran</h4>${bayar}</div><div class="pv-kartu"><h4>🚚 Kirim & tagih</h4>${kirim}</div><div class="pv-kartu"><h4>🔗 Link customer</h4>${link}</div><div class="pv-kartu"><h4>🕘 Riwayat</h4>${riwayat}</div></div></div></div>`;

// ---------- Form ----------
const ukGrid = (hp) => {
  const uk = ['S', 'M', 'L', 'XL', 'XXL'], jml = ['5', '5', '5', '10', ''], hrg = ['20.000', '20.000', '20.000', '25.000', ''];
  if (hp) return `<div class="pv-ukg" style="grid-template-columns:64px 1fr 1fr"><div class="lb">Ukuran</div><div class="lb" style="justify-content:center">Jumlah</div><div class="lb" style="justify-content:center">Harga / pcs</div>
  ${uk.slice(0, 4).map((u, i) => `<div class="h">${u}</div><div class="c">${jml[i]}</div><div class="c ${i === 3 ? 'b' : ''}">${hrg[i]}</div>`).join('')}<div class="tm" style="grid-column:1 / -1;padding:8px">＋ Ukuran (XXL, 3XL, angka…)</div></div>`;
  const kol = `grid-template-columns:74px repeat(5,1fr) 44px`;
  return `<div class="pv-ukg" style="${kol}"><div></div>${uk.map(u => `<div class="h">${u}</div>`).join('')}<div class="tm">＋</div>
  <div class="lb">Jumlah</div>${jml.map(j => `<div class="c" style="${j ? '' : 'color:#cbd5e1'}">${j || '0'}</div>`).join('')}<div></div>
  <div class="lb">Harga</div>${hrg.map((h, i) => `<div class="c ${i === 3 ? 'b' : ''}" style="${h ? '' : 'color:#cbd5e1'};font-size:${hp ? '11px' : '13px'}">${h || '—'}</div>`).join('')}<div></div></div>`;
};
const form = (hp) => `<div class="pv">
  <div class="pv-row" style="margin-bottom:10px"><div style="display:flex;align-items:center;gap:10px"><span class="pv-back">←</span><div><div style="font-weight:900;font-size:19px">＋ Sales Order Baru</div><div class="pv-mut">Isi 3 bagian, lalu periksa & simpan</div></div></div></div>
  <div class="pv-fstep pv-baru"><span class="ok">① Pemesan ✓</span><span class="now">② Barang</span><span>③ DP</span><span>④ Periksa</span></div>
  <div class="pv-sek pv-baru"><h4><span class="n ok">✓</span>Pemesan & jadwal</h4>
    <div class="${hp ? '' : 'pv-g2'} pv-f" style="${hp ? 'display:grid;gap:10px' : ''}">
      <div><label>Pemesan (yang ditagih) *</label><div class="pv-in isi">Bapak Andi (contoh)<span>▾</span></div><div class="pv-hint ok-t">✓ Klien lama · 3 pesanan sebelumnya · Price List ada</div></div>
      <div><label>Instansi / sekolah *</label><div class="pv-in isi">SMA Contoh Sepanjang<span>▾</span></div></div>
      <div><label>Marketing</label><div class="pv-in isi">Rina (contoh)<span>▾</span></div></div>
      <div><label>No. HP customer (untuk WA)</label><div class="pv-in kosong">08xx…</div><div class="pv-hint warn-t">Isi supaya link bisa langsung dikirim ke WA customer</div></div>
      <div><label>Tanggal SO</label><div class="pv-in">${new Date(tgl(0)).toLocaleDateString('id-ID')}<span>📅</span></div></div>
      <div><label>Deadline *</label><div class="pv-in isi">${new Date(tgl(16)).toLocaleDateString('id-ID')}<span>📅</span></div><div><span class="pv-chipk">+14 hari</span><span class="pv-chipk">+21 hari</span><span class="pv-chipk">+30 hari</span> <span class="pv-hint ok-t">16 hari lagi</span></div></div>
    </div></div>
  <div class="pv-sek pv-baru"><h4><span class="n">2</span>Barang pesanan</h4>
    <div class="pv-item" style="border:2px solid #93c5fd">
      <div class="pv-row"><span class="nm">👖 Barang 1 · satuan</span><span class="pv-mut">🗑 hapus</span></div>
      <div class="pv-f" style="margin-top:8px"><label>Jenis barang *</label><div class="pv-in isi">Bawahan Kemeja HW<span>▾</span></div><div class="pv-hint ok-t">💡 Price List customer: Rp 20.000 / pcs (terakhir) · <u>pakai</u></div></div>
      ${ukGrid(hp)}
      <div class="pv-row" style="margin-top:10px"><span style="font-size:12.5px;font-weight:800;color:#b45309">☑ Harga beda per ukuran <span class="pv-mut">(kotak kuning = beda)</span></span><span style="font-weight:900">25 pcs · Rp 550.000</span></div>
    </div>
    <div class="pv-ringkas-it"><span style="font-size:22px">👔</span><div style="flex:1;min-width:0"><b>Barang 2 · Kemeja PDH</b><div class="pv-mut">S 5 · M 5 · L 5 · XL 10 · 25 pcs × Rp 42.000</div>${hp ? '<b>Rp 1.050.000</b>' : ''}</div>${hp ? '' : '<b>Rp 1.050.000</b>'}<span class="pv-kcl">✏️ buka</span></div>
    <div class="pv-pilih" style="margin:12px 0 0;${hp ? 'grid-template-columns:1fr' : ''}"><div><i>👕</i><span><b>＋ Barang satuan</b><span class="pv-mut">1 jenis, jumlah & harga per ukuran</span></span></div><div><i>📦</i><span><b>＋ Paket / setelan</b><span class="pv-mut">mis. kemeja + celana per setel</span></span></div></div>
  </div>
  <div class="pv-sek pv-baru"><h4><span class="n">3</span>DP yang diminta</h4>
    <div class="pv-seg"><span>Tanpa DP</span><span>30%</span><span>50%</span><span class="on">Rp nominal</span><span>🪜 Bertahap</span></div>
    <div class="pv-f" style="margin-top:10px;max-width:260px"><div class="pv-in isi">Rp 600.000</div></div>
    <div class="pv-dpbar"><i style="width:37.5%;background:#2563eb"></i><i style="width:62.5%;background:#cbd5e1"></i></div>
    <div class="pv-row" style="font-size:13px"><span><b style="color:#1d4ed8">DP Rp 600.000</b> (37%) sebelum produksi</span><span>Sisa <b>Rp 1.000.000</b> ditagih saat dikirim</span></div></div>
  <div class="pv-sek pv-baru"><h4><span class="n">4</span>Periksa sebelum simpan</h4>
    <div class="pv-cek"><div class="ok-t">✓ Pemesan & instansi terisi</div><div class="ok-t">✓ 2 barang · 50 pcs · Rp 1.600.000</div><div class="ok-t">✓ Deadline 16 hari lagi</div><div class="warn-t">⚠ No. HP customer kosong — link WA harus pilih kontak sendiri</div></div>
    <div class="pv-f" style="margin-top:8px"><label>Catatan (opsional)</label><div class="pv-in kosong">Catatan untuk tim / customer</div></div></div>
  <div class="pv-simpan pv-baru"><div class="tt"><small>Total · DP</small><b>Rp 1.600.000</b> <span style="color:#93c5fd;font-weight:800;font-size:13px">· DP Rp 600.000</span></div><span class="pv-btn pv-sec" style="padding:10px 12px">💾 Draf</span><span class="pv-btn pv-pri" style="padding:10px 12px">📤 Simpan & ajukan</span></div>
</div>`;

(async () => {
  const bukti = async (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 240; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 240, 400); g.fillStyle = '#2563eb'; g.fillRect(0, 0, 240, 50); g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText('BUKTI TRANSFER', 20, 31);
    g.fillStyle = '#334155'; g.font = '13px sans-serif'; ['Dari: rekening contoh', 'Ke: Simpati Konveksi', 'Transfer online', 'Catatan: DP seragam', 'Rp600.000', 'BERHASIL ✓'].forEach((t, i) => { g.fillText(t, 20, 90 + i * 45); g.fillRect(20, 102 + i * 45, 200, 1); }); return c.toDataURL('image/jpeg', 0.7); });
  // foto bukti contoh dibuat di browser lalu dipakai sebagai data bukti
  let FOTO = '';
  { const { b, p } = await buka({}); FOTO = await bukti(p); await b.close(); }
  const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', clientDpPayments: [] }], templates: { companyName: 'Simpati Konveksi' },
    salesOrders: [so(1, { status: 'siap', disetujuiAt: iso, disetujuiOleh: 'Super Admin', shareToken: 'SOL-contoh0000000000000a', dpDiterima: 600000,
      dpKeputusan: [{ id: 'K1', buktiId: 'B1', status: 'diterima', nominal: 600000, tanggal: tgl(0), metode: 'Transfer', oleh: 'Super Admin', at: iso }] }), so(2, { status: 'draf' })],
    soBukti: [{ id: 'B1', soId: 'SO-p1', nominal: 600000, catatan: '', foto: ['img:sob:B1:1'], at: iso, _syncUpdatedAt: iso }], 'img:sob:B1:1': FOTO,
    _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
  const pasang = async (p, sel, html) => { await p.evaluate(([css, sel, html]) => { if (!document.getElementById('pv-css')) { const st = document.createElement('style'); st.id = 'pv-css'; st.textContent = css; document.head.appendChild(st); } const el = document.querySelector(sel); el.innerHTML = html; el.className = ''; el.style.maxWidth = '1200px'; }, [CSS, sel, html.replace('__BUKTI__', FOTO)]); await gulir(p, 0); };
  const layar = [['ipad', { width: 744, height: 1133 }, true], ['hp', { width: 390, height: 844 }, true], ['pc', { width: 1366, height: 900 }, false]];
  for (const [nama, vp, mobile] of layar) {
    // Detail: lama
    let { b, p, errs } = await buka({ data, mobile, viewport: vp, dpr: 2 });
    if (mobile) await keSOHp(p); else await keSO(p);
    await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    if (nama === 'ipad') { await foto(p, `${nama}-detail-lama-1`); await gulir(p, 1000); await foto(p, `${nama}-detail-lama-2`); await gulir(p, 2000); await foto(p, `${nama}-detail-lama-3`); }
    // Detail: baru
    if (nama === 'pc') { await pasang(p, '[data-so-detail]', detailPc); await foto(p, 'pc-detail-baru-1'); await gulir(p, 620); await foto(p, 'pc-detail-baru-2'); }
    else for (const t of (nama === 'ipad' ? ['pesanan', 'bayar', 'kirim', 'link'] : ['pesanan', 'bayar'])) { await pasang(p, '[data-so-detail]', detailTab(t, nama === 'hp')); if (t !== 'pesanan' || nama === 'hp') await gulir(p, nama === 'hp' ? (t === 'pesanan' ? 0 : 430) : 360); await foto(p, `${nama}-detail-baru-${t}`); if (nama === 'hp' && t === 'pesanan') { await gulir(p, 700); await foto(p, 'hp-detail-baru-pesanan-2'); } }
    if (errs.length) console.log('errs', nama, errs);
    await b.close();
    // Form: lama & baru
    ({ b, p, errs } = await buka({ data, mobile, viewport: vp, dpr: 2 }));
    if (mobile) await keSOHp(p); else await keSO(p);
    await p.waitForTimeout(700); await p.click(`[data-so-baris="SO-${YYMM}-0002"]`); await p.waitForTimeout(700); await p.click('[data-so-ubah]'); await p.waitForTimeout(800);
    if (nama !== 'hp') { await foto(p, `${nama}-form-lama-1`); await gulir(p, nama === 'pc' ? 800 : 1000); await foto(p, `${nama}-form-lama-2`); }
    await pasang(p, '[data-so-form]', form(nama === 'hp'));
    await foto(p, `${nama}-form-baru-1`);
    for (const [i, y] of (nama === 'hp' ? [[2, 640], [3, 1300], [4, 1900]] : nama === 'ipad' ? [[2, 700], [3, 1250]] : [[2, 560], [3, 1100]])) { await gulir(p, y); await foto(p, `${nama}-form-baru-${i}`); }
    if (errs.length) console.log('errs form', nama, errs);
    await b.close();
  }
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: Detail SO & Input SO lebih mudah</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}
img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{font-size:14px;color:#374151;margin-bottom:10px}.saran{border-left:5px solid #2563eb}.j{display:block;font-size:13px;margin:0 0 6px;color:#111827}
.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}.tiga{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}.lama b.j{color:#b91c1c}.baru b.j{color:#1d4ed8}
ul{margin:6px 0 0;padding-left:20px}li{margin:3px 0;font-size:14px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 9px;text-align:left;vertical-align:top}table.m th{background:#f9fafb}
@media(max-width:700px){.dua,.tiga{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>📄 Sales Order lebih menarik & mudah dipahami — Detail SO + Input SO</h1><div class="t">Tampilan asli aplikasi v2026.12.15-11 + usulan · data contoh · garis biru putus-putus = BARU · <b>belum dikerjakan</b></div>
<div class="k saran"><b>Jawaban: bisa.</b> Masalah sekarang: detail SO panjang ke bawah (link + pesan WA memakan tempat, data pemesan & barang ada di paling bawah), dan form input semua kotak terlihat sama.
<div class="dua" style="margin-top:10px"><div><b>Detail SO</b><ul>
<li><b>Kartu atas berwarna</b>: nama instansi besar, pemesan · marketing, sisa hari deadline, 6 tahap (Draf → Selesai), 3 angka uang (total, dibayar, sisa) + garis kemajuan.</li>
<li><b>👉 Langkah berikutnya</b> dengan 1 tombol besar yang berganti sesuai status (Ajukan approval → Kirim link → Cek bukti DP → Buat order → Kirim → Tagih → Lunas).</li>
<li>iPad & HP: isi dibagi <b>tab</b> Pesanan · Bayar · Kirim & tagih · Link · Riwayat — tidak perlu gulir panjang. Komputer: 2 kolom tanpa tab.</li>
<li><b>Pembayaran = garis waktu</b>: DP 1 ✓ (foto bukti kecil, 🖨 Kwitansi, 🔍 Bukti, ⋯ Lainnya berisi Sebutan/Hapus), lalu Pelunasan yang akan datang.</li>
<li>Barang jadi kartu: kotak ukuran + harga per kelompok, status order + <b>＋ Buat order</b> per barang.</li>
<li>Link customer ringkas: pesan WA dilipat (<i>Lihat isi pesan</i>), Ganti/Cabut dibuat kecil.</li>
<li>Tombol tetap di bawah: 🖨 Cetak SO · 💬 WA · ✏️ Ubah · ⋯ (Batalkan).</li></ul></div>
<div><b>Input SO</b><ul>
<li>Penunjuk <b>① Pemesan ② Barang ③ DP ④ Periksa</b> (hijau bila bagian itu lengkap).</li>
<li>Pemesan & jadwal 2 kolom; tanda klien lama; tombol cepat deadline <b>+14 / +21 / +30 hari</b> + "16 hari lagi".</li>
<li>Barang: <b>tabel ukuran</b> (Jumlah & Harga) dalam 1 kotak, harga beda ukuran ditandai kuning, saran Price List dengan tombol "pakai". Barang lain diringkas 1 baris (✏️ buka) supaya form tidak panjang.</li>
<li>DP: tombol pilihan besar (Tanpa DP / 30% / 50% / Nominal / 🪜 Bertahap) + garis DP vs sisa.</li>
<li><b>Periksa sebelum simpan</b>: daftar ✓ / ⚠ (mis. No. HP kosong).</li>
<li>Bar bawah: Total · DP + 💾 Draf + <b>📤 Simpan & ajukan</b> (baru: sekali tekan langsung diajukan approval).</li></ul></div></div></div>
<div class="k"><h2>1. Detail SO di iPad — sekarang</h2><div class="ket">Harus digulir jauh: link + pesan WA, 5 kotak angka, baru pembayaran; data pemesan & barang di paling bawah.</div><div class="tiga lama"><div><b class="j">Atas</b>${img('ipad-detail-lama-1')}</div><div><b class="j">Tengah</b>${img('ipad-detail-lama-2')}</div><div><b class="j">Bawah</b>${img('ipad-detail-lama-3')}</div></div></div>
<div class="k"><h2>2. Detail SO di iPad — usulan (tab)</h2><div class="ket">Kartu atas + Langkah berikutnya selalu terlihat. Ketuk tab untuk isi lainnya.</div><div class="dua baru"><div><b class="j">Tab 📋 Pesanan</b>${img('ipad-detail-baru-pesanan')}</div><div><b class="j">Tab 💰 Bayar</b>${img('ipad-detail-baru-bayar')}</div><div><b class="j">Tab 🚚 Kirim & tagih</b>${img('ipad-detail-baru-kirim')}</div><div><b class="j">Tab 🔗 Link (+ Riwayat)</b>${img('ipad-detail-baru-link')}</div></div></div>
<div class="k"><h2>3. Detail SO di HP & komputer — usulan</h2><div class="tiga baru"><div><b class="j">HP: atas</b>${img('hp-detail-baru-pesanan')}</div><div><b class="j">HP: barang</b>${img('hp-detail-baru-pesanan-2')}</div><div><b class="j">HP: tab Bayar</b>${img('hp-detail-baru-bayar')}</div></div>
<div class="dua baru" style="margin-top:14px"><div><b class="j">Komputer: 2 kolom (atas)</b>${img('pc-detail-baru-1')}</div><div><b class="j">Komputer: digulir</b>${img('pc-detail-baru-2')}</div></div></div>
<div class="k"><h2>4. Input SO — sekarang</h2><div class="dua lama"><div><b class="j">iPad: atas</b>${img('ipad-form-lama-1')}</div><div><b class="j">iPad: barang</b>${img('ipad-form-lama-2')}</div></div></div>
<div class="k"><h2>5. Input SO di iPad — usulan</h2><div class="tiga baru"><div><b class="j">① Pemesan & ② Barang</b>${img('ipad-form-baru-1')}</div><div><b class="j">② Barang · ③ DP · ④ Periksa</b>${img('ipad-form-baru-2')}</div><div><b class="j">Bar simpan</b>${img('ipad-form-baru-3')}</div></div></div>
<div class="k"><h2>6. Input SO di HP — usulan</h2><div class="ket">Di HP tabel ukuran dibuat ke bawah (1 baris = 1 ukuran) supaya kotak tidak sempit.</div><div class="tiga baru"><div>${img('hp-form-baru-1')}</div><div>${img('hp-form-baru-2')}</div><div>${img('hp-form-baru-3')}</div></div><div class="tiga baru" style="margin-top:12px"><div>${img('hp-form-baru-4')}</div></div></div>
<div class="k"><h2>7. Input SO di komputer — usulan</h2><div class="dua baru"><div>${img('pc-form-baru-1')}</div><div>${img('pc-form-baru-2')}</div></div></div>
<div class="k"><h2>Catatan jujur</h2><table class="m">
<tr><th>Yang berubah</th><td>Hanya tampilan detail SO & form SO. Data, perhitungan (DP, 5 angka, pembayaran), hak akses, link customer, cetak — tetap sama.</td></tr>
<tr><th>Kecepatan & biaya</th><td>Tidak lebih lambat (tab justru menggambar lebih sedikit sekaligus). Biaya Supabase tidak naik (tidak ada data baru).</td></tr>
<tr><th>Yang ikut disesuaikan</th><td>Tur 📄 Sales Order & jawaban 💬 Tanya, uji otomatis SO (penanda tetap dipertahankan).</td></tr>
<tr><th>Fitur kecil baru</th><td>Tombol cepat deadline (+14/+21/+30), "Simpan & ajukan" sekali tekan, tombol "pakai" harga Price List, ringkasan barang yang bisa dilipat, daftar Periksa sebelum simpan.</td></tr>
<tr><th>Risiko</th><td>Pengguna perlu membiasakan diri dengan tab (dibantu tur Panduan). Tampilan lama tidak bisa dipilih lagi setelah diganti.</td></tr></table>
<div style="margin-top:10px;font-size:14px"><b>Perlu keputusan:</b><ol style="margin:6px 0 0;padding-left:20px;font-size:14px">
<li>iPad/HP: pakai <b>tab</b> (saran) atau tetap 1 halaman panjang dengan kartu yang bisa dilipat?</li>
<li>Tombol <b>📤 Simpan & ajukan</b> sekali tekan — mau ditambah? (Draf tetap ada.)</li>
<li>Warna kartu atas biru-ungu seperti contoh — sudah cocok?</li></ol></div></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-so-detail-form.html'), html);
  console.log('selesai', OUT, fs.readdirSync(OUT).join(' '));
})().catch(e => { console.error(e); process.exit(1); });
