// Uji (21 Des): server absensi di HP Android — mode --sesekali (tombol widget Termux) + pemasang pasang-absensi.sh.
// Memakai Supabase tiruan & mesin AT-620 tiruan di komputer ini (tidak menyentuh database asli).
// Gagal di server sebelum mode sesekali (tidak minta 31 hari, tidak berhenti sendiri, penanda tidak dikirim saat berhenti).
// UJI_SERVER=path → uji file server lain. Butuh express & cors (dipasang bersama paket build) dan akses ke registry npm (cek pemasang).
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os'); const { spawn, execFileSync } = require('child_process');
const AKAR = path.join(__dirname, '..', '..');
const SERVER = process.env.UJI_SERVER || path.join(AKAR, 'server-absensi', 'backend_terpadu_absensi_konveksi.js');
const NODE_PATH = path.join(AKAR, 'node_modules');
// Pengaman: server yang diuji WAJIB bisa diarahkan ke Supabase tiruan, agar data uji tidak pernah terkirim ke database asli
const pastikanAman = (file) => { const isi = fs.readFileSync(file, 'utf8'); if (!/process\.env\.SUPABASE_URL_UJI/.test(isi) || !/process\.env\.PORT_ABSENSI/.test(isi)) { console.error('BERHENTI: ' + file + ' tidak memakai SUPABASE_URL_UJI/PORT_ABSENSI — uji dibatalkan agar database asli tidak tersentuh.'); process.exit(2); } };
pastikanAman(SERVER);
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const tidur = (ms) => new Promise(r => setTimeout(r, ms));
const tunggu = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await tidur(200); } return !!fn(); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-absensi-hp-'));

// ===== Supabase tiruan (tiap skenario punya sendiri) =====
const buatCloud = (awal) => new Promise(res => {
  const c = { logs: awal ? JSON.parse(JSON.stringify(awal)) : null, ts: {}, mati: false, kirimRaw: [], kirimTs: [] };
  c.srv = http.createServer((req, resp) => {
    let isi = ''; req.on('data', x => isi += x); req.on('end', () => {
      if (c.mati) { resp.writeHead(503); return resp.end('{"message":"down"}'); }
      const u = new URL(req.url, 'http://x'); const id = (u.searchParams.get('id') || '').replace('eq.', ''); const sel = u.searchParams.get('select') || '';
      if (req.method === 'GET') {
        resp.writeHead(200, { 'content-type': 'application/json' });
        if (id === '_timestamps') return resp.end(JSON.stringify([{ data: c.ts }]));
        if (id === 'absensiRawLogs') {
          if (c.logs === null) return resp.end('[]');
          if (sel === 'data') return resp.end(JSON.stringify([{ data: c.logs }]));
          const m = sel.match(/^(\w+):data->0->>(\w+)$/); if (m) { const k = c.logs[0]; return resp.end(JSON.stringify([{ [m[1]]: k && k[m[2]] != null ? String(k[m[2]]) : null }])); }
        }
        return resp.end('[]');
      }
      if (req.method === 'POST') {
        let b = null; try { b = JSON.parse(isi); } catch (e) {}
        if (b && b.id === 'absensiRawLogs') { c.logs = b.data; c.kirimRaw.push(Date.now()); }
        if (b && b.id === '_timestamps') { c.ts = b.data; c.kirimTs.push(Date.now()); }
        resp.writeHead(201); return resp.end();
      }
      resp.writeHead(404); resp.end();
    });
  });
  c.srv.listen(0, '127.0.0.1', () => { c.url = `http://127.0.0.1:${c.srv.address().port}`; res(c); });
});

