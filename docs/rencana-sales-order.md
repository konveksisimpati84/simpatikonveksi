# Rencana (DITUNDA): Sales Order, Instansi, Input Order & Siap Ditagih

Status: **ditunda oleh pemilik (9 Des 2026)**. Belum ada kode yang dibuat.
Kata kunci untuk melanjutkan: **"lanjutkan rencana Sales Order"**.
Preview lengkap: `docs/rencana-sales-order.html` (buka di browser).

## Inti
1. **Sales Order (menu baru, sebelum Input Order):** pemesan (Klien), instansi, marketing, deadline, rincian per jenis (ukuran, qty, harga jual dari Price List, diskon), DP → masuk Saldo DP Klien bertanda nomor SO, cetak/WA konfirmasi & kuitansi DP, status otomatis (Baru → Produksi → Sebagian dikirim → Selesai), tidak bisa dihapus bila sudah ada DP/order/invoice (hanya Batalkan). Nomor `SO-YYMM-0001`.
2. **Data Master → tab "Klien & Instansi" dipecah 2 sub-tab:** Klien (Pemesan = yang ditagih: invoice, Saldo DP, piutang, Price List) dan Instansi / Sekolah (pemilik pesanan: Input Order, Tracking, link customer, Biaya per instansi, saran bahan). Daftar instansi awal otomatis dari order lama; "nama lain" lama tetap terbaca; link tracking lama tetap berlaku; 🧹 Rapikan nama instansi (aturan "nama lain", data order tidak diubah).
3. **Input Order:** isian tetap. Tambahan: pilihan "Dari Sales Order" / "Langsung (tanpa SO)", kolom Nama Pemesan. Dari SO: instansi, jenis, ukuran, marketing, deadline terisi (bisa diubah, beda dari SO diberi tanda). 1 jenis SO = 1 order. Harga jual tidak tampil di Input Order/SPK/Antrean/Tracking/link customer. Order tanpa SO bertanda "tanpa SO" + tombol "Buat SO dari order ini".
4. **Invoice → tab "Siap Ditagih":** dari Surat Jalan yang belum ditagih; Buat Invoice otomatis (harga SO, DP SO dipotong lewat Saldo DP yang sudah ada), kiriman bisa digabung; kiriman mencatat invoice penagihnya (cegah tagih dobel), hapus invoice → kembali ke daftar. Surat Jalan lama tidak otomatis masuk (cegah tagih dobel). Invoice manual tetap ada.
5. **Data lama** tidak dipindah/diubah. **Keuangan tetap:** SO tanpa jurnal; DP = Uang Muka Pelanggan (2-1500); pendapatan saat invoice; Tutup Buku berlaku.

## Tahapan (disarankan)
- Tahap 1: sub-tab Klien/Instansi + Rapikan nama instansi + menu Sales Order + DP + akses menu SO.
- Tahap 2: Input Order dari SO / langsung, Nama Pemesan, status SO, Buat SO dari order.
- Tahap 3: Siap Ditagih → Invoice + potong DP + gabung kiriman; laba per order di Laporan Per Order.
Setiap tahap: tes baru (gagal di versi lama), regresi, cek angka keuangan sama, cek kecepatan, README, deploy, tunggu "aman, lanjut". Admin unduh Backup sebelum deploy tahap 1.

## Keputusan (saran, belum dikonfirmasi pemilik)
| Pertanyaan | Saran |
|---|---|
| Cara pengerjaan | A bertahap 3 tahap |
| Master instansi | A sub-tab terpisah |
| Wajib SO sebelum Input Order | A tidak wajib (bisa diubah nanti) |
| Invoice dari kiriman | keduanya (per Surat Jalan / gabung) |
| Akses Sales Order | Admin, Marketing, Keuangan |
| Nomor SO | SO-2612-0001 |
