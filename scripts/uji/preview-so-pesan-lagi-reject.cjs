// Preview (belum dikerjakan): sesudah SO selesai dikirim →
//  A. 🔁 Pesan lagi (repeat order, bisa untuk tahun depan / nanti → 📅 Rencana + pengingat)
//  B. ↩ Barang reject → produksi ulang (order pengganti, tidak menambah tagihan) / berbayar / potong harga
// Layar asli detail SO + data contoh; bagian bergaris biru putus-putus = usulan yang ditempel sementara (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-pesan-lagi-reject'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO1 = `SO-${YYMM}-0007`, NO_BARU = `SO-${YYMM}-0009`, SJ1 = `SJ-${YYMM}-0007-1`;
const flow = { materials: true, cutting: true, sablon: true, bordir: false, jahit: true, kancing: false, finishing: true };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO1 = { id: 'SO-h1', nomor: NO1, tanggal: HARI_INI, deadline: HARI_INI, pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: sz({ S: 10, M: 20, L: 15 }, 60000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 45 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, _syncUpdatedAt: iso, status: 'selesai', siapAt: iso, dpDiterima: 1000000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Budi (contoh)', at: iso }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }] };
const ord = (id, type, sizes, extra) => ({ id, date: HARI_INI, client: 'SMA Contoh Sepanjang', type, deadline: HARI_INI, sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina (contoh)', processFlow: flow, status: 'Selesai', materialStatus: 'Sudah', shipped: { ...sizes }, progress: {}, _syncUpdatedAt: iso, ...extra });
const orders = [ord(`ORD-${YYMM}-0007-A`, 'Kaos Olahraga', { S: 10, M: 20, L: 15 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 'k', soIsiId: '' }),
  ord(`ORD-${YYMM}-0007-B`, 'Topi', { 'All size': 45 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 't', soIsiId: '' })];
const DATA = { accounts: [ADMIN], salesOrders: [SO1], orders, clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' },
  riwayatPengiriman: [{ id: SJ1, date: HARI_INI, client: 'SMA Contoh Sepanjang', soId: 'SO-h1', soNomor: NO1, kirimanKe: 1, items: [], _syncUpdatedAt: iso }],
  invoices: [{ id: `INV-${YYMM}-0007-K1`, customer: 'SMA Contoh Sepanjang', date: HARI_INI, soId: 'SO-h1', soNomor: NO1, invGrup: `INV-${YYMM}-0007`, kirimanKe: 1, sjId: SJ1, payments: [], _syncUpdatedAt: iso,
    invoiceItems: [{ id: 'i1', type: 'Kaos Olahraga', sizes: [{ size: 'S', qty: 10, pricePerPcs: 60000 }, { size: 'M', qty: 20, pricePerPcs: 60000 }, { size: 'L', qty: 15, pricePerPcs: 60000 }] },
      { id: 'i2', type: 'Topi', sizes: [{ size: 'All size', qty: 45, pricePerPcs: 25000 }] }] }],
  _timestamps: { accounts: iso, salesOrders: iso, clients: iso, orders: iso, riwayatPengiriman: iso, invoices: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, no) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.locator(`[data-so-baris="${no}"]:visible`).first().click(); await p.waitForTimeout(800); };
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const F = 'font-family:Inter,system-ui,sans-serif;';
const popup = (p, html) => p.evaluate(({ html, F }) => { const d = document.createElement('div'); d.id = 'pv-popup'; d.style.cssText = `position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:24px 10px;overflow:auto;${F}`; d.innerHTML = html; document.body.appendChild(d); }, { html, F });
const tutupPopup = (p) => p.evaluate(() => { const d = document.getElementById('pv-popup'); if (d) d.remove(); });
const pil = (on, judul, isi, warna = '#2563eb') => `<div style="display:flex;gap:10px;padding:10px 12px;border:${on ? `2px solid ${warna}` : '1px solid #e2e8f0'};background:${on ? '#eff6ff' : '#fff'};border-radius:12px;margin-top:6px">
  <div style="flex:none;width:18px;height:18px;border-radius:999px;border:2px solid ${on ? warna : '#cbd5e1'};margin-top:1px;display:flex;align-items:center;justify-content:center">${on ? `<div style="width:9px;height:9px;border-radius:999px;background:${warna}"></div>` : ''}</div>
  <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:13.5px;color:#0f172a">${judul}</div><div style="font-size:12px;color:#64748b;line-height:1.45;margin-top:1px">${isi}</div></div></div>`;
const lbl = (t) => `<div style="font-size:12px;font-weight:800;color:#475569;margin-top:12px;text-transform:uppercase;letter-spacing:.04em">${t}</div>`;
const chip = (t, on) => `<span style="display:inline-block;padding:5px 10px;border-radius:999px;font-size:12px;font-weight:700;margin:4px 4px 0 0;${on ? 'background:#fee2e2;color:#991b1b;border:1px solid #fca5a5' : 'background:#f8fafc;color:#475569;border:1px solid #e2e8f0'}">${t}</span>`;
const kotakAngka = (u, n) => `<div style="text-align:center"><div style="font-size:11px;color:#64748b;font-weight:700">${u}</div><div style="width:54px;padding:6px 0;border:1.5px solid ${n ? '#f87171' : '#e2e8f0'};border-radius:9px;font-weight:800;font-size:15px;color:${n ? '#b91c1c' : '#94a3b8'};background:${n ? '#fff1f2' : '#fff'}">${n}</div></div>`;
const tombolBawah = (kiri, kanan, warna) => `<div style="display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:14px;flex-wrap:wrap">${kiri ? `<span style="font-size:12px;color:#64748b;margin-right:auto">${kiri}</span>` : ''}
  <button style="padding:10px 16px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;font-weight:800;font-size:14px;color:#334155">Batal</button>
  <button style="padding:10px 16px;border-radius:12px;border:0;background:${warna};color:#fff;font-weight:800;font-size:14px">${kanan}</button></div>`;

const htmlPesanLagi = (w) => `<div style="${T}width:${w};max-width:100%;box-sizing:border-box;background:#fff;border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3)">
  <div style="display:flex;gap:10px;align-items:center"><div style="flex:none;width:40px;height:40px;border-radius:12px;background:#dbeafe;display:flex;align-items:center;justify-content:center;font-size:20px">🔁</div>
  <div><div style="font-weight:900;font-size:18px;color:#1e3a8a">Pesan lagi dari ${NO1}</div><div style="font-size:12.5px;color:#64748b">SMA Contoh Sepanjang · Bapak Andi (contoh) · ✔ Selesai</div></div></div>
  ${lbl('Barang yang dipesan lagi')}
  <div style="border:1px solid #e2e8f0;border-radius:12px;margin-top:6px;overflow:hidden;font-size:13px">
    <div style="display:flex;gap:8px;align-items:center;padding:9px 12px"><span style="font-size:16px">☑️</span><b style="flex:1">👕 Kaos Olahraga</b><span style="color:#64748b">S 10 · M 20 · L 15 = 45 pcs</span></div>
    <div style="display:flex;gap:8px;align-items:center;padding:9px 12px;border-top:1px solid #f1f5f9"><span style="font-size:16px">☑️</span><b style="flex:1">🧢 Topi</b><span style="color:#64748b">45 pcs</span></div>
    <div style="padding:7px 12px;background:#f8fafc;border-top:1px solid #f1f5f9;font-size:12px;color:#64748b">Jumlah & ukuran bisa diubah di form berikutnya (mis. siswa baru lebih banyak).</div></div>
  ${lbl('Harga')}
  ${pil(true, 'Pakai harga Price List sekarang', 'Kaos Olahraga <s>Rp 60.000</s> → <b style="color:#b45309">Rp 65.000</b> (naik) · Topi Rp 25.000 (sama)')}
  ${pil(false, 'Pakai harga lama (SO ' + NO1 + ')', 'Kaos Rp 60.000 · Topi Rp 25.000 — perubahan harga tetap perlu approval Super Admin seperti biasa')}
  ${lbl('Kapan diproses?')}
  ${pil(false, '▶ Sekarang', 'Langsung ke form SO baru → isi deadline → ajukan approval')}
  ${pil(true, '📅 Rencana untuk nanti / tahun depan', 'Disimpan sebagai <b>📅 Rencana</b> (belum dihitung pesanan / piutang). Ingatkan saya: <span style="display:inline-block;padding:2px 8px;border:1px solid #93c5fd;border-radius:8px;background:#fff;font-weight:800;color:#1d4ed8">01/06/2027</span> → muncul di Dashboard & Daftar SO 14 hari sebelumnya.')}
  <div style="margin-top:12px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:12px;padding:9px 12px;font-size:12px;color:#475569;line-height:1.55">
    <b>Ikut disalin:</b> pemesan, instansi, marketing, barang & ukuran, gambar desain, catatan, cara DP.<br>
    <b>Tidak ikut:</b> pembayaran, kiriman, invoice, riwayat. Nomor SO baru (<b>${NO_BARU}</b>), tertulis "🔁 Ulangan dari ${NO1}".</div>
  ${tombolBawah('', '🔁 Buat SO baru', '#2563eb')}</div>`;

const htmlReject = (w) => `<div style="${T}width:${w};max-width:100%;box-sizing:border-box;background:#fff;border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3)">
  <div style="display:flex;gap:10px;align-items:center"><div style="flex:none;width:40px;height:40px;border-radius:12px;background:#ffedd5;display:flex;align-items:center;justify-content:center;font-size:20px">↩️</div>
  <div><div style="font-weight:900;font-size:18px;color:#9a3412">Catat barang reject · ${NO1}</div><div style="font-size:12.5px;color:#64748b">Dari kiriman <b>${SJ1}</b> · SMA Contoh Sepanjang</div></div></div>
  ${lbl('1. Barang & jumlah reject')}
  <div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-top:6px">
    <div style="font-weight:800;font-size:13.5px">👕 Kaos Olahraga <span style="font-weight:600;color:#64748b;font-size:12px">(terkirim 45)</span></div>
    <div style="display:flex;gap:8px;margin-top:6px">${kotakAngka('S', 0)}${kotakAngka('M', 3)}${kotakAngka('L', 2)}<div style="align-self:flex-end;font-weight:900;color:#b91c1c;margin-left:6px;padding-bottom:6px">= 5 pcs</div></div>
    <div style="font-weight:800;font-size:13.5px;margin-top:10px">🧢 Topi <span style="font-weight:600;color:#64748b;font-size:12px">(terkirim 45)</span></div>
    <div style="display:flex;gap:8px;margin-top:6px">${kotakAngka('All size', 0)}</div></div>
  ${lbl('2. Sebab')}
  <div>${chip('Jahitan lepas', true)}${chip('Sablon rusak / luntur')}${chip('Salah ukuran')}${chip('Salah desain / warna')}${chip('Kain cacat')}${chip('Lainnya…')}</div>
  <div style="margin-top:6px;border:1.5px dashed #cbd5e1;border-radius:12px;padding:10px;text-align:center;font-size:12px;color:#64748b">📷 Foto barang reject (opsional) · seret / Ctrl+V juga bisa</div>
  ${lbl('3. Penyelesaian')}
  ${pil(true, '🔁 Produksi ulang — kesalahan kami (gratis)', 'Dibuat <b>order pengganti ORD-…-0007-A-R1</b> (5 pcs), mulai dari tahap <span style="display:inline-block;padding:1px 8px;border:1px solid #93c5fd;border-radius:8px;background:#fff;font-weight:800;color:#1d4ed8">✂ Jahit ▾</span>. <b>Tagihan customer tidak bertambah.</b> Bahan & upah dicatat sebagai biaya reject.', '#ea580c')}
  ${pil(false, '💰 Customer minta ganti — berbayar', 'Lewat <b>📝 Revisi SO</b> (order tambahan) → sisa tagihan bertambah, perlu approval Super Admin.', '#ea580c')}
  ${pil(false, '🏷 Tidak diproduksi ulang — potong harga', 'Potongan masuk ke invoice SO (mis. 5 × Rp 60.000 = Rp 300.000).', '#ea580c')}
  ${lbl('4. Barang reject yang lama')}
  <div>${chip('↩ Ditarik kembali (catat di stok reject)', true).replace('#fee2e2', '#e0f2fe').replace('#991b1b', '#075985').replace('#fca5a5', '#7dd3fc')}${chip('Tetap di customer')}</div>
  ${tombolBawah('Status SO kembali <b>🔁 Ganti reject</b> sampai 5 pcs terkirim', '↩ Simpan reject', '#ea580c')}</div>`;

(async () => {
  const PC = { width: 1366, height: 1000 };
  const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
  // ---------- 1. SO selesai: 2 tombol baru ----------
  await bukaSO(p, NO1);
  await p.evaluate(({ T }) => {
    const ref = document.querySelector('[data-so-cetak]'); if (!ref) return;
    const mk = (html, bg, fg, bd) => { const n = document.createElement('button'); n.setAttribute('data-pv-tambahan', ''); n.type = 'button'; n.className = ref.className; n.innerHTML = html; n.style.cssText = `${T}background:${bg};color:${fg};border:1px solid ${bd}`; return n; };
    ref.parentElement.insertBefore(mk('↩ Barang reject', '#fff7ed', '#9a3412', '#fdba74'), ref.nextSibling);
    ref.parentElement.insertBefore(mk('🔁 Pesan lagi', '#2563eb', '#fff', '#2563eb'), ref.nextSibling);
  }, { T });
  await foto(p, '1-so-selesai-tombol-baru', { clip: { x: 0, y: 0, width: 1366, height: 560 } });

  // ---------- 2. Popup Pesan lagi ----------
  await popup(p, htmlPesanLagi('620px'));
  await foto(p, '2-pesan-lagi');
  await tutupPopup(p);

  // ---------- 3. Daftar SO: 📅 Rencana ----------
  await p.evaluate(() => document.querySelectorAll('[data-pv-tambahan]').forEach(e => e.remove()));
  await keDaftar(p); await p.waitForTimeout(500);
  await p.evaluate(({ T, NO_BARU, NO1 }) => {
    const judul = [...document.querySelectorAll('main *')].filter(e => e.offsetParent && /^\S*\s*Selesai \/ Dibatalkan/i.test((e.innerText || '').trim()) && (e.innerText || '').length < 40).pop();
    const anak = judul ? (judul.closest('div') || judul) : null; if (!anak || !anak.parentElement) return;
    const k = document.createElement('div');
    k.style.cssText = `${T}margin:0 0 12px;padding:12px 14px;border-radius:16px;background:#eff6ff;border:1px solid #bfdbfe;font-family:Inter,system-ui,sans-serif`;
    k.innerHTML = `<div style="font-weight:900;color:#1e3a8a;font-size:15px">📅 Rencana pesanan (1)</div>
      <div style="display:flex;gap:12px;align-items:center;margin-top:8px;background:#fff;border:1px solid #dbeafe;border-radius:12px;padding:10px 12px">
        <div style="flex:1;min-width:0"><div style="font-weight:800;color:#0f172a">${NO_BARU} · SMA Contoh Sepanjang</div>
        <div style="font-size:12.5px;color:#64748b">🔁 Ulangan dari ${NO1} · Kaos Olahraga 45 · Topi 45 · ± Rp 4.050.000</div></div>
        <div style="text-align:right"><div style="font-size:12px;font-weight:800;color:#1d4ed8">⏰ Ingatkan 1 Jun 2027</div><div style="font-size:11px;color:#94a3b8">belum dihitung pesanan</div></div>
        <button style="padding:8px 12px;border-radius:10px;border:0;background:#2563eb;color:#fff;font-weight:800;font-size:13px">▶ Proses sekarang</button></div>`;
    anak.parentElement.insertBefore(k, anak);
  }, { T, NO_BARU, NO1 });
  await foto(p, '3-daftar-so-rencana', { clip: { x: 0, y: 0, width: 1366, height: 640 } });

  // ---------- 4. Popup Reject ----------
  await bukaSO(p, NO1);
  await popup(p, htmlReject('640px'));
  await foto(p, '4-catat-reject');
  await tutupPopup(p);

  // ---------- 5. SO sesudah reject dicatat ----------
  await p.evaluate(({ T, NO1, YYMM, SJ1 }) => {
    const tabs = document.querySelector('[data-so-tabs]'); if (!tabs) return;
    const k = document.createElement('div');
    k.style.cssText = `${T}border-radius:16px;padding:12px 14px;background:#fff7ed;border:2px solid #fdba74;color:#7c2d12;font-family:Inter,system-ui,sans-serif;font-size:13.5px;margin-bottom:12px`;
    k.innerHTML = `<div style="font-weight:900;font-size:15px">↩️ Reject 5 pcs — 🔁 Produksi ulang (gratis)</div>
      <div style="margin-top:4px">Kaos Olahraga M 3 · L 2 · jahitan lepas · dari ${SJ1} · dicatat Super Admin</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:12px;font-weight:800">
        <span style="padding:4px 10px;border-radius:999px;background:#dcfce7;color:#166534">✓ Order pengganti ORD-${YYMM}-0007-A-R1</span>
        <span style="padding:4px 10px;border-radius:999px;background:#dbeafe;color:#1e40af">✂ Jahit: proses</span>
        <span style="padding:4px 10px;border-radius:999px;background:#f1f5f9;color:#475569">🚚 Kirim pengganti: belum</span>
        <span style="padding:4px 10px;border-radius:999px;background:#f1f5f9;color:#475569">🧾 Tagihan tetap (tidak bertambah)</span></div>`;
    tabs.parentElement.insertBefore(k, tabs);
    const badge = [...document.querySelectorAll('main span')].find(s => /✔\s*Selesai/.test(s.innerText || '') && s.offsetParent);
    if (badge) { badge.innerText = '🔁 Ganti reject (5 pcs)'; badge.style.cssText = `${T}background:#ffedd5;color:#9a3412;border-color:#fdba74`; }
  }, { T, NO1, YYMM, SJ1 });
  await p.evaluate(() => { const t = document.querySelector('[data-so-tabs]'); if (t) window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.scrollY - 520)); });
  await foto(p, '5-so-sesudah-reject');

  // ---------- 6. Ringkasan: kasus → yang dipakai ----------
  await p.setContent(`<html><body style="margin:0;background:#f8fafc;${F}"><div style="padding:24px 28px;width:1240px">
    <div style="font-size:24px;font-weight:900;color:#0f172a">Sesudah SO selesai dikirim — pakai yang mana?</div>
    <div style="font-size:14px;color:#64748b;margin-top:4px">Usulan. SO lama tetap ✔ Selesai (laporan & invoice lama tidak berubah), kecuali saat ada reject yang diganti.</div>
    <table style="margin-top:16px;width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;font-size:13.5px">
      <tr style="background:#f1f5f9;text-align:left;color:#475569;font-size:12px;text-transform:uppercase;letter-spacing:.05em"><th style="padding:12px 14px;width:21%">Kejadian</th><th style="padding:12px 14px;width:19%">Tombol</th><th style="padding:12px 14px">Yang terjadi</th><th style="padding:12px 14px;width:19%">Tagihan customer</th></tr>
      ${[['Customer pesan lagi (sama / mirip)', '🔁 Pesan lagi → ▶ Sekarang', 'SO <b>baru</b> (nomor baru) disalin dari SO lama; jumlah, ukuran, harga bisa diubah; ajukan approval seperti biasa', 'SO baru, DP baru'],
         ['Pesan untuk tahun depan / nanti', '🔁 Pesan lagi → 📅 Rencana', 'Disimpan sebagai <b>Rencana</b> + tanggal pengingat. Belum masuk pesanan berjalan / piutang / produksi. Saat waktunya: ▶ Proses sekarang', 'Belum ada'],
         ['Barang reject, kesalahan kami', '↩ Barang reject → 🔁 Produksi ulang', 'Order pengganti <b>-R1</b> (hanya pcs reject, mulai dari tahap yang dipilih) → produksi & beli bahan seperti biasa → kirim dengan <b>SJ pengganti</b>', '<b>Tidak bertambah</b>; biaya bahan & upah → biaya reject'],
         ['Customer minta ganti (ukuran salah dari data customer, dll.)', '↩ Barang reject → 💰 Berbayar', 'Diteruskan ke <b>📝 Revisi SO</b> (order tambahan) — boleh juga untuk SO yang sudah Selesai', 'Bertambah (approval Super Admin)'],
         ['Reject tapi tidak diganti', '↩ Barang reject → 🏷 Potong harga', 'Potongan tercatat di invoice SO + alasan', 'Berkurang'],
         ['Salah catat kiriman (bukan reject)', 'Pengiriman → Riwayat → batalkan (sudah ada)', 'pcs kembali ke order', 'Ikut terkoreksi']]
        .map(([a, x, y, z], i) => `<tr style="${i % 2 ? 'background:#fcfcfd' : ''}"><td style="padding:11px 14px;font-weight:800;color:#0f172a;border-top:1px solid #f1f5f9">${a}</td><td style="padding:11px 14px;color:#1d4ed8;font-weight:700;border-top:1px solid #f1f5f9">${x}</td><td style="padding:11px 14px;color:#334155;border-top:1px solid #f1f5f9">${y}</td><td style="padding:11px 14px;color:#334155;border-top:1px solid #f1f5f9">${z}</td></tr>`).join('')}
    </table></div></body></html>`);
  await p.setViewportSize({ width: 1300, height: 480 });
  await foto(p, '6-ringkasan-pilihan');
  await b.close();

  // ---------- 7. HP: popup reject ----------
  const hp = await buka({ data: DATA, user: ADMIN, mobile: true, viewport: { width: 390, height: 844 }, dpr: 2 });
  await bukaSO(hp.p, NO1);
  await popup(hp.p, htmlReject('100%'));
  await foto(hp.p, '7-hp-catat-reject', { fullPage: false });
  await hp.b.close();
})().catch(e => { console.error(e); process.exit(1); });
