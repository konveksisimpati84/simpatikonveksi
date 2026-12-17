// Preview: tab Klien & Instansi dibagi filter Instansi | Pemesan + aturan Gabungkan (boleh bila belum dipakai /
// hanya order; terkunci bila ada invoice / Saldo DP). Layar asli aplikasi + bagian BARU. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-klien-instansi-pemesan'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();
const flow = { materials: true, cutting: true, jahit: true, finishing: true };
const ord = (id, client) => ({ id, date: '2026-11-10', client, type: 'Kaos', deadline: '2026-12-20', sizes: { M: 10 }, total: 10, processFlow: flow, status: 'Selesai', materialStatus: 'Sudah', _syncUpdatedAt: now });
const dp = (amount) => [{ id: 'DP-1', date: '2026-11-01', amount, method: 'Transfer', note: 'DP contoh' }];
const DATA = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  employees: [{ id: 'E1', name: 'Rina Lestari (contoh)', divisions: ['Marketing'] }],
  clients: [
    { id: 'C1', name: 'AMM Sepanjang (contoh)', address: 'Sepanjang', pic: 'Pak Andris (contoh)' },
    { id: 'C2', name: 'AMM Spanjang (contoh)', address: '-' },
    { id: 'C3', name: 'SMA Negeri 3 (contoh)', address: 'Kota', clientDpPayments: dp(1500000) },
    { id: 'C4', name: 'SMAN 3 (contoh)', address: '-', clientDpPayments: dp(500000) },
    { id: 'C5', name: 'SMP 1 Harapan (contoh)', address: 'Desa' },
    { id: 'C6', name: 'SMP 1 Harapan. (contoh)', address: '-' },
    { id: 'C7', name: 'Pak Andris (contoh)', phone: '08xx-1111' },
    { id: 'C8', name: 'Andris (contoh)', phone: '08xx-1111' },
    { id: 'C9', name: 'Bu Rahma (contoh)', phone: '08xx-3333' },
  ],
  orders: [ord('ORD-401', 'AMM Sepanjang (contoh)'), ord('ORD-402', 'AMM Spanjang (contoh)'), ord('ORD-403', 'SMA Negeri 3 (contoh)'), ord('ORD-404', 'SMAN 3 (contoh)'), ord('ORD-405', 'SMP 1 Harapan (contoh)')],
};
const JENIS = { 'AMM Sepanjang (contoh)': 'i', 'AMM Spanjang (contoh)': 'i', 'SMA Negeri 3 (contoh)': 'i', 'SMAN 3 (contoh)': 'i', 'SMP 1 Harapan (contoh)': 'i', 'SMP 1 Harapan. (contoh)': 'i', 'Pak Andris (contoh)': 'p', 'Andris (contoh)': 'p', 'Bu Rahma (contoh)': 'p' };
const BARU = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:10px;';
const TAG = '<span style="position:absolute;top:-11px;right:10px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:6">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };
const go = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);