// ===== Server (salinan di folder sendiri) =====
const procs = [];
const portAcak = () => 20000 + Math.floor(Math.random() * 20000);
const jalankan = (cloud, { args = [], pre = null, env = {}, file = SERVER, dir = null, cmd = null } = {}) => {
  if (!dir) { dir = fs.mkdtempSync(path.join(tmp, 'srv-')); fs.copyFileSync(file, path.join(dir, 'server.js')); }
  const port = portAcak();
  const envUji = { ...process.env, NODE_PATH, PORT_ABSENSI: String(port), SUPABASE_URL_UJI: cloud.url, UJI_SESEKALI_TENANG_MS: '3000', ...env };
  const argv = cmd ? cmd : [process.execPath, [...(pre ? ['-r', pre] : []), 'server.js', ...args]];
  const pr = spawn(argv[0], argv[1], { cwd: dir, env: envUji, stdio: ['pipe', 'pipe', 'pipe'] });
  const p = { dir, port, pr, out: '', mulai: Date.now(), selesaiPada: 0 };
  pr.stdout.on('data', d => p.out += d); pr.stderr.on('data', d => p.out += d);
  pr.on('exit', () => { p.selesaiPada = Date.now(); });
  procs.push(p);
  return p;
};
const hidup = (p) => p.pr.exitCode === null && p.pr.signalCode === null;
const minta = (port, method, url, isi = '') => new Promise((res, rej) => {
  const r = http.request({ host: '127.0.0.1', port, path: url, method, headers: { 'content-type': 'text/plain', 'content-length': Buffer.byteLength(isi) } }, (resp) => { let t = ''; resp.on('data', c => t += c); resp.on('end', () => res(t)); });
  r.on('error', rej); r.setTimeout(5000, () => r.destroy(new Error('timeout'))); r.end(isi);
});

