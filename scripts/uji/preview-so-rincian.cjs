// Preview rincian konsep SO: isian DP di form SO & akses di Master Akun (aplikasi asli + bagian BARU).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-so-rincian'); fs.mkdirSync(OUT, { recursive: true });
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const accounts = [{ id: 'u1', username: 'admin', role: 'Admin', name: 'Super Admin' }, { id: 'u2', username: 'kasir', role: 'Kasir', name: 'Sari (contoh)' }, { id: 'u3', username: 'rina', role: 'Marketing', name: 'Rina (contoh)' }];

(async () => {
  // 1. Form SO baru: isian DP (kosong = sesuai customer, atau 10/20/30% / bebas)
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 860 } }); await p.addScriptTag({ content: HELP }); await go(p, 'Input Order'); await p.waitForTimeout(1200);
    await p.evaluate(() => { const s = __st; __tambahMenuSO(true); __judul('Sales Order');
      const chip = (t, on) => `<span style="display:inline-block;border-radius:999px;padding:6px 14px;font-size:13.5px;font-weight:700;${on ? 'background:#2563eb;color:#fff' : 'background:#fff;border:1px solid #d1d5db;color:#374151'}">${t}</span>`;
      document.querySelector('main').children[0].innerHTML = `<div style="font-family:Inter,sans-serif">
        <h2 style="font-size:26px;font-weight:700;margin:0 0 4px">Sales Order Baru <span style="${s.chipX};font-size:13px;vertical-align:5px">SO-2612-0001</span></h2>
        <div style="color:#6b7280;margin-bottom:16px">Diisi Marketing / Kasir / Admin. Setelah disimpan → <b>Ajukan approval</b> ke Super Admin.</div>
        <div style="${s.card}"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px 18px">
          <div><div style="${s.lbl}">Pemesan (yang ditagih)</div><div style="${s.inp}">Koperasi Guru (contoh)</div></div><div><div style="${s.lbl}">Instansi / Sekolah</div><div style="${s.inp}">SMA Negeri 3 (contoh)</div></div><div><div style="${s.lbl}">Marketing</div><div style="${s.inp}">Rina</div></div>
          <div><div style="${s.lbl}">Tanggal</div><div style="${s.inp}">14/12/2026</div></div><div><div style="${s.lbl}">Deadline</div><div style="${s.inp}">20/01/2027</div></div><div><div style="${s.lbl}">No. HP customer (untuk WA)</div><div style="${s.inp};color:#9ca3af">08xx-xxxx-xxxx</div></div></div></div>
        <div style="${s.card};color:#6b7280;font-size:14px">Rincian pesanan: 👕 Kaos Olahraga 120 pcs · 📦 Setelan PDH Guru 40 setel … <b style="color:#111827;float:right">Total Rp 19.200.000</b></div>
        <div style="${s.card};${s.baru}">${s.tag}<b style="font-size:16px">DP yang diminta</b> <span style="font-size:13px;color:#6b7280">· boleh dikosongkan</span>
          <div style="display:flex;gap:8px;margin-top:12px;align-items:center;flex-wrap:wrap">${chip('Kosong — sesuai customer')}${chip('10%')}${chip('20%')}${chip('30%', true)}${chip('% lain…')}${chip('Nominal Rp…')}
            <span style="margin-left:14px;font-size:15px">= <b style="font-size:18px;color:#1d4ed8">Rp 5.760.000</b> <span style="color:#6b7280;font-size:13px">(30% × Rp 19.200.000)</span></span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px;font-size:13.5px">
            <div style="background:#eff6ff;border-radius:10px;padding:10px 12px"><b>Bila diisi</b> (mis. 30%): link customer menampilkan <b>"Transfer DP Rp 5.760.000"</b>. Bukti kurang dari itu tetap bisa diterima Kasir, dengan tanda "kurang dari DP diminta".</div>
            <div style="background:#f8fafc;border-radius:10px;padding:10px 12px"><b>Bila kosong</b>: link customer menampilkan <b>"DP sesuai kesepakatan"</b>, customer menulis sendiri nominal yang ditransfer saat upload bukti.</div></div></div></div>`;
      document.querySelector('main').scrollTop = 0; });
    await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/1-isian-dp.jpg`, type: 'jpeg', quality: 80 }); await b.close(); }

  // 2. Master Akun: akses Sales Order
  { const { b, p } = await buka({ dpr: 2, viewport: { width: 1366, height: 900 }, data: { accounts } }); await p.addScriptTag({ content: HELP }); await go(p, 'Master Akun'); await p.waitForTimeout(1500);
    await p.locator('button[title="Edit Akun"]').nth(1).click(); await p.waitForTimeout(800);
    await p.evaluate(() => { const s = __st; const h = __byText('Hak Akses Menu'); const box = document.createElement('div');
      box.style.cssText = s.baru + 'background:#fff;border:1px solid #e5e7eb;padding:12px 12px 10px;margin:12px 0 14px;font-family:Inter,sans-serif;font-size:13px';
      const cb = (t, on, dis) => `<div style="display:flex;gap:8px;align-items:flex-start;border:1px solid #e5e7eb;border-radius:8px;padding:8px 10px;margin-top:6px;${dis ? 'background:#f9fafb;color:#9ca3af' : ''}"><span style="width:15px;height:15px;border-radius:3px;flex:none;margin-top:2px;${on ? 'background:#2563eb' : 'border:1.5px solid #9ca3af'};color:#fff;font-size:11px;line-height:15px;text-align:center">${on ? '✓' : ''}</span><span>${t}</span></div>`;
      box.innerHTML = s.tag + `<b style="color:#1e3a8a">Sales Order</b>${cb('<b>Menu Sales Order</b> — buat, ubah, ajukan approval, cetak & kirim link (setelah disetujui)', true)}${cb('<b>🧾 Cek bukti DP</b> — terima / tolak bukti transfer DP dari customer', true)}${cb('✅ Setujui SO & 🏭 Izinkan produksi tanpa DP — <b>khusus akun admin (Super Admin)</b>, tidak bisa diberikan ke akun lain', false, true)}
        <div style="font-size:11.5px;color:#6b7280;margin-top:6px">Bawaan: Kasir & Marketing punya menu SO; Cek bukti DP bawaan Kasir & Super Admin.</div>`;
      const row = getComputedStyle(h.parentNode).display.includes('flex') ? h.parentNode : h; row.parentNode.insertBefore(box, row.nextSibling); box.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/2-master-akun.jpg`, type: 'jpeg', quality: 80 }); await b.close(); }
  console.log('selesai', OUT);
})();
