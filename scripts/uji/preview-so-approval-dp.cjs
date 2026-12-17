// Preview: Sales Order dengan approval Admin Super, link customer + upload bukti DP, Input Order setelah DP dicek.
// Layar PC = aplikasi asli + bagian BARU; layar HP customer = kerangka link share invoice asli, isinya diganti.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-approval-dp'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const foto = async (p, b, nama, full) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 80, fullPage: !!full }); await b.close(); };

// Bagian bersama (dijalankan di halaman)
const BERSAMA = `
window.__t = (html) => { const s = __st; return html.replace(/SC/g, s.card).replace(/BARU/g, s.baru).replace(/TAG/g, s.tag).replace(/LBL/g, s.lbl).replace(/INP/g, s.inp).replace(/CX/g, s.chipX).replace(/CV/g, s.chipV).replace(/BPP/g, s.btnP).replace(/BOO/g, s.btnO).replace(/BSS/g, s.btnS); };
window.__halamanSO = (html) => { __tambahMenuSO(true); __judul('Sales Order'); document.querySelector('main').children[0].innerHTML = '<div style="font-family:Inter,sans-serif">' + __t(html) + '</div>'; };
window.__peran = (nama, peran) => { const a = __byText('Admin', 'header *'); const all = [...document.querySelectorAll('header *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Admin'); if (all[0]) all[0].textContent = nama; if (all[1]) all[1].textContent = peran; const av = [...document.querySelectorAll('header *')].find(e => e.children.length === 0 && e.textContent.trim() === 'A'); if (av) av.textContent = nama[0]; };
window.__pill = (t, bg, c) => '<span style="background:' + bg + ';color:' + c + ';border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;white-space:nowrap">' + t + '</span>';
window.__rincian = '<div style="SC"><b style="font-size:16px">Rincian pesanan</b><table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><tr style="color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:6px 0">Barang</td><td>Ukuran</td><td style="text-align:right">Jumlah</td><td style="text-align:right">Harga</td><td style="text-align:right">Subtotal</td></tr>'
 + '<tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">👕 Kaos Olahraga</td><td style="font-size:13px;color:#6b7280">S 20 · M 40 · L 40 · XL 20</td><td style="text-align:right">120 pcs</td><td style="text-align:right">Rp 65.000</td><td style="text-align:right">Rp 7.800.000</td></tr>'
 + '<tr style="border-top:1px solid #e5e7eb"><td style="padding:9px 0">📦 <b style="color:#5b21b6">Setelan PDH Guru</b><br><span style="font-size:12px;color:#6b7280;padding-left:22px">① Kemeja PDH · ② Celana Bahan</span></td><td style="font-size:13px;color:#6b7280">S 8 · M 14 · L 12 · XL 6</td><td style="text-align:right">40 setel</td><td style="text-align:right">Rp 285.000</td><td style="text-align:right">Rp 11.400.000</td></tr>'
 + '<tr style="border-top:2px solid #111827;font-weight:800"><td style="padding:9px 0" colspan="4">Total pesanan · DP diminta Rp 3.000.000</td><td style="text-align:right">Rp 19.200.000</td></tr></table></div>';
window.__kepala = (status, tombol) => '<div style="font-size:13px;color:#2563eb;font-weight:600;margin-bottom:6px">← Daftar Sales Order</div><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><h2 style="font-size:26px;font-weight:700;margin:0">SO-2612-0001 ' + status + '</h2><div style="color:#6b7280;margin:2px 0 14px">SMA Negeri 3 (contoh) · pemesan Koperasi Guru (contoh) · marketing Rina · deadline 20 Jan 2027</div></div>' + tombol + '</div>';
`;
const siap = async (p, menu) => { await p.addScriptTag({ content: HELP + BERSAMA }); if (menu) { await go(p, menu); await p.waitForTimeout(1200); } };
const B = (o = {}) => buka({ dpr: 2, ...o });

// Contoh foto bukti transfer (gambar buatan, bukan bank asli)
const BUKTI = `<div style="width:WIDpx;background:linear-gradient(#f0fdf4,#fff);border:1px solid #d1d5db;border-radius:10px;padding:12px;font:12px Arial;color:#111;box-shadow:0 2px 8px rgba(0,0,0,.12)"><div style="text-align:center;color:#16a34a;font-size:26px">✔</div><div style="text-align:center;font-weight:700;font-size:13px">Transfer Berhasil</div><div style="text-align:center;font-size:18px;font-weight:800;margin:6px 0">Rp 3.000.000</div><div style="border-top:1px dashed #9ca3af;margin:6px 0"></div><div>Ke: Simpati Konveksi (contoh)</div><div>Bank: BANK (contoh)</div><div>14/12/2026 · 09:41</div><div style="color:#6b7280">Ref 0000 1111 2222</div></div>`;