// ===== Mesin AT-620 tiruan: handshake, tanya perintah tiap 1 detik, jawab DATA QUERY dengan scan di rentang tanggal =====
const wMesin = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`;
const scanMundur = (hari, pin, jam = 8) => { const d = new Date(); d.setDate(d.getDate() - hari); d.setHours(jam, pin % 60, 0, 0); return { pin: String(pin), waktu: wMesin(d) }; };
const nyalakanMesin = (p, scans, { tolakBatas = false } = {}) => {
  const m = { perintah: [], jalan: true };
  (async () => {
    await tunggu(() => /AKTIF/.test(p.out), 15000);
    await minta(p.port, 'GET', '/iclock/cdata?SN=UJI&options=all');
    while (m.jalan && hidup(p)) {
      let t; try { t = await minta(p.port, 'GET', '/iclock/getrequest?SN=UJI'); } catch (e) { break; }
      if (t.startsWith('C:')) {
        m.perintah.push(t);
        const id = t.split(':')[1];
        const mm = t.match(/StartTime=(\S+ \S+)\s+EndTime=(\S+ \S+)/);
        if (mm && tolakBatas) await minta(p.port, 'POST', '/iclock/devicecmd?SN=UJI', `ID=${id}&Return=-1&CMD=DATA`);
        else {
          const pilih = scans.filter(s => !mm || (s.waktu >= mm[1] && s.waktu <= mm[2]));
          await minta(p.port, 'POST', '/iclock/cdata?table=ATTLOG&SN=UJI', pilih.map(s => `${s.pin}\t${s.waktu}\t0\t1\t0`).join('\n'));
          await minta(p.port, 'POST', '/iclock/devicecmd?SN=UJI', `ID=${id}&Return=0&CMD=DATA`);
        }
      }
      await tidur(1000);
    }
  })().catch(() => {});
  return m;
};
const tgl = (mundur) => { const d = new Date(); d.setDate(d.getDate() - mundur); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const logCloud = (id, pin, tanggal, jam) => ({ id, pin: String(pin), tanggal, jam, waktu_iso: new Date(`${tanggal}T${jam}:00`).toISOString(), source: 'mesin', isDeleted: false });
const riwayat = []; for (let h = 35; h <= 60; h++) riwayat.push(logCloud(`lama-${h}`, 1, tgl(h), '07:55')); // scan lama di cloud (> 31 hari)
// Mesin menyimpan 1 scan per hari selama 40 hari (PIN = 100 + hari)
const scansMesin = []; for (let h = 0; h <= 40; h++) scansMesin.push(scanMundur(h, 100 + h));
const dalam31 = scansMesin.filter((s, h) => h <= 30);

(async () => {
  const preGagal = path.join(tmp, 'ip-gagal.cjs');
  fs.writeFileSync(preGagal, "const os = require('os'); os.networkInterfaces = () => { throw new Error('A system error occurred: uv_interface_addresses returned Unknown system error 13 (uji)'); };\n");
  try {
    // Skenario A–D berjalan bersamaan (cloud & server masing-masing)
    const [cA, cB, cC, cD, cE] = await Promise.all([buatCloud(riwayat), buatCloud(riwayat), buatCloud(riwayat), buatCloud(riwayat), buatCloud(riwayat)]);
    cB.mati = true;
    const pA = jalankan(cA, { args: ['--sesekali'], pre: preGagal, env: { UJI_SESEKALI_MAKS_MS: '90000' } }); const mA = nyalakanMesin(pA, scansMesin);
    const pB = jalankan(cB, { args: ['--sesekali'], env: { UJI_SESEKALI_MAKS_MS: '25000' } }); const mB = nyalakanMesin(pB, scansMesin);
    const pC = jalankan(cC, { args: ['--sesekali'], env: { UJI_SESEKALI_MAKS_MS: '15000' } }); // tanpa mesin
    const pD = jalankan(cD, { args: ['--sesekali'], env: { UJI_SESEKALI_MAKS_MS: '90000' } }); const mD = nyalakanMesin(pD, scansMesin, { tolakBatas: true });
    const pE = jalankan(cE, {}); const mE = nyalakanMesin(pE, scansMesin); // mode PC (tanpa --sesekali)
    await Promise.all([pA, pB, pC, pD].map(p => tunggu(() => !hidup(p), 100000)));

    // ===== A. HP sesekali normal (+ IP tidak bisa dibaca seperti di Android baru) =====
    const q31 = (mA.perintah[0] || '').match(/StartTime=(\S+)/);
    cek('A. Mode sesekali minta data 31 hari ke mesin', q31 && q31[1] === tgl(30), mA.perintah[0]);
    cek('A. Berhenti sendiri dengan tanda "✅ SELESAI — data sudah di cloud"', !hidup(pA) && pA.pr.exitCode === 0 && /✅ SELESAI — data sudah di cloud \(31 scan baru dari mesin\)/.test(pA.out), `kode ${pA.pr.exitCode}\n${pA.out.slice(-600)}`);
    const lA = cA.logs || [];
    cek('A. Cloud berisi scan 31 hari dari mesin + scan lama tetap ada (tidak tertimpa)', dalam31.every(s => lA.some(x => x.pin === s.pin && !x.isDeleted)) && riwayat.every(r => lA.some(x => x.id === r.id)) && lA.length === riwayat.length + 31, `cloud ${lA.length}`);
    cek('A. Penanda _timestamps dikirim SESUDAH kiriman scan terakhir (aplikasi tahu ada scan baru)', cA.kirimTs.length >= 2 && cA.ts.absensiRawLogs && cA.kirimTs[cA.kirimTs.length - 1] >= cA.kirimRaw[cA.kirimRaw.length - 1], JSON.stringify({ ts: cA.kirimTs.length, raw: cA.kirimRaw.length }));
    cek('A. IP tidak terbaca (Android baru) → layar menyuruh lihat Pengaturan WiFi, tanpa error', /Server IP\s+: lihat Pengaturan WiFi/.test(pA.out) && !/Uncaught Exception/.test(pA.out), pA.out.slice(0, 900));
    cek('A. Layar menampilkan mode sesekali 31 hari', /Mode\s+: sesekali · minta 31 hari/.test(pA.out));
    cek('A. File absensi_logs.json di HP berisi semua scan', JSON.parse(fs.readFileSync(path.join(pA.dir, 'absensi_logs.json'), 'utf8')).length === riwayat.length + 31);

    // ===== B. Internet mati =====
    cek('B. Internet mati: tidak berhenti sebelum batas waktu (tetap mencoba mengirim)', pB.selesaiPada - pB.mulai >= 24000, `${pB.selesaiPada - pB.mulai} ms`);
    cek('B. Internet mati: berhenti dengan "⚠ Belum terkirim" + petunjuk ketuk lagi', pB.pr.exitCode === 3 && /⚠ Belum terkirim/.test(pB.out) && /Data belum terkirim ke cloud/.test(pB.out), `kode ${pB.pr.exitCode}\n${pB.out.slice(-500)}`);
    cek('B. Internet mati: tidak ada kiriman, scan aman di file HP', cB.kirimRaw.length === 0 && JSON.parse(fs.readFileSync(path.join(pB.dir, 'absensi_logs.json'), 'utf8')).length === 31, JSON.stringify(cB.kirimRaw));

    // ===== C. Mesin tidak terhubung (IP salah / beda WiFi) =====
    cek('C. Mesin tidak terhubung: berhenti di batas waktu dengan petunjuk cek WiFi & Server Address', pC.pr.exitCode === 3 && /Mesin belum terhubung ke HP/.test(pC.out) && !/✅ SELESAI/.test(pC.out), `kode ${pC.pr.exitCode}\n${pC.out.slice(-400)}`);

    // ===== D. Mesin menolak permintaan berbatas tanggal → langsung minta tanpa batas (tidak menunggu 30 menit) =====
    cek('D. Mesin menolak batas tanggal → langsung minta ulang tanpa batas, lalu SELESAI', mD.perintah.length >= 2 && /DATA QUERY attlog$/.test(mD.perintah[1]) && pD.pr.exitCode === 0 && /✅ SELESAI/.test(pD.out) && (cD.logs || []).filter(x => /^1\d\d$/.test(x.pin)).length === 41, JSON.stringify({ perintah: mD.perintah, kode: pD.pr.exitCode }));

    // ===== E. Mode PC (tanpa --sesekali) tidak berubah; Ctrl+C mengirim penanda =====
    const qE = (mE.perintah[0] || '').match(/StartTime=(\S+)/);
    cek('E. PC (tanpa --sesekali): tetap minta 7 hari & tidak berhenti sendiri', qE && qE[1] === tgl(6) && hidup(pE) && !/SELESAI/.test(pE.out), JSON.stringify({ q: mE.perintah[0], hidup: hidup(pE) }));
    await tunggu(() => cE.kirimRaw.length >= 2, 30000);
    const tsSebelum = cE.kirimTs.length;
    mE.jalan = false; pE.pr.kill('SIGINT'); await tunggu(() => !hidup(pE), 15000);
    cek('E. Ctrl+C: penanda _timestamps yang masih menunggu dikirim dulu sebelum berhenti', cE.kirimRaw.length >= 2 && cE.kirimTs.length === tsSebelum + 1 && cE.kirimTs[cE.kirimTs.length - 1] >= cE.kirimRaw[cE.kirimRaw.length - 1], JSON.stringify({ raw: cE.kirimRaw.length, tsSebelum, ts: cE.kirimTs.length }));
    [cA, cB, cC, cD, cE].forEach(c => c.srv.close());

    // ===== F. [UMSA] Pemasang pasang-absensi-umsa.sh (seperti di Termux, dengan HOME sementara) =====
    // HP yang sudah ada server Simpati (~/absensi + tombol "Ambil Data Absensi") tidak boleh tersentuh
    const folderPaket = path.join(tmp, 'paket'); const home = path.join(tmp, 'home'); const stub = path.join(tmp, 'stub');
    fs.mkdirSync(home); fs.mkdirSync(stub);
    const dirSimpati = path.join(home, 'absensi'); fs.mkdirSync(dirSimpati); fs.mkdirSync(path.join(home, '.shortcuts'));
    const isiSimpati = '// server Simpati (contoh)\n'; fs.writeFileSync(path.join(dirSimpati, 'backend_terpadu_absensi_konveksi.js'), isiSimpati);
    fs.writeFileSync(path.join(home, '.shortcuts', 'Ambil Data Absensi'), '#!/bin/sh\ncd "$HOME/absensi"\n', { mode: 0o700 });
    fs.writeFileSync(path.join(stub, 'pkg'), '#!/bin/sh\necho "pkg $*" >> "$HOME/pkg-dipanggil.txt"\n', { mode: 0o755 });
    execFileSync(process.execPath, [path.join(AKAR, 'scripts', 'buat-paket-android.cjs'), folderPaket]);
    const sh = path.join(folderPaket, 'pasang-absensi-umsa.sh');
    const envPasang = { ...process.env, HOME: home, PATH: `${stub}:${process.env.PATH}` };
    const pasang = () => { try { return { kode: 0, out: execFileSync('bash', [sh], { env: envPasang, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000 }) }; } catch (e) { return { kode: e.status, out: String(e.stdout || '') + String(e.stderr || '') }; } };
    const r1 = pasang(); const dirHp = path.join(home, 'absensi-umsa'); const tombol = path.join(home, '.shortcuts', 'Ambil Absensi UMSA');
    cek('F. pasang-absensi-umsa.sh selesai dengan "✅ Pemasangan selesai"', r1.kode === 0 && /✅ Pemasangan selesai/.test(r1.out), r1.out.slice(-600));
    cek('F. Program server di HP sama persis dengan server terbaru', fs.existsSync(path.join(dirHp, 'backend_terpadu_absensi_konveksi.js')) && fs.readFileSync(path.join(dirHp, 'backend_terpadu_absensi_konveksi.js'), 'utf8') === fs.readFileSync(path.join(AKAR, 'server-absensi', 'backend_terpadu_absensi_konveksi.js'), 'utf8'));
    cek('F. npm install berhasil (express & cors terpasang di HP)', fs.existsSync(path.join(dirHp, 'node_modules', 'express', 'package.json')) && fs.existsSync(path.join(dirHp, 'node_modules', 'cors', 'package.json')));
    cek('F. Node.js sudah ada → pkg tidak dipanggil ulang', !fs.existsSync(path.join(home, 'pkg-dipanggil.txt')));
    const modeTombol = fs.existsSync(tombol) ? (fs.statSync(tombol).mode & 0o777) : 0;
    cek('F. Tombol widget "Ambil Absensi UMSA" dibuat, bisa dijalankan, memakai --sesekali di ~/absensi-umsa', modeTombol === 0o700 && /--sesekali/.test(fs.readFileSync(tombol, 'utf8')) && /absensi-umsa/.test(fs.readFileSync(tombol, 'utf8')), modeTombol.toString(8));
    cek('F. [UMSA] Server & tombol Simpati di HP yang sama tidak tersentuh', fs.readFileSync(path.join(dirSimpati, 'backend_terpadu_absensi_konveksi.js'), 'utf8') === isiSimpati && !fs.existsSync(path.join(dirSimpati, 'backend_terpadu_absensi_konveksi.lama.js')) && /cd "\$HOME\/absensi"\n$/.test(fs.readFileSync(path.join(home, '.shortcuts', 'Ambil Data Absensi'), 'utf8')));
    // Pasang ulang (memperbarui): absensi_logs.json tidak disentuh, server lama dicadangkan
    const isiLog = JSON.stringify([logCloud('hp-1', 5, tgl(1), '08:00')]);
    fs.writeFileSync(path.join(dirHp, 'absensi_logs.json'), isiLog);
    const r2 = pasang();
    cek('F. Pasang ulang aman: absensi_logs.json tetap, server lama dicadangkan (.lama.js)', r2.kode === 0 && fs.readFileSync(path.join(dirHp, 'absensi_logs.json'), 'utf8') === isiLog && fs.existsSync(path.join(dirHp, 'backend_terpadu_absensi_konveksi.lama.js')), r2.out.slice(-400));
    // Ketuk tombol widget → ambil data → SELESAI
    pastikanAman(path.join(dirHp, 'backend_terpadu_absensi_konveksi.js'));
    const cF = await buatCloud(riwayat);
    const pF = jalankan(cF, { dir: dirHp, cmd: ['bash', [tombol]], env: { HOME: home, PATH: `${stub}:${process.env.PATH}`, NODE_PATH: '', UJI_SESEKALI_MAKS_MS: '90000' } });
    pF.pr.stdin.end('\n');
    const mF = nyalakanMesin(pF, scansMesin.slice(0, 3));
    await tunggu(() => !hidup(pF), 100000);
    cek('F. Ketuk tombol widget → data terkirim → "✅ SELESAI", jendela menunggu Enter', /✅ SELESAI — data sudah di cloud \(3 scan baru dari mesin\)/.test(pF.out) && /Tekan Enter untuk menutup/.test(pF.out) && (cF.logs || []).length === riwayat.length + 4 && mF.perintah.length >= 1, `${pF.out.slice(-500)}\ncloud ${(cF.logs || []).length}`);
    cF.srv.close();
  } catch (e) { console.error(e); hasil.push(false); }
  finally {
    for (const p of procs) { if (hidup(p)) { p.pr.kill('SIGKILL'); } }
    await tidur(300);
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
  }
  const g = hasil.filter(x => !x).length;
  console.log(g ? `\nGAGAL: ${g} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(g ? 1 : 0);
})();