const pasang = (p, mode) => p.evaluate(([BARU, TAG, JENIS, mode]) => {
  const isi = document.querySelector('[data-dm-isi="klien"]');
  // sembunyikan form tambah supaya daftar terlihat; beri label jenis + sembunyikan baris jenis lain
  const formTambah = isi.querySelector('form'); if (formTambah) formTambah.closest('div[class*="rounded"]').style.display = 'none';
  isi.querySelectorAll('div.font-bold, div.font-black, b').forEach(el => {
    const j = JENIS[el.textContent.trim()]; if (!j) return; el.style.cssText += 'overflow:visible;white-space:normal;text-overflow:clip';
    const baris = el.closest('.md\\:grid, [class*="md:grid"]') || el.closest('[data-hp-kartu]');
    if (baris && j !== mode) { baris.style.display = 'none'; return; }
    el.insertAdjacentHTML('beforeend', j === 'i' ? ' <span style="background:#ccfbf1;color:#0f766e;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;outline:2px dashed #3b82f6">🏫 Instansi</span>' : ' <span style="background:#ede9fe;color:#6d28d9;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;outline:2px dashed #3b82f6">👤 Pemesan</span>');
  });
  const chip = (t, on) => `<span style="padding:7px 14px;border-radius:999px;font-weight:800;font-size:13.5px;${on ? 'background:#2563eb;color:#fff' : 'background:#f1f5f9;color:#475569'}">${t}</span>`;
  const btn = (s) => s === 'hapus' ? '<span style="background:#d97706;color:#fff;border-radius:7px;padding:6px 12px;font-weight:800;font-size:12.5px;white-space:nowrap">Gabungkan</span>'
    : s === 'lain' ? '<span style="background:#d97706;color:#fff;border-radius:7px;padding:6px 12px;font-weight:800;font-size:12.5px;white-space:nowrap">Gabungkan</span>'
    : '<span style="background:#f1f5f9;color:#64748b;border:1px solid #cbd5e1;border-radius:7px;padding:6px 12px;font-weight:800;font-size:12.5px;white-space:nowrap">🔒 Tidak bisa digabung</span>';
  const baris = (dobel, utama, pakai, hasil, s) => `<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #fde68a">
      <div style="flex:1"><b>${dobel}</b> <span style="color:#64748b">mirip</span> <b>${utama}</b>
        <div style="font-size:12.5px;margin-top:2px"><span style="color:#475569">Dipakai: ${pakai}</span></div>
        <div style="font-size:12.5px;color:${s === 'kunci' ? '#b91c1c' : '#047857'};font-weight:600">${hasil}</div></div>${btn(s)}<span style="color:#64748b;font-weight:700;font-size:12.5px;white-space:nowrap">Bukan sama</span></div>`;
  const kotak = mode === 'i'
    ? `<b style="color:#92400e">🔎 3 kemungkinan nama instansi ganda</b>
       ${baris('SMP 1 Harapan. (contoh)', 'SMP 1 Harapan (contoh)', '<b>belum pernah dipakai</b> (0 order · 0 SO · 0 invoice · 0 Saldo DP)', '✓ Aman: yang dobel langsung dihapus.', 'hapus')}
       ${baris('AMM Spanjang (contoh)', 'AMM Sepanjang (contoh)', '1 order · 0 invoice · 0 Saldo DP', '✓ Aman: jadi “nama lain”, order lama ikut terhitung (tidak diubah).', 'lain')}
       ${baris('SMAN 3 (contoh)', 'SMA Negeri 3 (contoh)', '1 order · <b>Saldo DP Rp 500.000</b>', '🔒 Ada Saldo DP / invoice → tidak bisa digabung supaya uang &amp; tagihan tidak tercampur. Biarkan terpisah.', 'kunci')}`
    : `<b style="color:#92400e">🔎 1 kemungkinan nama pemesan ganda</b>
       ${baris('Andris (contoh)', 'Pak Andris (contoh)', '<b>belum pernah dipakai</b> · No. HP sama (08xx-1111)', '✓ Aman: yang dobel langsung dihapus.', 'hapus')}`;
  isi.insertAdjacentHTML('afterbegin', `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px 18px;margin-bottom:14px;font:14px Inter,sans-serif;color:#1f2937;${BARU}">${TAG}
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${chip('Semua (9)', false)}${chip('🏫 Instansi (6)', mode === 'i')}${chip('👤 Pemesan (3)', mode === 'p')}
      <span style="font-size:12.5px;color:#6b7280;margin-left:6px">Satu data yang sama (Saldo DP, invoice, piutang tetap nyambung) — hanya diberi tanda jenis.</span></div>
    <div style="margin-top:12px;background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:12px 16px">${kotak}</div></div>`);
}, [BARU, TAG, JENIS, mode]);