(async () => {
  // 1. Daftar SO dengan status alur approval & DP
  { const { b, p } = await B(); await siap(p, 'Input Order');
    await p.evaluate(() => { const P = __pill; __halamanSO(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px"><div><h2 style="font-size:28px;font-weight:700;margin:0">Sales Order</h2><div style="color:#6b7280">Pesanan klien sebelum masuk produksi</div></div><span style="BPP">＋ Sales Order Baru</span></div>
      <div style="SC;BARU;padding:12px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">TAG<span style="BSS">Semua 6</span><span style="BOO">✍️ Draf 1</span><span style="BOO;border-color:#f59e0b;color:#92400e">⏳ Menunggu approval 1</span><span style="BOO">✅ Disetujui · tunggu DP 1</span><span style="BOO;border-color:#2563eb;color:#1d4ed8">🧾 Bukti DP perlu dicek 1</span><span style="BOO">🏭 Produksi 1</span><span style="BOO">Selesai 1</span></div>
      <div style="SC;padding:0;overflow:hidden"><table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:#f9fafb;color:#6b7280;font-size:11px;text-transform:uppercase"><td style="padding:10px 16px">Sales Order</td><td>Instansi / Pemesan</td><td>Barang</td><td style="text-align:right">Total</td><td style="text-align:right">DP</td><td style="text-align:center">Status</td></tr>
        ${[['SO-2612-0006', '14 Des · Dimas', 'SMP Contoh', 'Kaos Kelas 90 pcs', 'Rp 6.300.000', '-', P('✍️ Draf', '#f3f4f6', '#374151')],
           ['SO-2612-0005', '14 Des · Rina', 'Kampus Contoh', 'Jaket Himpunan 60 pcs', 'Rp 10.800.000', '-', P('⏳ Menunggu approval', '#fef3c7', '#92400e')],
           ['SO-2612-0004', '13 Des · Rina', 'SD Contoh', 'Seragam Batik 150 pcs', 'Rp 12.000.000', 'diminta Rp 4.000.000', P('✅ Disetujui · tunggu DP', '#e0f2fe', '#075985')],
           ['SO-2612-0001', '13 Des · Rina', 'SMA Negeri 3 (contoh)', '👕 Kaos 120 · 📦 Setelan 40', 'Rp 19.200.000', 'bukti Rp 3.000.000', P('🧾 Bukti DP perlu dicek', '#dbeafe', '#1e40af')],
           ['SO-2612-0003', '10 Des · Dimas', 'Kantor Contoh', 'Kemeja PDL 60 pcs', 'Rp 7.200.000', '✓ Rp 2.000.000', P('🏭 Produksi', '#ede9fe', '#5b21b6')],
           ['SO-2612-0002', '2 Des · Dimas', 'Kampus Contoh', '📦 Paket Toga 250', 'Rp 31.250.000', '✓ Rp 10.000.000', P('Selesai', '#dcfce7', '#166534')]].map(r => `<tr style="border-top:1px solid #e5e7eb"><td style="padding:12px 16px"><b>${r[0]}</b><br><span style="font-size:12px;color:#6b7280">${r[1]}</span></td><td>${r[2]}</td><td>${r[3]}</td><td style="text-align:right">${r[4]}</td><td style="text-align:right;font-size:13px;color:#374151">${r[5]}</td><td style="text-align:center">${r[6]}</td></tr>`).join('')}</table></div>`); });
    await foto(p, b, '1-daftar-so'); }

  // 2. Dilihat Marketing: diajukan, cetak & share terkunci
  { const { b, p } = await B(); await siap(p, 'Input Order');
    await p.evaluate(() => { __peran('Rina', 'Marketing'); __halamanSO(__kepala(__pill('⏳ Menunggu approval', '#fef3c7', '#92400e'),
      `<div style="BARU;display:flex;gap:8px;padding:8px 10px;white-space:nowrap">TAG<span style="BOO;opacity:.45">🔒 Cetak SO</span><span style="BOO;opacity:.45">🔒 Kirim link ke customer</span><span style="BOO">✏️ Ubah</span></div>`)
      + `<div style="SC;BARU;background:#fffbeb;border-color:#fcd34d">TAG<b style="color:#92400e">⏳ Sudah diajukan ke Admin Super · 13 Des 10:15</b><div style="font-size:14px;color:#78350f;margin-top:4px">Cetak & kirim link ke customer <b>terbuka setelah disetujui</b>. Admin Super mendapat notifikasi. Bila diubah lagi, pengajuan diulang.</div></div>` + __rincian); });
    await foto(p, b, '2-marketing-menunggu'); }

  // 3. Dilihat Admin Super: panel approval
  { const { b, p } = await B({ viewport: { width: 1366, height: 1000 } }); await siap(p, 'Input Order');
    await p.evaluate(() => { __peran('Pemilik', 'Admin Super'); __halamanSO(__kepala(__pill('⏳ Menunggu approval', '#fef3c7', '#92400e'), '')
      + `<div style="SC;BARU;border:2px solid #f59e0b">TAG<div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap"><div style="flex:1;min-width:420px"><b style="font-size:17px">Persetujuan Admin Super</b>
          <div style="font-size:14px;margin-top:10px;line-height:1.9">✅ Kaos Olahraga Rp 65.000 = <b>sesuai Price List</b><br>⚠️ Setelan PDH Guru Rp 285.000 · Price List Rp 300.000 → <b style="color:#b45309">diskon 5%</b><br>✅ DP diminta Rp 3.000.000 (<b>16%</b> dari total)<br>✅ Deadline 20 Jan 2027 · antrean produksi masih cukup</div></div>
        <div style="width:330px"><div style="LBL">Catatan untuk marketing (opsional)</div><div style="INP;color:#9ca3af;min-height:60px">mis. DP minimal 30%…</div>
          <div style="display:flex;gap:8px;margin-top:12px"><span style="BPP;background:#059669;flex:1;text-align:center">✅ Setujui</span><span style="BOO;flex:1;text-align:center;color:#b45309;border-color:#fcd34d">↩ Minta revisi</span></div>
          <div style="font-size:12px;color:#6b7280;margin-top:6px">Minta revisi wajib alasan → kembali ke marketing.</div></div></div></div>` + __rincian); });
    await foto(p, b, '3-admin-super-approval'); }

  // 4. Disetujui: cetak & kirim link (WA)
  { const { b, p } = await B({ viewport: { width: 1366, height: 1000 } }); await siap(p, 'Input Order');
    await p.evaluate(() => { __peran('Rina', 'Marketing'); __halamanSO(__kepala(__pill('✅ Disetujui · tunggu DP', '#e0f2fe', '#075985'),
      `<div style="BARU;display:flex;gap:8px;padding:8px 10px;white-space:nowrap">TAG<span style="BOO">🖨 Cetak SO</span><span style="BPP;background:#16a34a">🔗 Kirim link ke customer</span><span style="BOO">✏️ Ubah</span></div>`)
      + `<div style="SC;BARU;max-width:760px;margin-left:auto">TAG<b style="font-size:16px">Kirim link ke customer</b> <span style="font-size:13px;color:#6b7280">· disetujui Pemilik 13 Des 10:42</span>
          <div style="INP;margin-top:10px;font-size:13px;color:#1d4ed8;display:flex;justify-content:space-between"><span>…/#so-share=K7xP…(acak)</span><span style="font-weight:700">Salin</span></div>
          <div style="background:#dcfce7;border-radius:12px;padding:12px 14px;margin-top:12px;font-size:14px;line-height:1.55;white-space:pre-line;color:#14532d">Halo Bapak/Ibu Koperasi Guru (contoh) 👋
Terima kasih sudah memesan di <b>Simpati Konveksi</b>.
Rincian pesanan <b>SO-2612-0001</b> (Rp 19.200.000) bisa dilihat di link berikut:
🔗 …/#so-share=K7xP…
Agar pesanan segera kami produksi, mohon transfer <b>DP Rp 3.000.000</b> lalu <b>foto / upload bukti transfer</b> di link tersebut. 🙏</div>
          <div style="display:flex;gap:8px;margin-top:12px"><span style="BPP;background:#16a34a">Kirim via WhatsApp</span><span style="BOO">Salin pesan</span><span style="BOO">Ganti / cabut link</span></div></div>` + __rincian); });
    await foto(p, b, '4-disetujui-kirim-link'); }

  // 5. Verifikasi bukti DP
  { const { b, p } = await B({ viewport: { width: 1366, height: 1000 } }); await siap(p, 'Input Order');
    await p.evaluate((BUKTI) => { __peran('Sari', 'Keuangan'); __halamanSO(__kepala(__pill('🧾 Bukti DP perlu dicek', '#dbeafe', '#1e40af'), '')
      + `<div style="SC;BARU;border:2px solid #3b82f6">TAG<div style="display:flex;gap:26px;flex-wrap:wrap"><div>${BUKTI.replace('WID', '230')}<div style="font-size:12px;color:#6b7280;text-align:center;margin-top:6px">diunggah customer · 14 Des 09:43 · ketuk untuk perbesar</div></div>
        <div style="flex:1;min-width:380px"><b style="font-size:17px">Cek bukti transfer DP</b><div style="font-size:14px;color:#374151;margin:6px 0 12px">Cocokkan dengan mutasi rekening dulu. Bukti foto ≠ uang sudah masuk.</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px"><div><div style="LBL">Nominal diterima</div><div style="INP;font-weight:700">Rp 3.000.000</div></div><div><div style="LBL">Tanggal</div><div style="INP">14/12/2026</div></div><div><div style="LBL">Masuk ke</div><div style="INP">🏦 Bank BCA</div></div></div>
          <div style="display:flex;gap:8px;margin-top:14px"><span style="BPP;background:#059669">✅ DP diterima</span><span style="BOO;color:#b91c1c;border-color:#fca5a5">✖ Tolak (wajib alasan)</span></div>
          <div style="font-size:12.5px;color:#6b7280;margin-top:8px">Diterima → masuk <b>Saldo DP</b> klien + Kwitansi Saldo otomatis, status SO jadi <b>Siap produksi</b>, link customer berubah jadi "DP diterima". Ditolak → customer melihat alasannya & bisa upload ulang.</div></div></div></div>` + __rincian); }, BUKTI);
    await foto(p, b, '5-cek-bukti-dp'); }

  // 6. Input Order: hanya SO yang DP-nya sudah diterima
  { const { b, p } = await B({ viewport: { width: 1366, height: 1000 } }); await siap(p, 'Input Order');
    await p.evaluate(() => { const s = __st; __tambahMenuSO(false); const main = document.querySelector('main').children[0];
      const h = [...main.querySelectorAll('h1,h2,h3')].find(e => e.textContent.includes('Input Order Produksi'));
      const card = document.createElement('div'); card.style.cssText = s.card + ';' + s.baru;
      const baris = (t, ket, warna, pilih) => `<div style="padding:9px 12px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;gap:10px;${pilih ? 'background:#eff6ff;color:#1d4ed8;font-weight:700' : ''}${warna ? ';color:#9ca3af' : ''}"><span>${t}</span><span style="font-size:12.5px">${ket}</span></div>`;
      card.innerHTML = s.tag + `<div style="display:grid;grid-template-columns:240px 1fr;gap:18px">
        <div><div style="${s.lbl}">Sumber order</div><div style="border:2px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:9px;padding:8px;font-weight:700;font-size:13.5px;margin-bottom:6px">● Dari Sales Order</div><div style="border:1px solid #d1d5db;border-radius:9px;padding:8px;font-size:13.5px">○ Langsung (tanpa SO)</div></div>
        <div><div style="${s.lbl}">Pilih Sales Order</div><div style="border:1px solid #d1d5db;border-radius:10px;overflow:hidden;font-size:14px">
          ${baris('SO-2612-0001 · SMA Negeri 3 (contoh)', '✅ DP diterima Rp 3.000.000', false, true)}
          ${baris('SO-2612-0003 · Kantor Contoh', '✅ DP diterima · 1 barang belum dibuat order')}
          ${baris('🔒 SO-2612-0004 · SD Contoh', '⏳ menunggu DP customer', true)}
          ${baris('🔒 SO-2612-0005 · Kampus Contoh', '⏳ belum disetujui Admin Super', true)}</div>
          <div style="font-size:12.5px;color:#6b7280;margin-top:8px">SO terkunci tidak bisa dipilih. Pengecualian (mis. sekolah negeri yang bayar di akhir): Admin Super menekan <b>"Izinkan produksi tanpa DP"</b> di SO, wajib alasan, tercatat di riwayat.</div></div></div>`;
      h.parentNode.insertBefore(card, h.nextSibling); document.querySelector('main').scrollTop = 0; });
    await foto(p, b, '6-input-order-dari-so'); }

  // 7–9. Halaman link customer (HP), memakai kerangka link share invoice asli
  const inv = { id: 'INV-X', date: '2026-12-14', customer: 'Koperasi Guru (contoh)', invoiceShareToken: 'TOKCONTOH', shareToken: 'TOKCONTOH', invoiceItems: [{ id: 'i1', productionType: 'x', sizes: [{ size: 'S', qty: 1, pricePerPcs: 1 }] }], payments: [] };
  const hp = async (nama, tahap) => {
    const { b, p } = await buka({ tamu: true, mobile: true, viewport: { width: 400, height: 860 }, dpr: 2, hash: '#invoice-share=TOKCONTOH', data: { invoices: [inv] } });
    await p.addScriptTag({ content: HELP });
    await p.evaluate(([tahap, BUKTI]) => {
      const sub = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Halaman Tagihan Invoice'); if (sub) sub.textContent = 'Konfirmasi Pesanan';
      let kartu = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === 'Koperasi Guru (contoh)');
      while (kartu && !(kartu.innerText || '').includes('Dokumen ini diterbitkan')) kartu = kartu.parentElement;
      const langkah = ['Pesanan', BUKTI.cek ? 'DP dicek' : 'Bayar DP', 'Produksi', 'Dikirim'];
      const step = langkah.map((t, i) => { const sel = i < tahap, kini = i === tahap; const c = sel ? '#16a34a' : kini ? '#2563eb' : '#cbd5e1';
        return `<div style="flex:1;text-align:center;position:relative">${i ? `<div style="position:absolute;top:15px;right:50%;width:100%;height:3px;background:${i <= tahap ? '#16a34a' : '#e2e8f0'};z-index:0"></div>` : ''}<div style="position:relative;z-index:1;width:32px;height:32px;margin:0 auto;border-radius:50%;background:${sel ? c : '#fff'};border:3px solid ${c};color:${sel ? '#fff' : c};font:800 14px/26px Inter,sans-serif">${sel ? '✓' : i + 1}</div><div style="font-size:11.5px;margin-top:4px;font-weight:${kini ? 800 : 600};color:${kini ? '#1d4ed8' : sel ? '#166534' : '#64748b'}">${t}</div></div>`; }).join('');
      const status = BUKTI.cek ? ['🔎 BUKTI SEDANG DICEK', '#dbeafe', '#1e40af'] : tahap === 1 ? ['⏳ MENUNGGU DP', '#fef3c7', '#92400e'] : ['✅ DP DITERIMA', '#dcfce7', '#166534'];
      const brg = `<div style="background:#f8fafc;border-radius:14px;padding:12px 14px;margin-top:14px"><div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.05em">PESANAN ANDA</div>
          <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:14.5px"><span>👕 <b>Kaos Olahraga</b><br><span style="font-size:12px;color:#64748b">S 20 · M 40 · L 40 · XL 20</span></span><span style="text-align:right">120 pcs<br><b>Rp 7.800.000</b></span></div>
          <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:14.5px"><span>📦 <b style="color:#5b21b6">Setelan PDH Guru</b><br><span style="font-size:12px;color:#64748b">Kemeja PDH + Celana Bahan</span></span><span style="text-align:right">40 setel<br><b>Rp 11.400.000</b></span></div>
          <div style="display:flex;justify-content:space-between;border-top:2px solid #0f172a;margin-top:10px;padding-top:8px;font-weight:800;font-size:15.5px"><span>Total</span><span>Rp 19.200.000</span></div>
          <div style="font-size:12px;color:#64748b;margin-top:4px">Selesai ± <b>20 Jan 2027</b></div></div>`;
      let aksi = '';
      if (tahap === 1 && !BUKTI.cek) aksi = `<div style="background:linear-gradient(135deg,#eff6ff,#e0e7ff);border:2px solid #93c5fd;border-radius:16px;padding:14px;margin-top:14px">
          <div style="font-size:13px;color:#1e3a8a;font-weight:700">Langkah Anda sekarang:</div>
          <div style="font-size:15px;margin-top:4px">1️⃣ Transfer DP <b style="font-size:20px;color:#1d4ed8;display:block">Rp 3.000.000</b></div>
          <div style="background:#fff;border-radius:12px;padding:10px 12px;margin:8px 0;display:flex;justify-content:space-between;align-items:center"><div><div style="font-size:11px;color:#64748b">BANK (contoh) · a.n. Simpati Konveksi</div><div style="font-weight:800;font-size:17px;letter-spacing:.04em">000 000 0000</div></div><span style="background:#dbeafe;color:#1d4ed8;font-weight:800;font-size:13px;padding:6px 10px;border-radius:9px">Salin</span></div>
          <div style="font-size:15px;margin-top:10px">2️⃣ Kirim bukti transfernya</div>
          <div style="background:#2563eb;color:#fff;text-align:center;border-radius:14px;padding:14px;font-weight:800;font-size:16px;margin-top:8px;box-shadow:0 4px 12px rgba(37,99,235,.35)">📷 Foto / Upload Bukti Transfer</div>
          <div style="font-size:12.5px;color:#334155;margin-top:10px;line-height:1.5">ℹ️ Pesanan <b>mulai kami produksi setelah bukti DP kami cek</b> (biasanya kurang dari 1×24 jam pada hari kerja).</div></div>`;
      else if (BUKTI.cek) aksi = `<div style="background:#eff6ff;border:2px solid #93c5fd;border-radius:16px;padding:14px;margin-top:14px;display:flex;gap:12px;align-items:center"><div style="transform:scale(.62);transform-origin:left top;width:105px;height:150px">${BUKTI.html.replace('WID', '170')}</div>
          <div><div style="font-weight:800;color:#1e40af;font-size:15px">Terima kasih! 🙏</div><div style="font-size:13.5px;color:#334155;margin-top:4px">Bukti transfer <b>sudah kami terima</b> dan sedang dicek tim kami. Halaman ini otomatis berubah setelah dicek.</div><div style="font-size:13px;color:#2563eb;font-weight:700;margin-top:8px">Ganti foto · Hubungi admin (WA)</div></div></div>`;
      else aksi = `<div style="background:linear-gradient(135deg,#f0fdf4,#dcfce7);border:2px solid #86efac;border-radius:16px;padding:16px;margin-top:14px;text-align:center"><div style="font-size:38px">🎉</div><div style="font-weight:800;color:#166534;font-size:17px">DP Rp 3.000.000 diterima</div><div style="font-size:13.5px;color:#14532d;margin-top:4px">Pesanan Anda sudah masuk <b>antrean produksi</b>. Terima kasih!</div>
          <div style="display:flex;gap:8px;margin-top:12px"><span style="flex:1;background:#16a34a;color:#fff;border-radius:12px;padding:11px;font-weight:800;font-size:14px">📍 Lihat progres</span><span style="flex:1;background:#fff;color:#166534;border:1px solid #86efac;border-radius:12px;padding:11px;font-weight:800;font-size:14px">🧾 Kwitansi DP</span></div></div>`;
      kartu.innerHTML = `<div style="background:linear-gradient(135deg,#1e3a5f,#1d6b80);color:#fff;padding:18px 20px"><div style="font-size:21px;font-weight:800">Koperasi Guru (contoh)</div><div style="font-size:13px;opacity:.85;margin-top:2px"><b style="font-family:monospace">SO-2612-0001</b> · SMA Negeri 3 (contoh)</div><span style="display:inline-block;margin-top:8px;background:${status[1]};color:${status[2]};font-weight:800;font-size:12px;border-radius:999px;padding:4px 12px">${status[0]}</span></div>
        <div style="padding:16px 16px 18px;font-family:Inter,sans-serif;color:#0f172a"><div style="display:flex">${step}</div>${tahap === 1 ? aksi + brg : aksi + brg}
        <div style="text-align:center;font-size:12px;color:#94a3b8;margin-top:16px">Ada pertanyaan? <b style="color:#16a34a">💬 Chat admin Simpati</b></div></div>`;
      kartu.style.overflow = 'hidden'; kartu.style.outline = '2.5px dashed #3b82f6'; kartu.style.outlineOffset = '3px';
    }, [tahap, nama.includes('dicek') ? { cek: true, html: '' } : { cek: false }]);
    if (nama.includes('dicek')) await p.evaluate((B) => { const el = [...document.querySelectorAll('div')].find(e => e.style && e.style.width === '105px'); if (el) el.innerHTML = B.replace('WID', '170'); }, BUKTI);
    await foto(p, b, nama, true);
  };
  await hp('7-customer-bayar-dp', 1);
  await hp('8-customer-bukti-dicek', 1);
  await hp('9-customer-dp-diterima', 2);
  console.log('selesai', OUT);
})();
