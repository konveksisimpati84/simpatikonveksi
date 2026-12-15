// Preview: tab Marketing di Data Master (dari Data Karyawan divisi Marketing) + gabungkan nama ganda dari order lama
// + kolom Marketing di form dipilih dari daftar. Layar asli aplikasi + bagian BARU (garis biru putus-putus). Data contoh.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-tab-marketing'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();
const flow = { materials: true, cutting: true, jahit: true, finishing: true };
const ord = (id, client, mk) => ({ id, date: '2026-11-10', client, type: 'Kaos', deadline: '2026-12-20', sizes: { M: 10 }, total: 10, marketing: mk, processFlow: flow, status: 'Selesai', materialStatus: 'Sudah', _syncUpdatedAt: now });
const DATA = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  employees: [
    { id: 'E1', name: 'Rina Lestari (contoh)', divisions: ['Marketing'], salaryTypes: ['Marketing'], commissionType: 'Persen', commissionValue: 5, isActive: true },
    { id: 'E2', name: 'Budi Santoso (contoh)', divisions: ['Marketing'], salaryTypes: ['Marketing'], commissionType: 'Nominal', commissionValue: 2000, isActive: true },
    { id: 'E3', name: 'Karyawan Jahit (contoh)', divisions: ['Jahit'] },
  ],
  clients: [{ id: 'C1', name: 'SMA Negeri 3 (contoh)' }],
  orders: [ord('ORD-401', 'SMA Negeri 3 (contoh)', 'Rina Lestari (contoh)'), ord('ORD-402', 'AMM Sepanjang (contoh)', 'Rina Lestari, S.Pd (contoh)'), ord('ORD-403', 'SMP 1 (contoh)', 'Budi Santoso (contoh)'), ord('ORD-404', 'SD 2 (contoh)', 'Pak Budi (contoh)'), ord('ORD-405', 'MA 5 (contoh)', 'Dewi Anggraini, M.Pd (contoh)')],
};
const BARU = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:10px;';
const TAG = '<span style="position:absolute;top:-11px;right:10px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:6">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };
const go = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);

// Panel tab Marketing (dipakai layar 1 & 2)
const pasangTab = (p) => p.evaluate(([BARU, TAG]) => {
  const tabK = document.querySelector('[data-dm-tab="klien"]');
  tabK.parentElement.querySelectorAll('[data-dm-tab]').forEach(x => { x.className = x.className.replace(/bg-white|text-blue-700|shadow-sm|shadow/g, '') + ' text-gray-500'; });
  tabK.insertAdjacentHTML('afterend', `<button style="flex:1;padding:8px;border-radius:8px;background:#fff;color:#1d4ed8;font-weight:800;font-size:14px;box-shadow:0 1px 3px rgba(0,0,0,.1);${BARU}">${TAG}📣 Marketing</button>`);
  document.querySelectorAll('[data-dm-isi]').forEach(x => { x.hidden = true; });
  const isi = document.querySelector('[data-dm-isi="karyawan"]');
  const td = 'padding:10px 12px;border-top:1px solid #e5e7eb;vertical-align:top';
  const resmi = (nama, lain, n, kom) => `<tr><td style="${td}"><b>${nama}</b>${lain ? `<div style="font-size:12px;color:#64748b">nama lain: ${lain}</div>` : ''}</td><td style="${td};text-align:center">${n}</td><td style="${td}">${kom}</td><td style="${td}"><span style="background:#dcfce7;color:#166534;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700">Aktif</span></td><td style="${td};color:#2563eb;font-weight:700;font-size:13px">✏️ Ubah di Karyawan</td></tr>`;
  const liar = (nama, n, saran) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #fde68a"><div style="flex:1"><b>“${nama}”</b> <span style="color:#64748b">· ${n} order</span><div style="font-size:12px;color:#92400e">${saran}</div></div>${saran.startsWith('Mirip') ? '<span data-gabung style="background:#d97706;color:#fff;border-radius:7px;padding:6px 12px;font-weight:800;font-size:12.5px">Gabungkan</span>' : ''}<span style="border:1px solid #059669;color:#047857;border-radius:7px;padding:5px 11px;font-weight:800;font-size:12.5px">＋ Tambah marketing</span></div>`;
  isi.insertAdjacentHTML('afterend', `<div id="tab-mk" style="background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:18px 20px;font:14px Inter,sans-serif;color:#1f2937;${BARU}">${TAG}
    <div style="display:flex;justify-content:space-between;align-items:center"><div><b style="font-size:20px">Daftar Marketing</b><div style="font-size:13px;color:#6b7280">Diambil dari <b>Data Karyawan divisi Marketing</b> (tidak ada data baru). Dipakai di Sales Order, Input Order, Edit Order, Invoice, Rekap Komisi.</div></div><span style="background:#2563eb;color:#fff;border-radius:8px;padding:9px 14px;font-weight:800;white-space:nowrap">＋ Marketing baru</span></div>
    <div style="margin:14px 0;background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:12px 16px">
      <b style="color:#92400e">🔎 3 nama dari order lama belum terdaftar</b><div style="font-size:12.5px;color:#92400e;margin-bottom:4px">Gabungkan → nama itu jadi “nama lain”, order &amp; invoice lamanya ikut terhitung di Rekap Komisi dan Dashboard. Data lama tidak diubah.</div>
      ${liar('Rina Lestari, S.Pd (contoh)', 1, 'Mirip “Rina Lestari (contoh)” (beda gelar)')}
      ${liar('Pak Budi (contoh)', 1, 'Mirip “Budi Santoso (contoh)”')}
      ${liar('Dewi Anggraini, M.Pd (contoh)', 1, 'Tidak ada yang mirip — tambahkan sebagai marketing baru bila memang marketing')}
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="background:#f8fafc;font-size:12px;color:#64748b;text-align:left"><th style="padding:9px 12px">Marketing</th><th style="padding:9px 12px;text-align:center">Order</th><th style="padding:9px 12px">Komisi*</th><th style="padding:9px 12px">Status</th><th style="padding:9px 12px">Aksi</th></tr></thead><tbody>
      ${resmi('Rina Lestari (contoh)', '', 1, '5%')}
      ${resmi('Budi Santoso (contoh)', '', 1, 'Rp 2.000/pcs')}
    </tbody></table>
    <div style="font-size:12px;color:#6b7280;margin-top:8px">* Kolom komisi hanya tampil untuk akun yang punya akses Gaji Direksi &amp; Marketing (seperti sekarang).</div></div>`);
}, [BARU, TAG]);

