// Preview [UMSA] (25 Des): Salin dari Simpati tahap 2 — tambah Kalkulator HPP (master & riwayat), SIJEK (driver, tarif,
// kode API Google Maps) dan Pengaturan (shift absensi, divisi, desain label). Aplikasi UMSA asli + data contoh;
// bagian baru ditempel (garis merah putus-putus). Aplikasi tidak diubah.
// Hasil: scripts/uji/hasil/preview-salin-simpati-2/ + docs/preview-salin-simpati-2.jpg
const buka = require('./app.cjs');
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = path.join(__dirname, 'hasil', 'preview-salin-simpati-2'); fs.mkdirSync(OUT, { recursive: true });
const MERAH = 'outline:3px dashed #dc2626;outline-offset:3px';
const DATA = { employees: [{ id: 'E1', name: 'Karyawan UMSA Contoh', divisions: ['Jahit'], salaryTypes: ['Produksi'], status: 'Aktif' }], templates: { companyName: 'UMSA GARMENT' } };

const gaya = `
.ps-latar{position:fixed;inset:0;background:rgba(30,6,40,.55);z-index:400;display:flex;align-items:flex-start;justify-content:center;padding:26px 16px;font-family:Inter,system-ui,sans-serif}
.ps-kotak{background:#fff;border-radius:18px;width:700px;max-width:100%;box-shadow:0 20px 50px rgba(0,0,0,.35);overflow:hidden}
.ps-kepala{background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;padding:14px 20px;border-bottom:3px solid #C9A04A}
.ps-kepala b{font-size:18px;display:block}.ps-kepala span{color:#F2D98B;font-size:13px}
.ps-isi{padding:14px 20px;font-size:14px;color:#1f1029}
.ps-langkah{display:flex;gap:6px;margin-bottom:12px}.ps-langkah div{flex:1;text-align:center;font-size:12px;font-weight:700;padding:6px;border-radius:8px;background:#F7EEF9;color:#8A3BA6}
.ps-langkah .on{background:#6B1A82;color:#fff}
.ps-grup{font-weight:800;color:#3B0A4A;margin:10px 0 6px;display:flex;align-items:center;gap:8px;font-size:13.5px}
.ps-grup .baru{font-size:10.5px;background:#dc2626;color:#fff;border-radius:999px;padding:1px 7px}
.ps-baru{${MERAH};border-radius:12px;padding:6px 8px 2px;margin:4px 0 12px}
.ps-pilih{display:flex;align-items:center;gap:10px;border:1.5px solid #EEDDF4;border-radius:10px;padding:7px 12px;margin-bottom:6px}
.ps-pilih.on{border-color:#8A3BA6;background:#FBF6FC}
.ps-cb{width:19px;height:19px;border-radius:6px;border:2px solid #A961C2;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;flex:none}
.ps-cb.on{background:#6B1A82;border-color:#6B1A82}
.ps-pilih .t{flex:1;min-width:0}.ps-pilih .t b{display:block;font-size:13.5px}.ps-pilih .t small{color:#6b7280;font-size:11.5px}
.ps-jml{font-weight:800;color:#5A146E;background:#EEDDF4;border-radius:999px;padding:2px 9px;font-size:12px;white-space:nowrap}
.ps-catatan{background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;border-radius:10px;padding:8px 12px;font-size:12.5px;margin-top:8px}
.ps-aman{background:#f0fdf4;border:1px solid #bbf7d0;color:#14532d;border-radius:10px;padding:8px 12px;font-size:12.5px;margin-top:8px}
.ps-kaki{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 20px;border-top:1px solid #EEDDF4;background:#FBF6FC}
.ps-btn{border:0;border-radius:10px;padding:9px 16px;font-weight:800;font-size:14px}
.ps-btn.u{background:linear-gradient(135deg,#6B1A82,#8A3BA6);color:#fff}.ps-btn.a{background:#fff;color:#5A146E;border:1.5px solid #DDBBE9}
.ps-baris{display:flex;align-items:center;gap:10px;padding:8px 10px;border-bottom:1px solid #F3E8F7;font-size:13.5px}
.ps-baris .n{flex:1}.ps-baris .n small{display:block;color:#6b7280;font-size:11.5px}
.ps-tag{font-size:11px;font-weight:800;border-radius:999px;padding:2px 8px;white-space:nowrap;background:#f1f5f9;color:#64748b}
.ps-tab{display:flex;gap:4px;margin-bottom:10px;flex-wrap:wrap}.ps-tab div{font-size:12px;font-weight:700;padding:6px 9px;border-radius:8px;background:#F7EEF9;color:#5A146E}
.ps-tab .on{background:#6B1A82;color:#fff}.ps-tab .br{${MERAH};outline-offset:1px}
`;
const kepala = `<div class="ps-kepala"><b>📥 Salin Data dari Simpati</b><span>Data Simpati hanya dibaca — tidak diubah, tidak dihapus</span></div>`;
const langkah = (n) => `<div class="ps-langkah">${['1. Pilih data', '2. Pilih isinya', '3. Selesai'].map((t, i) => `<div class="${i + 1 === n ? 'on' : ''}">${t}</div>`).join('')}</div>`;
const item = (on, ikon, judul, ket, jml) => `<div class="ps-pilih ${on ? 'on' : ''}"><div class="ps-cb ${on ? 'on' : ''}">${on ? '✓' : ''}</div><div class="t"><b>${ikon} ${judul}</b><small>${ket}</small></div><span class="ps-jml">${jml}</span></div>`;

