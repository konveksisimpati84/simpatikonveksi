// Preview: tampilan menu Sales Order yang lebih menarik & mudah dipahami (daftar + detail, HP & komputer).
// Layar asli aplikasi (menu, header, navigasi bawah) — isi menu Sales Order diganti rancangan BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-tampilan-baru'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const T = (d) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const so = (n, extra) => ({ id: 'SO-s' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: T(n + 2), deadline: '2027-01-' + (10 + n), pemesan: 'Andris (contoh)', clientId: 'C1', instansi: 'AMM Sepanjang (contoh)', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'a', tipe: 'satuan', jenis: 'Kemeja PDH', sizes: [...sz({ S: 5, M: 10, L: 10 }, 95000), ...sz({ XL: 5 }, 105000)] }],
  dpMode: 'persen', dpPersen: 30, riwayat: [{ at: iso, oleh: 'Admin', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso, ...extra });
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [{ id: 'C1', name: 'Andris (contoh)', clientDpPayments: [] }],
  templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so(1, { status: 'produksi' }), so(2, { status: 'menunggu' })], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso, clients: iso } };
const foto = async (p, nama) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84 }); };
const keSO = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());

// ---------- gaya rancangan baru (hanya untuk preview) ----------
const CSS = `
.pv{font-family:Inter,system-ui,sans-serif;color:#0f172a}
.pv *{box-sizing:border-box}
.pv-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.pv-h{font-size:24px;font-weight:800;margin:0}.pv-sub{font-size:13px;color:#64748b;margin-top:2px}
.pv-btn{display:inline-flex;align-items:center;gap:6px;border-radius:12px;padding:10px 16px;font-weight:800;font-size:14px;border:0;white-space:nowrap}
.pv-pri{background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.3)}
.pv-sec{background:#fff;color:#334155;border:1px solid #cbd5e1}
.pv-ok{background:#16a34a;color:#fff}.pv-wa{background:#22c55e;color:#fff}
.pv-tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
.pv-tile{border-radius:16px;padding:12px 14px;color:#fff;position:relative;overflow:hidden}
.pv-tile b{display:block;font-size:26px;line-height:1.1;font-weight:900}.pv-tile span{font-size:12.5px;font-weight:700;opacity:.95}
.pv-tile small{display:block;font-size:11.5px;opacity:.9;margin-top:2px}
.pv-tile i{position:absolute;right:10px;top:8px;font-style:normal;font-size:24px;opacity:.9}
.t1{background:linear-gradient(135deg,#f59e0b,#ea580c)}.t2{background:linear-gradient(135deg,#8b5cf6,#6d28d9)}.t3{background:linear-gradient(135deg,#0ea5e9,#2563eb)}.t4{background:linear-gradient(135deg,#10b981,#047857)}
.pv-cari{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;color:#94a3b8;font-size:14px;margin-bottom:10px}
.pv-chips{display:flex;gap:8px;overflow:hidden;white-space:nowrap;margin-bottom:12px}
.pv-chip{border-radius:999px;padding:7px 13px;font-size:12.5px;font-weight:800;background:#fff;border:1px solid #e2e8f0;color:#475569;flex:none}
.pv-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}.pv-chip em{font-style:normal;opacity:.65;margin-left:3px}
.pv-card{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:14px 16px;margin-bottom:10px;box-shadow:0 1px 2px rgba(15,23,42,.04);position:relative}
.pv-card.aksi{border-left:5px solid #f59e0b}
.pv-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pv-ava{width:42px;height:42px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:16px;flex:none}
.pv-nm{font-weight:800;font-size:15.5px;line-height:1.25}.pv-mut{color:#64748b;font-size:12.5px}
.pv-no{font-weight:800;color:#1d4ed8;font-size:12.5px;letter-spacing:.01em}
.pv-pill{border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800;white-space:nowrap}
.p-draf{background:#f1f5f9;color:#475569}.p-app{background:#fef3c7;color:#92400e}.p-dp{background:#ede9fe;color:#5b21b6}.p-siap{background:#dcfce7;color:#166534}.p-prod{background:#dbeafe;color:#1e40af}.p-kirim{background:#cffafe;color:#155e75}.p-sel{background:#d1fae5;color:#065f46}
.pv-step{display:flex;align-items:center;margin:12px 0 4px}
.pv-step .d{width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;flex:none;background:#e2e8f0;color:#94a3b8}
.pv-step .d.ok{background:#16a34a;color:#fff}.pv-step .d.now{background:#2563eb;color:#fff;box-shadow:0 0 0 4px #bfdbfe}
.pv-step .l{flex:1;height:3px;background:#e2e8f0;margin:0 2px}.pv-step .l.ok{background:#16a34a}
.pv-stepl{display:flex;justify-content:space-between;font-size:10.5px;color:#94a3b8;font-weight:700}.pv-stepl .now{color:#1d4ed8}.pv-stepl .ok{color:#15803d}
.pv-uang{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-top:10px}
.pv-rp{font-size:19px;font-weight:900}
.pv-bar{height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-top:4px;width:150px}.pv-bar i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#16a34a)}
.pv-next{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;background:#f8fafc;border-radius:12px;padding:8px 10px;font-size:12.5px}
.pv-next b{color:#0f172a}.pv-mini{border-radius:10px;padding:7px 12px;font-size:12.5px;font-weight:800;color:#fff;white-space:nowrap}
.pv-dl{font-size:11.5px;font-weight:800;border-radius:8px;padding:3px 8px}
.dl-ok{background:#f1f5f9;color:#475569}.dl-dekat{background:#ffedd5;color:#c2410c}
.pv-baru{outline:2.5px dashed #3b82f6;outline-offset:3px}
.pv-tag{background:#2563eb;color:#fff;font:800 10px Inter,sans-serif;padding:1px 7px;border-radius:5px;margin-left:6px;vertical-align:middle}
/* detail */
.pv-bar-atas{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.96);backdrop-filter:blur(6px);border-bottom:1px solid #e2e8f0;padding:10px 12px;margin:-16px -16px 14px}
.pv-back{width:38px;height:38px;border-radius:12px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#0f172a;flex:none}
.pv-hero{border-radius:20px;padding:16px;color:#fff;background:linear-gradient(135deg,#1e3a8a,#4338ca 60%,#7c3aed)}
.pv-hero .pv-mut{color:#c7d2fe}.pv-hero .pv-step .d{background:rgba(255,255,255,.25);color:#e0e7ff}.pv-hero .pv-step .d.ok{background:#22c55e;color:#fff}.pv-hero .pv-step .d.now{background:#fff;color:#1d4ed8;box-shadow:0 0 0 4px rgba(255,255,255,.35)}
.pv-hero .pv-step .l{background:rgba(255,255,255,.25)}.pv-hero .pv-step .l.ok{background:#22c55e}
.pv-hero .pv-stepl{color:#c7d2fe}.pv-hero .pv-stepl .now{color:#fff}.pv-hero .pv-stepl .ok{color:#bbf7d0}
.pv-angka{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.pv-angka div{background:rgba(255,255,255,.12);border-radius:12px;padding:8px 10px}.pv-angka small{display:block;font-size:11px;color:#c7d2fe;font-weight:700}.pv-angka b{font-size:15px}
.pv-langkah{border:2px solid #f59e0b;background:#fffbeb;border-radius:16px;padding:12px 14px;margin:12px 0}
.pv-tabs{display:flex;gap:4px;background:#f1f5f9;border-radius:14px;padding:4px;margin:12px 0}
.pv-tabs span{flex:1;text-align:center;font-size:12.5px;font-weight:800;color:#64748b;padding:8px 2px;border-radius:10px}.pv-tabs span.on{background:#fff;color:#0f172a;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.pv-item{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:12px 14px;margin-bottom:8px}
.pv-uk{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pv-uk span{background:#f1f5f9;border-radius:8px;padding:4px 8px;font-size:12px;font-weight:700;color:#334155}
.pv-harga{display:flex;justify-content:space-between;font-size:13px;color:#475569;margin-top:6px;border-top:1px dashed #e2e8f0;padding-top:6px}
.pv-aksi-bawah{position:sticky;bottom:0;display:flex;gap:8px;background:#fff;border-top:1px solid #e2e8f0;padding:10px 12px;margin:12px -16px -16px}
.pv-aksi-bawah .pv-btn{flex:1;justify-content:center;padding:11px 6px;font-size:13px}
.pv-2kol{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;align-items:start}
.pv-kotak{background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:14px 16px;margin-bottom:12px}
.pv-kotak h4{margin:0 0 8px;font-size:15px}
.pv-tbl{width:100%;border-collapse:collapse;font-size:13.5px}.pv-tbl td,.pv-tbl th{padding:8px 6px;border-top:1px solid #f1f5f9;text-align:left}.pv-tbl th{font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.04em;border-top:0}
.pv-r{text-align:right!important}
`;
const AV = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#0d9488'];
const STEP = ['Draf', 'Approval', 'DP', 'Produksi', 'Kirim', 'Selesai'];
const stepper = (now) => `<div class="pv-step">${STEP.map((s, i) => `${i ? `<div class="l ${i <= now ? 'ok' : ''}"></div>` : ''}<div class="d ${i < now ? 'ok' : i === now ? 'now' : ''}">${i < now ? '✓' : i + 1}</div>`).join('')}</div>
  <div class="pv-stepl">${STEP.map((s, i) => `<span class="${i < now ? 'ok' : i === now ? 'now' : ''}">${s}</span>`).join('')}</div>`;
