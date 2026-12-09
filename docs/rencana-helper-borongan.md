# Rencana (DITUNDA): Helper membantu pekerjaan borongan

Status: **ditunda oleh pemilik (9 Des 2026)**. Belum ada kode yang dibuat.
Kata kunci untuk melanjutkan: **"lanjutkan rencana helper borongan"**.
Preview lengkap: `docs/rencana-helper-borongan.html`.

## Masalah (hasil audit)
- Gaji borongan = pcs disetor (Proses Produksi) × harga produksi per tahap order. Gaji harian = hari hadir absensi × gaji harian.
- Rekap gaji (Laporan Kinerja) hanya punya potongan kasbon. Bantuan helper ke pekerjaan borongan tidak bisa dicatat, sehingga borongan dibayar penuh dan helper juga dibayar harian (perusahaan bayar 2×).

## Usulan (saran)
- Saat konfirmasi setoran borongan di Proses Produksi: kotak opsional "🤝 Dibantu helper" → pilih helper (karyawan harian), tanggal, lama (hari / ½ hari / jam = gaji harian ÷ jam kerja shift).
- **Pilihan A (disarankan):** potongan ke karyawan borongan = lama bantu × nilai harian helper (dari absensi tanggal itu, dikunci saat konfirmasi). Helper tetap dibayar harian seperti biasa; slip helper hanya diberi keterangan "termasuk X hari membantu …".
- Rekap & slip & WA karyawan borongan: baris "− Potongan bantuan helper (nama, tanggal, hari × tarif)".
- Pengaman: potongan ≤ fee setoran; peringatan bila helper tidak hadir di absensi; per helper per tanggal maksimal 1 hari; tidak bisa diubah setelah setoran direkap; ikut Tutup Buku.
- Keuangan: tidak ada akun baru; Upah Produksi = borongan bersih + harian. Laporan Per Order: biaya tahap = borongan bersih + nilai bantuan helper.
- Data & rekap lama tidak berubah.

## Pilihan lain
- B: potongan = pcs dikerjakan helper × tarif borongan (helper tetap harian).
- C: potongan dibayarkan ke helper sebagai tambahan di luar harian (biaya perusahaan tetap dobel).

## Keputusan yang belum dijawab
1. Cara potong A / B / C (saran A).
2. Satuan lama: hari · hari & ½ hari · sampai jam.
3. Pencatat: mandor/admin di Proses Produksi saat setoran (saran) atau Admin saat rekap.