const LANGKAH1 = `<div class="ps-latar"><div class="ps-kotak">${kepala}<div class="ps-isi">${langkah(1)}
<div class="ps-grup">👥 Data Master <span style="font-weight:600;color:#6b7280;font-size:12px">(sudah ada)</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8px">
${item(1, '👷', 'Karyawan', 'tanpa kasbon / riwayat gaji', '48')}${item(1, '📣', 'Marketing', 'tanpa riwayat komisi', '6')}
${item(1, '🏫', 'Klien &amp; Instansi', 'tanpa saldo DP', '120')}${item(1, '🧵', 'Database Bahan', 'tanpa stok &amp; nota', '85')}</div>
<div class="ps-baru"><div class="ps-grup" style="margin-top:2px">🧮 Kalkulator HPP <span class="baru">BARU</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8px">
${item(1, '💰', 'Master Harga Bahan', 'nama, satuan, harga', '32')}${item(1, '✂️', 'Master Harga Ongkos', 'upah jahit, sablon, dll', '14')}
${item(1, '👕', 'Preset Produk', 'resep HPP siap pakai', '9')}${item(1, '📏', 'Panduan Bahan', 'kebutuhan kain per ukuran', '6')}
${item(1, '📜', 'Riwayat Perhitungan HPP', 'bisa dibuka &amp; dicetak ulang', '58')}${item(1, '📨', 'Riwayat Surat Penawaran', 'bisa dibuka &amp; dicetak ulang', '21')}
${item(1, '🏷️', 'Price List + Riwayat', 'daftar harga aktif &amp; lama', '1 + 7')}</div></div>
<div class="ps-baru"><div class="ps-grup" style="margin-top:2px">🛵 SIJEK &amp; ⚙️ Pengaturan <span class="baru">BARU</span></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8px">
${item(1, '🗺️', 'Kode API Google Maps', 'tidak lewat chat · disamarkan', '✓ ada')}${item(0, '🛵', 'Driver &amp; Tarif', 'tanpa transaksi / gaji / kasbon', '4 + 12')}
${item(1, '⏰', 'Shift Absensi', 'jam kerja, batas scan, toleransi', '3')}${item(1, '🏷️', 'Divisi &amp; Desain Label', 'divisi kantor, template label', '2 + 5')}</div></div>
<div class="ps-catatan">🚫 <b>Tidak disarankan disalin</b> (akan tercampur di Laporan Keuangan &amp; Buku Kas UMSA): order, Sales Order, invoice, pembayaran, biaya, dana operasional, gaji/rekap kinerja, kasbon, scan absensi, transaksi driver, investor. Juga akun login.</div>
<div class="ps-aman">✅ Yang sudah ada di UMSA dilewati (tidak dobel, tidak ditimpa). Bisa ditekan lagi kapan saja.</div>
</div><div class="ps-kaki"><button class="ps-btn a">Batal</button><button class="ps-btn u">Lanjut: pilih isinya ›</button></div></div></div>`;

