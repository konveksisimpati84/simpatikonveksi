# Rencana (DITUNDA): Finishing Produksi (karyawan harian + target harian)

Status: **ditunda oleh pemilik (9 Des 2026)**. Belum ada kode yang dibuat.
Kata kunci untuk melanjutkan: **"lanjutkan rencana finishing produksi"**.
Preview (buka di browser):
- `docs/rencana-finishing-produksi-alur.html` — gambaran layar aplikasi langkah demi langkah (utama)
- `docs/rencana-finishing-produksi.html` — konsep & audit 12 poin
- `docs/rencana-finishing-produksi-tambahan.html` — "Tugas lain" di tengah hari & ambil sebagian

## Permintaan pemilik (ringkas)
1. Menu baru seperti Proses Produksi khusus karyawan harian: Lobang/Pasang Kancing, Bersih Benang, Setrika, Packing (pengganti Finishing). Setor Packing → Pengiriman.
2. Proses Produksi hanya sampai Jahit; setor jahit masuk menu Finishing Produksi.
3–4. Target harian per pcs: lebih → bonus, kurang → potongan, pas → gaji harian.
5. Karyawan input dari HP masing-masing (hak akses).
6. Target bisa dinonaktifkan per karyawan (diminta kerja lain) → gaji harian saja.
7. Pekerjaan sepi (tidak cukup untuk target) → tidak ada potongan, diatur sistem.
8. Di akses karyawan tampil jumlah pekerjaan finishing & rekomendasi jumlah orang.
9. Tahap diatur di Input Order (checklist); setelan/toga: item pasangan tidak dicentang Packing, "dipacking bersama" item utama.
10. Pengaturan bonus.
11. Perorangan (bukan tim), siapa pun bisa tahap apa pun: ambil & setor di HP.
12. Cegah pekerjaan dobel.
Tambahan: (a) karyawan membantu gudang/lain di tengah hari; (b) ambil sebagian (mis. Setrika Kemeja M 10, ambil 5, sisa diambil orang lain).

## Usulan
- Tahap produksi: Proses Produksi = Cutting · Sablon/Bordir · Jahit (borongan). Finishing Produksi = Kancing · Bersih Benang · Setrika · Packing (harian). Packing = tahap terakhir → Pengiriman membaca setor tahap terakhir (logika `getFinishingSetorTotal` sudah begitu).
- Input Order: 2 kelompok centang + "📦 Dipacking bersama" (pilih order instansi sama). Packing item utama dibatasi jumlah pasangan yang siap; "Packing tanpa pasangan" oleh mandor + alasan. Pengiriman: pasangan ikut Surat Jalan item utama.
- HP "Finishing Saya": ambil per ukuran (sebagian boleh) → pcs terkunci (online + dicek server; yang kedua dapat "sudah diambil"); setor bertahap ≤ ambil; "Kembalikan sisa"; ambilan menggantung: mandor Lepaskan/Pindahkan, saran otomatis dilepas besok pagi. Poin dari pcs disetor.
- Target **poin %**: tiap tahap punya target/hari (contoh Kancing 120, Bersih Benang 300, Setrika 150, Packing 400); 100 poin = 1 hari; target khusus per jenis (mis. Jaket). Bonus per poin lebih, potongan per poin kurang, maks potongan/hari, berlaku mulai tanggal. Target ikut jam absensi (½ hari = 50).
- Nonaktif target (mandor/Admin + alasan, bisa sebagian hari). "Tugas lain" di tengah hari: jam tugas lain tidak dihitung target (target × jam finishing / jam kerja); saran: karyawan tekan + mandor setujui.
- Pekerjaan sepi: batas potongan = porsi pekerjaan tersedia (sisa pagi + setoran jahit s.d. jam batas) per orang aktif; antrean habis → tanpa potongan.
- Papan mandor: tersedia/dikerjakan per tahap, rekomendasi orang (poin kerja ÷ 100), besok dari jahit; karyawan hari ini; persetujuan; rekap target harian (kunci).
- Gaji: harian dari absensi + baris Bonus/Potongan target finishing di rekap Laporan Kinerja, slip, link, WA; beban Gaji/Upah Produksi; tidak ada akun baru.
- Akun karyawan (Master Akun) terhubung ke data karyawan, hanya menu Finishing Saya; mandor: menu Finishing Produksi.
- Data lama: order dengan tanggal masuk sebelum tanggal mulai tetap cara lama (Kancing/Finishing di Proses Produksi).
- Pelajaran dari fitur dibatalkan "Target Tim Finishing" (commit e76ea5c, revert 787bd9c): dulu tim & dibagi rata; sekarang perorangan.

## Tahapan (disarankan)
1. Menu + tahap + checklist Input Order + dipacking bersama + Packing → Pengiriman + HP ambil/setor anti dobel + akun.
2. Target poin, nonaktif/tugas lain, aturan sepi, bonus/potongan ke rekap gaji, slip, WA.
3. Papan & rekomendasi orang, Monitor Antrean/TV & Tracking memakai tahap baru.

## Keputusan yang belum dijawab
1. Lobang & pasang kancing: 1 tahap atau 2.
2. Urutan tahap wajib berurutan atau bebas (saran berurutan).
3. Cara hitung: poin % (saran) atau pcs per tahap.
4. Angka bonus/potongan per poin & maks potongan per hari.
5. Akun per karyawan (saran) atau 1 HP bersama + PIN.
6. "Tugas lain": karyawan + mandor setujui (saran) · hanya mandor · bebas.
7. Ambilan belum disetor: tetap · otomatis dilepas besok pagi (saran) · dilepas mandor.
8. Setor lembur ikut target? (saran tidak). 9. Siapa boleh nonaktifkan target (saran Admin + mandor). 10. Tanggal mulai.

## Lanjutan (9 Des 2026): target pakai pcs, anggaran Rp 3.000/pcs, gaji harian Rp 50.000
Preview: `docs/rencana-finishing-produksi-target-pcs.html`.
- Pemilik merasa "poin" membingungkan. Saran: **pcs + nilai Rupiah** — anggaran Rp 3.000/pcs dibagi ke tahap (saran: Kancing 1.000 · Bersih Benang 500 · Setrika 1.000 · Packing 500), nilai kerja = pcs disetor × tarif tahap, **target harian = gaji harian (Rp 50.000)**. HP menampilkan pcs & Rupiah ("Rp 42.000 dari Rp 50.000 · kurang 8 pcs setrika"). Rupiah hanya ukuran kerja, bukan upah borongan.
- Titik impas: 50.000 ÷ 3.000 ≈ 17 pcs lengkap/orang/hari (order 100 pcs ≈ 6 hari-orang).
- Target per tahap (pembagian saran): Kancing 50 · Bersih Benang 100 · Setrika 50 · Packing 100 pcs/hari (rata 750 × 4 → 67 pcs semua tahap, kurang adil). Target ini longgar → saran uji coba 1–2 minggu tanpa bonus/potongan, lalu target dari rata-rata nyata (mis. 90%), tidak di bawah titik impas.
- Jenis tanpa tahap tertentu otomatis anggaran lebih kecil (kaos tanpa kancing 2.000; celana dipacking bersama 2.500); tarif khusus jenis (mis. Setrika Jaket 1.500 → 33 pcs).
- Bonus/potongan saran: 50% dari selisih nilai kerja, potongan maks Rp 10.000/hari. Laporan Per Order: biaya finishing vs anggaran.
- Keputusan baru: cara hitung (pcs + Rupiah / pcs murni / poin), pembagian Rp 3.000 per tahap, % bonus/potongan & maks, uji coba ya/tidak.