(async () => {
  // 1. Tab Marketing
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } });
    await go(p, 'Data Master'); await p.waitForTimeout(600); await pasangTab(p);
    await foto(p, '1-tab-marketing'); await b.close(); }

  // 2. Gabungkan (pop-up)
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } });
    await go(p, 'Data Master'); await p.waitForTimeout(600); await pasangTab(p);
    await p.evaluate(([BARU, TAG]) => {
      const opsi = (n, pilih) => `<div style="padding:10px 12px;border:1px solid ${pilih ? '#3b82f6' : '#e5e7eb'};background:${pilih ? '#eff6ff' : '#fff'};border-radius:9px;margin-top:6px;display:flex;gap:8px;align-items:center"><span style="font-size:16px">${pilih ? '🔘' : '⚪'}</span><b>${n}</b></div>`;
      document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:400;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif">
        <div style="background:#fff;border-radius:14px;width:540px;padding:20px 22px;${BARU}">${TAG}
          <b style="font-size:18px">Gabungkan nama marketing</b>
          <div style="font-size:13.5px;color:#4b5563;margin:6px 0 10px">Nama dari order lama: <b>“Rina Lestari, S.Pd (contoh)”</b><br>Gabungkan ke marketing:</div>
          ${opsi('Rina Lestari (contoh)', true)}${opsi('Budi Santoso (contoh)', false)}
          <div style="margin-top:12px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:9px 12px;font-size:13px;color:#166534">Setelah digabung:<br>• 1 order &amp; 1 invoice lama ikut terhitung ke <b>Rina Lestari (contoh)</b> di Rekap Komisi &amp; Dashboard<br>• tulisan di order/invoice lama <b>tidak diubah</b><br>• bisa dibatalkan (hapus dari “nama lain”)</div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><span style="padding:9px 16px;border-radius:8px;background:#f3f4f6;font-weight:700">Batal</span><span style="padding:9px 16px;border-radius:8px;background:#d97706;color:#fff;font-weight:800">Gabungkan</span></div></div></div>`);
    }, [BARU, TAG]);
    await foto(p, '2-gabungkan'); await b.close(); }

  // 3. Input Order: kolom Marketing jadi pilihan
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 900 } });
    await go(p, 'Input Order'); await p.waitForTimeout(700);
    await p.evaluate(([BARU, TAG]) => {
      const inp = document.querySelector('input[list="marketing-list"]'); const box = inp.parentElement;
      inp.style.display = 'none'; box.style.cssText += BARU; box.insertAdjacentHTML('afterbegin', TAG);
      box.querySelector('label').textContent = 'Nama Marketing (Opsional)';
      box.insertAdjacentHTML('beforeend', `<div style="border:2px solid #3b82f6;border-radius:8px;padding:8px 12px;font:14px Inter,sans-serif;display:flex;justify-content:space-between;background:#fff"><span style="color:#94a3b8">Pilih marketing…</span><span>▾</span></div>
        <div style="position:absolute;left:0;right:0;top:calc(100% + 4px);background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,.18);z-index:50;font:13.5px Inter,sans-serif">
          <div style="padding:8px 12px;font-size:11px;font-weight:800;color:#64748b">DATA MASTER · MARKETING</div>
          <div style="padding:9px 12px;border-top:1px solid #f1f5f9;background:#eff6ff;font-weight:700">Rina Lestari (contoh)</div>
          <div style="padding:9px 12px;border-top:1px solid #f1f5f9">Budi Santoso (contoh)</div>
          <div style="padding:8px 12px;border-top:1px solid #f1f5f9;color:#64748b;font-size:12px">— Tanpa marketing</div></div>`);
      box.scrollIntoView({ block: 'center' });
    }, [BARU, TAG]);
    await foto(p, '3-input-order-pilih-marketing'); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: tab Marketing di Data Master</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{width:100%;border:1px solid #e5e7eb;border-radius:10px}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left}table.m th{background:#f8fafc}</style></head><body><div class="w">
<h1>📣 Tab Marketing di Data Master</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Masalah sekarang:</b> kolom Marketing di Input Order / Edit Order diketik bebas, jadi satu orang bisa tercatat 2 nama (mis. “Rina Lestari” dan “Rina Lestari, S.Pd”). Akibatnya komisi di Invoice tidak terisi otomatis, Rekap Komisi terpecah jadi 2 baris, filter Dashboard terpecah.<br><b>Usulan:</b> tab 📣 Marketing di Data Master (isinya dari Data Karyawan divisi Marketing, bukan data baru) + gabungkan nama ganda + kolom Marketing di semua form <b>dipilih</b>, tidak diketik.</div>
<div class="k"><h2>1. Data Master → tab baru 📣 Marketing</h2><div class="ket">Atas: nama dari order lama yang belum terdaftar → <b>Gabungkan</b> atau <b>＋ Tambah marketing</b>. Bawah: daftar marketing resmi + jumlah order. Komisi tetap diatur di tab Karyawan.</div>${img('1-tab-marketing')}</div>
<div class="k"><h2>2. Gabungkan nama ganda</h2><div class="ket">“Rina Lestari, S.Pd” digabung ke “Rina Lestari” → order &amp; invoice lamanya ikut terhitung. Tulisan lama tidak diubah dan bisa dibatalkan.</div>${img('2-gabungkan')}</div>
<div class="k"><h2>3. Kolom Marketing di form: dipilih dari daftar</h2><div class="ket">Contoh di Input Order. Sama untuk Sales Order, Edit Order, dan Invoice. Hanya marketing aktif yang muncul, jadi daftarnya pendek dan tidak dobel.</div>${img('3-input-order-pilih-marketing')}</div>
<div class="k"><h2>Yang ikut rapi setelah ini</h2><table class="m"><tr><th>Bagian</th><th>Sekarang</th><th>Sesudah</th></tr>
<tr><td>Komisi otomatis di Invoice</td><td>Tidak terisi bila nama beda tulisan</td><td>Selalu terisi (nama pasti sama)</td></tr>
<tr><td>Rekap Komisi Marketing</td><td>1 orang bisa jadi 2 baris</td><td>1 orang = 1 baris (nama lain ikut)</td></tr>
<tr><td>Filter Marketing di Dashboard</td><td>Terpecah</td><td>Satu nama</td></tr>
<tr><td>Daftar di form</td><td>Panjang, ada yang dobel</td><td>Hanya marketing aktif</td></tr></table>
<p style="font-size:13.5px;color:#4b5563">Tidak menambah biaya Supabase dan tidak membuat aplikasi lebih lambat (memakai data yang sudah ada). Data order &amp; invoice lama tidak diubah.</p></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-tab-marketing.html'), html);
  console.log('selesai', OUT);
})();