const hpp = [['2026-12-18', 'Kemeja PDH · Sekolah Contoh A', '120 pcs · HPP Rp 98.500'], ['2026-12-15', 'Kaos Olahraga · Sekolah Contoh B', '300 pcs · HPP Rp 41.200'],
  ['2026-12-11', 'Jas Almamater · Kampus Contoh', '250 pcs · HPP Rp 187.000'], ['2026-12-04', 'Polo Shirt · Klien Contoh C', '80 pcs · HPP Rp 63.900'],
  ['2026-11-29', 'Toga · Kampus Contoh', '400 pcs · HPP Rp 92.000'], ['2026-11-20', 'Kemeja PDL · Instansi Contoh', '60 pcs · HPP Rp 121.000']];
const LANGKAH2 = `<div class="ps-latar"><div class="ps-kotak">${kepala}<div class="ps-isi">${langkah(2)}
<div class="ps-tab"><div>👷 Karyawan 31/48</div><div>🏫 Klien 120/120</div><div class="br">💰 Harga Bahan 32/32</div><div class="br">✂️ Ongkos 14/14</div><div class="br on">📜 Riwayat HPP 58/58</div><div class="br">📨 Penawaran 21/21</div><div class="br">🗺️ Maps</div><div>…</div></div>
<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><div style="flex:1;border:1.5px solid #EEDDF4;border-radius:10px;padding:8px 12px;color:#9ca3af;font-size:13px">🔍 Cari produk / klien…</div><button class="ps-btn a" style="padding:7px 11px;font-size:12px">☑ Pilih semua</button><button class="ps-btn a" style="padding:7px 11px;font-size:12px">☐ Kosongkan</button></div>
<div style="border:1.5px solid #EEDDF4;border-radius:12px;overflow:hidden;${MERAH};outline-offset:2px">
${hpp.map(([d, n, k], i) => `<div class="ps-baris"><div class="ps-cb on">✓</div><div class="n">${n}<small>${d} · ${k}</small></div>${i === 2 ? '<span class="ps-tag">sudah ada di UMSA</span>' : ''}</div>`).join('').replace('<div class="ps-baris"><div class="ps-cb on">✓</div><div class="n">Jas', '<div class="ps-baris" style="opacity:.55"><div class="ps-cb"></div><div class="n">Jas')}
<div class="ps-baris" style="justify-content:center;color:#8A3BA6;font-weight:700">… 52 lainnya (gulir)</div></div>
<div class="ps-catatan">Harga di Master Harga Simpati disalin apa adanya — bila harga UMSA berbeda, ubah di Kalkulator HPP UMSA sesudahnya.</div>
</div><div class="ps-kaki"><button class="ps-btn a">‹ Kembali</button><button class="ps-btn u">📥 Salin 312 data ke UMSA</button></div></div></div>`;