const L = [ // daftar SO contoh
  { no: '0005', inst: 'TK Ceria Contoh', pem: 'Ibu Wati', mkt: 'Rina', pill: ['p-siap', '🟢 Siap produksi'], st: 3, rp: 'Rp 4.750.000', dp: [900000, 1425000], dl: ['dl-ok', '⏰ 31 hari'], next: ['Buat order produksi', '＋ Buat order', '#2563eb'], ring: '👕 Kaos 50 pcs · 📦 Setelan TK 25 setel' },
  { no: '0003', inst: 'SMP 5 Contoh', pem: 'Pak Budi', mkt: 'Rina', pill: ['p-app', '⏳ Menunggu approval'], st: 1, rp: 'Rp 9.300.000', dp: [0, 2790000], dl: ['dl-ok', '⏰ 29 hari'], next: ['Perlu persetujuan Anda', '✅ Periksa', '#f59e0b'], aksi: 1, ring: '👔 Kemeja PDH 60 pcs · 👖 Celana 60 pcs' },
  { no: '0002', inst: 'SDN 2 Contoh', pem: 'Bu Sari', mkt: 'Dewi', pill: ['p-dp', '💰 Tunggu DP'], st: 2, rp: 'Rp 3.200.000', dp: [0, 960000], dl: ['dl-dekat', '⏰ 6 hari'], next: ['Customer belum transfer DP', '📲 Ingatkan', '#22c55e'], aksi: 1, ring: '📦 Seragam Olahraga 40 setel' },
  { no: '0001', inst: 'AMM Sepanjang', pem: 'Andris', mkt: 'Rina', pill: ['p-prod', '🏭 Produksi'], st: 3, rp: 'Rp 6.200.000', dp: [1860000, 1860000], dl: ['dl-ok', '⏰ 27 hari'], next: ['2 dari 3 barang sedang diproduksi', 'Lihat', '#64748b'], ring: '👔 Kemeja PDH 30 pcs · 📦 Setelan Olah Raga 30 setel' },
  { no: '0004', inst: 'Komunitas Lari Contoh', pem: 'Dimas', mkt: 'Dewi', pill: ['p-draf', '✍️ Draf'], st: 0, rp: 'Rp 2.100.000', dp: [0, 0], dl: ['dl-ok', '⏰ 30 hari'], next: ['Lengkapi lalu ajukan approval', '📤 Ajukan', '#f59e0b'], ring: '👕 Jersey Lari 30 pcs' },
];
const rp = (n) => 'Rp ' + n.toLocaleString('id-ID');
const kartu = (s, i) => `<div class="pv-card ${s.aksi ? 'aksi' : ''}">
  <div class="pv-row" style="align-items:flex-start"><div style="display:flex;gap:10px;min-width:0"><div class="pv-ava" style="background:${AV[i % 5]}">${s.inst[0]}</div>
    <div style="min-width:0"><div class="pv-no">SO-${YYMM}-${s.no}</div><div class="pv-nm">${s.inst}</div><div class="pv-mut">👤 ${s.pem} · 📣 ${s.mkt}</div></div></div>
    <span class="pv-pill ${s.pill[0]}">${s.pill[1]}</span></div>
  <div class="pv-mut" style="margin-top:8px">${s.ring}</div>
  ${stepper(s.st)}
  <div class="pv-uang"><div><div class="pv-mut">Total</div><div class="pv-rp">${s.rp}</div></div>
    <div style="text-align:right">${s.dp[1] ? `<div class="pv-mut">DP ${rp(s.dp[0])} / ${rp(s.dp[1])}</div><div class="pv-bar"><i style="width:${Math.round(s.dp[0] / s.dp[1] * 100)}%"></i></div>` : '<div class="pv-mut">DP belum diatur</div>'}<div style="margin-top:6px"><span class="pv-dl ${s.dl[0]}">${s.dl[1]}</span></div></div></div>
  <div class="pv-next"><span>👉 <b>${s.next[0]}</b></span><span class="pv-mini" style="background:${s.next[2]}">${s.next[1]}</span></div></div>`;
