// Preview (belum dikerjakan): Catat pembayaran di Sales Order
// 1) foto bukti WAJIB (tunai maupun transfer), 2) keterangan kecil "dicatat oleh <akun> · jam".
// Layar asli aplikasi + data contoh; bagian "Usulan" = tampilan asli yang diubah sementara (hanya untuk gambar).
const buka = require('./app.cjs'); const path = require('path'); const fs = require('fs');
const OUT = process.argv[2] || path.join(__dirname, 'hasil', 'preview-bayar-so-foto-oleh'); fs.mkdirSync(OUT, { recursive: true });
const now = new Date(); const iso = now.toISOString(); const YYMM = String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0');
const HARI_INI = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const ADMIN = { id: 'u1', username: 'admin', name: 'Super Admin', role: 'Admin', _syncUpdatedAt: iso };
const NO = `SO-${YYMM}-0001`;
const sz = (o, h) => Object.entries(o).map(([size, qty], i) => ({ id: 'z' + size + i, size, qty, harga: h }));
const SO = { id: 'SO-a1', nomor: NO, tanggal: HARI_INI, deadline: '2027-01-10', pemesan: 'Bapak Andi (contoh)', clientId: 'C1', instansi: 'SMA Contoh Sepanjang', marketing: 'Rina (contoh)', hpCustomer: '0800-0000-0000',
  items: [{ id: 'k', tipe: 'satuan', jenis: 'Kemeja HW', sizes: sz({ S: 10, M: 20, L: 15 }, 95000) }, { id: 't', tipe: 'satuan', jenis: 'Topi', sizes: sz({ 'All size': 75 }, 25000) }],
  dpMode: 'persen', dpPersen: 30, status: 'produksi', disetujuiAt: iso, disetujuiOleh: 'Super Admin', dpDiterima: 1500000,
  dpKeputusan: [{ id: 'k0', status: 'diterima', nominal: 1500000, tanggal: HARI_INI, metode: 'Transfer', oleh: 'Dewi (contoh)', at: iso }],
  riwayat: [{ at: iso, oleh: 'Rina (contoh)', aksi: 'Dibuat' }], isDeleted: false, _syncUpdatedAt: iso };
