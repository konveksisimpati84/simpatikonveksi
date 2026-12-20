# Alat uji & preview (tanpa database asli)

Menjalankan **aplikasi asli** (`index.html` hasil build) di browser otomatis dengan **data contoh**.
Semua permintaan ke Supabase dijawab data contoh dari `app.cjs`; host lain diblokir. Database asli tidak tersentuh.

## Persiapan (sekali per sesi)
```
bash scripts/uji/siapkan.sh        # pasang react, react-dom, supabase-js (versi sama dgn CDN) ke scripts/uji/.libs
```
Butuh Playwright + Chromium (sudah ada di lingkungan Claude Code cloud: `require('playwright')`).

## Uji dasar (jalankan sesudah setiap build)
```
node scripts/uji/cek-dasar.cjs
```
Membuka menu utama satu per satu, gagal bila ada error halaman / menu hilang / data contoh tidak tampil.

## Preview bergambar
```
node scripts/uji/preview-so-paket.cjs          # 6 gambar alur Sales Order + Paket  -> scripts/uji/hasil/preview-so-paket/
node scripts/uji/preview-invoice-sebutan.cjs   # invoice lama, invoice terkait SO, sebutan saat input
```
Bagian baru ditempel ke layar aplikasi asli (garis biru putus-putus + label BARU). Aplikasi & kode tidak diubah.

## File
- `app.cjs` – pembuka aplikasi + data contoh (order ORD-412/413/414, SMA Negeri 3 (contoh)). Tambah data contoh di `DATA`.
- `help.js` – fungsi bantu untuk menempel tampilan baru (gaya, label BARU, menu Sales Order).
- `hasil/` & `.libs/` tidak disimpan ke GitHub.