const daftarHtml = (hp) => `<div class="pv">
  <div class="pv-top"><div><h2 class="pv-h">Sales Order</h2><div class="pv-sub">Pesanan klien sebelum masuk produksi</div></div><span class="pv-btn pv-pri">＋ ${hp ? 'SO Baru' : 'Sales Order Baru'}</span></div>
  <div class="pv-tiles pv-baru" style="${hp ? 'grid-template-columns:1fr 1fr' : ''}">
    <div class="pv-tile t1"><i>⚡</i><b>2</b><span>Perlu tindakan</span><small>1 approval · 1 tagih DP</small></div>
    <div class="pv-tile t2"><i>💰</i><b>1</b><span>Tunggu DP</span><small>Rp 960.000</small></div>
    <div class="pv-tile t3"><i>🏭</i><b>2</b><span>Produksi</span><small>Siap & berjalan</small></div>
    <div class="pv-tile t4"><i>📈</i><b style="font-size:21px;padding-top:5px">Rp 25,5 jt</b><span>Nilai SO bulan ini</span><small>5 SO</small></div></div>
  <div class="pv-cari">🔍 Cari nomor SO, instansi, pemesan, marketing…</div>
  <div class="pv-chips pv-baru"><span class="pv-chip on">Aktif<em>5</em></span><span class="pv-chip">⚡ Perlu tindakan<em>2</em></span><span class="pv-chip">✍️ Draf<em>1</em></span><span class="pv-chip">⏳ Approval<em>1</em></span><span class="pv-chip">💰 Tunggu DP<em>1</em></span><span class="pv-chip">🏭 Produksi<em>2</em></span><span class="pv-chip">Semua<em>5</em></span></div>
  <div style="${hp ? '' : 'display:grid;grid-template-columns:1fr 1fr;gap:0 12px'}">${L.map(kartu).join('')}</div></div>`;
