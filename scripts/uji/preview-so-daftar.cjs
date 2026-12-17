// Preview: daftar Sales Order ke bawah (1 baris = 1 SO), mudah dibaca walau SO banyak. Layar asli aplikasi + isi menu SO = rancangan BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-daftar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const so = (n, status) => ({ id: 'SO-s' + n, nomor: `SO-${YYMM}-000${n}`, tanggal: iso.slice(0, 10), deadline: '2027-01-11', pemesan: 'Contoh', instansi: 'Contoh', marketing: 'Rina', status, items: [{ id: 'a', tipe: 'satuan', jenis: 'Kemeja', sizes: sz({ M: 10 }, 90000) }], dpMode: 'persen', dpPersen: 30, riwayat: [], isDeleted: false, _syncUpdatedAt: iso });
const data = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }], clients: [], templates: { companyName: 'Simpati Konveksi' }, salesOrders: [so(1, 'produksi'), so(2, 'menunggu')], soBukti: [], _timestamps: { salesOrders: iso, soBukti: iso } };
const foto = async (p, nama, full) => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, fullPage: !!full }); };
const keSO = (p) => p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith('Sales Order')).click());

const CSS = `
.pv{font-family:Inter,system-ui,sans-serif;color:#0f172a}.pv *{box-sizing:border-box}
.pv-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}.pv-h{font-size:24px;font-weight:800;margin:0}.pv-sub{font-size:13px;color:#64748b}
.pv-pri{display:inline-flex;align-items:center;gap:6px;border-radius:12px;padding:10px 16px;font-weight:800;font-size:14px;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.3);white-space:nowrap}
.pv-ring{display:flex;gap:8px;margin-bottom:12px;overflow:hidden}
.pv-r{flex:1;min-width:0;border-radius:14px;padding:9px 12px;background:#fff;border:1px solid #e2e8f0;display:flex;align-items:center;gap:10px}
.pv-r i{font-style:normal;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px;flex:none}
.pv-r b{display:block;font-size:18px;line-height:1.1}.pv-r span{font-size:11.5px;color:#64748b;font-weight:700;white-space:nowrap}
.pv-alat{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}
.pv-cari{flex:1;min-width:220px;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:9px 12px;color:#94a3b8;font-size:14px}
.pv-sel{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:9px 12px;font-size:13px;font-weight:700;color:#334155;white-space:nowrap}
.pv-chips{display:flex;gap:6px;overflow:hidden;white-space:nowrap;margin-bottom:12px}
.pv-chip{border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:800;background:#fff;border:1px solid #e2e8f0;color:#475569;flex:none}.pv-chip.on{background:#0f172a;color:#fff;border-color:#0f172a}.pv-chip em{font-style:normal;opacity:.6;margin-left:3px}
.pv-grup{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:900;letter-spacing:.06em;color:#64748b;margin:14px 2px 6px}.pv-grup span{background:#e2e8f0;color:#334155;border-radius:999px;padding:1px 8px;letter-spacing:0}
.pv-list{background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden}
.pv-head{display:grid;grid-template-columns:var(--kol);gap:12px;padding:8px 14px 8px 18px;background:#f8fafc;font-size:11px;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:.05em;border-bottom:1px solid #e2e8f0}
.pv-row{position:relative;display:grid;grid-template-columns:var(--kol);gap:12px;align-items:center;padding:11px 14px 11px 18px;border-bottom:1px solid #f1f5f9}
.pv-row:nth-child(even){background:#fcfdff}.pv-row:last-child{border-bottom:0}
.pv-row::before{content:'';position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--w)}
.pv-no{font-size:12px;font-weight:800;color:#1d4ed8}.pv-nm{font-weight:800;font-size:14.5px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pv-mut{font-size:12px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-pill{border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;white-space:nowrap;display:inline-block}
.p-draf{background:#f1f5f9;color:#475569}.p-app{background:#fef3c7;color:#92400e}.p-dp{background:#ede9fe;color:#5b21b6}.p-siap{background:#dcfce7;color:#166534}.p-prod{background:#dbeafe;color:#1e40af}.p-kirim{background:#cffafe;color:#155e75}.p-sel{background:#d1fae5;color:#065f46}.p-rev{background:#ffedd5;color:#9a3412}
.pv-dots{display:flex;gap:3px;margin-top:5px}.pv-dots i{width:16px;height:5px;border-radius:9px;background:#e2e8f0}.pv-dots i.ok{background:#22c55e}.pv-dots i.now{background:#2563eb}
.pv-rp{font-weight:900;font-size:14.5px;text-align:right}.pv-dp{height:5px;background:#e2e8f0;border-radius:9px;overflow:hidden;margin-top:5px}.pv-dp i{display:block;height:100%;background:#16a34a}
.pv-dl{font-size:12px;font-weight:800;text-align:center}.dl-merah{color:#dc2626}.dl-oren{color:#ea580c}.dl-abu{color:#475569}
.pv-aksi{border-radius:10px;padding:7px 10px;font-size:12px;font-weight:800;color:#fff;text-align:center;white-space:nowrap}.pv-aksi.lihat{background:#f1f5f9;color:#475569}
.pv-baru{outline:2.5px dashed #3b82f6;outline-offset:3px}
.pv-hal{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#64748b;margin-top:10px}.pv-hal b{color:#0f172a}
/* HP */
.pv-hp .pv-rp,.pv-hp .pv-dl{white-space:nowrap}.pv-hp .pv-row{grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:10px 12px 10px 16px}
.pv-hp .pv-ring{overflow-x:auto}.pv-hp .pv-r{flex:none;width:132px;padding:8px 10px}.pv-hp .pv-r i{width:30px;height:30px;font-size:15px}
`;
const W = { 'p-app': '#f59e0b', 'p-dp': '#8b5cf6', 'p-siap': '#16a34a', 'p-prod': '#2563eb', 'p-draf': '#94a3b8', 'p-rev': '#f97316', 'p-kirim': '#06b6d4', 'p-sel': '#10b981' };
const D = [ // [no, instansi, pemesan, marketing, pill, label, tahap, total, dp%, deadline, dlKelas, aksi, warnaAksi, perlu]
  ['0012', 'SMP 5 Contoh', 'Pak Budi', 'Rina', 'p-app', '⏳ Approval', 1, 'Rp 9.300.000', 0, '13 Jan · 29 hr', 'dl-abu', '✅ Periksa', '#f59e0b', 1],
  ['0011', 'SDN 2 Contoh', 'Bu Sari', 'Dewi', 'p-dp', '💰 Tunggu DP', 2, 'Rp 3.200.000', 0, '21 Des · 6 hr', 'dl-oren', '📲 Ingatkan DP', '#22c55e', 1],
  ['0009', 'Karang Taruna Contoh', 'Mas Yoga', 'Rina', 'p-dp', '🧾 Bukti DP masuk', 2, 'Rp 5.450.000', 30, '28 Des · 13 hr', 'dl-abu', '🔍 Cek bukti', '#0ea5e9', 1],
  ['0008', 'Komunitas Lari Contoh', 'Dimas', 'Dewi', 'p-rev', '↩ Perlu revisi', 0, 'Rp 2.100.000', 0, '15 Jan · 31 hr', 'dl-abu', '✏️ Perbaiki', '#f97316', 1],
  ['0010', 'TK Ceria Contoh', 'Ibu Wati', 'Rina', 'p-siap', '🟢 Siap produksi', 3, 'Rp 4.750.000', 100, '15 Jan · 31 hr', 'dl-abu', '＋ Buat order', '#2563eb', 1],
  ['0007', 'AMM Sepanjang', 'Andris', 'Rina', 'p-prod', '🏭 Produksi 2/3', 3, 'Rp 6.200.000', 100, '11 Jan · 27 hr', 'dl-abu', 'Lihat', '', 0],
  ['0006', 'PT Contoh Jaya', 'Bu Rani', 'Dewi', 'p-kirim', '🚚 Sebagian dikirim', 4, 'Rp 18.900.000', 100, '18 Des · 3 hr', 'dl-merah', 'Lihat', '', 0],
  ['0005', 'SMA 1 Contoh', 'Pak Anton', 'Rina', 'p-prod', '🏭 Produksi', 3, 'Rp 12.400.000', 100, '5 Jan · 21 hr', 'dl-abu', 'Lihat', '', 0],
  ['0004', 'Klub Futsal Contoh', 'Rizal', 'Dewi', 'p-prod', '🏭 Produksi', 3, 'Rp 3.750.000', 50, '2 Jan · 18 hr', 'dl-abu', 'Lihat', '', 0],
  ['0003', 'Puskesmas Contoh', 'Bu Ani', 'Rina', 'p-draf', '✍️ Draf', 0, 'Rp 1.800.000', 0, '20 Jan · 36 hr', 'dl-abu', '📤 Ajukan', '#64748b', 0],
];
const dots = (t) => `<div class="pv-dots" title="Draf · Approval · DP · Produksi · Kirim · Selesai">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < t ? 'ok' : i === t ? 'now' : ''}"></i>`).join('')}</div>`;
const KOL = '74px minmax(180px,1.6fr) 150px 140px 100px 112px';
const barisPc = (r) => `<div class="pv-row" style="--w:${W[r[4]]}">
  <div><div class="pv-no">${r[0]}</div></div>
  <div style="min-width:0"><div class="pv-nm">${r[1]}</div><div class="pv-mut">👤 ${r[2]} · 📣 ${r[3]}</div></div>
  <div><span class="pv-pill ${r[4]}">${r[5]}</span>${dots(r[6])}</div>
  <div><div class="pv-rp">${r[7]}</div><div class="pv-mut" style="text-align:right">${r[8] ? `DP ${r[8]}%` : 'DP belum'}</div></div>
  <div class="pv-dl ${r[10]}">⏰ ${r[9]}</div>
  <div class="pv-aksi ${r[12] ? '' : 'lihat'}" style="${r[12] ? `background:${r[12]}` : ''}">${r[11]}</div></div>`;
const barisHp = (r) => `<div class="pv-row" style="--w:${W[r[4]]}">
  <div style="min-width:0"><div class="pv-nm">${r[1]}</div></div><div class="pv-rp">${r[7]}</div>
  <div class="pv-mut">SO-${YYMM}-${r[0]} · ${r[2]}</div><div class="pv-dl ${r[10]}" style="text-align:right">⏰ ${r[9].split(' · ')[1].replace('hr', 'hari')}</div>
  <div style="display:flex;align-items:center;gap:8px;margin-top:4px"><span class="pv-pill ${r[4]}">${r[5]}</span>${dots(r[6]).replace('margin-top:5px', '')}</div>
  <div style="margin-top:4px;text-align:right">${r[12] ? `<span class="pv-aksi" style="background:${r[12]};padding:5px 9px">${r[11]}</span>` : '<span style="color:#94a3b8;font-size:18px">›</span>'}</div></div>`;
const ring = `<div class="pv-ring pv-baru"><div class="pv-r"><i style="background:#fef3c7">⚡</i><div><b>5</b><span>Perlu tindakan</span></div></div><div class="pv-r"><i style="background:#ede9fe">💰</i><div><b>Rp 8,6 jt</b><span>DP belum masuk</span></div></div><div class="pv-r"><i style="background:#dbeafe">🏭</i><div><b>4</b><span>Produksi</span></div></div><div class="pv-r"><i style="background:#fee2e2">⏰</i><div><b>2</b><span>Deadline ≤ 7 hari</span></div></div><div class="pv-r"><i style="background:#dcfce7">📈</i><div><b>Rp 67,8 jt</b><span>Nilai SO Des</span></div></div></div>`;
const chips = `<div class="pv-chips pv-baru"><span class="pv-chip on">Aktif<em>10</em></span><span class="pv-chip">⚡ Perlu tindakan<em>5</em></span><span class="pv-chip">⏳ Approval<em>1</em></span><span class="pv-chip">💰 Tunggu DP<em>2</em></span><span class="pv-chip">🏭 Produksi<em>4</em></span><span class="pv-chip">🚚 Dikirim<em>1</em></span><span class="pv-chip">✍️ Draf<em>2</em></span><span class="pv-chip">✅ Selesai<em>23</em></span><span class="pv-chip">Semua<em>33</em></span></div>`;
const daftar = (hp) => {
  const perlu = D.filter(r => r[13]), jalan = D.filter(r => !r[13]); const b = hp ? barisHp : barisPc;
  const head = hp ? '' : `<div class="pv-head"><span>No. SO</span><span>Instansi · pemesan</span><span>Status · tahap</span><span style="text-align:right">Total · DP</span><span style="text-align:center">Deadline</span><span style="text-align:center">Tindakan</span></div>`;
  return `<div class="pv ${hp ? 'pv-hp' : ''}" style="--kol:${KOL}">
  <div class="pv-top"><div><h2 class="pv-h">Sales Order</h2><div class="pv-sub">Pesanan klien sebelum masuk produksi</div></div><span class="pv-pri">＋ ${hp ? 'SO Baru' : 'Sales Order Baru'}</span></div>
  ${ring}
  <div class="pv-alat"><div class="pv-cari">🔍 Cari nomor SO, instansi, pemesan, marketing…</div>${hp ? '' : '<span class="pv-sel">Urut: Perlu tindakan ▾</span><span class="pv-sel">Marketing: Semua ▾</span>'}</div>
  ${chips}
  <div class="pv-grup pv-baru">⚡ PERLU TINDAKAN <span>${perlu.length}</span></div><div class="pv-list pv-baru">${head}${perlu.map(b).join('')}</div>
  <div class="pv-grup">🏭 SEDANG BERJALAN <span>${jalan.length}</span></div><div class="pv-list">${head}${jalan.map(b).join('')}</div>
  <div class="pv-hal"><span>Menampilkan <b>10</b> dari 10 SO aktif</span><span>Halaman 1 / 1</span></div></div>`;
};
(async () => {
  for (const hp of [false, true]) {
    const v = hp ? { width: 390, height: 844 } : { width: 1366, height: 900 };
    const { b, p } = await buka({ data, mobile: hp, viewport: v, dpr: 2 });
    await keSO(p); await p.waitForTimeout(700);
    await p.evaluate(([css, html]) => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); const el = document.querySelector('[data-so-daftar]'); el.innerHTML = html; el.className = ''; }, [CSS, daftar(hp)]);
    if (hp) { await foto(p, 'hp-1-atas'); await p.evaluate(() => document.querySelector('main').scrollTo(0, 640)); await foto(p, 'hp-2-digulir'); await p.evaluate(() => document.querySelector('main').scrollTo(0, 1500)); await foto(p, 'hp-3-bawah'); }
    else { await foto(p, 'pc-1-atas'); await p.evaluate(() => document.querySelector('main').scrollTo(0, 520)); await foto(p, 'pc-2-digulir'); }
    await b.close();
  }
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: daftar Sales Order ke bawah</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.hp{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}b.j{display:block;font-size:13px;margin-bottom:4px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:760px){.hp{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>📋 Daftar Sales Order ke bawah — rapi walau SO banyak</h1><div class="t">Tampilan asli aplikasi v2026.12.15-7 · isi menu Sales Order = rancangan BARU · 10 SO contoh · garis biru putus-putus = bagian baru · belum dikerjakan</div>
<div class="k saran"><b>Masukan saya:</b>
<ol style="margin:6px 0 0;padding-left:20px"><li><b>1 baris = 1 SO</b>, tersusun ke bawah seperti tabel. Di komputer kolomnya sejajar: No. SO · Instansi/pemesan · Status · Total/DP · Deadline · Tindakan. Mata cukup turun ke bawah.</li>
<li>SO dibagi 2 kelompok: <b>⚡ Perlu tindakan</b> (approval, tagih DP, cek bukti, revisi, buat order) di atas, lalu <b>🏭 Sedang berjalan</b>. Yang harus dikerjakan tidak tenggelam.</li>
<li>Warna di garis kiri baris = status (oranye approval, ungu DP, hijau siap, biru produksi, toska dikirim, abu draf). Garis kecil 6 ruas = posisi tahap Draf → Approval → DP → Produksi → Kirim → Selesai.</li>
<li>Deadline dekat diberi warna: merah ≤ 3 hari, oranye ≤ 7 hari.</li>
<li>Ringkasan di atas dibuat tipis (1 baris), jadi daftar langsung terlihat. Filter 1 baris; tambahan pilihan <b>Urut</b> (perlu tindakan / deadline terdekat / terbaru) dan <b>Marketing</b>.</li>
<li>Tetap 20 SO per halaman seperti sekarang, supaya HP tidak berat.</li></ol></div>
<div class="k"><h2>1. Komputer</h2>${img('pc-1-atas')}<br><b>Digulir</b>${img('pc-2-digulir')}</div>
<div class="k"><h2>2. HP</h2><div class="ket">Setiap SO 3 baris pendek: nama instansi + total · nomor SO + pemesan + deadline · status + garis tahap + tombol tindakan. Ringkasan di atas bisa digeser ke samping.</div>
<div class="hp"><div><b class="j">Atas</b>${img('hp-1-atas')}</div><div><b class="j">Digulir</b>${img('hp-2-digulir')}</div><div><b class="j">Bawah</b>${img('hp-3-bawah')}</div></div></div>
<div class="k"><h2>Catatan</h2><table class="m"><tr><th>Hal</th><th>Keterangan</th></tr>
<tr><td>Detail SO</td><td>Mengikuti preview sebelumnya (kartu ringkas + tab Barang/Bayar/Order/Link/Riwayat), kecuali Anda ingin diubah juga.</td></tr>
<tr><td>Isi & aturan</td><td>Tidak berubah. Hanya tampilan daftar.</td></tr>
<tr><td>Kecepatan & biaya</td><td>Dihitung dari data SO yang sudah ada. Tidak ada pengambilan data tambahan.</td></tr></table></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-so-daftar.html'), html);
  console.log('selesai', OUT);
})();