const DATA = { accounts: [ADMIN], salesOrders: [SO], clients: [{ id: 'C1', name: 'Bapak Andi (contoh)', _syncUpdatedAt: iso }], templates: { companyName: 'Simpati Konveksi' }, _timestamps: { accounts: iso, salesOrders: iso, clients: iso } };
const keMenu = (p, l) => p.evaluate(l => [...document.querySelectorAll('aside button, nav button')].find(e => e.innerText.trim().startsWith(l)).click(), l);
const foto = async (p, nama, opt = {}) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${nama}.jpg`, type: 'jpeg', quality: 84, ...opt }); console.log('foto', nama); };
const fotoEl = async (p, sel, nama, pad = 10) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'start' }), sel); await p.waitForTimeout(250);
  const r = await p.evaluate(s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }, sel);
  const vp = p.viewportSize(); await foto(p, nama, { clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: Math.min(r.w + pad * 2, vp.width), height: Math.min(r.h + pad * 2, vp.height - Math.max(0, r.y - pad)) } }); };
const T = 'outline:2.5px dashed #3b82f6;outline-offset:3px;';

// gambar "bukti transfer" contoh (dibuat di halaman)
const BUAT_FOTO = `(() => { const c = document.createElement('canvas'); c.width = 180; c.height = 240; const g = c.getContext('2d'); g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 180, 240); g.fillStyle = '#1d4ed8'; g.fillRect(0, 0, 180, 40);
  g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText('m-Banking', 12, 26); g.fillStyle = '#16a34a'; g.beginPath(); g.arc(90, 80, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('✓', 81, 88);
  g.fillStyle = '#0f172a'; g.font = 'bold 13px sans-serif'; g.fillText('Transfer Berhasil', 34, 125); g.font = 'bold 17px sans-serif'; g.fillText('Rp 1.000.000', 36, 152);
  g.fillStyle = '#64748b'; g.font = '11px sans-serif'; ['Ke: SIMPATI (contoh)', 'Tgl: 15 Des 2026', 'Ref: 0000000000'].forEach((t, i) => g.fillText(t, 20, 180 + i * 17)); return c.toDataURL('image/jpeg', 0.8); })()`;

const formFoto = (isi, hp) => `<div data-pv-foto style="margin-top:10px;${T}">
  <label style="display:block;font-size:12px;font-weight:800;color:#374151;margin-bottom:4px">📷 Foto bukti pembayaran <span style="color:#dc2626">* wajib</span></label>
  <div style="font-size:11.5px;color:#64748b;margin-bottom:6px">Transfer: screenshot / foto struk transfer. Tunai: foto kwitansi bertanda tangan atau uang yang diterima. Bisa sampai 3 foto.</div>
  ${isi ? `<div style="display:flex;gap:8px;align-items:center"><img src="__FOTO__" style="width:58px;height:76px;object-fit:cover;border-radius:8px;border:1px solid #bfdbfe"><span style="width:58px;height:76px;border:2px dashed #93c5fd;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#2563eb;font-weight:800;font-size:12px;background:#fff">+ foto</span><span style="font-size:12px;color:#15803d;font-weight:700">✓ 1 foto siap</span></div>`
    : `<div style="display:flex;gap:8px;flex-wrap:wrap"><span style="flex:1;min-width:140px;border:2px dashed #93c5fd;background:#eff6ff;border-radius:10px;padding:12px;text-align:center;color:#1d4ed8;font-weight:800;font-size:13px">📸 Ambil foto</span><span style="flex:1;min-width:140px;border:2px dashed #cbd5e1;background:#fff;border-radius:10px;padding:12px;text-align:center;color:#475569;font-weight:800;font-size:13px">🖼 Pilih dari galeri</span></div>`}
  <div style="margin-top:8px;font-size:11.5px;color:#475569;background:#f1f5f9;border-radius:8px;padding:6px 9px">👤 Dicatat oleh <b>Super Admin</b> · ${hp ? '' : 'otomatis dari akun yang login · '}jam disimpan otomatis</div></div>`;

const ubahForm = async (p, isi, hp) => { const f = await p.evaluate(BUAT_FOTO); await p.evaluate(([html, isi]) => {
  const form = document.querySelector('[data-so-form-cek-dp="manual"]'); form.querySelector('[data-pv-foto]')?.remove(); form.querySelector('[data-pv-kunci]')?.remove();
  const cat = form.querySelector('[data-so-dp-terima-catatan]').parentElement; cat.insertAdjacentHTML('afterend', html);
  const ok = form.querySelector('[data-so-terima-dp]'); ok.style.opacity = isi ? '1' : '.45';
  if (!isi) ok.parentElement.insertAdjacentHTML('afterend', '<div data-pv-kunci style="font-size:11.5px;color:#b91c1c;font-weight:700;margin-top:4px">Tambahkan foto bukti dulu — tombol baru aktif setelah ada foto.</div>');
}, [formFoto(isi, hp).replace('__FOTO__', f), isi]); };

const ubahGarisWaktu = async (p) => { const f = await p.evaluate(BUAT_FOTO); await p.evaluate(([f, T]) => {
  const k = document.querySelector('[data-so-keputusan="diterima"]'); const baris = k.children[1];
  baris.innerHTML = baris.innerHTML.replace(/ · dicek [^·<]*/, ' ');
  baris.insertAdjacentHTML('afterend', `<div style="display:flex;align-items:center;gap:8px;margin-top:6px;${T}"><img src="${f}" style="width:36px;height:46px;object-fit:cover;border-radius:6px;border:1px solid #a7f3d0"><div style="font-size:11.5px;color:#065f46;line-height:1.45">👤 Dicatat oleh <b>Dewi (contoh)</b> · Admin<br>🕘 15 Des 2026, 21.40 · <u style="color:#2563eb">Lihat foto</u></div></div>`);
  // contoh pembayaran lama (sebelum fitur ada): belum ada foto
  k.insertAdjacentHTML('afterend', `<div data-pv-lama style="margin-top:12px;font-size:13px;color:#064e3b;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:10px 12px;${T}"><div style="display:flex;gap:8px;align-items:center"><b style="background:#059669;color:#fff;border-radius:8px;padding:1px 8px;font-size:12px">Lama</b><b style="font-size:15px;color:#111827">Rp 500.000</b><span style="margin-left:auto;font-size:12px;font-weight:800;color:#047857">✓ diterima</span></div><div style="font-size:12px;color:#065f46;margin-top:4px">Tunai · 1 Des 2026</div><div style="font-size:11.5px;margin-top:4px;color:#92400e">📷 Belum ada foto (dicatat sebelum aturan wajib foto) · <u style="color:#2563eb">+ Tambah foto</u></div><div style="font-size:11.5px;color:#065f46">👤 Dicatat oleh <b>Rina (contoh)</b> · 1 Des 2026, 10.15</div></div>`);
}, [f, T]); };

(async () => {
  for (const hp of [false, true]) {
    const v = hp ? { width: 390, height: 844 } : { width: 1366, height: 1000 };
    const { b, p } = await buka({ data: DATA, user: ADMIN, viewport: v, mobile: hp, dpr: 2 });
    await keMenu(p, 'Sales Order'); await p.waitForTimeout(700); await p.click(`[data-so-baris="${NO}"]`); await p.waitForTimeout(800);
    if (hp) { await p.click('[data-so-tab="bayar"]'); await p.waitForTimeout(400); }
    await p.click('[data-so-catat-dp]'); await p.waitForTimeout(400);
    const pfx = hp ? 'hp' : 'pc'; const sel = '[data-so-bagian="bayar"]';
    const fotoHp = async (s, nama) => { await p.evaluate(s => { const e = document.querySelector(s); const m = document.querySelector('main'); m.scrollTo(0, m.scrollTop + e.getBoundingClientRect().top - 70); }, s); await foto(p, nama); };
    const ambil = (s, nama) => hp ? fotoHp(s, nama) : fotoEl(p, sel, nama);
    await ambil('[data-so-form-cek-dp="manual"]', pfx + '-1-lama');
    await ubahForm(p, false, hp); await ambil('[data-so-form-cek-dp="manual"]', pfx + '-2-baru-kosong');
    await ubahForm(p, true, hp); await ambil('[data-so-form-cek-dp="manual"]', pfx + '-3-baru-terisi');
    await ubahGarisWaktu(p); await p.evaluate(() => { const f = document.querySelector('[data-so-form-cek-dp="manual"]'); f.closest('.mt-3').style.display = 'none'; });
    await ambil('[data-so-keputusan="diterima"]', pfx + '-4-baru-daftar');
    await b.close();
  }
  const img = (n) => `<img src="data:image/jpeg;base64,${fs.readFileSync(`${OUT}/${n}.jpg`).toString('base64')}">`;
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview: pembayaran SO wajib foto & dicatat oleh</title>
<style>body{font-family:Inter,system-ui,sans-serif;background:#f3f4f6;color:#1f2937;margin:0;padding:20px;line-height:1.55}.w{max-width:1100px;margin:auto}h1{font-size:23px;margin:0 0 6px}.t{color:#6b7280;font-size:13px}
.k{background:#fff;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}h2{font-size:19px;margin:0 0 8px}img{max-width:100%;border:1px solid #e5e7eb;border-radius:10px;display:block;margin:6px 0 14px}
.j{display:inline-block;font-size:12px;font-weight:800;border-radius:6px;padding:2px 9px;margin-top:6px}.lama{background:#fee2e2;color:#991b1b}.baru{background:#dbeafe;color:#1e40af}
.cek{background:#fff7ed;border-left:4px solid #f97316;padding:10px 14px;border-radius:8px;margin:8px 0}.saran{background:#eff6ff;border-left:4px solid #3b82f6;padding:10px 14px;border-radius:8px;margin:8px 0}
.dua{display:grid;grid-template-columns:1fr 1fr;gap:14px}.tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}@media(max-width:760px){.dua,.tiga{grid-template-columns:1fr}}
table.m{border-collapse:collapse;width:100%;font-size:14px}table.m td,table.m th{border:1px solid #e5e7eb;padding:7px 9px;text-align:left;vertical-align:top}table.m th{background:#f9fafb}.q{background:#fef9c3;border-radius:10px;padding:12px 16px}</style></head><body><div class="w">
<h1>📷 Pembayaran SO: wajib foto bukti & keterangan “dicatat oleh”</h1><div class="t">Tampilan asli aplikasi v2026.12.15-12 · data contoh · garis biru putus-putus = bagian baru · <b>belum dikerjakan</b></div>

<div class="k"><h2>Hasil cek</h2>
<div class="cek">1. Saat admin menekan <b>＋ Catat pembayaran</b> di SO, isiannya hanya nominal, tanggal, masuk ke, dan catatan. <b>Tidak ada tempat foto bukti</b>, jadi pembayaran bisa dicatat tanpa bukti.<br>
2. Nama akun yang mencatat <b>sebenarnya sudah tersimpan</b>, tetapi tampil kecil sebagai “dicek Kasir” dan <b>jamnya tidak tampil</b>. Kata “dicek” juga membingungkan (sebenarnya “dicatat”).<br>
3. Pembayaran SO juga bisa dicatat lewat <b>menu Invoice</b> (foto di sana masih opsional). Kalau hanya SO yang diwajibkan, admin bisa lewat Invoice tanpa foto.</div>
<span class="j lama">Sekarang (komputer)</span>${img('pc-1-lama')}</div>

<div class="k"><h2>Usulan 1 — foto bukti wajib</h2>
<div class="saran">• Di form Catat pembayaran ditambah kotak <b>📷 Foto bukti (wajib)</b>: tombol <b>Ambil foto</b> (kamera HP) atau <b>Pilih dari galeri</b>, bisa sampai 3 foto.<br>
• Tombol <b>✅ DP diterima</b> abu-abu (tidak bisa ditekan) sampai ada foto.<br>
• Tunai: foto kwitansi bertanda tangan / uang yang diterima. Transfer: screenshot / struk transfer.<br>
• Aturan yang sama dipakai juga di <b>Invoice → Bayar</b> untuk tagihan SO, supaya tidak ada jalan pintas.<br>
• Bukti yang diupload customer lewat link sudah punya foto, jadi tidak berubah.</div>
<div class="dua"><div><span class="j baru">Usulan — belum ada foto (tombol terkunci)</span>${img('pc-2-baru-kosong')}</div><div><span class="j baru">Usulan — foto sudah ditambah</span>${img('pc-3-baru-terisi')}</div></div></div>

<div class="k"><h2>Usulan 2 — keterangan “dicatat oleh”</h2>
<div class="saran">• Di setiap pembayaran tampil kecil: <b>👤 Dicatat oleh Dewi · Admin</b> dan <b>🕘 jam & tanggal</b> dicatat, plus foto kecil (klik untuk diperbesar).<br>
• Nama diambil otomatis dari akun yang login. Tidak bisa diketik atau diubah.<br>
• Pembayaran lama yang belum punya foto ditandai <b>“📷 Belum ada foto · + Tambah foto”</b> (tidak dihapus, tidak dikunci).</div>
<span class="j baru">Usulan — daftar pembayaran</span>${img('pc-4-baru-daftar')}</div>

<div class="k"><h2>Tampilan di HP</h2><div class="tiga"><div><span class="j lama">Sekarang</span>${img('hp-1-lama')}</div><div><span class="j baru">Usulan — form</span>${img('hp-3-baru-terisi')}</div><div><span class="j baru">Usulan — daftar</span>${img('hp-4-baru-daftar')}</div></div></div>

<div class="k"><h2>Pengaruh (jujur)</h2><table class="m"><tr><th>Hal</th><th>Keterangan</th></tr>
<tr><td>Kecepatan</td><td>Tidak lemot. Foto dikecilkan dulu di HP (± 100–300 KB) dengan cara yang sama seperti foto nota & bukti Biaya sekarang. Foto baru diambil dari server <b>hanya saat dibuka</b>, lalu disimpan di perangkat.</td></tr>
<tr><td>Biaya Supabase</td><td><b>Ada kenaikan kecil di penyimpanan</b>, bukan di pemakaian harian. Contoh: 100 pembayaran/bulan × ± 200 KB = ± 20 MB per bulan. Data SO yang diambil tiap buka aplikasi <b>tidak bertambah berat</b> karena foto disimpan terpisah (seperti foto nota sekarang).</td></tr>
<tr><td>Data lama</td><td>Tidak diubah. Hanya diberi tanda “belum ada foto”.</td></tr>
<tr><td>Kerja admin</td><td>Tambah 1 langkah (foto) setiap mencatat pembayaran.</td></tr></table></div>

<div class="k q"><b>Pertanyaan untuk Anda:</b><br>1. Foto wajib juga di <b>Invoice → Bayar</b> untuk tagihan SO? (saran: <b>ya</b>, supaya tidak ada jalan pintas)<br>2. Jika benar-benar tidak ada foto (mis. pembayaran lama / darurat): <b>Super Admin boleh lewati dengan alasan</b> (saran), atau tidak ada pengecualian sama sekali?<br>3. Kata di daftar: “Dicatat oleh” (saran) atau “Diinput oleh”?</div>
</div></body></html>`;
  const tujuan = path.join(__dirname, '..', '..', 'docs', 'preview-bayar-so-foto-oleh.html'); fs.writeFileSync(tujuan, html);
  console.log('selesai', tujuan, Math.round(html.length / 1024) + ' KB');
})();