const heroHtml = `<div class="pv-hero"><div class="pv-row" style="align-items:flex-start"><div><div style="font-size:12px;font-weight:800;color:#c7d2fe">SO-${YYMM}-0001 · 3 Des 2026</div><div style="font-size:21px;font-weight:900;margin-top:2px">AMM Sepanjang</div><div class="pv-mut">👤 Andris · 📣 Rina</div></div><span class="pv-pill p-prod">🏭 Produksi</span></div>
  ${stepper(3)}
  <div class="pv-angka"><div><small>Total</small><b>Rp 6,2 jt</b></div><div><small>DP diterima</small><b>Rp 1,86 jt ✓</b></div><div><small>Deadline</small><b>11 Jan</b> <small style="display:inline">27 hari</small></div></div></div>`;
const langkahHtml = `<div class="pv-langkah pv-baru"><div style="font-weight:900;color:#92400e">👉 Langkah berikutnya</div><div style="font-size:13.5px;margin:4px 0 10px;color:#78350f">2 barang belum jadi order produksi: <b>Kaos Olahraga</b> & <b>Training Olahraga</b>.</div><span class="pv-btn pv-pri" style="padding:9px 14px">＋ Buat order produksi</span></div>`;
const barangHtml = `<div class="pv-item"><div class="pv-row"><b>👔 Kemeja PDH</b><b>Rp 2.900.000</b></div><div class="pv-mut">30 pcs · ✅ ORD-${YYMM}-0001-A sedang Jahit</div><div class="pv-uk"><span>S 5</span><span>M 10</span><span>L 10</span><span>XL 5</span></div>
    <div class="pv-harga"><span>S–L · 25 pcs × Rp 95.000</span><b>Rp 2.375.000</b></div><div class="pv-harga" style="border:0;padding-top:0"><span>XL · 5 pcs × Rp 105.000</span><b>Rp 525.000</b></div></div>
  <div class="pv-item"><div class="pv-row"><b>📦 Setelan Olah Raga</b><b>Rp 3.300.000</b></div><div class="pv-mut">30 setel × Rp 110.000 · ⏳ belum jadi order</div>
    <div style="margin-top:8px;font-size:13px">1. Kaos Olahraga <span class="pv-mut">Rp 45.000</span></div><div class="pv-uk"><span>S 10</span><span>M 10</span><span>L 10</span></div>
    <div style="margin-top:8px;font-size:13px">2. Training Olahraga <span class="pv-mut">Rp 65.000</span></div><div class="pv-uk"><span>S 10</span><span>M 10</span><span>L 10</span></div></div>`;
