// Preview: nama Pemesan / Instansi / Marketing di Sales Order dipilih dari daftar (tidak dobel).
// Layar asli aplikasi + bagian BARU (garis biru putus-putus). Data contoh. Belum dikerjakan di aplikasi.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-nama-pilih-daftar'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date().toISOString();
const flow = { materials: true, cutting: true, jahit: true, finishing: true };
const ord = (id, client, type) => ({ id, date: '2026-11-10', client, type, deadline: '2026-12-20', sizes: { M: 10 }, total: 10, marketing: 'Rina (contoh)', processFlow: flow, status: 'Selesai', materialStatus: 'Sudah', _syncUpdatedAt: now });
const DATA = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  employees: [{ id: 'E1', name: 'Rina (contoh)', divisions: ['Marketing'], isActive: true }, { id: 'E2', name: 'Budi (contoh)', divisions: ['Marketing'], isActive: true }, { id: 'E3', name: 'Karyawan Contoh', divisions: ['Jahit'] }],
  clients: [{ id: 'C1', name: 'Pak Andris (contoh)', phone: '08xx-1111', clientDpPayments: [] }, { id: 'C2', name: 'Andri Setiawan (contoh)', phone: '08xx-2222' }, { id: 'C3', name: 'Koperasi Guru (contoh)' }, { id: 'C4', name: 'AMM Sepanjang (contoh)', pic: 'Pak Andris (contoh)', address: 'Sepanjang' }, { id: 'C5', name: 'AMM Spanjang (contoh)', address: '-' }, { id: 'C6', name: 'SMA Negeri 3 (contoh)', pic: 'Koperasi Guru (contoh)' }, { id: 'C7', name: 'SMAN 3 (contoh)' }],
  orders: [ord('ORD-401', 'AMM Sepanjang (contoh)', 'Kaos'), ord('ORD-402', 'AMM Sepanjang (contoh)', 'Kemeja'), ord('ORD-403', 'AMM Spanjang (contoh)', 'Topi'), ord('ORD-404', 'SMA Negeri 3 (contoh)', 'Kaos'), ord('ORD-405', 'SMAN 3 (contoh)', 'Jaket')],
};
const BARU = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:10px;';
const TAG = '<span style="position:absolute;top:-11px;right:10px;background:#2563eb;color:#fff;font:800 10.5px Inter,sans-serif;padding:2px 8px;border-radius:6px;letter-spacing:.04em;z-index:6">BARU</span>';
const foto = async (p, nama) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82 }); };
const go = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const formSO = async () => {
  const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 860 } });
  await go(p, 'Sales Order'); await p.waitForTimeout(500); await p.click('[data-so-baru]'); await p.waitForTimeout(500);
  return { b, p };
};
(async () => {
  // 1. Ketik pemesan → daftar Data Klien + peringatan nama mirip + tombol Klien baru
  { const { b, p } = await formSO();
    await p.fill('[data-so-pemesan]', 'andris');
    await p.evaluate(([BARU, TAG]) => {
      const inp = document.querySelector('[data-so-pemesan]'); const box = inp.parentElement;
      box.querySelectorAll('p').forEach(x => x.remove());
      box.style.cssText += 'position:relative';
      inp.style.cssText += 'border:2px solid #3b82f6';
      const row = (nama, ket, hl) => `<div style="padding:9px 12px;border-top:1px solid #f1f5f9;display:flex;justify-content:space-between;gap:8px;${hl ? 'background:#eff6ff' : ''}"><div><b style="color:#0f172a">${nama}</b><div style="font-size:11.5px;color:#64748b">${ket}</div></div>${hl ? '<span style="font-size:11px;font-weight:800;color:#1d4ed8;align-self:center">MIRIP</span>' : ''}</div>`;
      const atas = inp.offsetTop + inp.offsetHeight + 6; box.insertAdjacentHTML('beforeend', `<div style="${BARU}position:absolute;left:0;right:-140px;top:${atas}px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 12px 28px rgba(15,23,42,.18);z-index:50;font:13.5px Inter,sans-serif;">${TAG}
        <div style="padding:8px 12px;font-size:11px;font-weight:800;color:#64748b;letter-spacing:.05em">DARI DATA MASTER KLIEN &amp; INSTANSI</div>
        ${row('Pak <u>Andris</u> (contoh)', 'HP 08xx-1111 · AMM Sepanjang (contoh) · 3 SO · Saldo DP Rp 0', true)}
        ${row('<u>Andri</u> Setiawan (contoh)', 'HP 08xx-2222 · belum pernah SO', false)}
        <div style="margin:8px 10px;background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#92400e">⚠️ <b>"andris" mirip "Pak Andris (contoh)"</b> yang sudah ada. Pilih yang sudah ada supaya Saldo DP, invoice &amp; Price List nyambung.</div>
        <div style="padding:10px 12px;border-top:1px solid #e5e7eb;color:#047857;font-weight:800">＋ Klien baru "andris" <span style="font-weight:500;color:#64748b;font-size:12px">— hanya bila memang orang lain</span></div></div>`);
    }, [BARU, TAG]);
    await foto(p, '1-pemesan-pilih-dari-data-klien'); await b.close(); }

  // 2. Klien baru (pop-up) + cek nama mirip
  { const { b, p } = await formSO();
    await p.evaluate(([BARU, TAG]) => {
      const lbl = 'font-size:12px;font-weight:700;color:#4b5563;margin-bottom:4px'; const inp = 'border:1px solid #d1d5db;border-radius:8px;padding:9px 12px;font-size:14px;background:#fff';
      document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:400;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif">
        <div style="background:#fff;border-radius:14px;width:520px;padding:20px 22px;${BARU}">${TAG}
          <b style="font-size:18px">＋ Klien baru</b><div style="font-size:13px;color:#6b7280;margin:2px 0 14px">Langsung tersimpan di Data Master Klien &amp; Instansi, dipakai SO, invoice &amp; Saldo DP.</div>
          <div style="${lbl}">Nama pemesan *</div><div style="${inp}">Bu Rahma (contoh)</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><div><div style="${lbl}">No. HP (WA)</div><div style="${inp}">08xx-3333</div></div><div><div style="${lbl}">Instansi / Sekolah</div><div style="${inp}">SMA Negeri 3 (contoh) ▾</div></div></div>
          <div style="margin-top:12px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#166534">✓ Tidak ada nama atau No. HP yang sama di Data Klien &amp; Instansi.</div>
          <div style="margin-top:8px;background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:8px 10px;font-size:12.5px;color:#92400e">Contoh bila mirip: <b>No. HP 08xx-1111 sudah dipakai "Pak Andris (contoh)"</b> → <u>Pakai klien ini</u> · <u>Tetap buat baru</u></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px"><span style="padding:9px 16px;border-radius:8px;background:#f3f4f6;font-weight:700">Batal</span><span style="padding:9px 16px;border-radius:8px;background:#059669;color:#fff;font-weight:800">Simpan &amp; pakai</span></div></div></div>`);
    }, [BARU, TAG]);
    await foto(p, '2-klien-baru-cek-mirip'); await b.close(); }

  // 3. Sudah dipilih: pemesan terkunci ke Data Klien, instansi otomatis, marketing pilihan
  { const { b, p } = await formSO();
    await p.evaluate(([BARU, TAG]) => {
      const ganti = (sel, html) => { const inp = document.querySelector(sel); const box = inp.parentElement; box.querySelectorAll('p,button').forEach(x => x.remove()); inp.style.display = 'none'; box.style.cssText += 'position:relative;' + BARU; box.insertAdjacentHTML('beforeend', TAG + html); };
      const kotak = 'border:1px solid #93c5fd;background:#eff6ff;border-radius:8px;padding:8px 12px;font:14px Inter,sans-serif;display:flex;justify-content:space-between;align-items:center;min-height:40px';
      ganti('[data-so-pemesan]', `<div style="${kotak}"><span>✓ <b>Pak Andris (contoh)</b></span><span style="font-size:12px;color:#1d4ed8;font-weight:700">Ganti</span></div><div style="font-size:11px;color:#047857;margin-top:3px">Data Klien · HP 08xx-1111 · Saldo DP Rp 0</div>`);
      ganti('[data-so-instansi]', `<div style="${kotak}"><span><b>AMM Sepanjang (contoh)</b></span><span>▾</span></div><div style="font-size:11px;color:#047857;margin-top:3px">✓ dari Data Klien &amp; Instansi · otomatis dari SO terakhir Pak Andris</div>`);
      ganti('[data-so-marketing]', `<div style="${kotak};background:#fff;border-color:#3b82f6"><span style="color:#94a3b8">Pilih marketing…</span><span>▾</span></div>
        <div style="position:absolute;left:0;right:0;top:66px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,.18);z-index:50;font:13.5px Inter,sans-serif">
          <div style="padding:8px 12px;font-size:11px;font-weight:800;color:#64748b">DATA KARYAWAN · DIVISI MARKETING</div>
          <div style="padding:9px 12px;border-top:1px solid #f1f5f9;background:#eff6ff;font-weight:700">Rina (contoh)</div><div style="padding:9px 12px;border-top:1px solid #f1f5f9">Budi (contoh)</div>
          <div style="padding:8px 12px;border-top:1px solid #f1f5f9;color:#64748b;font-size:12px">— Tanpa marketing (order langsung)</div></div>`);
      const hp = document.querySelector('[data-so-hp]'); if (hp) hp.value = '08xx-1111';
    }, [BARU, TAG]);
    await foto(p, '3-sudah-dipilih-instansi-otomatis-marketing'); await b.close(); }

  // 4. Data Master → tab Klien & Instansi yang SUDAH ADA + kotak baru "kemungkinan nama ganda"
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 860 } });
    await go(p, 'Data Master'); await p.waitForTimeout(600); await p.click('[data-dm-tab="klien"]').catch(() => {}); await p.waitForTimeout(500);
    await p.evaluate(([BARU, TAG]) => {
      const isi = document.querySelector('[data-dm-isi="klien"]');
      const baris = (a, b, ket) => `<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #fde68a"><div style="flex:1"><b>${b}</b> <span style="color:#64748b">→ jadi “nama lain” dari</span> <b>${a}</b><div style="font-size:12px;color:#92400e">${ket}</div></div><span style="background:#d97706;color:#fff;border-radius:7px;padding:6px 12px;font-weight:800;font-size:12.5px">Gabungkan</span><span style="color:#64748b;font-weight:700;font-size:12.5px">Bukan sama</span></div>`;
      isi.insertAdjacentHTML('afterbegin', `<div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:12px;padding:14px 18px;margin-bottom:14px;font:14px Inter,sans-serif;color:#1f2937;${BARU}">${TAG}
        <b style="color:#92400e">🔎 2 kemungkinan nama ganda di Klien &amp; Instansi</b><div style="font-size:12.5px;color:#92400e;margin-bottom:4px">Gabungkan → nama kedua disimpan sebagai “nama lain”. Order, invoice, Saldo DP &amp; Tracking Instansi lama tetap terbaca ke nama utama. Data lama tidak dihapus.</div>
        ${baris('AMM Sepanjang (contoh)', 'AMM Spanjang (contoh)', 'Ejaan hampir sama · 1 order')}
        ${baris('SMA Negeri 3 (contoh)', 'SMAN 3 (contoh)', 'Singkatan “SMAN” = “SMA Negeri” · 1 order')}</div>`);
    }, [BARU, TAG]);
    await foto(p, '4-data-klien-instansi-gabungkan'); await b.close(); }

  // HTML preview
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: nama Pemesan, Instansi, Marketing tidak dobel</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{width:100%;border:1px solid #e5e7eb;border-radius:10px}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}</style></head><body><div class="w">
<h1>🗂️ Nama Pemesan · Instansi · Marketing dipilih dari daftar (tidak dobel)</h1><div class="t">Tampilan asli aplikasi v2026.12.15-3 · data contoh · garis biru putus-putus = usulan BARU (belum dikerjakan)</div>
<div class="k saran"><b>Inti usulan (pilihan A + 1):</b> tidak membuat database baru untuk pemesan &amp; marketing, cukup <b>wajib pilih</b> dari data yang sudah ada: <b>Data Master → Klien &amp; Instansi</b> (untuk Pemesan dan Instansi) dan <b>Data Karyawan divisi Marketing</b>. Tidak perlu tab / database baru. Nama baru tetap bisa ditambah, tapi aplikasi <b>mengecek nama / No. HP yang mirip</b> dulu. Data lama tidak diubah.</div>
<div class="k"><h2>1. Ketik nama pemesan → muncul daftar dari Data Klien &amp; Instansi</h2><div class="ket">"andris" ditandai <b>mirip</b> "Pak Andris". Pilih yang sudah ada supaya Saldo DP, invoice, dan Price List tetap satu orang. Tombol "＋ Klien baru" hanya bila memang orang lain.</div>${img('1-pemesan-pilih-dari-data-klien')}</div>
<div class="k"><h2>2. Klien baru: langsung masuk Data Master Klien &amp; Instansi</h2><div class="ket">Isi nama, No. HP, instansi. Bila nama atau No. HP sudah dipakai, aplikasi menawarkan <b>pakai klien yang sudah ada</b>.</div>${img('2-klien-baru-cek-mirip')}</div>
<div class="k"><h2>3. Setelah dipilih: instansi terisi otomatis, marketing dipilih (tidak diketik)</h2><div class="ket">Pemesan tersambung ke Data Klien (ada tanda ✓). Instansi dipilih dari daftar Klien &amp; Instansi yang sama, terisi otomatis dari SO terakhir pemesan itu (bisa diganti). Instansi baru juga lewat “＋ baru” dengan cek nama mirip. Marketing hanya dari Data Karyawan divisi Marketing, jadi laporan &amp; komisi tidak salah orang.</div>${img('3-sudah-dipilih-instansi-otomatis-marketing')}</div>
<div class="k"><h2>4. Data Master → Klien &amp; Instansi (tab yang sudah ada) + kotak “nama ganda”</h2><div class="ket">Aplikasi menandai nama yang kemungkinan sama (ejaan beda, singkatan). Tekan <b>Gabungkan</b>: nama kedua jadi “nama lain” dari nama utama (fitur nama lain ini sudah ada). Data lama tidak dihapus.</div>${img('4-data-klien-instansi-gabungkan')}</div>
<div class="k"><h2>Catatan</h2><ul><li>Pilihan B: tanpa kotak “Gabungkan” — hanya wajib pilih + peringatan nama mirip saat input. Nama ganda yang sudah terlanjur ada dirapikan manual lewat Edit → nama lain.</li><li>Tidak ada tambahan biaya Supabase yang berarti: daftar diambil dari data yang sudah diunduh.</li><li>Waktu kerja (pilihan 1): disisipkan sebelum Tahap 4, karena Input Order dari SO memakai nama-nama ini.</li></ul></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-nama-pilih-daftar.html'), html);
  console.log('selesai', OUT);
})();
