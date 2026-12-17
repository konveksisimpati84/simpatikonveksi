// Preview: "💬 Tanya" di Pusat Panduan — pengguna mengetik pertanyaan, aplikasi menjelaskan alur (+ tombol "Tunjukkan caranya").
// Pilihan A: daftar tanya-jawab bawaan (tanpa internet/biaya). Pilihan B: tambahan AI (Gemini) untuk pertanyaan bebas.
// Layar asli aplikasi v2026.12.15-10 + bagian BARU yang disuntikkan. Data contoh. Belum dikerjakan.
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = path.join(__dirname, 'hasil', 'preview-tanya-panduan'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString();
const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const sj = (n, pcs) => ({ id: `SJ-${YYMM}-0001-${n}`, date: HARI, client: 'SMA Contoh', items: [{ orderId: 'ORD-x', type: 'Kaos', details: `M: ${pcs}`, total: pcs }], total: pcs, soId: 'SO-p1', soNomor: `SO-${YYMM}-0001`, kirimanKe: n, soKirim: [{ itemId: 'K', tipe: 'satuan', jenis: 'Kaos', orderIds: ['ORD-x'], sizes: { M: pcs } }], nilai: pcs * 100000, _syncUpdatedAt: iso });
const DATA = { accounts: [{ id: 'u1', username: 'admin', name: 'Admin', role: 'Admin' }],
  salesOrders: [{ id: 'SO-p1', nomor: `SO-${YYMM}-0001`, tanggal: HARI, deadline: '2027-01-20', pemesan: 'Pak Contoh', instansi: 'SMA Contoh', marketing: 'Rina', status: 'sebagian', disetujuiAt: iso, riwayat: [], _syncUpdatedAt: iso,
    items: [{ id: 'K', tipe: 'satuan', jenis: 'Kaos', sizes: [{ id: 'm', size: 'M', qty: 10, harga: 100000 }] }], kirimRekap: [{ sjId: `SJ-${YYMM}-0001-1`, ke: 1, date: HARI, pcs: 4, nilai: 400000 }, { sjId: `SJ-${YYMM}-0001-2`, ke: 2, date: HARI, pcs: 3, nilai: 300000 }] }],
  riwayatPengiriman: [sj(1, 4), sj(2, 3)], _timestamps: { salesOrders: iso, riwayatPengiriman: iso } };
const BARU = 'outline:2.5px dashed #3b82f6;outline-offset:2px;';

const ALAT = () => {
  const F = 'font-family:Inter,system-ui,sans-serif;';
  window.__bersih = () => document.querySelectorAll('[data-pv]').forEach(e => e.remove());
  window.__tombol = (hp) => {
    const ref0 = [...document.querySelectorAll('button')].find(b => b.offsetParent && (/Refresh/.test(b.title || '') || /^Refresh$/.test(b.innerText.trim())));
    let ref = ref0; while (ref.parentElement && !(getComputedStyle(ref.parentElement).display.includes('flex') && getComputedStyle(ref.parentElement).flexDirection === 'row')) ref = ref.parentElement;
    const t = document.createElement('span'); t.dataset.pv = 1; t.dataset.pvTombol = 1;
    t.style.cssText = F + `display:inline-flex;align-items:center;gap:5px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:10px;padding:${hp ? '5px 8px' : '7px 12px'};font-weight:800;font-size:${hp ? 12 : 13}px;margin-right:8px;${BARU_}`;
    t.innerHTML = hp ? '❓' : '❓ Panduan'; ref.parentElement.insertBefore(t, ref); return t;
  };
  const tab = (aktif) => `<div style="display:flex;gap:6px;background:#f1f5f9;border-radius:11px;padding:4px;margin-top:10px">${['💬 Tanya', '🧭 Tur'].map(t => `<span style="flex:1;text-align:center;padding:7px;border-radius:8px;font-weight:800;font-size:13px;${t.includes(aktif) ? 'background:#fff;color:#1d4ed8;box-shadow:0 1px 2px rgba(0,0,0,.1)' : 'color:#64748b'}">${t}</span>`).join('')}</div>`;
  const kotakTanya = (isi, fokus) => `<div style="display:flex;align-items:center;gap:8px;border:2px solid ${fokus ? '#3b82f6' : '#cbd5e1'};border-radius:12px;padding:9px 12px;margin-top:10px;background:#fff"><span>🔎</span><span style="flex:1;font-size:14px;color:${isi ? '#0f172a' : '#94a3b8'}">${isi || 'Ketik pertanyaan, mis. "cara menagih kiriman"'}</span>${isi ? '<span style="color:#94a3b8">✕</span>' : ''}</div>`;
  const panel = (anchor, hp, html) => {
    const p = document.createElement('div'); p.dataset.pv = 1;
    if (hp) p.style.cssText = F + `position:fixed;left:0;right:0;bottom:0;max-height:86vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.35);z-index:99999;padding:14px 16px 18px;${BARU_}`;
    else { const r = anchor.getBoundingClientRect(); p.style.cssText = F + `position:fixed;top:${r.bottom + 10}px;right:${Math.max(12, innerWidth - r.right - 60)}px;width:420px;max-height:${innerHeight - r.bottom - 24}px;overflow:auto;background:#fff;border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,.28);z-index:99999;padding:14px 16px 16px;${BARU_}`; }
    if (hp) { const g = document.createElement('div'); g.dataset.pv = 1; g.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99998'; document.body.appendChild(g); }
    p.innerHTML = (hp ? '<div style="width:42px;height:5px;border-radius:9px;background:#cbd5e1;margin:0 auto 10px"></div>' : '') + html; document.body.appendChild(p);
  };
  const kepala = `<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;font-size:16px">❓ Panduan</div><span style="color:#94a3b8;font-size:18px">✕</span></div>`;
  const q = (t, sub, aktif) => `<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:10px;${aktif ? 'background:#eff6ff;border:1px solid #bfdbfe' : 'border:1px solid #f1f5f9'};margin-top:6px"><span style="font-size:16px">💬</span><div style="flex:1"><div style="font-weight:700;font-size:14px;color:#0f172a">${t}</div>${sub ? `<div style="font-size:12px;color:#64748b">${sub}</div>` : ''}</div><span style="color:#94a3b8">›</span></div>`;
  window.__daftar = (anchor, hp, menu) => panel(anchor, hp, kepala + tab('Tanya') + kotakTanya('', false) +
    `<div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.04em;margin-top:14px">${menu === 'Dashboard' ? 'PALING SERING DITANYAKAN' : 'PERTANYAAN DI MENU ' + menu.toUpperCase()}</div>` +
    q('Bagaimana menagih barang yang sudah dikirim?', 'Siap Ditagih → Tagihkan') + q('Kenapa 1 SO punya INV-…-K1 dan -K2?', 'Catatan per kiriman, pelanggan tetap 1 nomor') +
    q('Customer bayar lebih dari tagihan, masuk ke mana?', 'Jadi uang muka kiriman berikutnya') + q('Cara mencetak invoice gabungan 1 SO', '') +
    `<div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.04em;margin-top:14px">ALUR LENGKAP</div>` +
    `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;font-size:12.5px;font-weight:700">${['📄 SO', '✅ Approval', '💰 DP', '🏭 Input Order', '✂️ Produksi', '🚚 Kirim', '🧾 Tagih', '💵 Lunas'].map((x, i, a) => `<span style="background:#f1f5f9;border-radius:8px;padding:5px 8px">${x}</span>${i < a.length - 1 ? '<span style="color:#94a3b8;align-self:center">→</span>' : ''}`).join('')}</div>` +
    `<div style="font-size:12px;color:#64748b;margin-top:6px">Ketuk salah satu tahap untuk penjelasannya.</div>`);
  window.__cari = (anchor, hp) => panel(anchor, hp, kepala + tab('Tanya') + kotakTanya('tagih kiriman', true) +
    `<div style="font-size:12px;font-weight:800;color:#64748b;letter-spacing:.04em;margin-top:14px">3 JAWABAN COCOK</div>` +
    q('Bagaimana menagih barang yang sudah dikirim?', 'Invoice · Siap Ditagih', true) + q('Kiriman sudah ditagih tapi mau dibatalkan', 'Invoice · hapus tagihan terakhir') + q('Customer mau bayar tagihan kiriman lewat link', 'Sales Order · link customer'));
  window.__jawab = (anchor, hp) => panel(anchor, hp, kepala +
    `<div style="font-size:13px;color:#2563eb;font-weight:700;margin-top:6px">‹ Kembali ke pertanyaan</div>
     <div style="font-weight:900;font-size:17px;margin-top:8px;color:#0f172a">Bagaimana menagih barang yang sudah dikirim?</div>
     <div style="font-size:14px;color:#334155;line-height:1.55;margin-top:6px">Setiap barang dari Sales Order dikirim, kirimannya otomatis menunggu ditagih. Anda tinggal menagihkan:</div>
     <div style="font-size:14px;color:#0f172a;line-height:1.5;margin-top:6px"><div style="display:flex;gap:8px;margin-top:5px"><b style="flex:none;width:22px;height:22px;border-radius:99px;background:#dbeafe;color:#1d4ed8;font-size:12px;display:flex;align-items:center;justify-content:center">1</b><span>Buka menu <b>Invoice</b>.</span></div><div style="display:flex;gap:8px;margin-top:5px"><b style="flex:none;width:22px;height:22px;border-radius:99px;background:#dbeafe;color:#1d4ed8;font-size:12px;display:flex;align-items:center;justify-content:center">2</b><span>Pilih tab <b>📦 Siap Ditagih</b>.</span></div><div style="display:flex;gap:8px;margin-top:5px"><b style="flex:none;width:22px;height:22px;border-radius:99px;background:#dbeafe;color:#1d4ed8;font-size:12px;display:flex;align-items:center;justify-content:center">3</b><span>Tekan <b>🧾 Tagihkan</b> pada kiriman paling atas (harus berurutan).</span></div><div style="display:flex;gap:8px;margin-top:5px"><b style="flex:none;width:22px;height:22px;border-radius:99px;background:#dbeafe;color:#1d4ed8;font-size:12px;display:flex;align-items:center;justify-content:center">4</b><span>Tekan 🖨 untuk mencetak / kirim ke customer — nomornya tetap 1 INV untuk 1 SO.</span></div></div>
     <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:8px 10px;font-size:13px;margin-top:10px">💡 Uang DP yang sudah masuk otomatis memotong tagihan.</div>
     <div style="display:flex;gap:8px;margin-top:12px"><span style="flex:1.3;text-align:center;background:#2563eb;color:#fff;border-radius:11px;padding:10px;font-weight:800;font-size:14px">▶ Tunjukkan caranya</span><span style="flex:1;text-align:center;border:1px solid #cbd5e1;border-radius:11px;padding:10px;font-weight:700;font-size:14px;color:#334155">Buka menu Invoice</span></div>
     <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;font-size:13px;color:#64748b"><span>Jawaban ini membantu?</span><span style="display:flex;gap:6px"><span style="border:1px solid #e2e8f0;border-radius:8px;padding:4px 10px">👍</span><span style="border:1px solid #e2e8f0;border-radius:8px;padding:4px 10px">👎</span></span></div>
     <div style="font-size:12px;color:#64748b;margin-top:10px">Terkait: <span style="color:#2563eb">Kiriman ke-2 tidak bisa ditagih duluan</span> · <span style="color:#2563eb">Bayar tagihan dari SO atau invoice?</span></div>`);
  window.__ai = (anchor, hp) => panel(anchor, hp, kepala + tab('Tanya') + kotakTanya('kenapa tagihan sekarang lebih kecil dari total SO?', true) +
    `<div style="font-size:12.5px;color:#64748b;margin-top:10px">Tidak ada jawaban yang pas di daftar.</div>
     <div style="border:1.5px solid #c7d2fe;background:linear-gradient(135deg,#eef2ff,#f5f3ff);border-radius:14px;padding:12px 14px;margin-top:8px">
      <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:13px;color:#4338ca">✨ Jawaban AI</b><span style="font-size:11px;color:#6366f1;background:#fff;border-radius:6px;padding:1px 6px">bisa keliru</span></div>
      <div style="font-size:14px;color:#1e293b;line-height:1.55;margin-top:6px">Karena <b>tagihan sekarang hanya menghitung barang yang sudah dikirim</b>. Total SO Rp 1.000.000 adalah seluruh pesanan, tetapi yang sudah dikirim baru Rp 700.000. Tagihan sekarang = sudah dikirim − sudah dibayar. Sisa barang akan ditagih saat dikirim.</div>
      <div style="font-size:12.5px;margin-top:8px">Sumber: <span style="color:#2563eb;font-weight:700">Panduan · 5 angka di detail SO</span></div></div>
     <div style="display:flex;gap:8px;margin-top:10px"><span style="flex:1;text-align:center;background:#2563eb;color:#fff;border-radius:11px;padding:9px;font-weight:800;font-size:13.5px">▶ Tunjukkan di layar</span><span style="flex:1;text-align:center;border:1px solid #cbd5e1;border-radius:11px;padding:9px;font-weight:700;font-size:13.5px;color:#334155">Tanya Admin (WA)</span></div>
     <div style="font-size:11.5px;color:#94a3b8;margin-top:8px">Yang dikirim ke AI hanya pertanyaan + teks panduan. Data pesanan, harga & nama pelanggan tidak dikirim.</div>`);
  window.__spot = (el, judul, isi) => {
    const r = el.getBoundingClientRect(); const h = document.createElement('div'); h.dataset.pv = 1;
    h.style.cssText = `position:fixed;left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px;border-radius:12px;box-shadow:0 0 0 9999px rgba(15,23,42,.62),0 0 0 3px #60a5fa;z-index:99998;pointer-events:none`;
    document.body.appendChild(h); const b = document.createElement('div'); b.dataset.pv = 1;
    b.style.cssText = F + `position:fixed;left:${Math.max(12, r.left)}px;top:${r.bottom + 18}px;width:360px;background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 18px 40px rgba(0,0,0,.35);z-index:99999;${BARU_}`;
    b.innerHTML = `<div style="font-size:11px;font-weight:800;color:#2563eb">DARI PERTANYAAN ANDA · LANGKAH 2 DARI 4</div><div style="font-size:17px;font-weight:900;margin:4px 0">${judul}</div><div style="font-size:14px;color:#334155;line-height:1.5">${isi}</div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px"><span style="font-size:13px;border:1px solid #cbd5e1;border-radius:9px;padding:6px 10px;font-weight:700">← Kembali</span><span style="font-size:13px;background:#2563eb;color:#fff;border-radius:9px;padding:7px 12px;font-weight:800">Lanjut →</span></div>`;
    document.body.appendChild(b);
  };
};
const pasang = (p) => p.evaluate(`window.BARU_=${JSON.stringify(BARU)};(${ALAT.toString()})()`);
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 84 });
const klikMenu = (p, nama) => p.evaluate((n) => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(n)).click(), nama);

