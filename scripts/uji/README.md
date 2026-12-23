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

## [UMSA]
```
node scripts/uji/uji-umsa-merek.cjs     # nama, logo, warna ungu-emas, ikon, database UMSA (bukan Simpati), server absensi UMSA
node scripts/uji/screenshot-umsa.cjs 2  # gambar login, dashboard, Sales Order, Invoice, Cek Pembayaran, HP -> scripts/uji/hasil/umsa/
node scripts/uji/uji-umsa-salin-simpati.cjs   # Data Master › Salin dari Simpati (Simpati TIRUAN: opsi app.cjs `simpati`, `simpatiGagal`)
node scripts/uji/screenshot-salin-simpati.cjs # gambar hasil -> docs/hasil-salin-dari-simpati.jpg
```

## Preview bergambar
```
node scripts/uji/preview-so-paket.cjs          # 6 gambar alur Sales Order + Paket  -> scripts/uji/hasil/preview-so-paket/
node scripts/uji/preview-invoice-sebutan.cjs   # invoice lama, invoice terkait SO, sebutan saat input
```
Bagian baru ditempel ke layar aplikasi asli (garis biru putus-putus + label BARU). Aplikasi & kode tidak diubah.

## File
- `app.cjs` – pembuka aplikasi + data contoh (order ORD-412/413/414, SMA Negeri 3 (contoh)). Tambah data contoh di `DATA`. Pilihan: `path` (mis. `/katalog/rina`), `init` (skrip sebelum halaman dibuka), `simpan` (tulisan ke app_data diingat), `storage` / `storageGagal` (Supabase Storage tiruan); hasil `rek` mencatat baca/tulis/unggahan.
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
- `uji-rekap-vendor.cjs` (20 Des, v2026.12.20-1): Pembelian Bahan › 📋 Rekap Vendor — total/dibayar/sisa, nota lama tanpa rincian, cek dobel 4 jenis, centang, WA, cetak, mode tanggal, "Bukan dobel" (Admin saja, tetap tersimpan sesudah edit), Buka nota & kembali, kolom No. Nota dari Vendor + peringatan saat simpan, HP. Gagal di v2026.12.14-2, lulus mulai v2026.12.20-1.
- `preview-katalog.cjs` (20 Des, usulan): usulan menu 🛍️ Katalog (admin upload foto & info produk) + halaman katalog customer konsep 3D (`aset-preview/katalog-contoh.html`: jajaran melengkung, warna latar ikut produk, putar depan/belakang, kartu miring, Daftar Pesan → WhatsApp). Hasil: gambar, video `katalog-3d.mp4` & `katalog-customer.html`. Revisi 2–3: tanpa Daftar Pesan & tanpa harga, konsultasi ke marketing. Sudah dikerjakan di v2026.12.20-2 (lihat di bawah).
- `uji-katalog.cjs` (20 Des, v2026.12.20-2): menu 🛍️ Katalog + halaman customer `/katalog` & link pribadi `/katalog/<marketing>` — hanya produk Tampil + berfoto, tanpa harga, hanya data katalog yang diunduh (bukan order/karyawan), geser model, kategori, titik detail → zoom (foto besar baru diunduh saat zoom), ketuk 2× kembali, Tanya → pilih marketing → WA berisi nama produk, link pribadi langsung WA marketing itu, katalog kosong; admin: Tampil/sembunyi, upload foto → 2 ukuran JPEG (≤130/≤380 KB), titik detail, simpan, Tim Marketing dari divisi Marketing (WA dari Data Master, tanpa gaji), salin link pribadi, Unduh QR (pustaka dimuat saat ditekan), kotak SQL bila Storage belum siap, akun tanpa izin, HP. Gagal di v2026.12.20-1, lulus mulai v2026.12.20-2.
- `katalog-contoh.cjs`: data & foto contoh Katalog (foto model dibuat dari ilustrasi `aset-preview/katalog-contoh.html`), dipakai `uji-katalog.cjs` & `preview-katalog-aplikasi.cjs`.
- `preview-katalog-aplikasi.cjs` (20 Des): gambar laporan Katalog dari aplikasi asli (customer HP & komputer, link pribadi, admin produk/edit/tim, QR, HP admin) → `hasil/preview-katalog-aplikasi/`.
- `preview-tombol-kembali.cjs` (20 Des): preview audit halaman tanpa tombol kembali di aplikasi terpasang iPad/iPhone + usulan (bar "‹ Kembali ke aplikasi", bar di jendela cetak, tombol jaring pengaman, Simpan/Bagikan) → `hasil/preview-tombol-kembali/`. Kode aplikasi tidak diubah.
- `uji-tombol-kembali.cjs` (20 Des): uji tombol kembali di aplikasi terpasang iPad (lapisan link, bar jendela cetak, "‹ Ke aplikasi", lembar Bagikan) + browser biasa tetap sama. Gagal di v2026.12.20-2.
- `preview-tombol-kembali-hasil.cjs` (20 Des): gambar hasil tombol kembali dari aplikasi asli → `hasil/preview-tombol-kembali-hasil/`.
- `preview-kemampuan-jahit.cjs` (20 Des): preview usulan Laporan Kinerja › "🧵 Kemampuan Karyawan" (pcs per karyawan per jenis produk per hari/minggu/bulan, ≈ pcs/hari, rincian, atur jenis) → `hasil/preview-kemampuan-jahit/`. Kode aplikasi tidak diubah.
- `uji-kemampuan-karyawan.cjs` (20 Des): uji tab 🧵 Kemampuan Karyawan (periode, ≈ pcs/hari, ⭐, hadir, rincian, tahap, atur jenis + simpan, cetak, kartu HP, akun Karyawan tidak melihat). Gagal di v2026.12.20-3.
- `preview-kemampuan-hasil.cjs` (20 Des): gambar hasil Kemampuan Karyawan dari aplikasi asli → `hasil/preview-kemampuan-hasil/`.
- `preview-katalog-putih.cjs` (20 Des): audit "Lihat sebagai customer" putih kosong di aplikasi terpasang iPad (netlify.toml `X-Frame-Options: DENY` memblokir lapisan) → sekarang / sesudah SAMEORIGIN / usulan jaring pengaman → `hasil/preview-katalog-putih/`. Kode aplikasi tidak diubah. `app.cjs` kini bisa meniru header Netlify (`netlify: true`).
- `uji-lapisan-netlify.cjs` (20 Des): lapisan "‹ Kembali ke aplikasi" dengan header Netlify asli tidak putih + panel cadangan bila diblokir (Buka langsung, WA) + browser biasa tetap. Gagal di v2026.12.20-4. `UJI_TOML=path` untuk netlify.toml lain.
- `preview-lapisan-hasil.cjs` (20 Des): gambar hasil perbaikan lapisan di iPad → `hasil/preview-lapisan-hasil/`.
- `preview-katalog-lemot.cjs` (20 Des): audit katalog customer di HP — "Zoom & Periksa" terpotong bila ≥5 foto, dan katalog lambat (rem darurat koneksi terpicu saat pindah halaman) → `hasil/preview-katalog-lemot/`. Kode aplikasi tidak diubah. `app.cjs` kini bisa memperlambat prosesor (`cpu: 6`).
- `uji-katalog-cepat.cjs` (21 Des): katalog HP — zoom pas layar dengan 6 foto (390 & 360 px), komputer 2 kolom, rem darurat tidak menyala saat halaman ditinggalkan tapi tetap menyala untuk putus biasa & 503, katalog tampil duluan saat logo/nama lambat. Gagal di v2026.12.20-5. `app.cjs`: opsi `tunda: [{pola, ms, putus}]`, `server503: pola`.
- `uji-gaji-driver-total.cjs` (21 Des): link Rekap Gaji Driver — baris TOTAL GAJI sebelum potongan (urutan, angka), keterangan rumus di GAJI DITERIMA, apresiasi "Total Gaji", tanpa potongan = tidak berubah, rekap lama, angka tidak cocok = rumus disembunyikan, nota Cetak/PDF (isi srcdoc ditangkap, pustaka PDF tiruan) dan pesan WA dari menu SIJEK (window.open ditangkap). Gagal 8 cek di v2026.12.21-1. Gambar: `preview-gaji-driver-total.cjs` (usulan), `preview-gaji-driver-total-hasil.cjs` (hasil).
- `uji-approval-bayar-invoice.cjs` (21 Des): pembayaran invoice — foto wajib (Simpan terkunci tanpa foto, DP di form edit), kasir: tanda ⏳ menunggu cek / ❌ ditolak + alasan, pembayaran & DP yang disetujui terkunci, DP lama tanpa foto tetap bisa disimpan, form edit tidak menimpa cicilan; Super Admin: tab Cek Pembayaran (angka, kartu, foto), Setujui, Tolak (alasan wajib, DP batal → `dpDitolak`), Buka Invoice + Rincian, Setujui yang dipilih, filter, input Super Admin langsung disetujui; foto DP dipindah ke `img:idp:`. Data dibaca dari cache IndexedDB. Gagal di v2026.12.21-2. Gambar: `preview-approval-bayar-invoice.cjs` (usulan), `preview-approval-bayar-invoice-hasil.cjs` (hasil).
- `uji-server-absensi-cadangan.cjs` (21 Des): server absensi dengan 2 "PC" + cloud tiruan lokal (3 port, berbagi data) — PC 2 ketinggalan tidak menimpa cloud, mesin pindah PC tanpa scan hilang, cek kecil tanda `_kirim`, scan sama tidak dobel, scan dihapus tetap terhapus, internet mati tidak mengirim, Ctrl+C mengirim sisa. Berjalan ±2,5 menit (`timeout 500 node ...`). `UJI_SERVER=path` untuk menguji file lain; uji menolak (keluar kode 2) file server tanpa `SUPABASE_URL_UJI`/`PORT_ABSENSI` agar tidak pernah mengirim ke Supabase asli. Gagal 12 cek di server lama. Perlu `express` & `cors` (pasang bersama paket build).
- `uji-server-absensi-hp.cjs` (21 Des): server di HP Android — `--sesekali` minta 31 hari & berhenti sendiri (SELESAI), penanda `_timestamps` sesudah kiriman terakhir, IP tak terbaca (preload `os.networkInterfaces` gagal), internet mati / mesin tidak terhubung → peringatan di batas waktu, mesin menolak batas tanggal, mode PC tidak berubah + Ctrl+C mengirim penanda, dan pemasang `pasang-absensi.sh` (HOME sementara, `pkg` tiruan, npm install sungguhan, pasang ulang aman, tombol widget). Mesin AT-620 tiruan. ±1,5 menit. Gagal 13 cek di server sebelumnya. Pengaman SUPABASE_URL_UJI sama.
- `preview-katalog-cepat-hasil.cjs` (21 Des): gambar hasil katalog HP 6 foto → `hasil/preview-katalog-cepat-hasil/`.
- `cek-dasar.cjs` dengan `UJI_TERPASANG=1`: semua menu dibuka seperti aplikasi terpasang di iPad.