const bayarHtml = `<div class="pv-kotak"><h4>💰 Pembayaran</h4><div class="pv-row" style="font-size:13.5px"><span>Total SO</span><b>Rp 6.200.000</b></div><div class="pv-row" style="font-size:13.5px;margin-top:4px"><span>DP diminta (30%)</span><b>Rp 1.860.000</b></div>
  <div class="pv-bar" style="width:100%;height:9px;margin:8px 0"><i style="width:100%"></i></div><div class="pv-row" style="font-size:13.5px"><span style="color:#15803d;font-weight:800">✅ DP diterima 5 Des</span><b style="color:#15803d">Rp 1.860.000</b></div>
  <div class="pv-row" style="font-size:13.5px;margin-top:4px"><span>Sisa ditagih lewat invoice</span><b>Rp 4.340.000</b></div></div>`;
const detailHp = `<div class="pv"><div class="pv-bar-atas pv-baru"><span class="pv-back">←</span><div style="flex:1;min-width:0"><div style="font-weight:900;font-size:15px">SO-${YYMM}-0001</div><div class="pv-mut" style="font-size:11.5px">Sales Order › Detail</div></div><span class="pv-back" style="font-size:18px">⋮</span></div>
  ${heroHtml}${langkahHtml}
  <div class="pv-tabs pv-baru"><span class="on">Barang</span><span>Bayar</span><span>Order</span><span>Link</span><span>Riwayat</span></div>
  ${barangHtml}
  <div class="pv-aksi-bawah pv-baru"><span class="pv-btn pv-sec">🖨 Cetak</span><span class="pv-btn pv-wa">💬 WA</span><span class="pv-btn pv-sec">✏️ Ubah</span></div></div>`;
