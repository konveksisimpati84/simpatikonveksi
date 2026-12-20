// Data & foto CONTOH untuk uji/preview menu Katalog (tidak menyentuh database asli).
// Foto model dibuat dari gambar ilustrasi di aset-preview/katalog-contoh.html lalu disimpan sebagai JPEG di "Storage" tiruan.
// Nama marketing, nomor WA & karyawan = contoh.
const { chromium } = require('playwright');
const path = require('path');
const HAL = path.join(__dirname, 'aset-preview', 'katalog-contoh.html');
const SB = 'https://rnmbsjntfdamuhkejpxx.supabase.co/storage/v1/object/public/katalog/';

// [id, nama di gambar contoh, kategori, label, tampil, titik depan [[x,y,nama]] dalam koordinat gambar ilustrasi (viewBox 0 6 200 404)]
// Gambar dirender di kotak 420×780 (rata bawah, tengah) pada foto 600×800 → skala 1,931, geser kiri 107 px, atas 20 px
const keFoto = (x, y) => ({ x: Math.round((107 + x * 1.931) / 600 * 1000) / 1000, y: Math.round((20 + (y - 6) * 1.931) / 800 * 1000) / 1000 });
const PRODUK = [
  ['KP-jas1', 'Almamater Navy', 'jas', 'Terlaris', 1, [[117, 141, 'Logo kampus bordir'], [87, 112, 'Kerah lapel'], [100, 161, 'Kancing logam']]],
  ['KP-jas2', 'Almamater Maroon', 'jas', '', 1, [[117, 141, 'Logo kampus bordir'], [87, 112, 'Kerah lapel']]],
  ['KP-jas3', 'Almamater Hijau', 'jas', 'Baru', 1, [[117, 141, 'Logo kampus bordir']]],
  ['KP-pdh1', 'PDH Khaki', 'pdh', '', 1, [[85, 137, 'Saku tutup dada'], [94, 105, 'Kerah'], [123, 104, 'Epolet bahu']]],
  ['KP-pdh2', 'PDH Hitam', 'pdh', 'Baru', 1, [[85, 137, 'Saku tutup dada'], [123, 124, 'Papan nama']]],
  ['KP-pdh3', 'PDH Navy', 'pdh', '', 1, []],
  ['KP-srg1', 'Seragam Kantor Biru', 'seragam', '', 1, [[94, 105, 'Kerah putih kontras'], [129, 136, 'List warna dada']]],
  ['KP-srg2', 'Seragam Medis Hijau', 'seragam', '', 1, [[94, 105, 'Kerah putih kontras']]],
  ['KP-kos1', 'Kaos Olahraga Merah', 'kaos', 'Terlaris', 1, [[100, 138, 'Sablon logo dada']]],
  ['KP-kos2', 'Polo Navy', 'kaos', '', 1, [[106, 105, 'Kerah polo'], [117, 128, 'Logo bordir']]],
  ['KP-rhs', 'Hoodie Maroon', 'jaket', '', 0, []],          // disembunyikan → tidak boleh tampil ke customer
  ['KP-kosong', 'Rompi Proyek Oranye', 'rompi', '', 1, []], // belum ada foto → tidak tampil
];
const NAMA_TAMPIL = { 'KP-rhs': 'Produk Rahasia Contoh', 'KP-kosong': 'Rompi Tanpa Foto Contoh' };
const DESK = {
  jas: 'Jas almamater potongan rapi dengan kerah lapel, logo kampus bordir di dada, dan kancing logam.',
  pdh: 'Kemeja PDH lengan panjang dengan saku tutup di dada, epolet di bahu, dan tempat papan nama.',
  seragam: 'Seragam kerja dengan kerah putih kontras dan list warna di dada.',
  kaos: 'Kaos & polo tim dengan logo di dada serta nama & nomor punggung di belakang.',
};