(async () => {
  { const { b, p, errs } = await buka({ viewport: { width: 1366, height: 820 }, dpr: 2, data: DATA });
    await klikMenu(p, 'Invoice'); await p.waitForTimeout(1200); await pasang(p);
    await p.evaluate(() => { const t = __tombol(false); __daftar(t, false, 'Invoice'); }); await foto(p, 'pc-1-daftar');
    await p.evaluate(() => { __bersih(); const t = __tombol(false); __cari(t, false); }); await foto(p, 'pc-2-cari');
    await p.evaluate(() => { __bersih(); const t = __tombol(false); __jawab(t, false); }); await foto(p, 'pc-3-jawab');
    await p.evaluate(() => { __bersih(); __tombol(false); __spot(document.querySelector('[data-inv-tab="siap_tagih"]'), '📦 Tab Siap Ditagih', 'Ini tempat kiriman yang belum ditagih. Tekan tab ini, lalu <b>🧾 Tagihkan</b>.'); }); await foto(p, 'pc-4-tunjukkan');
    await p.evaluate(() => { __bersih(); const t = __tombol(false); __ai(t, false); }); await foto(p, 'pc-5-ai');
    if (errs.length) console.log('errs pc', errs); await b.close(); }
  { const { b, p, errs } = await buka({ mobile: true, viewport: { width: 390, height: 844 }, data: DATA }); await pasang(p);
    await p.evaluate(() => { const t = __tombol(true); __daftar(t, true, 'Dashboard'); }); await foto(p, 'hp-1-daftar');
    await p.evaluate(() => { __bersih(); const t = __tombol(true); __jawab(t, true); }); await foto(p, 'hp-2-jawab');
    if (errs.length) console.log('errs hp', errs); await b.close(); }

  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: Tanya Panduan</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:18px;margin:0 0 10px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block}.ket{background:#eff6ff;border-left:4px solid #3b82f6;padding:9px 13px;border-radius:8px;font-size:14px;margin-bottom:10px}.saran{background:#f0fdf4;border:2px solid #16a34a;border-radius:12px;padding:12px 16px}.dua{display:grid;grid-template-columns:1fr 1fr;gap:16px}.hp{display:grid;grid-template-columns:1fr 1fr;gap:16px}.hp img{max-width:330px;margin:auto}b.j{display:block;font-size:14px;margin-bottom:6px}table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 10px;text-align:left;vertical-align:top}table.m th{background:#f8fafc}@media(max-width:860px){.dua,.hp{grid-template-columns:1fr}}</style></head><body><div class="w">
<h1>💬 Tanya Panduan — aplikasi menjelaskan alur</h1><div class="t">Tampilan asli aplikasi v2026.12.15-10 + usulan · data contoh · garis biru putus-putus = BARU · belum dikerjakan · bisa jadi bagian Paket 2</div>
<div class="k saran"><b>Jawaban: bisa.</b> Di tombol <b>❓ Panduan</b> ditambah tab <b>💬 Tanya</b>. Pengguna mengetik pertanyaan dengan bahasa sehari-hari, aplikasi menampilkan jawaban langkah demi langkah, lalu tombol <b>▶ Tunjukkan caranya</b> langsung menyorot tombol yang dimaksud di layar.
<ul style="margin:8px 0 0;padding-left:20px"><li><b>Pilihan A — Tanya-jawab bawaan</b> (saran): ± 60–80 pertanyaan yang sering ditanyakan, saya tulis dari alur aplikasi. Tanpa internet tambahan, gratis, jawaban pasti benar.</li>
<li><b>Pilihan B — ditambah AI</b> (opsional): bila pertanyaan tidak ada di daftar, AI (Gemini, sama dengan AI Insight di Dashboard) menjawab berdasarkan teks panduan.</li></ul></div>
<div class="k"><h2>1. Buka ❓ Panduan → tab 💬 Tanya</h2><div class="ket">Pertanyaan yang tampil pertama mengikuti <b>menu yang sedang dibuka</b> (di sini: Invoice). Ada juga peta alur lengkap SO → Lunas.</div>${img('pc-1-daftar')}</div>
<div class="k"><h2>2. Ketik pertanyaan → jawaban</h2><div class="dua"><div><b class="j">Ketik "tagih kiriman" → jawaban yang cocok</b>${img('pc-2-cari')}</div><div><b class="j">Jawaban langkah demi langkah</b>${img('pc-3-jawab')}</div></div></div>
<div class="k"><h2>3. ▶ Tunjukkan caranya</h2><div class="ket">Tombol di layar langsung disorot, sama seperti tur. Pengguna tidak perlu mencari sendiri.</div>${img('pc-4-tunjukkan')}</div>
<div class="k"><h2>4. Pilihan B: pertanyaan bebas dijawab AI</h2>${img('pc-5-ai')}</div>
<div class="k"><h2>5. Di HP</h2><div class="hp"><div><b class="j">Daftar pertanyaan</b>${img('hp-1-daftar')}</div><div><b class="j">Jawaban</b>${img('hp-2-jawab')}</div></div></div>
<div class="k"><h2>Perbandingan (jujur)</h2><table class="m"><tr><th></th><th>A. Tanya-jawab bawaan</th><th>B. + AI</th></tr>
<tr><td>Jawaban</td><td>Pasti benar (ditulis dari alur aplikasi)</td><td>Bisa menjawab pertanyaan apa saja, tapi <b>kadang keliru</b> → diberi label "bisa keliru"</td></tr>
<tr><td>Pertanyaan di luar daftar</td><td>Muncul "belum ada jawaban" + tombol Tanya Admin (WA); pertanyaan itu dicatat di perangkat untuk saya tambahkan</td><td>Dijawab AI</td></tr>
<tr><td>Biaya Supabase</td><td>Tidak naik</td><td>Tidak naik (AI langsung ke Google)</td></tr>
<tr><td>Biaya lain</td><td>Tidak ada</td><td>Pakai kunci Gemini (gratis dengan batas harian; lewat batas bisa berbayar)</td></tr>
<tr><td>Kecepatan aplikasi</td><td>Tidak berubah (teks panduan dimuat saat ❓ dibuka)</td><td>Jawaban AI ± 2–5 detik</td></tr>
<tr><td>Internet</td><td>Tidak perlu tambahan</td><td>Perlu</td></tr>
<tr><td>Data pribadi</td><td>Tidak keluar dari aplikasi</td><td>Hanya pertanyaan + teks panduan yang dikirim; data pesanan, harga & nama pelanggan tidak dikirim</td></tr>
<tr><td>Bila tampilan berubah</td><td colspan="2">Teks jawaban ikut saya perbarui setiap ada fitur baru (bagian dari laporan tiap fitur)</td></tr></table>
<div style="margin-top:8px;font-size:14px"><b>Saran saya:</b> kerjakan <b>Pilihan A</b> bersama tur (Paket 2) — jawaban pasti benar & tanpa biaya. Pilihan B bisa ditambah nanti bila ternyata banyak pertanyaan yang tidak ada di daftar.</div></div>
</div></body></html>`;
  fs.writeFileSync(path.join(__dirname, '..', '..', 'docs', 'preview-tanya-panduan.html'), html);
  console.log('selesai', OUT);
})();
