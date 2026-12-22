// Uji: Pembayaran invoice — foto bukti WAJIB (semua cara bayar, termasuk Tunai & DP) + Cek Pembayaran oleh Super Admin.
// Kasir: pembayaran/DP baru bertanda ⏳ Menunggu cek; yang sudah disetujui terkunci; yang ditolak terlihat alasannya.
// Super Admin (akun `admin`): tab ✅ Cek Pembayaran → Setujui / Tolak (alasan wajib) / Setujui yang dipilih / 📄 Buka Invoice.
// Data contoh, tidak menyentuh database asli. Jalankan: node scripts/uji/uji-approval-bayar-invoice.cjs
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const os = require('os');

const pad = (n) => String(n).padStart(2, '0');
const d0 = new Date(); const HARI_INI = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
const t = (menitLalu) => new Date(Date.now() - menitLalu * 60e3).toISOString();
// Gambar kecil (PNG 1×1) sebagai "foto bukti" contoh
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const FOTO = 'data:image/png;base64,' + PNG;
const fotoFile = path.join(os.tmpdir(), 'uji-bukti-bayar.png'); fs.writeFileSync(fotoFile, Buffer.from(PNG, 'base64'));
const MENUNGGU = { status: 'menunggu' };
const SETUJU = { status: 'setuju', oleh: 'Admin', at: t(600) };
const inv = (id, customer, qty, harga, extra = {}) => ({ id, date: HARI_INI, dueDate: HARI_INI, customer, address: '', marketing: '', invoiceItems: [{ id: 'IT-' + id, productionType: 'Kaos', sizes: [{ id: 'S-' + id, size: 'All size', qty, pricePerPcs: harga }] }], invoiceDp: { date: HARI_INI, amount: 0, method: 'Transfer', note: '' }, payments: [], commissionType: 'Persen', commissionValue: 0, _syncUpdatedAt: t(900), ...extra });
const pay = (id, amount, method, extra = {}) => ({ id, date: HARI_INI, amount, method, note: '', proofImage: FOTO, dicatatOleh: 'Kasir Contoh', dicatatAt: t(30), ...extra });
const DATA = {
  invoices: [
    inv('INV-A', 'Toko Uji A', 100, 100000, { // total 10 jt
      invoiceDp: { date: HARI_INI, amount: 1000000, method: 'Transfer', note: '', proofImage: FOTO, dpId: 'DP-A1', dicatatOleh: 'Kasir Contoh', diinputAt: t(40), cek: MENUNGGU },
      payments: [pay('P-ok', 2000000, 'Transfer', { cek: SETUJU }), pay('P-wait1', 1000000, 'QRIS', { cek: MENUNGGU })] }),
    inv('INV-B', 'Toko Uji B', 50, 100000, { // total 5 jt, DP lama tanpa foto & tanpa cek
      invoiceDp: { date: HARI_INI, amount: 1000000, method: 'Transfer', note: '' },
      payments: [pay('P-wait2', 500000, 'Tunai', { cek: MENUNGGU }), pay('P-tolak', 700000, 'Transfer', { isDeleted: true, cek: { status: 'tolak', oleh: 'Admin', at: t(10), alasan: 'nominal di foto berbeda' } })] }),
    inv('INV-C', 'Toko Uji C', 30, 100000, { // total 3 jt, DP sudah disetujui
      invoiceDp: { date: HARI_INI, amount: 500000, method: 'Transfer', note: '', proofImage: FOTO, dpId: 'DP-C1', dicatatOleh: 'Kasir Contoh', cek: SETUJU },
      payments: [pay('P-wait3', 100000, 'Debit', { cek: MENUNGGU })] }),
    inv('INV-D', 'Toko Uji D', 20, 100000), // total 2 jt, belum ada pembayaran
  ],
  clients: [{ id: 'C1', name: 'Toko Uji A' }, { id: 'C2', name: 'Toko Uji B' }, { id: 'C3', name: 'Toko Uji C' }, { id: 'C4', name: 'Toko Uji D' }],
};
const DATA_SO = { invoices: [
  // Tagihan kiriman Sales Order: 1 pembayaran kasir (bayarId sama) dibagi ke K1 & K2
  inv('INV-S-K1', 'Toko Uji S', 10, 100000, { soId: 'SO-S', soNomor: 'SO-2612-0009', invGrup: 'INV-S', kirimanKe: 1,
      payments: [pay('P-s1', 600000, 'Transfer', { bayarId: 'SOB-S1', soId: 'SO-S', oleh: 'Kasir Contoh', cek: MENUNGGU })] }),
  inv('INV-S-K2', 'Toko Uji S', 10, 100000, { soId: 'SO-S', soNomor: 'SO-2612-0009', invGrup: 'INV-S', kirimanKe: 2,
      payments: [pay('P-s2', 400000, 'Transfer', { bayarId: 'SOB-S1', soId: 'SO-S', oleh: 'Kasir Contoh', cek: MENUNGGU })] }),
], clients: [{ id: 'C5', name: 'Toko Uji S' }] };
const KASIR = { id: 'u3', username: 'kasir1', name: 'Kasir Contoh', role: 'Kasir', menuAccess: ['dashboard', 'invoice'] };

