// Preview [UMSA] (22 Des): Data Master › "📥 Salin dari Simpati" (khusus Super Admin) — ambil Karyawan, Marketing,
// Klien & Instansi, Database Bahan dari Simpati (hanya DIBACA) lalu disimpan sebagai data UMSA sendiri.
// Aplikasi UMSA asli (index.html) + data contoh; bagian baru ditempel (garis merah putus-putus). Aplikasi tidak diubah.
// Hasil: scripts/uji/hasil/preview-salin-dari-simpati/ + docs/preview-salin-dari-simpati.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'preview-salin-dari-simpati'); fs.mkdirSync(OUT, { recursive: true });
const MERAH = 'outline:3px dashed #dc2626;outline-offset:3px';

const DATA = {
  employees: [{ id: 'E1', name: 'Karyawan UMSA Contoh', divisions: ['Jahit'], phone: '', status: 'Aktif', salaryTypes: ['Produksi'] }],
  clients: [{ id: 'C1', name: 'Klien UMSA Contoh' }],
  templates: { companyName: 'UMSA GARMENT' },
};

const gaya = `
.ps-latar{position:fixed;inset:0;background:rgba(30,6,40,.55);z-index:400;display:flex;align-items:flex-start;justify-content:center;padding:40px 16px;font-family:Inter,system-ui,sans-serif}
.ps-kotak{background:#fff;border-radius:18px;width:640px;max-width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35);overflow:hidden;${MERAH}}
.ps-kepala{background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;padding:16px 20px;border-bottom:3px solid #C9A04A}
.ps-kepala b{font-size:18px;display:block}.ps-kepala span{color:#F2D98B;font-size:13px}
.ps-isi{padding:16px 20px;font-size:14px;color:#1f1029}
.ps-langkah{display:flex;gap:6px;margin-bottom:14px}.ps-langkah div{flex:1;text-align:center;font-size:12px;font-weight:700;padding:6px;border-radius:8px;background:#F7EEF9;color:#8A3BA6}
.ps-langkah .on{background:#6B1A82;color:#fff}
.ps-pilih{display:flex;align-items:center;gap:12px;border:1.5px solid #EEDDF4;border-radius:12px;padding:11px 14px;margin-bottom:8px}
.ps-pilih.on{border-color:#8A3BA6;background:#FBF6FC}
.ps-cb{width:20px;height:20px;border-radius:6px;border:2px solid #A961C2;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;flex:none}
.ps-cb.on{background:#6B1A82;border-color:#6B1A82}
.ps-pilih .t{flex:1}.ps-pilih .t b{display:block}.ps-pilih .t small{color:#6b7280;font-size:12px}
.ps-jml{font-weight:800;color:#5A146E;background:#EEDDF4;border-radius:999px;padding:2px 10px;font-size:12.5px;white-space:nowrap}
.ps-catatan{background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;border-radius:10px;padding:9px 12px;font-size:12.5px;margin-top:10px}
.ps-aman{background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d;border-radius:10px;padding:9px 12px;font-size:12.5px;margin-top:8px}
.ps-kaki{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 20px;border-top:1px solid #EEDDF4;background:#FBF6FC}
.ps-btn{border:0;border-radius:10px;padding:10px 18px;font-weight:800;font-size:14px;cursor:pointer}
.ps-btn.u{background:linear-gradient(135deg,#6B1A82,#8A3BA6);color:#fff}.ps-btn.a{background:#fff;color:#5A146E;border:1.5px solid #DDBBE9}
.ps-baris{display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #F3E8F7;font-size:13.5px}
.ps-baris .n{flex:1}.ps-baris .n small{display:block;color:#6b7280;font-size:11.5px}
.ps-tag{font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;white-space:nowrap}
.ps-tag.ada{background:#f1f5f9;color:#64748b}.ps-tag.non{background:#fef2f2;color:#b91c1c}
.ps-tab{display:flex;gap:4px;margin-bottom:10px;flex-wrap:wrap}.ps-tab div{font-size:12.5px;font-weight:700;padding:6px 10px;border-radius:8px;background:#F7EEF9;color:#5A146E}
.ps-tab .on{background:#6B1A82;color:#fff}
.ps-cari{border:1.5px solid #EEDDF4;border-radius:10px;padding:8px 12px;color:#9ca3af;font-size:13px;flex:1}
.ps-hasil{display:grid;grid-template-columns:1fr auto;gap:6px 14px;font-size:14px;margin:6px 0 4px}
.ps-hasil b{color:#15803d}
`;