(async () => {
  // A & B: jendela salin (langkah 1, langkah 2) di atas Data Master asli
  const tampil = async (nama, html, tinggi) => {
    const r = await buka({ data: DATA, dpr: 2, viewport: { width: 1280, height: tinggi } }); const p = r.p;
    await p.click('[data-nav="data_master"]'); await p.waitForTimeout(900);
    await p.evaluate(({ gaya, html }) => { const st = document.createElement('style'); st.textContent = gaya; document.head.appendChild(st); const d = document.createElement('div'); d.innerHTML = html; document.body.appendChild(d.firstElementChild); }, { gaya, html });
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, nama + '.png') });
    if (r.errs.length) console.log('galat', nama, r.errs.slice(0, 2)); await r.b.close();
  };
  await tampil('a-pilih-data', LANGKAH1, 1180);
  await tampil('b-riwayat-hpp', LANGKAH2, 900);

  // C: SIJEK › Google Maps sesudah kode disalin (kode contoh, bukan kode asli)
  { const r = await buka({ data: { ...DATA, templates: { companyName: 'UMSA GARMENT', googleMapsKey: 'AIzaSyCONTOH-BUKAN-KODE-ASLI-0000007Qx' } }, dpr: 2, viewport: { width: 1280, height: 1000 } }); const p = r.p;
    await p.click('[data-nav="ekspedisi"]'); await p.waitForTimeout(1200);
    await p.click('[data-eks-tab="maps"]'); await p.waitForTimeout(800);
    await p.evaluate((MERAH) => {
      const t = document.querySelector('[data-gmaps-tersimpan]'); if (!t) return;
      const tag = document.createElement('span'); tag.setAttribute('style', 'margin-left:8px;font-size:11px;font-weight:800;background:#F7EEF9;color:#5A146E;border-radius:999px;padding:2px 8px;' + MERAH); tag.textContent = '📥 disalin dari Simpati · 25 Des 2026'; t.parentElement.appendChild(tag);
      const kotak = document.createElement('div'); kotak.setAttribute('style', 'margin-top:12px;background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.5;' + MERAH);
      kotak.innerHTML = '<b>⚠️ Langkah wajib (sekali saja) di Google Cloud</b> — agar kode ini juga jalan di UMSA:<ol style="margin:4px 0 0 18px;padding:0"><li>Buka <b>console.cloud.google.com</b> → <b>APIs &amp; Services → Credentials</b> → klik kode yang sama dengan Simpati.</li><li><b>Website restrictions</b> → <b>Add</b> → isi <code style="background:#fff;border:1px solid #fed7aa;border-radius:4px;padding:0 4px">' + location.origin.replace('http://app.local', 'https://umsa-garment.netlify.app') + '/*</code> → <b>Save</b>.</li><li>Kembali ke sini → <b>🔎 Tes kode</b>. Bila ✓ berfungsi, SIJEK UMSA siap.</li></ol><div style="margin-top:6px">Kuota gratis harian (±300 per layanan) dipakai <b>bersama Simpati</b>. Bila kuota habis, SIJEK otomatis kembali ke cara gratis (OpenStreetMap).</div>';
      t.closest('.mt-3').after(kotak);
    }, MERAH);
    await p.waitForTimeout(300);
    const box = await p.evaluate(() => { const c = document.querySelector('[data-gmaps-tersimpan]').closest('.bg-white, [class*="rounded"]'); const k = (c.closest('section') || c.parentElement.parentElement).getBoundingClientRect(); return { y: Math.max(0, k.top - 120) }; });
    await p.screenshot({ path: path.join(OUT, 'c-google-maps.png'), clip: { x: 0, y: box.y, width: 1280, height: 860 } });
    if (r.errs.length) console.log('galat C', r.errs.slice(0, 2)); await r.b.close(); }

  const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: 1320, height: 800 } });
  const img = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, f + '.png')).toString('base64');
  const kartu = (f, t) => `<div style="background:#fff;border-radius:14px;padding:10px;box-shadow:0 2px 8px rgba(0,0,0,.1)"><div style="font-weight:800;color:#3B0A4A;margin:2px 4px 8px;font-size:17px">${t}</div><img src="${img(f)}" style="width:100%;border-radius:8px;display:block"></div>`;
  await q.setContent(`<body style="margin:0;background:#F7EEF9;font-family:Inter,system-ui,sans-serif;padding:18px;width:1284px"><div style="background:linear-gradient(135deg,#3B0A4A,#6B1A82);color:#fff;border-radius:14px;padding:14px 18px;border-bottom:4px solid #C9A04A;margin-bottom:14px"><div style="font-size:22px;font-weight:800">[UMSA] PREVIEW — Salin dari Simpati: HPP, SIJEK &amp; Pengaturan</div><div style="color:#F2D98B">Garis merah putus-putus = bagian baru. Data & kode contoh. Aplikasi belum diubah.</div></div><div style="display:grid;gap:14px">${kartu('a-pilih-data', '① Pilihan baru: Kalkulator HPP, SIJEK, Pengaturan')}${kartu('b-riwayat-hpp', '② Contoh centang isi: Riwayat Perhitungan HPP')}${kartu('c-google-maps', '③ SIJEK › Google Maps sesudah kode disalin')}</div></body>`);
  await q.waitForTimeout(300);
  await q.screenshot({ path: path.join(__dirname, '..', '..', 'docs', 'preview-salin-simpati-2.jpg'), type: 'jpeg', quality: 80, fullPage: true });
  await b.close(); console.log('selesai');
})();
