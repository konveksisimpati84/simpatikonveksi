// Uji (21 Des): server absensi finger dengan PC cadangan — data scan di cloud tidak boleh hilang/tertimpa.
// Menjalankan 2–3 "PC" (salinan server-absensi di folder sementara) + Supabase tiruan (tidak menyentuh database asli).
// Gagal di versi server sebelum 2026-12-21 (daftar cloud ditimpa daftar PC yang ketinggalan).
// UJI_SERVER=path → uji file server lain. Butuh express & cors (npm install --no-save express@5.1.0 cors@2.8.5).
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os'); const { spawn } = require('child_process');
const SERVER = process.env.UJI_SERVER || path.join(__dirname, '..', '..', 'server-absensi', 'backend_terpadu_absensi_konveksi.js');
const NODE_PATH = path.join(__dirname, '..', '..', 'node_modules');
// Pengaman: server yang diuji WAJIB bisa diarahkan ke Supabase tiruan, agar data uji tidak pernah terkirim ke database asli
{ const isi = fs.readFileSync(SERVER, 'utf8'); if (!/process\.env\.SUPABASE_URL_UJI/.test(isi) || !/process\.env\.PORT_ABSENSI/.test(isi)) { console.error('BERHENTI: file server tidak memakai SUPABASE_URL_UJI/PORT_ABSENSI — uji dibatalkan agar database asli tidak tersentuh.'); process.exit(2); } }
const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const tidur = (ms) => new Promise(r => setTimeout(r, ms));
const tunggu = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (fn()) return true; await tidur(200); } return !!fn(); };

// ===== Supabase tiruan (1 data bersama, tiap PC lewat port sendiri agar permintaannya bisa dihitung) =====
const cloud = { absensiRawLogs: null, _timestamps: {} };
const hitung = {}; // port → { penuh, kepala, kirim }
let mati = false;  // true = server cloud tidak bisa diakses (503)
const buatCloud = () => new Promise(res => {
  const srv = http.createServer((req, resp) => {
    const port = srv.address().port; const h = hitung[port] = hitung[port] || { penuh: 0, kepala: 0, kirim: 0, kirimJumlah: [] };
    let isi = ''; req.on('data', c => isi += c); req.on('end', () => {
      if (mati) { resp.writeHead(503); return resp.end('{"message":"down"}'); }
      const u = new URL(req.url, 'http://x'); const id = (u.searchParams.get('id') || '').replace('eq.', ''); const sel = u.searchParams.get('select') || '';
      if (req.method === 'GET') {
        resp.writeHead(200, { 'content-type': 'application/json' });
        if (id === '_timestamps') return resp.end(JSON.stringify([{ data: cloud._timestamps }]));
        if (id === 'absensiRawLogs') {
          if (cloud.absensiRawLogs === null) return resp.end('[]');
          if (sel === 'data') { h.penuh++; return resp.end(JSON.stringify([{ data: cloud.absensiRawLogs }])); }
          const m = sel.match(/^(\w+):data->0->>(\w+)$/); if (m) { h.kepala++; const k = cloud.absensiRawLogs[0]; return resp.end(JSON.stringify([{ [m[1]]: k && k[m[2]] != null ? String(k[m[2]]) : null }])); }
        }
        return resp.end('[]');
      }
      if (req.method === 'POST') {
        let b = null; try { b = JSON.parse(isi); } catch (e) {}
        if (b && b.id === 'absensiRawLogs') { cloud.absensiRawLogs = b.data; h.kirim++; h.kirimJumlah.push(b.data.length); }
        if (b && b.id === '_timestamps') cloud._timestamps = b.data;
        resp.writeHead(201); return resp.end();
      }
      resp.writeHead(404); resp.end();
    });
  });
  srv.listen(0, '127.0.0.1', () => res(srv));
});