const langkah = (n) => `<div class="ps-langkah">${['1. Pilih data', '2. Pilih isinya', '3. Selesai'].map((t, i) => `<div class="${i + 1 === n ? 'on' : ''}">${t}</div>`).join('')}</div>`;
const kepala = `<div class="ps-kepala"><b>📥 Salin Data dari Simpati</b><span>Data Simpati hanya dibaca — tidak diubah, tidak dihapus</span></div>`;

const LANGKAH1 = `<div class="ps-latar"><div class="ps-kotak">${kepala}<div class="ps-isi">${langkah(1)}
<div style="font-weight:700;margin-bottom:8px">Data apa yang mau disalin ke UMSA?</div>
<div class="ps-pilih on"><div class="ps-cb on">✓</div><div class="t"><b>👷 Karyawan</b><small>nama, divisi, jenis gaji & tarif, no HP, status · tanpa kasbon / riwayat gaji</small></div><span class="ps-jml">48 di Simpati</span></div>
<div class="ps-pilih on"><div class="ps-cb on">✓</div><div class="t"><b>📣 Marketing</b><small>nama, no HP, komisi · tanpa riwayat komisi</small></div><span class="ps-jml">6 di Simpati</span></div>
<div class="ps-pilih on"><div class="ps-cb on">✓</div><div class="t"><b>🏫 Klien &amp; Instansi</b><small>nama, alamat, no HP, PIC, catatan · tanpa saldo DP / invoice</small></div><span class="ps-jml">120 di Simpati</span></div>
<div class="ps-pilih"><div class="ps-cb"></div><div class="t"><b>🧵 Database Bahan</b><small>nama bahan, kode, warna, satuan, vendor · tanpa stok &amp; nota</small></div><span class="ps-jml">85 di Simpati</span></div>
<div class="ps-catatan">🚫 <b>Tidak ikut disalin:</b> akun login, order, Sales Order, invoice, pembayaran, gaji, kasbon, absensi, biaya.</div>
<div class="ps-aman">✅ Yang namanya <b>sudah ada di UMSA dilewati</b> (tidak dobel, data UMSA tidak ditimpa).</div>
</div><div class="ps-kaki"><button class="ps-btn a">Batal</button><button class="ps-btn u">Lanjut: pilih isinya ›</button></div></div></div>`;

const kary = [['Karyawan Contoh 01', 'Cutting · Produksi', ''], ['Karyawan Contoh 02', 'Jahit · Produksi', ''], ['Karyawan Contoh 03', 'Jahit · Produksi', ''],
  ['Karyawan UMSA Contoh', 'Jahit · Produksi', 'ada'], ['Karyawan Contoh 05', 'Sablon · Produksi', ''], ['Karyawan Contoh 06', 'Finishing · Harian', ''],
  ['Karyawan Contoh 07', 'Jahit · Produksi', 'non'], ['Karyawan Contoh 08', 'Admin · Harian', '']];
const LANGKAH2 = `<div class="ps-latar"><div class="ps-kotak">${kepala}<div class="ps-isi">${langkah(2)}
<div class="ps-tab"><div class="on">👷 Karyawan 31/48</div><div>📣 Marketing 6/6</div><div>🏫 Klien 120/120</div></div>
<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><div class="ps-cari">🔍 Cari nama…</div><button class="ps-btn a" style="padding:8px 12px;font-size:12.5px">☑ Pilih semua</button><button class="ps-btn a" style="padding:8px 12px;font-size:12.5px">☐ Kosongkan</button></div>
<div style="border:1.5px solid #EEDDF4;border-radius:12px;overflow:hidden">
${kary.map(([n, d, s], i) => `<div class="ps-baris" style="${s === 'ada' ? 'opacity:.55' : ''}"><div class="ps-cb ${s === 'ada' || s === 'non' || i === 2 ? '' : 'on'}">${s === 'ada' || s === 'non' || i === 2 ? '' : '✓'}</div><div class="n">${n}<small>${d}</small></div>${s === 'ada' ? '<span class="ps-tag ada">sudah ada di UMSA</span>' : s === 'non' ? '<span class="ps-tag non">nonaktif di Simpati</span>' : ''}</div>`).join('')}
<div class="ps-baris" style="justify-content:center;color:#8A3BA6;font-weight:700">… 40 lainnya (gulir)</div></div>
<div style="display:flex;align-items:center;gap:10px;margin-top:10px;font-size:13px"><div class="ps-cb on">✓</div><div><b>Kosongkan PIN Finger</b> — mesin finger UMSA berbeda, PIN diisi ulang di UMSA</div></div>
<div class="ps-catatan" style="margin-top:8px">Karyawan nonaktif di Simpati tidak dicentang otomatis (bisa dicentang bila perlu).</div>
</div><div class="ps-kaki"><button class="ps-btn a">‹ Kembali</button><button class="ps-btn u">📥 Salin 157 data ke UMSA</button></div></div></div>`;

