// Menjalankan aplikasi ASLI (index.html) dengan data contoh, tanpa menyentuh database asli.
// Semua permintaan ke Supabase dijawab data contoh di bawah; host lain diblokir.
const { chromium } = require('playwright');
const path = require('path');
// Lokasi pustaka (react, react-dom, supabase-js) & index.html bisa diganti lewat UJI_LIBS / UJI_APP
const L = (process.env.UJI_LIBS || path.join(__dirname, '.libs', 'node_modules')) + '/';
const APP = process.env.UJI_APP || path.join(__dirname, '..', '..', 'index.html');
const libs = { 'react.production.min.js': L+'react/umd/react.production.min.js', 'react-dom.production.min.js': L+'react-dom/umd/react-dom.production.min.js', 'supabase.js': L+'@supabase/supabase-js/dist/umd/supabase.js' };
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
  await p.route('**/*', async r => {
    const u = r.request().url();
    if (u.startsWith('http://app.local/')) return r.fulfill({ path: APP, contentType: 'text/html' });
    if (u.includes('cdn.jsdelivr.net')) { const k = Object.keys(libs).find(k => u.endsWith(k)); if (k) return r.fulfill({ path: libs[k], contentType: 'application/javascript' }); }
    if (u.includes('supabase.co')) {
      const m = u.match(/[?&]id=eq\.([^&]+)/); const key = m ? decodeURIComponent(m[1]) : null;
      const obj = String(r.request().headers()['accept'] || '').includes('vnd.pgrst.object');
      const val = key && ({ ...DATA, ...(opts.data || {}) })[key];
      const semua = { ...DATA, ...(opts.data || {}) };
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
  if (!opts.tamu) await p.addInitScript((u) => { const s = JSON.stringify({ user: u || { id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }, lastActiveAt: new Date().toISOString() }); localStorage.setItem('simpati_auth_session', s); sessionStorage.setItem('simpati_auth_session', s); }, opts.user || null);
  await p.goto('http://app.local/index.html' + (opts.hash || '')); await p.waitForTimeout(4500);
  /* Detail SO dibagi tab (Pesanan · Bayar · Kirim · Link · Riwayat) di semua layar.
     Sebelum klik/isi elemen di tab lain, buka tabnya dulu (seperti admin menekan tab itu). */
  const bukaBarisSO = async (sel) => { if (typeof sel !== 'string') return; try { await p.evaluate((s) => {
      let e = null; try { e = document.querySelector(s); } catch (x) { return; }
      const w = e && e.closest('[data-so-bagian]'); if (!w || getComputedStyle(w).display !== 'none') return;
      const t = document.querySelector(`[data-so-tab="${w.getAttribute('data-so-bagian')}"]`); if (t && t.offsetParent) t.click(); }, sel); await p.waitForTimeout(60); } catch (x) {} };
  for (const fn of ['click', 'fill', 'check', 'uncheck', 'setInputFiles', 'selectOption', 'type']) {
    const asli = p[fn].bind(p); p[fn] = async (sel, ...rest) => { await bukaBarisSO(sel); return asli(sel, ...rest); };
  }
  return { b, p, errs };
};
/* Foto contoh untuk isian "📷 Foto bukti bayar" (wajib saat mencatat pembayaran) */
module.exports.fotoUji = { name: 'bukti-contoh.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') };
