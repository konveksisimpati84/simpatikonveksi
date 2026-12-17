// Preview (belum dikerjakan): Hapus SO permanen (Super Admin) dengan daftar cek "tahapan yang masih tersambung".
// Layar asli detail SO + data contoh; bagian bergaris biru putus-putus = usulan yang ditempel sementara (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-hapus-so-permanen'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO1 = `SO-${YYMM}-0007`, NO2 = `SO-${YYMM}-0008`;
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const dasar = (id, nomor, extra) => ({ id, nomor, tanggal: HARI_INI, deadline: '2027-01-20', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kaos Olahraga', sizes: sz({ S: 10, M: 20, L: 15 }, 60000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 45 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, disetujuiAt: iso, disetujuiOleh: 'Super Admin', isDeleted: false, _syncUpdatedAt: iso, riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }], ...extra });
const SO1 = dasar('SO-h1', NO1, { status: 'produksi', siapAt: iso, dpDiterima: 1000000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1000000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Budi (contoh)', at: iso }] });
const SO2 = dasar('SO-h2', NO2, { status: 'tungguDp', dpDiterima: 0, dpKeputusan: [] });
const ord = (id, type, sizes, extra) => ({ id, date: HARI_INI, client: 'SMA Contoh Sepanjang', type, deadline: '2027-01-20', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina (contoh)', processFlow: flow, status: 'Produksi', materialStatus: 'Sudah', shipped: {}, progress: {}, _syncUpdatedAt: iso, ...extra });
const orders = [ord(`ORD-${YYMM}-0007-A`, 'Kaos Olahraga', { S: 10, M: 20, L: 15 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 'k', soIsiId: '' }),
  ord(`ORD-${YYMM}-0007-B`, 'Topi', { 'All size': 45 }, { soId: 'SO-h1', soNomor: NO1, soItemId: 't', soIsiId: '' })];
const DATA = { accounts: [ADMIN], salesOrders: [SO1, SO2], orders, clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' },
  _timestamps: { accounts: iso, salesOrders: iso, clients: iso, orders: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const keDaftar = (p) => p.evaluate(() => { const x = [...document.querySelectorAll('main button')].find(e => /Daftar SO/.test(e.innerText)); if (x) x.click(); });
const bukaSO = async (p, no) => { await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await keDaftar(p); await p.waitForTimeout(300); await p.click('[data-so-filter="semua"]').catch(() => {}); await p.click(`[data-so-baris="${no}"]`); await p.waitForTimeout(800); };
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';
const F = 'font-family:Inter,system-ui,sans-serif;';

// Popup usulan (HTML biasa, gaya inline)
const popup = (p, html) => p.evaluate(({ html, F }) => { const d = document.createElement('div'); d.id = 'pv-popup'; d.style.cssText = `position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:28px 12px;overflow:auto;${F}`; d.innerHTML = html; document.body.appendChild(d); }, { html, F });
const tutupPopup = (p) => p.evaluate(() => { const d = document.getElementById('pv-popup'); if (d) d.remove(); });
const langkah = (n, ikon, judul, isi, ok, tombol) => `
  <div style="display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid ${ok ? '#bbf7d0' : '#fecaca'};background:${ok ? '#f0fdf4' : '#fff7f7'};border-radius:12px;margin-top:8px">
    <div style="flex:none;width:26px;height:26px;border-radius:999px;background:${ok ? '#16a34a' : '#dc2626'};color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center">${ok ? '✓' : n}</div>
    <div style="flex:1;min-width:0">
      <div style="font-weight:800;color:#0f172a;font-size:14px">${ikon} ${judul} <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;margin-left:4px;${ok ? 'background:#dcfce7;color:#166534' : 'background:#fee2e2;color:#991b1b'}">${ok ? '✅ Bersih' : '❌ Masih tersambung'}</span></div>
      <div style="font-size:12.5px;color:#475569;margin-top:2px;line-height:1.45">${isi}</div>
    </div>
    ${tombol && !ok ? `<button style="flex:none;padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-weight:800;font-size:12px;color:#1d4ed8">${tombol} →</button>` : ''}
  </div>`;
const kepala = (no, sub) => `<div style="display:flex;align-items:center;gap:10px"><div style="width:40px;height:40px;border-radius:12px;background:#fee2e2;display:flex;align-items:center;justify-content:center;font-size:20px">🗑</div>
  <div><div style="font-weight:900;font-size:18px;color:#991b1b">Hapus ${no} permanen?</div><div style="font-size:12.5px;color:#64748b">${sub}</div></div></div>`;

(async () => {
  const PC = { width: 1366, height: 1000 };
  const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: PC, dpr: 2 });
  // ---------- 1. Tombol baru di detail SO ----------
  await bukaSO(p, NO1);
  await p.evaluate(({ T }) => {
    const bt = document.querySelector('[data-so-batalkan]'); if (!bt) return;
    const n = document.createElement('button'); n.type = 'button'; n.className = bt.className.replace('border-red-300', 'border-red-600'); n.innerHTML = '🗑 Hapus permanen'; n.style.cssText = `${T}background:#dc2626;color:#fff;border-color:#dc2626`;
    bt.parentElement.appendChild(n);
  }, { T });
  await foto(p, '1-tombol-hapus-permanen', { clip: { x: 0, y: 0, width: 1366, height: 430 } });

  // ---------- 2. Popup: SO masih tersambung (urutan hapus) ----------
  await popup(p, `<div style="${T}width:640px;max-width:100%;background:#fff;border-radius:18px;padding:18px 18px 16px;box-shadow:0 20px 50px rgba(0,0,0,.3)">
    ${kepala(NO1, 'Bapak Andi (contoh) · SMA Contoh Sepanjang · Rp 3.825.000 · 🏭 Produksi')}
    <div style="margin-top:12px;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:10px 12px;font-size:13px;color:#7c2d12;line-height:1.5">
      <b>SO ini masih tersambung ke 3 tahapan.</b> Hapus dulu dari yang <b>paling akhir</b> (nomor 1 dulu), supaya uang, stok & gaji tetap benar. Tombol <b>Buka →</b> langsung ke tempatnya.</div>
    ${langkah(1, '🚚', 'Pengiriman / Surat Jalan', `<b>SJ-${YYMM}-0007-1</b> · 20 pcs Kaos Olahraga · 14 Des → batalkan kiriman (pcs kembali ke order).`, false, 'Pengiriman')}
    ${langkah(2, '💰', 'Pembayaran (DP / pelunasan)', `<b>DP Rp 1.000.000</b> · Transfer · dicatat Budi (contoh) → hapus di tab 💰 Bayar (Saldo DP klien, kas/bank & invoice ikut dikoreksi).`, false, 'Tab Bayar')}
    ${langkah(3, '🧾', 'Invoice', 'Belum ada invoice untuk SO ini.', true)}
    ${langkah(4, '🏭', 'Order produksi', `<b>ORD-${YYMM}-0007-A</b> Kaos Olahraga (45 pcs) · <b>ORD-${YYMM}-0007-B</b> Topi (45 pcs) → hapus di Daftar Order. Setoran karyawan yang upahnya belum direkap harus direkap dulu.`, false, 'Daftar Order')}
    ${langkah(5, '📤', 'Bukti transfer dari customer', 'Tidak ada bukti yang menunggu dicek.', true)}
    ${langkah(6, '📝', 'Revisi menunggu persetujuan', 'Tidak ada.', true)}
    <div style="display:flex;gap:8px;justify-content:flex-end;align-items:center;margin-top:14px">
      <span style="font-size:12px;color:#94a3b8;margin-right:auto">Selesaikan 3 tahapan merah dulu</span>
      <button style="padding:10px 16px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;font-weight:800;font-size:14px;color:#334155">Tutup</button>
      <button disabled style="padding:10px 16px;border-radius:12px;border:0;background:#e5e7eb;color:#9ca3af;font-weight:800;font-size:14px">🔒 Hapus permanen</button>
    </div>
    <div style="margin-top:10px;font-size:12px;color:#64748b;border-top:1px dashed #e2e8f0;padding-top:8px">💡 SO yang sudah berjalan sebaiknya cukup <b>✖ Batalkan</b> (riwayat tetap ada). Hapus permanen untuk SO <b>salah input / dobel / percobaan</b>.</div>
  </div>`);
  await foto(p, '2-masih-tersambung');
  await tutupPopup(p);

  // ---------- 3. Popup: SO bersih → ketik nomor + alasan ----------
  await bukaSO(p, NO2);
  await popup(p, `<div style="${T}width:600px;max-width:100%;background:#fff;border-radius:18px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3)">
    ${kepala(NO2, 'Bapak Andi (contoh) · SMA Contoh Sepanjang · Rp 3.825.000 · ⏳ Menunggu DP')}
    <div style="margin-top:12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:10px 12px;font-size:13px;color:#14532d"><b>✅ Semua tahapan bersih</b> — tidak ada pembayaran, invoice, order produksi, pengiriman, bukti customer, atau revisi.</div>
    <div style="margin-top:12px;font-size:13px;color:#334155;line-height:1.6"><b>Yang terjadi:</b>
      <div>• SO hilang dari semua daftar, di semua perangkat.</div>
      <div>• Link customer jadi "Pesanan tidak ditemukan".</div>
      <div>• Nomor <b>${NO2}</b> tidak dipakai lagi (SO berikutnya tetap nomor baru).</div>
      <div>• Tercatat di <b>Catatan SO dihapus</b>: siapa, kapan, alasan, isi ringkas SO.</div>
      <div>• Tidak bisa dikembalikan dari aplikasi — hanya dari <b>Backup</b>.</div></div>
    <label style="display:block;font-size:12px;font-weight:800;color:#475569;margin-top:12px">Alasan menghapus *</label>
    <input value="Salah input, dobel dengan ${`SO-${YYMM}-0006`}" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px">
    <label style="display:block;font-size:12px;font-weight:800;color:#475569;margin-top:10px">Ketik nomor SO untuk konfirmasi: <span style="font-family:monospace;color:#991b1b">${NO2}</span></label>
    <input value="${NO2}" style="width:100%;box-sizing:border-box;padding:9px 10px;border:2px solid #16a34a;border-radius:10px;font-size:14px;font-family:monospace">
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
      <button style="padding:10px 16px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;font-weight:800;font-size:14px;color:#334155">Batal</button>
      <button style="padding:10px 16px;border-radius:12px;border:0;background:#dc2626;color:#fff;font-weight:800;font-size:14px">🗑 Ya, hapus permanen</button>
    </div>
  </div>`);
  await foto(p, '3-bersih-konfirmasi');
  await tutupPopup(p);

  // ---------- 4. Perbandingan Batalkan vs Hapus permanen ----------
  await p.setContent(`<html><body style="margin:0;background:#f8fafc;${F}"><div style="padding:24px 28px;width:1200px">
    <div style="font-size:24px;font-weight:900;color:#0f172a">✖ Batalkan SO vs 🗑 Hapus permanen</div>
    <div style="font-size:14px;color:#64748b;margin-top:4px">Usulan aturan — Hapus permanen hanya Super Admin & hanya bila semua tahapan sudah bersih</div>
    <table style="margin-top:16px;width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;font-size:14px">
      <tr style="background:#f1f5f9;text-align:left;color:#475569;font-size:12px;text-transform:uppercase;letter-spacing:.05em"><th style="padding:12px 14px;width:22%"></th><th style="padding:12px 14px">✖ Batalkan SO (sudah ada)</th><th style="padding:12px 14px">🗑 Hapus permanen (usulan)</th></tr>
      ${[['Siapa', 'Admin / Super Admin', 'Hanya <b>Super Admin</b>'],
         ['Kapan dipakai', 'Pesanan batal setelah berjalan (customer mundur, dll.)', 'SO <b>salah input, dobel, percobaan</b>'],
         ['Syarat', 'Alasan wajib', 'Semua tahapan <b>bersih</b> (urut: kiriman → pembayaran → invoice → order produksi → bukti customer → revisi) + alasan + ketik nomor SO'],
         ['Di daftar SO', 'Tetap ada, status ✖ Dibatalkan', '<b>Hilang</b> dari semua daftar & perangkat'],
         ['Link customer', 'Tampil "Dibatalkan"', '"Pesanan tidak ditemukan"'],
         ['Nomor SO', 'Tetap', 'Tidak dipakai ulang (lompat)'],
         ['Bisa dikembalikan?', 'Ya (riwayat lengkap)', 'Tidak dari aplikasi — hanya dari <b>Backup</b>; jejak di <b>Catatan SO dihapus</b>'],
         ['Uang / stok / gaji', 'Tidak berubah', 'Tidak berubah — karena tahapan yang menyentuh uang, stok & gaji sudah dihapus lewat menunya masing-masing (dengan pengamannya sendiri)']]
        .map(([a, x, y], i) => `<tr style="${i % 2 ? 'background:#fcfcfd' : ''}"><td style="padding:11px 14px;font-weight:800;color:#0f172a;border-top:1px solid #f1f5f9">${a}</td><td style="padding:11px 14px;color:#334155;border-top:1px solid #f1f5f9">${x}</td><td style="padding:11px 14px;color:#334155;border-top:1px solid #f1f5f9">${y}</td></tr>`).join('')}
    </table></div></body></html>`);
  await p.setViewportSize({ width: 1260, height: 640 });
  await foto(p, '4-batalkan-vs-hapus');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