const hasil = []; const cek = (nama, ok, info = '') => { hasil.push(!!ok); console.log((ok ? 'LULUS ' : 'GAGAL ') + nama + (ok ? '' : '  → ' + info)); };
const coba = async (nama, fn) => { try { await fn(); } catch (e) { cek(nama, false, String(e.message || e).split('\n')[0]); } };
// Data invoice di perangkat (cache IndexedDB 'simpati_data', cadangan localStorage) — ditunggu sebentar agar tulisan selesai
const invTersimpan = async (p, id) => { await p.waitForTimeout(250); return p.evaluate((id) => new Promise((res) => {
  const ambil = (txt) => { try { return (JSON.parse(txt || '[]') || []).find(x => x && x.id === id) || null; } catch (e) { return null; } };
  const lokal = () => res(ambil(localStorage.getItem('simpati_invoices_sync')));
  try { const rq = indexedDB.open('simpati_data', 1); rq.onerror = lokal; rq.onsuccess = () => { try { const g = rq.result.transaction('kv', 'readonly').objectStore('kv').get('simpati_invoices_sync'); g.onsuccess = () => (g.result != null ? res(ambil(g.result)) : lokal()); g.onerror = lokal; } catch (e) { lokal(); } }; } catch (e) { lokal(); }
}), id); };
const bukaInvoice = async (user) => {
  const r = await buka({ data: DATA, user, viewport: { width: 1280, height: 900 } });
  await r.p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Invoice').click());
  await r.p.waitForTimeout(1300);
  return r;
};
const ada = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).length, sel);
const baris = (p, id) => p.evaluate((id) => { const b = document.querySelector(`[data-inv-bayar-buka="${id}"]`) || [...document.querySelectorAll('.border-l-4')].find(x => x.innerText.includes(id)); const r = b && b.closest('.border-l-4'); return r ? r.innerText : ''; }, id);
const klikDiBaris = (p, cust, sel) => p.evaluate(({ cust, sel }) => { const r = [...document.querySelectorAll('.border-l-4')].find(x => x.innerText.includes(cust)); r.querySelector(sel).click(); }, { cust, sel });
const tutupModal = (p) => p.evaluate(() => { const m = [...document.querySelectorAll('.fixed')].find(e => /Pembayaran Invoice/.test(e.innerText) && e.getClientRects().length); const x = m && [...m.querySelectorAll('button')].find(b => b.innerText.trim() === '✕'); if (x) x.click(); });
const kirimFormEdit = (p) => p.evaluate(() => { const f = document.querySelector('[data-inv-dp-bagian]').closest('form'); f.requestSubmit(); });