// ===== "PC" = salinan server di folder sendiri =====
const pcs = [];
const nyalakanPC = async (nama, cloudSrv, logsAwal) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-absensi-' + nama + '-'));
  fs.copyFileSync(SERVER, path.join(dir, 'server.js'));
  if (logsAwal) fs.writeFileSync(path.join(dir, 'absensi_logs.json'), JSON.stringify(logsAwal));
  const port = 18000 + Math.floor(Math.random() * 2000);
  const pr = spawn(process.execPath, ['server.js'], { cwd: dir, env: { ...process.env, NODE_PATH, PORT_ABSENSI: String(port), SUPABASE_URL_UJI: `http://127.0.0.1:${cloudSrv.address().port}` } });
  const pc = { nama, dir, port, pr, out: '', cloudPort: cloudSrv.address().port };
  pr.stdout.on('data', d => pc.out += d); pr.stderr.on('data', d => pc.out += d);
  pcs.push(pc);
  await tunggu(() => /AKTIF/.test(pc.out), 10000);
  return pc;
};
const matikanPC = async (pc) => { if (pc.pr.exitCode !== null) return; pc.pr.kill('SIGINT'); await tunggu(() => pc.pr.exitCode !== null, 12000); if (pc.pr.exitCode === null) pc.pr.kill('SIGKILL'); };
const scan = (pc, baris) => new Promise((res, rej) => {
  const isi = baris.join('\n');
  const r = http.request({ host: '127.0.0.1', port: pc.port, path: '/iclock/cdata?table=ATTLOG&SN=UJI', method: 'POST', headers: { 'content-type': 'text/plain', 'content-length': Buffer.byteLength(isi) } }, (resp) => { let t = ''; resp.on('data', c => t += c); resp.on('end', () => res(t)); });
  r.on('error', rej); r.end(isi);
});
const hapusLog = (pc, id) => new Promise((res, rej) => { const r = http.request({ host: '127.0.0.1', port: pc.port, path: '/api/logs/' + encodeURIComponent(id), method: 'DELETE' }, (resp) => { resp.resume(); resp.on('end', res); }); r.on('error', rej); r.end(); });
const fileLog = (pc) => { try { return JSON.parse(fs.readFileSync(path.join(pc.dir, 'absensi_logs.json'), 'utf8')); } catch (e) { return []; } };
const H = (port) => hitung[port] || { penuh: 0, kepala: 0, kirim: 0, kirimJumlah: [] };

const tgl = (mundur) => { const d = new Date(); d.setDate(d.getDate() - mundur); return d.toISOString().slice(0, 10); };
const log = (id, pin, tanggal, jam) => ({ id, pin: String(pin), tanggal, jam, waktu_iso: new Date(`${tanggal}T${jam}:00`).toISOString(), source: 'mesin', isDeleted: false });
const ada = (daftar, f) => (daftar || []).some(f);
const cloudLogs = () => cloud.absensiRawLogs || [];