const LANGKAH3 = `<div class="ps-latar"><div class="ps-kotak">${kepala}<div class="ps-isi">${langkah(3)}
<div style="text-align:center;font-size:40px;margin:4px 0">✅</div>
<div style="text-align:center;font-weight:800;font-size:17px;margin-bottom:10px">Data berhasil disalin ke UMSA</div>
<div class="ps-hasil"><span>👷 Karyawan</span><b>31 disalin</b><span>📣 Marketing</span><b>6 disalin</b><span>🏫 Klien &amp; Instansi</span><b>119 disalin · 1 dilewati (sudah ada)</b></div>
<div class="ps-aman">Data ini sekarang <b>milik UMSA</b>: diubah / dihapus di UMSA tidak mengubah Simpati, dan sebaliknya.</div>
<div class="ps-catatan">Langkah berikut: isi <b>PIN Finger</b> karyawan UMSA (Data Master → Karyawan) dan buat akun login di Master Akun.</div>
</div><div class="ps-kaki"><span style="font-size:12px;color:#6b7280">Tercatat: disalin oleh Super Admin · 22 Des 2026, 10.15</span><button class="ps-btn u">Selesai</button></div></div></div>`;

(async () => {
  const shot = async (nama, html, tinggi) => {
    const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: tinggi } }); const p = r.p;
    await p.click('[data-nav="data_master"]'); await p.waitForTimeout(900);
    await p.evaluate(({ gaya, html, MERAH }) => {
      const st = document.createElement('style'); st.textContent = gaya; document.head.appendChild(st);
      const judul = document.querySelector('[data-data-master] h2');
      const b = document.createElement('button'); b.setAttribute('style', `float:right;margin-top:4px;background:linear-gradient(135deg,#6B1A82,#8A3BA6);color:#fff;border:0;border-radius:10px;padding:9px 14px;font-weight:800;font-size:14px;${MERAH};border-radius:10px`);
      b.innerHTML = '📥 Salin dari Simpati <span style="font-size:11px;font-weight:700;color:#F2D98B">(Super Admin)</span>';
      judul.parentElement.insertBefore(b, judul);
      if (html) { const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d.firstElementChild); }
    }, { gaya, html, MERAH });
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(OUT, nama + '.png') });
    if (r.errs.length) console.log('galat', nama, r.errs.slice(0, 2)); await r.b.close();
  };
  await shot('a-tombol', '', 620);
  await shot('b-pilih-data', LANGKAH1, 900);
  await shot('c-pilih-isi', LANGKAH2, 960);
  await shot('d-selesai', LANGKAH3, 760);

  // Gabung jadi satu gambar untuk pemilik
  const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: 1320, height: 800 }, deviceScaleFactor: 1 });
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f + '.png')).toString('base64');
  const kartu = (f, t) => `<div style="background:#fff;border-radius:14px;padding:10px;box-shadow:0 2px 8px rgba(0,0,0,.1)"><div style="font-weight:800;color:#3B0A4A;margin:2px 4px 8px;font-size:17px">${t}</div><img src="${img(f)}" style="width:100%;border-radius:8px;display:block"></div>`;
  await q.setContent(`<body style="margin:0;background:#F7EEF9;font-family:Inter,system-ui,sans-serif;padding:18px;width:1284px">
  <div style="background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;border-radius:14px;padding:14px 18px;border-bottom:4px solid #C9A04A;margin-bottom:14px">
  <div style="font-size:22px;font-weight:800">[UMSA] PREVIEW — Salin Data dari Simpati</div><div style="color:#F2D98B">Garis merah putus-putus = bagian baru. Data contoh. Aplikasi belum diubah.</div></div>
  <div style="display:grid;grid-template-columns:1fr;gap:14px">${kartu('a-tombol', '① Data Master: tombol baru (hanya Super Admin)')}${kartu('b-pilih-data', '② Pilih data yang disalin')}${kartu('c-pilih-isi', '③ Centang isinya satu per satu')}${kartu('d-selesai', '④ Selesai')}</div></body>`);
  await q.waitForTimeout(300);
  const tinggi = await q.evaluate(() => document.body.scrollHeight);
  await q.setViewportSize({ width: 1320, height: tinggi });
  await q.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'preview-salin-dari-simpati.jpg'), type: 'jpeg', quality: 82, fullPage: true });
  await b.close();
  console.log('selesai');
})();
