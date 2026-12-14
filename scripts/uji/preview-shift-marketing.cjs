// Preview: shift khusus MARKETING (07-12, 12-17, 18-21) + upah per jam -> gaji harian, potong kurang jam & lebih jam pas.
// Layar asli + bagian BARU (garis biru putus-putus).
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const HELP = fs.readFileSync(__dirname + '/help.js', 'utf8');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-shift-marketing'); fs.mkdirSync(OUT, { recursive: true });
const T = new Date(); const tgl = T.getFullYear() + '-' + String(T.getMonth() + 1).padStart(2, '0') + '-' + String(T.getDate()).padStart(2, '0');
const L = (pin, jam, i, source = 'selfie') => ({ id: 'adms' + pin + i, pin: String(pin), tanggal: tgl, jam, waktu_iso: new Date().toISOString(), source, isDeleted: false });
const DATA = {
  accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  employees: [{ id: 'E3', name: 'Marketing Pagi', divisions: ['Marketing'], fingerPin: '3', salaryTypes: ['Harian'] }, { id: 'E4', name: 'Marketing Siang', divisions: ['Marketing'], fingerPin: '4' }, { id: 'E5', name: 'Marketing Malam', divisions: ['Marketing'], fingerPin: '5' }, { id: 'E6', name: 'Marketing Dua Blok', divisions: ['Marketing'], fingerPin: '6' }],
  absensiRawLogs: [L(3, '07:12:05', 1, 'mesin'), L(3, '12:00:40', 2, 'mesin'), L(4, '11:58:10', 3), L(4, '17:22:30', 4), L(5, '18:03:00', 5), L(5, '21:00:20', 6), L(6, '06:58:00', 7, 'mesin'), L(6, '12:01:00', 8, 'mesin'), L(6, '17:57:00', 9), L(6, '21:05:00', 10)],
};
const go = (p, label) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === l).click(), label);
const siap = async (p) => { await p.addScriptTag({ content: HELP + `window.__baru='position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';` }); };
const foto = async (p, b, nama, clip) => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 82, ...(clip ? { clip } : {}) }); await b.close(); };

