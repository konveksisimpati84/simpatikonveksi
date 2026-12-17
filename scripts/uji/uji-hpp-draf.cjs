// Uji: Kalkulator HPP menyimpan hitungan yang sedang dikerjakan di perangkat (localStorage, bukan Supabase).
// Pindah menu lalu kembali / Refresh → hitungan dipulihkan + pita "♻️ Hitungan terakhir dipulihkan"; "↺ Mulai baru" kembali ke isian awal.
// Versi lama: hitungan hilang saat pindah menu → uji GAGAL.
const buka = require('./app.cjs'); const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'hasil', 'uji-hpp-draf'); fs.mkdirSync(OUT, { recursive: true });
const hasil = []; const cek = (n, ok, info = '') => { hasil.push(!!ok); console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : '  → ' + info}`); };
const keMenu = (p, l) => p.evaluate(l => { const b = [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)); if (b) b.click(); return !!b; }, l);
const NAMA = 'input[placeholder="Contoh: Kemeja PDL Almamater"]';
(async () => {
  try {
    const { b, p, errs } = await buka({ data: {}, viewport: { width: 1366, height: 900 } });
    const supabaseTulis = []; p.on('request', r => { if (r.url().includes('supabase.co') && r.method() !== 'GET' && /hpp_draf/.test(r.postData() || '')) supabaseTulis.push(r.url()); });
    await keMenu(p, 'Kalkulator HPP'); await p.waitForTimeout(900);
    cek('Pertama kali: tidak ada pita "dipulihkan"', !(await p.$('[data-hpp-draf-pulih]')));
    await p.fill(NAMA, 'Kemeja PDH SMA Contoh'); await p.locator('main input[type=number]').first().fill('250'); await p.waitForTimeout(900);
    await keMenu(p, 'Dashboard'); await p.waitForTimeout(500); await keMenu(p, 'Kalkulator HPP'); await p.waitForTimeout(900);
    cek('Pindah menu lalu kembali: nama & jumlah tetap', (await p.inputValue(NAMA)) === 'Kemeja PDH SMA Contoh' && (await p.locator('main input[type=number]').first().inputValue()) === '250', await p.inputValue(NAMA));
    cek('Pita "♻️ Hitungan terakhir dipulihkan" + tombol "↺ Mulai baru"', /Hitungan terakhir dipulihkan/.test(await p.innerText('[data-hpp-draf-pulih]').catch(() => '')) && !!(await p.$('[data-hpp-mulai-baru]')));
    await p.evaluate(() => document.querySelector('[data-hpp-draf-pulih]').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/pc-dipulihkan.jpg`, type: 'jpeg', quality: 84 });
    await p.reload(); await p.waitForTimeout(1500); await keMenu(p, 'Kalkulator HPP'); await p.waitForTimeout(900);
    cek('Refresh: hitungan tetap dipulihkan', (await p.inputValue(NAMA)) === 'Kemeja PDH SMA Contoh');
    const disimpan = await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('simpati_hpp_draf')));
    cek('Disimpan di perangkat (localStorage), tidak dikirim ke Supabase', disimpan.length === 1 && supabaseTulis.length === 0, JSON.stringify(disimpan));
    await p.click('[data-hpp-mulai-baru]'); await p.waitForTimeout(700);
    cek('↺ Mulai baru: kembali ke isian awal, pita hilang, draf dihapus', (await p.inputValue(NAMA)) === 'Kaos Event Combed 30s + Sablon' && !(await p.$('[data-hpp-draf-pulih]'))
      && (await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('simpati_hpp_draf')).length)) === 0, await p.inputValue(NAMA));
    cek('Tidak ada error', errs.length === 0, errs.join(' | '));
    await b.close();
  } catch (e) { cek('Uji berjalan tanpa crash', false, e.message); }
  const ok = hasil.filter(Boolean).length; console.log(`\n${ok}/${hasil.length} lulus`);
  process.exit(ok === hasil.length ? 0 : 1);
})();