(async () => {
  // ===================== KASIR =====================
  { const r = await bukaInvoice(KASIR); const p = r.p;
    await coba('Kasir', async () => {
      cek('Kasir: tidak ada tab Cek Pembayaran', await ada(p, '[data-inv-tab="cek_bayar"]') === 0);
      cek('Daftar: INV-A bertanda "⏳ 2 menunggu cek" (cicilan + DP)', await p.evaluate(() => { const e = [...document.querySelectorAll('[data-inv-menunggu-cek]')].find(x => x.closest('.border-l-4').innerText.includes('Toko Uji A')); return e ? e.getAttribute('data-inv-menunggu-cek') : ''; }) === '2');
      cek('Daftar: INV-B bertanda "❌ 1 ditolak"', /1 ditolak/.test(await p.evaluate(() => { const e = [...document.querySelectorAll('[data-inv-ditolak]')].find(x => x.closest('.border-l-4').innerText.includes('Toko Uji B')); return e ? e.innerText : ''; })));
      // Kasir melihat alasan penolakan
      await klikDiBaris(p, 'Toko Uji B', '[data-inv-ditolak]'); await p.waitForTimeout(400);
      const tolakTeks = await p.evaluate(() => [...document.querySelectorAll('[data-bayar-ditolak]')].map(e => e.innerText).join(' | '));
      cek('Kasir melihat pembayaran ditolak + alasannya', /nominal di foto berbeda/.test(tolakTeks) && /700\.000/.test(tolakTeks), tolakTeks);
      cek('Jendela bayar INV-B: DP lama tampil tanpa tanda cek (dianggap sudah disetujui)', await p.evaluate(() => { const e = document.querySelector('[data-bayar-dp]'); return !!e && !e.querySelector('[data-cek-status]'); }));
      await tutupModal(p); await p.waitForTimeout(300);
      // Pembayaran yang sudah disetujui terkunci untuk kasir
      await p.click('[data-inv-bayar-buka="INV-A"]'); await p.waitForTimeout(400);
      cek('Kasir: pembayaran yang sudah disetujui tidak bisa dihapus (tanpa ✕); yang menunggu masih bisa', await ada(p, '[data-bayar-hapus="P-ok"]') === 0 && await ada(p, '[data-bayar-hapus="P-wait1"]') === 1);
      cek('Jendela bayar INV-A: DP & cicilan QRIS bertanda ⏳ Menunggu cek', await p.evaluate(() => !!document.querySelector('[data-bayar-dp] [data-cek-status="menunggu"]')) && await ada(p, '[data-cek-status="menunggu"]') === 2);
      cek('Kasir: tidak ada tombol Setujui/Tolak di jendela bayar', await ada(p, '[data-bayar-setujui]') === 0);
      await tutupModal(p); await p.waitForTimeout(300);
      // Input pembayaran: foto wajib
      await p.click('[data-inv-bayar-buka="INV-D"]'); await p.waitForTimeout(400);
      await p.fill('input[type="number"][min="1"]', '300000');
      await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(500);
      cek('Tanpa foto: pembayaran ditolak dengan pesan "Foto bukti bayar wajib" & tidak tersimpan', /Foto bukti bayar wajib/.test(await p.evaluate(() => document.body.innerText)) && (((await invTersimpan(p, 'INV-D')) || {}).payments || []).length === 0);
      cek('Label: "Foto bukti bayar * wajib, tunai atau transfer"; kasir tidak punya pilihan "Simpan tanpa foto"', await p.evaluate(() => /Foto bukti bayar\s*\*\s*wajib, tunai atau transfer/.test(document.body.innerText)) && await ada(p, '[data-foto-bayar-tanpa]') === 0);
      await p.setInputFiles('[data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]');
      cek('Sesudah foto dipilih: foto tampil di form', await ada(p, '[data-foto-bayar-isi]') === 1);
      await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(900);
      let D = await invTersimpan(p, 'INV-D'); const pD = D && (D.payments || [])[0];
      cek('Pembayaran kasir tersimpan: ⏳ menunggu cek + nama kasir + jam input + foto', !!pD && pD.cek && pD.cek.status === 'menunggu' && pD.dicatatOleh === 'Kasir Contoh' && !!pD.dicatatAt && /^(data:image|img:)/.test(pD.proofImage || '') && pD.oleh === 'Kasir Contoh' && pD.amount === 300000, JSON.stringify(pD && { ...pD, proofImage: (pD.proofImage || '').slice(0, 20) }));
      cek('Pembayaran menunggu cek langsung mengurangi sisa tagihan (status Termin)', D && D.paymentStatus === 'Termin', D && D.paymentStatus);
      // DP: foto wajib (edit invoice)
      await klikDiBaris(p, 'Toko Uji D', 'button[title="Edit Invoice"]'); await p.waitForTimeout(600);
      await p.fill('[data-inv-dp-nominal]', '200000'); await p.waitForTimeout(200);
      cek('DP diisi tanpa foto: peringatan "invoice belum bisa disimpan"', await ada(p, '[data-inv-dp-foto-kurang]') === 1);
      await kirimFormEdit(p); await p.waitForTimeout(500);
      D = await invTersimpan(p, 'INV-D');
      cek('DP tanpa foto: invoice tidak tersimpan', D && Number((D.invoiceDp || {}).amount || 0) === 0, JSON.stringify(D && D.invoiceDp));
      await p.setInputFiles('[data-inv-dp-foto]', fotoFile); await p.waitForTimeout(600);
      await kirimFormEdit(p); await p.waitForTimeout(600);
      D = await invTersimpan(p, 'INV-D'); const dpD = (D && D.invoiceDp) || {};
      cek('DP dengan foto tersimpan: ⏳ menunggu cek + nama kasir + foto', dpD.amount === 200000 && dpD.cek && dpD.cek.status === 'menunggu' && dpD.dicatatOleh === 'Kasir Contoh' && /^data:image/.test(dpD.proofImage || '') && !('_fotoBaru' in dpD), JSON.stringify({ ...dpD, proofImage: String(dpD.proofImage || '').slice(0, 20) }));
      cek('Simpan form edit tidak menghapus/menimpa cicilan yang sudah ada', D && (D.payments || []).length === 1 && D.payments[0].cek.status === 'menunggu');
      // DP lama tanpa foto: edit tanpa mengubah DP tetap bisa disimpan
      await klikDiBaris(p, 'Toko Uji B', 'button[title="Edit Invoice"]'); await p.waitForTimeout(600);
      cek('DP lama tanpa foto: tidak ada peringatan wajib foto bila DP tidak diubah', await ada(p, '[data-inv-dp-foto-kurang]') === 0);
      await p.evaluate(() => { const i = [...document.querySelectorAll('input')].find(x => /Catatan invoice/.test(x.placeholder || '')); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'catatan baru'); i.dispatchEvent(new Event('input', { bubbles: true })); });
      await kirimFormEdit(p); await p.waitForTimeout(600);
      const B = await invTersimpan(p, 'INV-B');
      cek('DP lama tanpa foto: invoice tetap bisa disimpan, DP tidak masuk antrean cek', B && B.note === 'catatan baru' && Number(B.invoiceDp.amount) === 1000000 && !B.invoiceDp.cek, JSON.stringify(B && B.invoiceDp));
      cek('Pembayaran yang ditolak tetap tidak dihitung (INV-B: DP 1 jt + 500 rb)', B && B.paymentStatus === 'Termin' && (B.payments || []).find(x => x.id === 'P-tolak').isDeleted === true);
      // DP yang sudah disetujui terkunci
      await klikDiBaris(p, 'Toko Uji C', 'button[title="Edit Invoice"]'); await p.waitForTimeout(600);
      cek('DP yang sudah disetujui: terkunci untuk kasir (input nonaktif + keterangan 🔒)', await ada(p, '[data-inv-dp-terkunci]') === 1 && await p.evaluate(() => document.querySelector('[data-inv-dp-nominal]').disabled));
      // Foto DP dipindah ke baris gambar terpisah (tidak memberatkan data invoice)
      let pindah = false; for (let i = 0; i < 30 && !pindah; i++) { await p.waitForTimeout(1000); pindah = r.rek.tulis.some(w => String(w.id).startsWith('img:idp:INV-D:')); }
      await p.waitForTimeout(800);
      D = await invTersimpan(p, 'INV-D');
      cek('Foto DP dipindah ke baris gambar terpisah (img:idp:…) seperti bukti bayar lain', pindah && /^img:idp:INV-D:/.test(String((D.invoiceDp || {}).proofImage || '')), String((D && D.invoiceDp || {}).proofImage || '').slice(0, 40));
    });
    cek('Kasir: tanpa error halaman', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
    await r.b.close(); }

  // ===================== SUPER ADMIN =====================
  { const r = await bukaInvoice(null); const p = r.p;
    p.on('dialog', d => d.accept());
    await coba('Super Admin', async () => {
      cek('Super Admin: tab ✅ Cek Pembayaran dengan angka 4', await p.evaluate(() => { const e = document.querySelector('[data-inv-tab="cek_bayar"] [data-cek-jumlah]'); return e ? e.getAttribute('data-cek-jumlah') : ''; }) === '4');
      await p.click('[data-inv-tab="cek_bayar"]'); await p.waitForTimeout(400);
      const kartu = await p.evaluate(() => [...document.querySelectorAll('[data-cek-kartu]')].map(e => e.getAttribute('data-cek-kartu')));
      cek('Daftar menunggu: 4 kartu (DP INV-A, cicilan INV-A/B/C), pembayaran lama & yang disetujui tidak ikut', kartu.length === 4 && kartu.includes('INV-A|__dp') && kartu.includes('INV-A|P-wait1') && kartu.includes('INV-B|P-wait2') && kartu.includes('INV-C|P-wait3'), JSON.stringify(kartu));
      const isiA = await p.evaluate(() => document.querySelector('[data-cek-kartu="INV-A|P-wait1"]').innerText);
      cek('Kartu: nomor invoice, customer, nominal, cara bayar → akun, nama kasir, sisa tagihan', /INV-A/.test(isiA) && /Toko Uji A/.test(isiA) && /1\.000\.000/.test(isiA) && /QRIS → 🏦 Bank BCA/.test(isiA) && /Kasir Contoh/.test(isiA) && /Sisa tagihan/.test(isiA), isiA);
      cek('Kartu: foto bukti bisa diperbesar', await ada(p, '[data-cek-foto]') === 4);
      await p.click('[data-cek-foto="INV-B|P-wait2"]'); await p.waitForTimeout(300);
      cek('Klik foto → tampilan foto besar (penampil foto bisa di-zoom)', await ada(p, '[data-penampil]') === 1);
      await p.click('[data-penampil-tutup]'); await p.waitForTimeout(200);
      // Setujui satu
      await p.click('[data-cek-setujui="INV-C|P-wait3"]'); await p.waitForTimeout(500);
      let C = await invTersimpan(p, 'INV-C'); const p3 = (C.payments || []).find(x => x.id === 'P-wait3');
      cek('✅ Setujui: status disetujui + oleh Admin + waktu', p3 && p3.cek.status === 'setuju' && p3.cek.oleh === 'Admin' && !!p3.cek.at && !!p3._syncUpdatedAt, JSON.stringify(p3 && p3.cek));
      cek('Angka di tab turun menjadi 3', await p.evaluate(() => document.querySelector('[data-cek-jumlah]').getAttribute('data-cek-jumlah')) === '3');
      // Tolak DP: alasan wajib
      await p.click('[data-cek-tolak="INV-A|__dp"]'); await p.waitForTimeout(300);
      cek('❌ Tolak: dialog terbuka, tombol Tolak terkunci sebelum alasan diisi', await ada(p, '[data-tolak-dialog]') === 1 && await p.evaluate(() => document.querySelector('[data-tolak-kirim]').disabled));
      await p.fill('[data-tolak-alasan]', 'foto tidak jelas'); await p.click('[data-tolak-kirim]'); await p.waitForTimeout(500);
      const A = await invTersimpan(p, 'INV-A');
      cek('DP ditolak: DP batal (Rp 0) & tersimpan di riwayat ditolak dengan alasan', A && Number(A.invoiceDp.amount) === 0 && (A.dpDitolak || []).length === 1 && A.dpDitolak[0].cek.alasan === 'foto tidak jelas' && A.dpDitolak[0].amount === 1000000 && A.dpDitolak[0].id === 'DP-A1', JSON.stringify(A && { dp: A.invoiceDp, x: (A.dpDitolak || []).map(d => ({ ...d, proofImage: '' })) }));
      cek('DP ditolak: sisa tagihan kembali (dibayar 3 jt dari 10 jt → Termin)', A && A.paymentStatus === 'Termin');
      // Buka Invoice dari kartu
      await p.click('[data-cek-buka-invoice="INV-B"]'); await p.waitForTimeout(400);
      cek('📄 Buka Invoice: jendela Pembayaran Invoice INV-B terbuka', await p.evaluate(() => [...document.querySelectorAll('.fixed')].some(e => /Pembayaran Invoice/.test(e.innerText) && /INV-B/.test(e.innerText) && e.getClientRects().length)));
      cek('Super Admin bisa setujui/tolak langsung dari jendela bayar', await ada(p, '[data-bayar-setujui="P-wait2"]') === 1 && await ada(p, '[data-bayar-tolak="P-wait2"]') === 1);
      await p.click('[data-bayar-rincian]'); await p.waitForTimeout(300);
      cek('Tombol 👁 Rincian di jendela bayar membuka rincian invoice', await p.evaluate(() => [...document.querySelectorAll('.fixed')].some(e => e.className.includes('z-[150]') && e.getClientRects().length)));
      await p.keyboard.press('Escape'); await p.evaluate(() => { const f = [...document.querySelectorAll('.fixed')].find(e => e.className.includes('z-[150]') && e.getClientRects().length); if (f) { const x = [...f.querySelectorAll('button')].find(b => /✕|Tutup/.test(b.innerText.trim())); if (x) x.click(); } }); await p.waitForTimeout(300);
      await tutupModal(p); await p.waitForTimeout(300);
      cek('Tutup jendela → kembali ke daftar Cek Pembayaran', await ada(p, '[data-cek-bayar-halaman]') === 1 && await p.evaluate(() => ![...document.querySelectorAll('.fixed')].some(e => /Pembayaran Invoice/.test(e.innerText) && e.getClientRects().length)));
      // Setujui yang dipilih
      await p.click('[data-cek-pilih-semua]'); await p.waitForTimeout(200);
      cek('Pilih semua → tombol "Setujui yang dipilih (2)"', /\(2\)/.test(await p.evaluate(() => document.querySelector('[data-cek-setujui-pilihan]').innerText)));
      await p.click('[data-cek-setujui-pilihan]'); await p.waitForTimeout(600);
      const A2 = await invTersimpan(p, 'INV-A'), B2 = await invTersimpan(p, 'INV-B');
      cek('Setujui yang dipilih: kedua pembayaran disetujui, daftar menunggu kosong', A2.payments.find(x => x.id === 'P-wait1').cek.status === 'setuju' && B2.payments.find(x => x.id === 'P-wait2').cek.status === 'setuju' && await ada(p, '[data-cek-kosong]') === 1 && await ada(p, '[data-cek-jumlah]') === 0);
      await p.click('[data-cek-filter="tolak"]'); await p.waitForTimeout(300);
      const tolak = await p.evaluate(() => [...document.querySelectorAll('[data-cek-kartu]')].map(e => e.innerText).join(' | '));
      cek('Filter ❌ Ditolak: DP INV-A (foto tidak jelas) & cicilan INV-B (nominal di foto berbeda)', /foto tidak jelas/.test(tolak) && /nominal di foto berbeda/.test(tolak), tolak);
      await p.click('[data-cek-filter="setuju"]'); await p.waitForTimeout(300);
      cek('Filter ✅ Disetujui: menampilkan yang sudah disetujui', await ada(p, '[data-cek-kartu]') >= 4);
      // Super Admin input pembayaran sendiri → langsung disetujui; boleh hapus yang disetujui
      await p.click('[data-inv-tab="cek_bayar"]');
      await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Daftar Invoice').click()); await p.waitForTimeout(500);
      await p.click('[data-inv-bayar-buka="INV-D"]'); await p.waitForTimeout(300);
      await p.fill('input[type="number"][min="1"]', '250000'); await p.setInputFiles('[data-foto-bayar-file]', buka.fotoUji); await p.waitForSelector('[data-foto-bayar-isi]');
      await p.click('[data-inv-bayar-simpan]'); await p.waitForTimeout(900);
      const D = await invTersimpan(p, 'INV-D'); const pd = (D.payments || [])[0];
      cek('Input Super Admin sendiri langsung ✅ disetujui (tidak masuk antrean)', pd && pd.cek && pd.cek.status === 'setuju' && pd.cek.otomatis === true && await ada(p, '[data-cek-jumlah]') === 0, JSON.stringify(pd && pd.cek));
      await p.click('[data-inv-bayar-buka="INV-A"]'); await p.waitForTimeout(300);
      cek('Super Admin tetap bisa menghapus pembayaran yang sudah disetujui', await ada(p, '[data-bayar-hapus="P-ok"]') === 1);
    });
    cek('Super Admin: tanpa error halaman', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
    await r.b.close(); }

  // ===================== PEMBAYARAN SALES ORDER (dari menu Invoice) =====================
  { const r = await buka({ data: DATA_SO, viewport: { width: 1280, height: 900 } }); const p = r.p;
    await p.evaluate(() => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim() === 'Invoice').click()); await p.waitForTimeout(1300);
    await coba('Pembayaran SO', async () => {
      await p.click('[data-inv-tab="cek_bayar"]'); await p.waitForTimeout(400);
      cek('SO: bagian K1 & K2 dari 1 pembayaran kasir masuk Cek Pembayaran', await ada(p, '[data-cek-kartu]') === 2);
      cek('SO: tidak ada tombol Tolak (agar SO & saldo tetap cocok) — diganti petunjuk "hapus di Sales Order › tab Bayar"', await ada(p, '[data-cek-tolak]') === 0 && await ada(p, '[data-cek-tolak-so]') === 2 && /SO-2612-0009/.test(await p.evaluate(() => document.querySelector('[data-cek-tolak-so]').innerText)));
      await p.click('[data-cek-setujui="INV-S-K1|P-s1"]'); await p.waitForTimeout(600);
      const k1 = await invTersimpan(p, 'INV-S-K1'); const k2 = await invTersimpan(p, 'INV-S-K2');
      cek('SO: setujui K1 → K2 (bayarId sama) ikut disetujui', k1 && k2 && k1.payments[0].cek.status === 'setuju' && k2.payments[0].cek.status === 'setuju', JSON.stringify([k1 && k1.payments[0].cek, k2 && k2.payments[0].cek]));
      cek('SO: antrean Cek Pembayaran kosong', await ada(p, '[data-cek-jumlah]') === 0);
    });
    cek('Pembayaran SO: tanpa error halaman', r.errs.length === 0, JSON.stringify(r.errs.slice(0, 3)));
    await r.b.close(); }

  const lulus = hasil.filter(Boolean).length;
  console.log(`\n${lulus === hasil.length ? 'SEMUA LULUS' : 'ADA YANG GAGAL'}: ${lulus}/${hasil.length}`);
  process.exit(lulus === hasil.length ? 0 : 1);
})();