(async () => {
  // 1. Konfigurasi Shift: 3 shift Marketing + Tambah Shift
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1300 } }); await siap(p); await go(p, 'Absensi Finger'); await p.waitForTimeout(1200);
    await p.getByText('Konfigurasi Shift', { exact: true }).click(); await p.waitForTimeout(600);
    await p.evaluate(() => {
      const judul = [...document.querySelectorAll('main *')].find(e => e.children.length === 0 && e.textContent.trim() === 'Shift 2'); let kartu = judul; while (kartu && !/Edit Jam/.test(kartu.innerText)) kartu = kartu.parentElement;
      const kartu3 = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Shift 3')[0]; let k3 = kartu3; while (k3 && !/Edit Jam/.test(k3.innerText)) k3 = k3.parentElement;
      const data = [['Marketing Pagi', '07:00', '07:15', '12:00', '5j'], ['Marketing Siang', '12:00', '12:15', '17:00', '5j'], ['Marketing Malam', '18:00', '18:15', '21:00', '3j']];
      let akhir = k3;
      data.forEach(d => {
        const c = kartu.cloneNode(true); c.style.cssText = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;';
        const leaf = [...c.querySelectorAll('*')].filter(e => e.children.length === 0);
        leaf.find(e => e.textContent.trim() === 'Shift 2').innerHTML = d[0] + ' <span style="font:700 11px Inter;background:#dcfce7;color:#166534;border-radius:999px;padding:1px 8px;margin-left:4px">Marketing</span>';
        const bs = [...c.querySelectorAll('b, strong')]; if (bs.length >= 3) { bs[0].textContent = d[1]; bs[1].textContent = d[2]; bs[2].textContent = d[3]; }
        const jk = leaf.find(e => /jam kerja/.test(e.textContent)); if (jk) jk.textContent = '(jam kerja ' + d[4] + ')';
        const bsk = leaf.find(e => /Batas Scan/.test(e.textContent)); if (bsk) bsk.textContent = 'Shift biasa (bukan lembur) · boleh digabung dengan shift Marketing lain';
        akhir.after(c); akhir = c;
      });
      const t = document.createElement('div'); t.style.cssText = 'position:relative;outline:2.5px dashed #3b82f6;outline-offset:3px;border-radius:12px;border:2px dashed #c4b5fd;color:#6d28d9;text-align:center;padding:12px;font:800 14px Inter;margin-top:12px';
      t.textContent = '＋ Tambah Shift'; akhir.after(t);
      kartu.parentElement.querySelectorAll(':scope > *').forEach(x => x.style.marginBottom = x.style.marginBottom);
      const tab = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Konfigurasi Shift'); tab.scrollIntoView({ block: 'start' }); scrollBy(0, -90);
    });
    await foto(p, b, '1-konfigurasi-shift'); }

  // 2. Edit Data Karyawan (Marketing): shift + upah per jam -> isian gaji otomatis
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1250 } }); await siap(p); await go(p, 'Data Master'); await p.waitForTimeout(1000);
    await p.evaluate(() => { const n = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Marketing Pagi' && e.getClientRects().length)[0]; let r = n; for (let i = 0; i < 8; i++) { r = r.parentElement; if (r.querySelector('button[title="Edit"]')) break; } r.querySelector('button[title="Edit"]').click(); });
    await p.waitForTimeout(700);
    await p.evaluate(() => {
      const lab = (t) => [...document.querySelectorAll('label')].find(l => l.innerText.trim() === t);
      const tipe = lab('Tipe Gaji').parentElement;
      const k = document.createElement('div'); k.style.cssText = __baru + 'border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;padding:12px 14px;margin:14px 0;font-family:Inter,sans-serif';
      const chip = (t, on) => '<span style="display:inline-block;font:700 12px Inter;border-radius:999px;padding:5px 11px;margin:0 6px 6px 0;border:1px solid ' + (on ? '#16a34a;background:#16a34a;color:#fff' : '#d1d5db;background:#fff;color:#374151') + '">' + t + '</span>';
      k.innerHTML = __st.tag + '<div style="font:800 14px Inter;color:#166534;margin-bottom:8px">⏰ Jam kerja & upah per jam</div>'
        + '<div style="' + __st.lbl + '">Shift (boleh lebih dari satu)</div>' + chip('Pagi 07.00–12.00 · 5 jam', true) + chip('Siang 12.00–17.00 · 5 jam', false) + chip('Malam 18.00–21.00 · 3 jam', false)
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px"><div><div style="' + __st.lbl + '">Upah per jam</div><div style="' + __st.inp + '">Rp 10.000</div></div>'
        + '<div><div style="' + __st.lbl + '">Lebih jam dibayar?</div><div>' + chip('Ya, per menit', false) + chip('Maks. 1 jam', true) + chip('Tidak', false) + '</div></div></div>'
        + '<div style="font:12.5px Inter;color:#166534;background:#dcfce7;border-radius:8px;padding:8px 10px;margin-top:6px">Isian di bawah <b>terisi otomatis</b> dari upah per jam: gaji harian = 5 jam × Rp 10.000 = <b>Rp 50.000</b>; potong kurang jam & tambahan lebih jam = <b>Rp 10.000/jam</b> (dihitung per menit, toleransi 5 menit).</div>';
      tipe.after(k);
      const isi = (t, v, ket) => { const l = lab(t); if (!l) return; const inp = l.parentElement.querySelector('input'); if (inp) { inp.value = v; inp.style.cssText = 'background:#f0fdf4;outline:2px dashed #3b82f6;outline-offset:1px'; } l.insertAdjacentHTML('beforeend', ' <span style="font:700 11px Inter;color:#047857">· otomatis' + (ket ? ' (' + ket + ')' : '') + '</span>'); };
      isi('Nominal Gaji Harian', '50000', '5 jam × upah'); isi('Potongan Kurang Jam (Rp/jam)', '10000', '= upah per jam'); isi('Tambahan Lebih Jam (Rp/jam)', '10000', '= upah per jam');
      const tl = lab('Tarif Lembur/jam'); if (tl) tl.insertAdjacentHTML('beforeend', ' <span style="font:700 11px Inter;color:#6b7280">· untuk lembur di luar shift (bila ada)</span>');
    });
    const kotak = await p.evaluate(() => { const h = [...document.querySelectorAll('h3')].find(h => /Edit Data Karyawan/.test(h.innerText)); let m = h; while (m && !/Simpan Perubahan/.test(m.innerText)) m = m.parentElement; const sc = m; const r = m.getBoundingClientRect(); const tipe = [...document.querySelectorAll('label')].find(l => l.innerText.trim() === 'Tipe Gaji'); tipe.scrollIntoView({ block: 'start' }); const r2 = m.getBoundingClientRect(); return { x: r2.x - 20, y: Math.max(0, r2.y - 20), width: r2.width + 40, height: Math.min(1250 - Math.max(0, r2.y - 20), r2.height + 40) }; });
    await foto(p, b, '2-karyawan-marketing-upah', kotak); }

  // 3. Log Absensi: contoh hitungan per shift Marketing
  { const { b, p } = await buka({ dpr: 2, data: DATA, viewport: { width: 1366, height: 1350 } }); await siap(p); await go(p, 'Absensi Finger'); await p.waitForTimeout(1500);
    await p.evaluate(() => {
      const isi = {
        'Marketing Pagi': ['Pagi 07–12', '4j 48m', 'kurang 12 m', '−Rp 2.000', 'Rp 48.000', 'merah'],
        'Marketing Siang': ['Siang 12–17', '5j 24m', 'lebih 24 m', '+Rp 4.000', 'Rp 54.000', 'hijau'],
        'Marketing Malam': ['Malam 18–21', '2j 57m', 'kurang 3 m (di bawah toleransi)', 'Rp 0', 'Rp 30.000', 'abu'],
        'Marketing Dua Blok': ['Pagi + Malam', 'Pagi 5j 3m · Malam 3j 8m', 'Pagi lebih 3 m (tidak dihitung) · Malam lebih 8 m', '+Rp 1.333', 'Rp 81.333', 'hijau'],
      };
      const tab = [...document.querySelectorAll('main table')].find(t => t.getClientRects().length); const ths = [...tab.querySelectorAll('th')].map(t => t.innerText.trim().toUpperCase());
      const iStatus = ths.indexOf('STATUS'), iKerja = ths.indexOf('JAM KERJA'), iLembur = ths.indexOf('LEMBUR'), iMasuk = ths.indexOf('JAM MASUK'), iPulang = ths.indexOf('JAM PULANG');
      const jam = { 'Marketing Pagi': null, 'Marketing Siang': [['11:58:10'], ['17:22:30']], 'Marketing Malam': [['18:03:00'], ['21:00:20']], 'Marketing Dua Blok': [['06:58:00', '17:57:00'], ['12:01:00', '21:05:00']] };
      const contoh = (() => { const n = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && e.textContent.trim() === 'Marketing Pagi').find(e => e.closest('tr')); const tr = n.closest('tr'); return [tr.children[iMasuk].innerHTML, tr.children[iPulang].innerHTML]; })();
      const ganti = (html, lama, baru) => html.split(lama).join(baru);
      Object.entries(isi).forEach(([nama, v]) => {
        const tr = [...tab.querySelectorAll('tr')].find(t => t.children[0] && t.children[0].innerText.split('\n')[0].replace(/[^A-Za-z ]/g, '').trim() === nama); if (!tr) return;
        [tr, ...tr.children].forEach(x => { x.style.borderLeftColor = 'transparent'; x.style.boxShadow = 'none'; });
        if (jam[nama]) { tr.children[iMasuk].innerHTML = jam[nama][0].map(j => ganti(contoh[0], '07:12:05', j)).join('<div style="height:4px"></div>'); tr.children[iPulang].innerHTML = jam[nama][1].map(j => ganti(contoh[1], '12:00:40', j)).join('<div style="height:4px"></div>'); }
        tr.children[iStatus].innerHTML = '<span style="' + __baru + 'display:inline-block;border-radius:999px;font:700 11.5px Inter;background:#dcfce7;color:#166534;padding:3px 10px;white-space:nowrap">⏰ ' + v[0] + '</span>';
        const w = { merah: '#b91c1c', hijau: '#047857', abu: '#6b7280' }[v[5]];
        tr.children[iKerja].innerHTML = '<div style="' + __baru + 'border-radius:8px;padding:4px 6px;font-family:Inter"><div style="font:800 12.5px Inter;color:#4c1d95">⏱ ' + v[1] + '</div><div style="font:700 11px Inter;color:' + w + '">' + v[2] + '</div><div style="font:800 12px Inter;color:' + w + '">' + v[3] + '</div></div>';
        tr.children[iLembur].innerHTML = '<div style="' + __baru + 'border-radius:8px;padding:4px 6px;text-align:center"><div style="font:700 10.5px Inter;color:#6b7280">GAJI HARI INI</div><div style="font:800 13.5px Inter;color:#0f172a">' + v[4] + '</div></div>';
      });
      const th = [...document.querySelectorAll('main th')].find(t => t.innerText.trim().toUpperCase() === 'LEMBUR'); if (th) { th.textContent = 'GAJI'; th.style.cssText = 'outline:2.5px dashed #3b82f6;outline-offset:-3px'; }
      document.querySelector('main table').scrollIntoView({ block: 'start' }); scrollBy(0, -140);
    });
    await foto(p, b, '3-log-absensi-hitungan'); }
  console.log('selesai', OUT);
})();