const detailPc = `<div class="pv"><div class="pv-row" style="margin-bottom:12px"><div style="display:flex;align-items:center;gap:10px"><span class="pv-back pv-baru">←</span><div class="pv-mut">Sales Order › <b style="color:#0f172a">SO-${YYMM}-0001</b></div></div>
  <div style="display:flex;gap:8px"><span class="pv-btn pv-sec">🖨 Cetak SO</span><span class="pv-btn pv-wa">💬 Kirim WA</span><span class="pv-btn pv-sec">✏️ Ubah</span><span class="pv-btn pv-sec" style="color:#b91c1c;border-color:#fecaca">✖ Batalkan</span></div></div>
  <div class="pv-2kol"><div>${heroHtml}${langkahHtml}<div class="pv-kotak"><h4>🧾 Barang pesanan</h4>${barangHtml}<div class="pv-row" style="font-size:15px;padding:6px 4px 0"><b>Total SO</b><b>Rp 6.200.000</b></div></div></div>
  <div>${bayarHtml}<div class="pv-kotak"><h4>🏭 Order produksi</h4><div style="font-size:13.5px">✅ ORD-${YYMM}-0001-A Kemeja PDH · <span class="pv-pill p-prod">Jahit</span></div><div style="font-size:13.5px;margin-top:6px;color:#b45309">⏳ Kaos Olahraga · belum jadi order</div><div style="font-size:13.5px;margin-top:4px;color:#b45309">⏳ Training Olahraga · belum jadi order</div></div>
  <div class="pv-kotak"><h4>🔗 Link customer</h4><div class="pv-mut">Customer melihat status & upload bukti DP</div><div style="display:flex;gap:8px;margin-top:8px"><span class="pv-btn pv-wa" style="padding:8px 12px;font-size:13px">💬 Kirim via WA</span><span class="pv-btn pv-sec" style="padding:8px 12px;font-size:13px">Salin link</span></div></div>
  <div class="pv-kotak"><h4>🕘 Riwayat</h4><div class="pv-mut" style="line-height:1.8">5 Des · DP diterima (Kasir)<br>4 Des · Disetujui Super Admin<br>3 Des · Dibuat oleh Rina</div></div></div></div></div>`;