(async () => {
  for (const [mode, nama] of [['i', '1-filter-instansi-gabungkan'], ['p', '2-filter-pemesan']]) {
    const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1000 } });
    await go(p, 'Data Master'); await p.waitForTimeout(600); await p.click('[data-dm-tab="klien"]'); await p.waitForTimeout(500);
    await pasang(p, mode); await foto(p, nama); await b.close();
  }
  // 3. Pop-up gabungkan: cek pemakaian
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1000 } });
    await go(p, 'Data Master'); await p.waitForTimeout(600); await p.click('[data-dm-tab="klien"]'); await p.waitForTimeout(500);
    await pasang(p, 'i');
    await p.evaluate(([BARU, TAG]) => {
      const r = (k, a, b, ok) => `<tr><td style="padding:7px 10px;border-top:1px solid #e5e7eb">${k}</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb;text-align:center">${a}</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb;text-align:center;font-weight:800;color:${ok ? '#047857' : '#b91c1c'}">${b}</td></tr>`;
      document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:400;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif">
        <div style="background:#fff;border-radius:14px;width:580px;padding:20px 22px;${BARU}">${TAG}
          <b style="font-size:18px">Gabungkan nama instansi</b>
          <div style="font-size:13.5px;color:#4b5563;margin:6px 0 10px"><b>“AMM Spanjang (contoh)”</b> → digabung ke <b>“AMM Sepanjang (contoh)”</b></div>
          <table style="width:100%;border-collapse:collapse;font-size:13.5px;border:1px solid #e5e7eb;border-radius:8px"><thead><tr style="background:#f8fafc;color:#64748b;font-size:12px"><th style="padding:7px 10px;text-align:left">Cek pemakaian “AMM Spanjang”</th><th style="padding:7px 10px">Jumlah</th><th style="padding:7px 10px">Hasil</th></tr></thead><tbody>
            ${r('Order / Input Order', '1', 'ikut terhitung', true)}${r('Sales Order', '0', 'aman', true)}${r('Invoice', '0', 'aman', true)}${r('Saldo DP', 'Rp 0', 'aman', true)}${r('Piutang', 'Rp 0', 'aman', true)}</tbody></table>
          <div style="margin-top:12px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:9px 12px;font-size:13px;color:#166534">• “AMM Spanjang” jadi <b>nama lain</b> dari “AMM Sepanjang”, lalu dihapus dari daftar<br>• order lama tetap tertulis seperti semula, tapi terhitung ke AMM Sepanjang (Tracking Instansi, Dashboard)<br>• bila ada Invoice / Saldo DP / Piutang → tombol Gabungkan <b>terkunci</b></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><span style="padding:9px 16px;border-radius:8px;background:#f3f4f6;font-weight:700">Batal</span><span style="padding:9px 16px;border-radius:8px;background:#d97706;color:#fff;font-weight:800">Gabungkan</span></div></div></div>`);
    }, [BARU, TAG]);
    await foto(p, '3-gabungkan-cek-pemakaian'); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: Klien &amp; Instansi — filter Instansi | Pemesan + Gabungkan</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{width:100%;border:1px solid #e5e7eb;border-radius:10px}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left}table.m th{background:#f8fafc}</style></head><body><div class="w">
<h1>🏫 Klien &amp; Instansi: filter Instansi | Pemesan + Gabungkan nama ganda</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Inti:</b> tetap <b>satu tab Klien &amp; Instansi</b> (Saldo DP, invoice, piutang tetap nyambung), tapi tiap nama diberi tanda <b>🏫 Instansi</b> atau <b>👤 Pemesan</b> dan bisa difilter. Nama ganda bisa digabung <b>hanya bila aman</b>.</div>
<div class="k"><h2>Aturan Gabungkan</h2><table class="m"><tr><th>Keadaan nama yang dobel</th><th>Hasil</th></tr>
<tr><td>Belum pernah dipakai (0 order, 0 SO, 0 invoice, 0 Saldo DP)</td><td>✅ Boleh — yang dobel langsung dihapus</td></tr>
<tr><td>Hanya dipakai di order / SO</td><td>✅ Boleh — jadi “nama lain”, order lama ikut terhitung (tulisan lama tidak diubah)</td></tr>
<tr><td>Sudah ada invoice / Saldo DP / piutang</td><td>🔒 Tidak bisa digabung — supaya uang &amp; tagihan tidak tercampur</td></tr></table>
<p style="font-size:13.5px;color:#4b5563;margin-bottom:0">Aturan yang sama dipakai untuk tab 📣 Marketing (terkunci bila sudah ada invoice dengan komisi).</p></div>
<div class="k"><h2>1. Filter 🏫 Instansi + kotak nama ganda</h2><div class="ket">Tiga contoh keadaan: belum dipakai (hapus), hanya order (nama lain), ada Saldo DP (terkunci).</div>${img('1-filter-instansi-gabungkan')}</div>
<div class="k"><h2>2. Filter 👤 Pemesan</h2><div class="ket">Pemesan yang dobel (No. HP sama) dan belum pernah dipakai → langsung bisa dirapikan.</div>${img('2-filter-pemesan')}</div>
<div class="k"><h2>3. Sebelum digabung: aplikasi mengecek pemakaian</h2><div class="ket">Order, SO, invoice, Saldo DP, dan piutang dicek dulu. Bila ada uang / tagihan, tombol Gabungkan terkunci.</div>${img('3-gabungkan-cek-pemakaian')}</div>
<div class="k"><p style="margin:0;font-size:13.5px;color:#4b5563">Data lama ditandai otomatis (nama yang dipakai sebagai instansi di order → Instansi; nama pemesan dari SO → Pemesan) dan bisa dikoreksi. Tidak menambah biaya Supabase, tidak membuat aplikasi lemot.</p></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-klien-instansi-pemesan.html'), html);
  console.log('selesai', OUT);
})();