(async () => {
  const cloudA = await buatCloud(), cloudB = await buatCloud(), cloudC = await buatCloud();
  // Riwayat scan lengkap di cloud (dari PC 1): 8 orang × 15 hari kerja × 2 scan = 240, sebagian > 7 hari lalu
  const riwayat = [];
  for (let h = 1; h <= 40 && riwayat.length < 240; h++) for (let pin = 1; pin <= 8; pin++) { riwayat.push(log(`p1-${h}-${pin}-a`, pin, tgl(h), '07:5' + (pin % 10))); riwayat.push(log(`p1-${h}-${pin}-b`, pin, tgl(h), '16:0' + (pin % 10))); }
  riwayat.length = 240;
  cloud.absensiRawLogs = JSON.parse(JSON.stringify(riwayat));
  const lama = riwayat.filter(l => l.tanggal < tgl(8)); // scan lebih dari 7 hari lalu (tidak bisa diambil ulang dari mesin)

  try {
    // ===== 1. PC 2 yang datanya ketinggalan dinyalakan → tidak menimpa cloud =====
    const pc2Awal = [...riwayat.slice(200, 210).map(x => ({ ...x })), log('p2-unik', 9, tgl(20), '08:00'), { ...log('p2-dobel', riwayat[205].pin, riwayat[205].tanggal, riwayat[205].jam) }];
    const pc2 = await nyalakanPC('pc2', cloudB, pc2Awal);
    await tunggu(() => H(cloudB.address().port).kirim > 0, 8000);
    const c1 = cloudLogs();
    cek('PC 2 (data ketinggalan) menyala → cloud tidak tertimpa: 240 scan riwayat tetap ada', riwayat.every(r => ada(c1, x => x.id === r.id)), `cloud ${c1.length} scan, kiriman ${JSON.stringify(H(cloudB.address().port).kirimJumlah)}`);
    cek('Scan lama (> 7 hari, tidak bisa diambil ulang dari mesin) tetap ada di cloud', lama.length > 50 && lama.every(r => ada(c1, x => x.id === r.id)), `${lama.length} scan lama`);
    cek('Scan yang hanya ada di PC 2 ikut masuk ke cloud', ada(c1, x => x.id === 'p2-unik'));
    cek('Scan yang sama dari kedua PC tidak dobel', c1.filter(x => !x.isDeleted && x.pin === riwayat[205].pin && x.tanggal === riwayat[205].tanggal && x.jam === riwayat[205].jam).length === 1 && c1.length === 241, `jumlah ${c1.length}`);
    cek('File absensi_logs.json PC 2 ikut lengkap (241 scan)', fileLog(pc2).length === 241, fileLog(pc2).length);

    // ===== 2. PC 1 tetap menyala, mesin dipindah ke PC 2 lalu kembali ke PC 1 =====
    const pc1 = await nyalakanPC('pc1', cloudA, JSON.parse(JSON.stringify(riwayat)));
    await tidur(1500);
    const hari = tgl(0);
    await scan(pc2, [`5\t${hari} 08:01:10\t0\t1\t0`]); // mesin sedang ke PC 2
    await tunggu(() => ada(cloudLogs(), x => x.pin === '5' && x.tanggal === hari && x.jam === '08:01'), 25000);
    cek('Scan masuk ke PC 2 → terkirim ke cloud', ada(cloudLogs(), x => x.pin === '5' && x.tanggal === hari && x.jam === '08:01'));
    const penuhPc1Sebelum = H(cloudA.address().port).penuh;
    await scan(pc1, [`6\t${hari} 08:02:20\t0\t1\t0`]); // mesin kembali ke PC 1 (yang tidak tahu scan PC 2)
    await tunggu(() => ada(cloudLogs(), x => x.pin === '6' && x.tanggal === hari && x.jam === '08:02'), 25000);
    const c2 = cloudLogs();
    cek('Scan masuk ke PC 1 → terkirim ke cloud', ada(c2, x => x.pin === '6' && x.jam === '08:02'));
    cek('Scan dari PC 2 TIDAK hilang saat PC 1 mengirim (digabung dulu)', ada(c2, x => x.pin === '5' && x.jam === '08:01') && ada(c2, x => x.id === 'p2-unik') && c2.length === 243, `cloud ${c2.length}`);
    cek('PC 1 mendeteksi kiriman PC lain lewat cek kecil, lalu mengunduh sekali', H(cloudA.address().port).penuh === penuhPc1Sebelum + 1 && H(cloudA.address().port).kepala >= 1, JSON.stringify(H(cloudA.address().port)));

    // ===== 3. Hemat: kiriman biasa (tidak ada PC lain) hanya cek kecil, tanpa unduh penuh =====
    const penuh3 = H(cloudA.address().port).penuh, kepala3 = H(cloudA.address().port).kepala;
    await scan(pc1, [`7\t${hari} 08:03:30\t0\t1\t0`]);
    await tunggu(() => ada(cloudLogs(), x => x.pin === '7' && x.jam === '08:03'), 25000);
    cek('Kiriman biasa: tidak mengunduh ulang seluruh data (hemat kuota Supabase)', ada(cloudLogs(), x => x.pin === '7' && x.jam === '08:03') && H(cloudA.address().port).penuh === penuh3 && H(cloudA.address().port).kepala === kepala3 + 1, JSON.stringify(H(cloudA.address().port)));

    cek('Tanda kiriman hanya ada di 1 scan teratas (tidak menumpuk)', cloudLogs().filter(x => x._kirim !== undefined).length === 1 && cloudLogs()[0]._kirim, JSON.stringify(cloudLogs().filter(x => x._kirim !== undefined).length));

    // ===== 4. Scan yang sama diterima kedua PC (mis. permintaan ulang data mesin) → tidak dobel =====
    await scan(pc1, [`8\t${hari} 08:04:40\t0\t1\t0`]);
    await tunggu(() => ada(cloudLogs(), x => x.pin === '8' && x.jam === '08:04'), 25000);
    await scan(pc2, [`8\t${hari} 08:04:40\t0\t1\t0`, `3\t${hari} 08:05:50\t0\t1\t0`]);
    await tunggu(() => ada(cloudLogs(), x => x.pin === '3' && x.jam === '08:05'), 25000);
    const c4 = cloudLogs();
    cek('Scan sama di kedua PC → di cloud hanya 1', c4.filter(x => !x.isDeleted && x.pin === '8' && x.tanggal === hari && x.jam === '08:04').length === 1 && ada(c4, x => x.pin === '3' && x.jam === '08:05') && ada(c4, x => x.pin === '7' && x.jam === '08:03'), `jumlah pin 8: ${c4.filter(x => x.pin === '8' && x.jam === '08:04').length}`);

    // ===== 5. Scan yang dihapus di satu PC tidak muncul lagi dari PC lain =====
    const korban = riwayat[3].id;
    await hapusLog(pc1, korban);
    await tunggu(() => ada(cloudLogs(), x => x.id === korban && x.isDeleted), 25000);
    await scan(pc2, [`2\t${hari} 08:06:00\t0\t1\t0`]);
    await tunggu(() => ada(cloudLogs(), x => x.pin === '2' && x.jam === '08:06'), 25000);
    const c5 = cloudLogs();
    cek('Scan dihapus di PC 1 tetap terhapus walau PC 2 masih punya (tidak hidup lagi)', ada(c5, x => x.pin === '2' && x.jam === '08:06') && ada(c5, x => x.id === korban && x.isDeleted) && !ada(c5, x => x.id === korban && !x.isDeleted), JSON.stringify({ baru: ada(c5, x => x.pin === '2' && x.jam === '08:06'), korban: c5.filter(x => x.id === korban), diPc1: fileLog(pcs[1]).filter(x => x.id === korban) }));

    // ===== 6. Internet mati saat PC menyala → tidak mengirim apa pun sampai bisa menggabung =====
    const jumlahSebelum = cloudLogs().length;
    mati = true;
    const pc3 = await nyalakanPC('pc3', cloudC, riwayat.slice(0, 5).map(x => ({ ...x })));
    await scan(pc3, [`4\t${hari} 08:07:00\t0\t1\t0`]);
    await tidur(17000);
    cek('Internet mati: PC tidak mengirim daftar yang belum digabung', H(cloudC.address().port).kirim === 0 && cloudLogs().length === jumlahSebelum, JSON.stringify(H(cloudC.address().port)));
    cek('Internet mati: scan baru tetap aman di file PC', ada(fileLog(pc3), x => x.pin === '4' && x.jam === '08:07'));
    mati = false;
    await tunggu(() => H(cloudC.address().port).kirim > 0, 75000); // dicoba lagi tiap 1 menit
    const c6 = cloudLogs();
    cek('Internet kembali: digabung lalu dikirim, tidak ada scan yang hilang', H(cloudC.address().port).kirim > 0 && c6.length === jumlahSebelum + 1 && ada(c6, x => x.pin === '4' && x.jam === '08:07') && ada(c6, x => x.id === 'p2-unik'), `cloud ${c6.length} (sebelum ${jumlahSebelum})`);

    // ===== 7. Ctrl+C tetap mengirim sisa data dulu =====
    await scan(pc1, [`1\t${hari} 08:08:00\t0\t1\t0`]);
    await matikanPC(pc1);
    cek('Ctrl+C: sisa scan dikirim dulu sebelum server berhenti', ada(cloudLogs(), x => x.pin === '1' && x.jam === '08:08') && ada(cloudLogs(), x => x.pin === '4' && x.jam === '08:07'));
  } catch (e) { console.error(e); hasil.push(false); }
  finally {
    for (const pc of pcs) { await matikanPC(pc); try { fs.rmSync(pc.dir, { recursive: true, force: true }); } catch (e) {} }
    cloudA.close(); cloudB.close(); cloudC.close();
  }
  const g = hasil.filter(x => !x).length;
  console.log(g ? `\nGAGAL: ${g} dari ${hasil.length} cek` : `\nLULUS semua ${hasil.length} cek`);
  process.exit(g ? 1 : 0);
})();