(async () => {
  const pasang = async (p, sel, html) => { await p.evaluate(([css, sel, html]) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); const el = document.querySelector(sel); el.innerHTML = html; el.className = ''; (document.querySelector('main') || window).scrollTo(0, 0); window.scrollTo(0, 0); }, [CSS, sel, html]); };
  // Lama (pembanding)
  for (const hp of [true, false]) {
    const v = hp ? { width: 390, height: 844 } : { width: 1366, height: 900 };
    const { b, p } = await buka({ data, mobile: hp, viewport: v, dpr: 2 });
    await keSO(p); await p.waitForTimeout(700);
    await foto(p, (hp ? 'hp' : 'pc') + '-0-lama-daftar');
    await pasang(p, '[data-so-daftar]', daftarHtml(hp)); await foto(p, (hp ? 'hp' : 'pc') + '-1-baru-daftar');
    if (hp) { await p.evaluate(() => { const m = document.querySelector('main'); m.scrollTo(0, 560); }); await foto(p, 'hp-2-baru-daftar-bawah'); }
    await p.click(`[data-so-baris]`).catch(() => {}); // kembali ke daftar asli tidak perlu; muat ulang
    await b.close();
    const r = await buka({ data, mobile: hp, viewport: v, dpr: 2 });
    await keSO(r.p); await r.p.waitForTimeout(700); await r.p.click(`[data-so-baris="SO-${YYMM}-0001"]`); await r.p.waitForTimeout(700);
    await foto(r.p, (hp ? 'hp' : 'pc') + '-3-lama-detail');
    await pasang(r.p, '[data-so-detail]', hp ? detailHp : detailPc); await foto(r.p, (hp ? 'hp' : 'pc') + '-4-baru-detail');
    if (hp) { await r.p.evaluate(() => document.querySelector('main').scrollTo(0, 99999)); await foto(r.p, 'hp-5-baru-detail-bawah'); }
    await r.b.close();
  }
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: tampilan Sales Order baru</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}.hp b.j{display:block;font-size:13px;margin-bottom:4px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:760px){.hp,.dua{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>✨ Tampilan Sales Order yang lebih menarik & mudah dipahami</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 (menu, header, navigasi bawah) · isi menu Sales Order = rancangan BARU · data contoh · garis biru putus-putus = bagian baru · belum dikerjakan</div>
<div class="k saran"><b>Masalah sekarang:</b> daftar SO hanya teks; 7 tombol filter memenuhi layar HP; tidak terlihat SO mana yang perlu ditindaklanjuti; di detail SO, tabel barang terpotong di HP dan tombol ← Daftar SO hilang saat layar digulir.<br>
<b>Usulan:</b> (1) 4 kotak ringkasan berwarna di atas, (2) kartu SO dengan <b>garis tahap</b> Draf → Approval → DP → Produksi → Kirim → Selesai, batang DP, sisa hari deadline, dan <b>👉 langkah berikutnya</b> + tombolnya, (3) filter 1 baris bisa digeser, (4) detail SO: kartu ringkas di atas, tab Barang/Bayar/Order/Link/Riwayat, barang tampil sebagai kartu (tidak terpotong), tombol Cetak/WA/Ubah selalu di bawah, dan bar ← kembali yang tetap terlihat.</div>
<div class="k"><h2>1. Daftar SO di HP — sebelum & sesudah</h2><div class="ket">Kotak oranye “⚡ Perlu tindakan” = SO yang menunggu Anda (approval / tagih DP / cek bukti). Kartu yang perlu tindakan diberi garis oranye di kiri.</div>
<div class="hp"><div><b class="j">Sekarang</b>${img('hp-0-lama-daftar')}</div><div><b class="j">Usulan</b>${img('hp-1-baru-daftar')}</div><div><b class="j">Usulan (digulir)</b>${img('hp-2-baru-daftar-bawah')}</div></div></div>
<div class="k"><h2>2. Detail SO di HP — sebelum & sesudah</h2><div class="ket">Bar atas “← SO-…” tetap menempel saat digulir. Kotak <b>👉 Langkah berikutnya</b> memberi tahu apa yang harus dikerjakan. Tombol Cetak / WA / Ubah selalu terlihat di bawah.</div>
<div class="hp"><div><b class="j">Sekarang</b>${img('hp-3-lama-detail')}</div><div><b class="j">Usulan</b>${img('hp-4-baru-detail')}</div><div><b class="j">Usulan (digulir)</b>${img('hp-5-baru-detail-bawah')}</div></div></div>
<div class="k"><h2>3. Daftar SO di komputer</h2><b>Sekarang</b>${img('pc-0-lama-daftar')}<br><b>Usulan</b> — kartu 2 kolom${img('pc-1-baru-daftar')}</div>
<div class="k"><h2>4. Detail SO di komputer</h2><b>Sekarang</b>${img('pc-3-lama-detail')}<br><b>Usulan</b> — kiri barang, kanan pembayaran / order / link / riwayat${img('pc-4-baru-detail')}</div>
<div class="k"><h2>Yang tidak berubah</h2><table class="m"><tr><th>Hal</th><th>Keterangan</th></tr>
<tr><td>Isi & aturan SO</td><td>Form SO, approval, DP, link customer, cetak SO, Buat order — semuanya sama. Hanya tampilan yang dirapikan.</td></tr>
<tr><td>Data</td><td>Tidak ada data yang diubah. Kotak ringkasan dihitung dari data SO yang sudah ada di HP/komputer.</td></tr>
<tr><td>Kecepatan & biaya</td><td>Tidak ada pengambilan data tambahan ke Supabase. Biaya tidak naik.</td></tr>
<tr><td>Warna & ikon</td><td>Bisa disesuaikan (mis. warna lebih kalem) sebelum dikerjakan.</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-so-tampilan-baru.html'), html);
  console.log('selesai', OUT);
})();