Lokasi lain: `UJI_APP=/path/index.html` dan `UJI_LIBS=/path/node_modules`.
- `preview-cetak-so-vs-invoice.cjs`: tampilan & cetak Sales Order dibanding Invoice (cetak invoice & kwitansi memakai fungsi cetak asli dari src/app.jsx).
- `uji-cari-biaya-exp.cjs`: uji pencarian nomor EXP di menu Biaya (gagal di v2026.12.12-6, lulus mulai v2026.12.13-1). `buka({ data: { kunci: [...] } })` menambah data contoh lain.
- `preview-paket-tanpa-so.cjs`: masukan produk Paket/Setelan di aplikasi sekarang tanpa Sales Order (Input Order, Proses Produksi, Pengiriman, Invoice).
- `preview-so-approval-dp.cjs`: SO dengan approval Admin Super, link customer + upload bukti DP, cek bukti, Input Order terkunci sampai DP diterima. `buka({ tamu: true, hash: "#..." })` membuka halaman link share tanpa login.
- `preview-so-rincian.cjs`: isian DP di form SO & akses Sales Order di Master Akun (dipakai di docs/rincian-konsep-sales-order.html).
- `preview-filter-baru-diinput.cjs`: cari EXP di Biaya + usulan "Baru diinput" di Dana Operasional (hasil di `docs/preview-dana-baru-diinput.html`).
- `uji-dana-baru-diinput.cjs`: Dana Operasional "Baru diinput" hanya untuk Super Admin; `buka({ user: {...} })` masuk sebagai akun lain.
- `uji-saldo-dana-konsisten.cjs`: audit — saldo dana operasional versi cepat harus sama dengan hitung langsung (data acak).
- `preview-absen-selfie.cjs`: konsep absen selfie (HP karyawan + admin). `buka({ mobile: true, user: { role: "Karyawan", linkedEmpId } })` untuk layar HP karyawan.
- `preview-absen-selfie-banding.cjs`: preview konsep absen selfie lama (persetujuan admin) untuk dibandingkan.
- `preview-absen-selfie-lokasi.cjs`: preview absen selfie dengan nama tempat dari Daftar Lokasi, halaman Absen di HP, Log Absensi gabungan.
- `preview-driver-transport-harian.cjs`: preview divisi Driver (transport harian ke Rekap Gaji SIJEK) & cara absen Marketing.
- `preview-shift-marketing.cjs`: preview shift Marketing + upah per jam (gaji harian, kurang/lebih jam otomatis).
- `preview-shift-jam-khusus.cjs`: preview Shift Jam Khusus + tipe gaji Per Jam (umum semua divisi); Log Absensi hanya jam.
- `preview-nomor-dokumen.cjs`: preview nomor satu induk SO/ORD/SJ/INV.
- `uji-sales-order-tahap1.cjs`: uji Sales Order Tahap 1 (menu, nomor SO-YYMM-NNNN, form satuan + paket, DP, simpan, ubah, batalkan, Price List, hak akses, HP).
- `screenshot-so-tahap1.cjs`: screenshot hasil Sales Order Tahap 1 (daftar, form, detail, Master Akun, HP).
- `uji-sales-order-tahap2.cjs`: uji Sales Order Tahap 2 (ajukan, angka Super Admin, panel persetujuan, revisi, setujui, cetak SO, approval diulang).
- `screenshot-so-tahap2.cjs`: screenshot hasil Sales Order Tahap 2.
- `uji-sales-order-tahap3.cjs`: uji Sales Order Tahap 3 (link customer buat/ganti/cabut, halaman link HP, upload bukti DP lewat fungsi uji so_kirim_bukti, cek bukti DP tolak/terima → Saldo DP + Kwitansi, catat DP manual).
- `screenshot-so-tahap3.cjs`: screenshot hasil Sales Order Tahap 3.
- `app.cjs` mendukung `rpc: { namaFungsi: (argumen, data) => hasil }` untuk mengganti fungsi Supabase lain saat uji, dan `select=kolom:data->kolom`.
- `uji-so-daftar.cjs`: Paket 1 A — daftar SO ke bawah (kelompok, urut, filter marketing, sisa hari, HP).
- `uji-kirim-per-setel.cjs`: Paket 1 B — pengiriman per setel, 1 SJ = 1 SO, nomor SJ-…-n, izin Admin, status SO, batal kirim terakhir.
- `uji-so-invoice-bayar.cjs`: Paket 1 C/D/E — Siap Ditagih (INV-…-K1/K2), cetak invoice gabungan, bayar dari invoice/SO (dibagi FIFO, uang muka), DP n / Pelunasan, hapus pembayaran Super Admin, link customer 5 angka + upload tagihan, kotak Pesanan berjalan.
- `uji-panduan.cjs`: Paket 2 — tombol ❓ Panduan, sambutan pertama kali, tur sorotan (Lanjut/Kembali/Lewati/Selesai), tawaran tur per menu + sakelar, 💬 Tanya (cari, jawaban, Tunjukkan caranya, tidak ketemu → WA + dicatat), Karyawan di HP (langkah menu yang tidak dimiliki dilewati), tanpa simpan ke Supabase. `app.cjs` mematikan sambutan di uji lain kecuali `buka({ panduan: true })`.
- `uji-so-tampilan.cjs`: tampilan baru Detail SO & form SO — kartu atas (deadline, 6 tahap, uang), Langkah berikutnya, tab iPad/HP & 2 kolom komputer, bar tombol bawah + ⋯, pembayaran garis waktu (⋯ Lainnya, Pelunasan), pesan WA dilipat; tab di komputer (bukti menunggu → tab Bayar); form ①–④, deadline +14, harga beda kuning, barang diringkas, Periksa, 📤 Simpan & ajukan (status menunggu + riwayat), HP/iPad tidak melebar.
- `uji-so-revisi.cjs`: Input Order kunci barang lengkap + order sisa/tambahan + pengaman simpan; Revisi SO (Admin → approval Super Admin, tolak/setujui, Super Admin langsung), pcs diorder terkunci, sisa tagihan, cetak "(Revisi N)"; detail SO ringkas di komputer.
- `uji-bayar-foto-wajib.cjs`: foto bukti wajib di SO & Invoice, maks. 3, Super Admin tanpa foto + alasan, "👤 Dicatat oleh", pembayaran lama "+ Tambah foto". `buka.fotoUji` = gambar PNG kecil untuk diunggah di uji.
- `uji-hpp-draf.cjs`: hitungan HPP pulih sesudah pindah menu, ↺ Mulai baru.
- `uji-produksi-popup-info.cjs`: popup Ambil/Setor menampilkan jumlah (target, sudah diambil, sisa, pengambil / diambil, sudah setor, belum setor).
- `uji-produksi-tampilan.cjs`: Proses Produksi baru — ringkasan atas, ▦ Kartu / ☰ Daftar (diingat setelah dibuka ulang), chip tahap + jumlah, warna dilipat, kartu bergambar (tahap ✓/●/○, Tahap X dari Y, 👥), daftar komputer & HP, gambar kecil bisa diperbesar, detail langkah tahap, kotak karyawan (nonaktif tidak tampil), popup Tugaskan (peringatan order lain), Batal, ↩ Batalkan 5 detik, popup Lepas.
- `uji-karyawan-nonaktif.cjs`: karyawan Nonaktif tidak tampil di Absensi Finger (Log, Penugasan Shift, Cek Scan Asli), Input Kinerja, Dana Operasional; yang masih punya scan/kasbon tetap tampil berlabel; tombol Tampilkan nonaktif; chip Aktif/Nonaktif/Semua di Data Karyawan.
- `uji-so-hapus-dp-kembali.cjs`: hapus DP di SO — alasan wajib, belum ada order → kembali Menunggu DP (Saldo DP dikoreksi, riwayat, kotak keterangan, terkunci di Input Order), sudah ada order → tetap produksi + tanda ⚠️ DP belum masuk (detail & daftar), tanda hilang setelah DP baru, link customer menagih DP lagi + alasan bila dicentang.
- `uji-so-desain.cjs`: gambar desain per barang di SO (detail & form; paket per isi) tersimpan sebagai penanda `img:ds:` (data SO tanpa isi gambar), riwayat, SO dibatalkan hanya lihat, Input Order dari SO terisi otomatis & order memakai gambar yang sama.
- `uji-tempel-seret-gambar.cjs`: tempel (Ctrl+V) & seret gambar — kotak desain Input Order (petunjuk + 📋 Tempel, kotak aktif, 2 kotak → "Klik dulu", seret menyala → terpasang, ganti gambar), teks biasa tidak diganggu, lepas di luar kotak diabaikan; SO Catat pembayaran: tempel foto bukti, foto sama 2x di form, ⚠️ Foto dobel dengan SO lain (tetap tersimpan), foto lain tanpa peringatan; HP tanpa petunjuk. Foto: `foto-tempel-seret-gambar.cjs`.
- `uji-so-hapus-permanen.cjs`: hapus SO permanen — tombol hanya Super Admin; SO tersambung 6 tahapan merah + 🔒 terkunci; Buka → Tab Bayar / Pengiriman; SO hanya order → hanya tahap order merah; SO bersih: alasan wajib, nomor salah ditolak, huruf kecil diterima; tanda hapus + link dikosongkan + riwayat; hilang dari daftar, masuk Catatan SO dihapus; SO batal bisa dihapus; hapus DP lewat Tab Bayar → bersih → terhapus; nomor SO berikutnya tidak dipakai ulang; link customer "tidak ditemukan". Foto: `foto-hapus-so-permanen.cjs` (`hasil/hapus-so-permanen-jadi/`).
- `app.cjs` menekan otomatis tab detail SO (Pesanan/Bayar/Kirim/Link/Riwayat) yang berisi elemen sebelum klik/isi di dalamnya.
- `preview-so-tab-komputer.cjs`: preview detail SO di komputer memakai tab (A: seperti iPad, B: tab kolom kanan).
- `preview-rekap-vendor.cjs` (20 Des): usulan tab 📋 Rekap Vendor di Pembelian Bahan — rekap seluruh tagihan 1 vendor + cek nota/pembayaran dobel, cetak/PDF & WA untuk vendor. Dibuat di atas v2026.12.14-2 (`UJI_APP=<index.html v2026.12.14-2>`). Belum dikerjakan, menunggu persetujuan.
- `preview-umsa-branding.cjs` (20 Des): usulan aplikasi yang sama untuk usaha lain "UMSA Garment" (logo pemilik di `aset-preview/`, warna ungu & emas) — login, komputer, HP, ikon & kop cetak. Nama/logo/warna hanya ditempel di browser uji; kode aplikasi belum diubah, menunggu persetujuan.
