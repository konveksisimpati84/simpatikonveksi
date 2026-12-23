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
- `preview-absensi-selfie.cjs` (23 Des): preview usulan Absensi Selfie — link pribadi karyawan di HP (selfie, GPS, pesan gagal) + tab "📸 Selfie" di menu Absensi Finger (cek, setujui/tolak, kelola link) → `hasil/preview-absensi-selfie/`, gambar di `docs/preview-absensi-selfie.jpg`. Kode aplikasi tidak diubah.