async function siapkanContoh() {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 600, height: 800 } });
  await p.goto('file://' + HAL);
  await p.waitForTimeout(300);
  const storage = {};
  const produk = [];
  let urut = 0;
  for (const [id, sumber, kat, label, tampil, titik] of PRODUK) {
    urut++;
    const foto = [];
    if (id !== 'KP-kosong') {
      for (const sisi of ['depan', 'belakang']) {
        const info = await p.evaluate(({ sumber, sisi }) => {
          const it = SEMUA.find(x => x.nama === sumber);
          document.body.innerHTML = `<div id="f" style="position:fixed;inset:0;background:linear-gradient(180deg,${it.tint},#ffffff);display:flex;align-items:flex-end;justify-content:center"><div style="width:420px;height:780px">${modelSvg(it, sisi, nomor(it))}</div></div>`;
          document.querySelector('#f svg').style.cssText = 'width:100%;height:100%';
          return { tint: it.tint };
        }, { sumber, sisi });
        const buf = await p.screenshot({ type: 'jpeg', quality: 80 });
        const nama = `contoh/${id}-${sisi}`;
        storage[nama + '-k.jpg'] = buf; storage[nama + '-b.jpg'] = buf;
        foto.push({ k: SB + nama + '-k.jpg', b: SB + nama + '-b.jpg', w: 600, h: 800, kb: Math.round(buf.length / 1024), bb: Math.round(buf.length / 1024), judul: sisi === 'depan' ? 'Model depan' : 'Model belakang', titik: sisi === 'depan' ? titik.map(([x, y, t]) => ({ ...keFoto(x, y), t })) : [] });
        if (sisi === 'depan') foto.warna = info.tint;
      }
    }
    produk.push({ id, nama: NAMA_TAMPIL[id] || sumber, kat, desk: DESK[kat] || '', label, warna: foto.warna || '', tampil: !!tampil, urut, foto: foto.map(f => f), diubah: '2026-12-20T03:00:00.000Z' });
  }
  // Foto marketing (avatar ilustrasi)
  const MK = [['rina', 'Rina', '081200000001', 'Almamater & PDH kampus', '08.00–17.00', 1], ['dimas', 'Dimas', '081200000002', 'Seragam kantor & instansi', '08.00–17.00', 1], ['sari', 'Sari', '081200000003', 'Kaos komunitas & event', '09.00–18.00', 1], ['bayu', 'Bayu', '081200000004', 'Jaket, hoodie & rompi', '08.00–16.00', 0]];
  await p.setViewportSize({ width: 300, height: 300 });
  const marketing = [];
  for (const [id, nama, wa, ahli, jam, tampil] of MK) {
    await p.evaluate((id) => { const m = MKT.find(x => x.id === id); document.body.innerHTML = `<div id="a" style="position:fixed;inset:0">${avatar(m)}</div>`; document.querySelector('#a svg').style.cssText = 'width:100%;height:100%'; }, id);
    const buf = await p.screenshot({ type: 'jpeg', quality: 80 });
    storage[`contoh/mk-${id}.jpg`] = buf;
    marketing.push({ id, empId: 'EMK-' + id, nama, foto: SB + `contoh/mk-${id}.jpg`, wa: '62' + wa.slice(1), ahli, jam, tampil: !!tampil });
  }
  await b.close();
  const katalog = { kategori: [
    { id: 'jas', nama: 'Jas Almamater', warna: '#1f2f6b' }, { id: 'pdh', nama: 'Kemeja PDH', warna: '#a98f5e' }, { id: 'seragam', nama: 'Seragam Kerja', warna: '#2563eb' },
    { id: 'kaos', nama: 'Kaos & Polo', warna: '#dc2626' }, { id: 'jaket', nama: 'Jaket & Hoodie', warna: '#334155' }, { id: 'rompi', nama: 'Rompi', warna: '#ea580c' },
  ], produk, marketing, pembuka: 'Konveksi seragam, almamater & PDH. Gratis konsultasi desain dengan marketing kami.', diubah: '2026-12-20T03:00:00.000Z' };
  const now = new Date().toISOString();
  const emp = (id, name, divisions, phone, extra = {}) => ({ id, name, divisions, phone, salaryType: 'Marketing', commissionType: 'persen', commissionValue: 5, gajiPokok: 3000000, _syncUpdatedAt: now, ...extra });
  const employees = [
    emp('EMK-rina', 'Rina', ['Marketing'], '081200000001'), emp('EMK-dimas', 'Dimas', ['Marketing'], '081200000002'),
    emp('EMK-sari', 'Sari', ['Marketing'], '081200000003'), emp('EMK-bayu', 'Bayu', ['Marketing'], '081200000004'),
    emp('EMK-andi', 'Andi', ['Marketing'], '081200000005'),
    { id: 'E1', name: 'Karyawan Contoh', divisions: ['Jahit'], _syncUpdatedAt: now },
  ];
  return { storage, katalog, employees };
}
module.exports = { siapkanContoh };
