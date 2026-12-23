// Menjalankan aplikasi ASLI (index.html) dengan data contoh, tanpa menyentuh database asli.
// Semua permintaan ke Supabase dijawab data contoh di bawah; host lain diblokir.
const { chromium } = require('playwright');
const path = require('path');
// Lokasi pustaka (react, react-dom, supabase-js) & index.html bisa diganti lewat UJI_LIBS / UJI_APP
const L = (process.env.UJI_LIBS || path.join(__dirname, '.libs', 'node_modules')) + '/';
const APP = process.env.UJI_APP || path.join(__dirname, '..', '..', 'index.html');
const libs = { 'react.production.min.js': L+'react/umd/react.production.min.js', 'react-dom.production.min.js': L+'react-dom/umd/react-dom.production.min.js', 'supabase.js': L+'@supabase/supabase-js/dist/umd/supabase.js', 'qrcode.js': L+'qrcode-generator/qrcode.js' };
const now = new Date().toISOString();
const log = (size, qty, i) => ({ id: 'wl-' + size + i, empId: 'E1', size, qty, isReported: false, checkBefore: true, checkAfter: true, createdAt: now, _syncUpdatedAt: now });
const logs = (sizes) => Object.entries(sizes).map(([s, q], i) => log(s, q, i));
const flow = { materials: true, cutting: true, sablon: false, bordir: false, jahit: true, kancing: false, finishing: true };
const mk = (id, type, sizes, prog, extra = {}) => ({ id, date: '2026-12-13', client: 'SMA Negeri 3 (contoh)', type, deadline: '2027-01-20', sizes, total: Object.values(sizes).reduce((a, b) => a + b, 0), marketing: 'Rina', processFlow: flow, tahapPisah: true, status: 'Pending', materialStatus: 'Sudah', shipped: {}, progress: prog, _syncUpdatedAt: now, ...extra });
const kem = { S: 6, M: 12, L: 14, XL: 6, XXL: 2 }, cel = { '28': 4, '30': 10, '32': 14, '34': 8, '36': 4 }, kaos = { S: 20, M: 40, L: 40, XL: 20 };
const DATA = {
  orders: [
    mk('ORD-412', 'Kemeja PDH lengan panjang', kem, { cutting: { status: 'Selesai', workLogs: logs(kem) }, jahit: { status: 'Selesai', workLogs: logs(kem) }, finishing: { status: 'Selesai', workLogs: logs(kem) } }, { status: 'Siap Kirim' }),
    mk('ORD-413', 'Celana Bahan', cel, { cutting: { status: 'Selesai', workLogs: logs(cel) }, jahit: { status: 'Selesai', workLogs: logs(cel) }, finishing: { status: 'Proses', workLogs: logs({ '28': 4, '30': 10, '32': 14, '34': 7, '36': 3 }) } }, { status: 'Proses Finishing' }),
    mk('ORD-414', 'Kaos Olahraga', kaos, { cutting: { status: 'Selesai', workLogs: logs(kaos) }, jahit: { status: 'Proses', workLogs: logs({ S: 20, M: 30 }) }, finishing: { status: 'Belum', workLogs: [] } }, { status: 'Proses Jahit' }),
  ],
  employees: [{ id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'] }],
};
module.exports = async function buka(opts = {}) {
  const b = await chromium.launch({ proxy: { server: 'http://127.0.0.1:9' }, args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] }); /* browser uji tidak punya jalan ke internet sama sekali (preconnect dll ke Supabase asli ikut terputus); semua jawaban dari route di bawah */ const p = await b.newPage({ viewport: opts.viewport || { width: 1366, height: 900 }, deviceScaleFactor: opts.dpr || 1, isMobile: !!opts.mobile, hasTouch: !!opts.mobile });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  // opts.simpan: tulisan ke app_data diingat (dibaca lagi sesudahnya) · opts.storage: { 'path': Buffer } foto di Storage
  // opts.storageGagal: upload foto ditolak (tempat foto belum disiapkan) · tulisan & unggahan dicatat di `rek`
  const simpanan = {}; const storage = Object.assign({}, opts.storage || {}); const rek = { tulis: [], unggah: [], baca: [] };
  // opts.netlify: header halaman seperti di Netlify (dibaca dari blok `for = "/*"` di netlify.toml; true = netlify.toml repo, atau path lain)
  const headerNetlify = {};
  if (opts.netlify) {
    const toml = require('fs').readFileSync(opts.netlify === true ? require('path').join(__dirname, '..', '..', 'netlify.toml') : opts.netlify, 'utf8');
    const blok = (toml.split('[[headers]]').find(b => /for\s*=\s*"\/\*"/.test(b)) || '');
    for (const m of blok.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"([^"]*)"/gm)) if (m[1] !== 'for') headerNetlify[m[1]] = m[2];
  }
  await p.route('**/*', async r => {
    const u = r.request().url();
    if (u.startsWith('http://app.local/')) {
      /* Gambar/ikon di samping index.html (mis. logo-umsa.png, favicon) dilayani apa adanya; jalur lain = index.html */
      const nama = decodeURIComponent(u.slice('http://app.local/'.length).split(/[?#]/)[0]);
      const berkas = /^[\w.-]+\.(png|jpg|jpeg|ico)$/i.test(nama) && require('path').join(require('path').dirname(APP), nama);
      if (berkas && require('fs').existsSync(berkas)) return r.fulfill({ path: berkas, contentType: /\.png$/i.test(nama) ? 'image/png' : /\.ico$/i.test(nama) ? 'image/x-icon' : 'image/jpeg' });
      return r.fulfill({ path: APP, contentType: 'text/html', headers: headerNetlify });
    }
    if (u.includes('cdn.jsdelivr.net')) { const k = Object.keys(libs).find(k => u.endsWith(k)); if (k) return r.fulfill({ path: libs[k], contentType: 'application/javascript' }); }
    if (u.includes('supabase.co/storage/v1/object/')) {
      const path = decodeURIComponent(u.split(/\/storage\/v1\/object\/(?:public\/)?katalog\//)[1] || '').split('?')[0];
      if (r.request().method() === 'POST') {
        if (opts.storageGagal) return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ statusCode: '404', error: 'Bucket not found', message: 'Bucket not found' }) });
        const buf = r.request().postDataBuffer(); storage[path] = buf; rek.unggah.push({ path, size: buf ? buf.length : 0, type: r.request().headers()['content-type'] });
        return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ Key: 'katalog/' + path }) }); }
      return storage[path] ? r.fulfill({ status: 200, contentType: path.endsWith('.png') ? 'image/png' : 'image/jpeg', body: storage[path] }) : r.fulfill({ status: 404, body: '' });
    }
    if (u.includes('rnmbsjntfdamuhkejpxx.supabase.co')) {
      /* [UMSA] Database Simpati TIRUAN (fitur Salin dari Simpati): opts.simpati = { employees, clients, masterBahan, purchaseNotes } data contoh.
         Semua permintaan dicatat di rek.simpati; selain GET dicatat juga di rek.simpatiTulis (seharusnya tidak pernah ada). opts.simpatiGagal: jawab 503. */
      const q = r.request(); rek.simpati = rek.simpati || []; rek.simpatiTulis = rek.simpatiTulis || [];
      rek.simpati.push({ method: q.method(), url: decodeURIComponent(u), headers: q.headers() });
      if (q.method() !== 'GET') { rek.simpatiTulis.push({ method: q.method(), url: u }); return r.fulfill({ status: 403, contentType: 'application/json', body: '{"message":"uji: tulis ke Simpati dilarang"}' }); }
      if (opts.simpatiGagal) return r.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"Service Unavailable"}' });
      const dk = decodeURIComponent(u); const m = dk.match(/[?&]id=in\.\(([^)]*)\)/); const ids = m ? m[1].split(',') : [];
      const S = opts.simpati || {};
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ids.filter(id => S[id] !== undefined).map(id => ({ id, data: S[id] }))) });
    }
    if (u.includes('supabase.co') && u.includes('/rest/v1/')) {
      // opts.tunda: [{ pola, ms, putus }] jawaban data yang cocok ditahan dulu (putus: lalu sambungannya diputus) · opts.server503: pola → jawab 503 (server bermasalah)
      const dk = decodeURIComponent(u);
      if (opts.server503 && new RegExp(opts.server503).test(dk)) { rek.gagal503 = (rek.gagal503 || 0) + 1; return r.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"Service Unavailable"}' }); }
      const td = (opts.tunda || []).find(t => new RegExp(t.pola).test(dk));
      if (td) { rek.ditunda = (rek.ditunda || 0) + 1; await new Promise(res => setTimeout(res, td.ms)); if (td.putus) return r.abort('failed'); } // putus: sesudah ditahan, sambungan diputus
    }
    if (u.includes('supabase.co')) {
      const m = u.match(/[?&]id=eq\.([^&]+)/); const key = m ? decodeURIComponent(m[1]) : null;
      if (key) rek.baca.push(key);
      const obj = String(r.request().headers()['accept'] || '').includes('vnd.pgrst.object');
      const semua = { ...DATA, ...(opts.data || {}), ...simpanan };
      const val = key && semua[key];
      if (r.request().method() === 'POST' && u.includes('/rest/v1/app_data')) {
        let isi = null; try { isi = JSON.parse(r.request().postData() || 'null'); } catch (e) {}
        (Array.isArray(isi) ? isi : [isi]).forEach(x => { if (x && x.id) { rek.tulis.push({ id: x.id, data: x.data }); if (opts.simpan) simpanan[x.id] = x.data; } });
      }
      const rpcNama = (u.match(/\/rpc\/([a-z_]+)/) || [])[1];
      if (rpcNama && opts.rpc && typeof opts.rpc[rpcNama] === 'function') { /* fungsi lain di Supabase (mis. so_kirim_bukti) diganti fungsi uji */
        let a = {}; try { a = JSON.parse(r.request().postData() || '{}'); } catch (e) {}
        const h = await opts.rpc[rpcNama](a, semua);
        return r.fulfill({ status: h && h.status || 200, contentType: 'application/json', body: JSON.stringify(h && 'body' in h ? h.body : h) }); }
      if (u.includes('/rpc/share_cocok') || u.includes('/rpc/share_ids')) { /* fungsi link share: saring data contoh seperti fungsi SQL aslinya */
        let a = {}; try { a = JSON.parse(r.request().postData() || '{}'); } catch (e) {}
        const isi = Array.isArray(semua[a.koleksi]) ? semua[a.koleksi] : [];
        const hasil = u.includes('share_ids') ? isi.filter(e => (a.ids || []).includes(String(e.id))) : isi.filter(e => String(e[a.kolom]) === String(a.nilai));
        return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(hasil) }); }
      if (r.request().method() !== 'GET') return r.fulfill({ status: 201, contentType: 'application/json', body: '[]' });
      const pilihKolom = decodeURIComponent((u.match(/[?&]select=([^&]+)/) || [])[1] || '');
      if (val && /:data->/.test(pilihKolom)) { /* select=kolom:data->kolom (hanya kolom tertentu, mis. Pengaturan untuk link share) */
        const baris = {}; pilihKolom.split(',').forEach(x => { const m2 = x.match(/^(\w+):data->>?(\w+)$/); if (m2) baris[m2[1]] = val[m2[2]] === undefined ? null : val[m2[2]]; });
        return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(obj ? baris : [baris]) }); }
      if (obj) return val ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: key, data: val }) }) : r.fulfill({ status: 406, contentType: 'application/json', body: JSON.stringify({ code: 'PGRST116', message: 'no rows' }) });
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(val ? [{ id: key, data: val }] : []) });
    }
    return r.abort();
  });
  /* Panduan (sambutan/tawaran tur) dimatikan saat uji lain agar tidak menutupi layar; uji panduan memakai opts.panduan */
  if (!opts.panduan) await p.addInitScript(() => { try { localStorage.setItem('simpati_panduan_uji_mati', '1'); } catch (e) {} });
  if (opts.init) await p.addInitScript(opts.init);
  if (!opts.tamu) await p.addInitScript((u) => { const s = JSON.stringify({ user: u || { id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }, lastActiveAt: new Date().toISOString() }); try { localStorage.setItem('simpati_auth_session', s); sessionStorage.setItem('simpati_auth_session', s); } catch (e) { /* halaman galat browser (bingkai diblokir) tidak punya penyimpanan */ } }, opts.user || null);
  // opts.cpu: perlambat prosesor (mis. 6 = HP Android kelas menengah) untuk mengukur kecepatan
  if (opts.cpu) { const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: opts.cpu }); }
  await p.goto('http://app.local' + (opts.path || '/index.html') + (opts.hash || '')); await p.waitForTimeout(opts.tunggu || 4500);
  /* Detail SO dibagi tab (Pesanan · Bayar · Kirim · Link · Riwayat) di semua layar.
     Sebelum klik/isi elemen di tab lain, buka tabnya dulu (seperti admin menekan tab itu). */
  const bukaBarisSO = async (sel) => { if (typeof sel !== 'string') return; try { await p.evaluate((s) => {
      let e = null; try { e = document.querySelector(s); } catch (x) { return; }
      const w = e && e.closest('[data-so-bagian]'); if (!w || getComputedStyle(w).display !== 'none') return;
      const t = document.querySelector(`[data-so-tab="${w.getAttribute('data-so-bagian')}"]`); if (t && t.offsetParent) t.click(); }, sel); await p.waitForTimeout(60); } catch (x) {} };
  for (const fn of ['click', 'fill', 'check', 'uncheck', 'setInputFiles', 'selectOption', 'type']) {
    const asli = p[fn].bind(p); p[fn] = async (sel, ...rest) => { await bukaBarisSO(sel); return asli(sel, ...rest); };
  }
  return { b, p, errs, rek, storage };
};
/* Foto contoh untuk isian "📷 Foto bukti bayar" (wajib saat mencatat pembayaran) */
module.exports.fotoUji = { name: 'bukti-contoh.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') };
