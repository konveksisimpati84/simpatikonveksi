# Serah Terima — Aplikasi Konveksi Simpati

Dibuat 13 Des 2026. Cabang kerja: `claude/material-purchase-flow-audit-u4155z`.
Isi di sini dirangkum dari riwayat commit, `README.md`, dan percakapan dengan pemilik.
Bagian yang tidak bisa dipastikan diberi tanda **(belum pasti)**.

---

## 1. Fitur yang sudah selesai & versi yang dipakai

### Versi yang dipakai di Netlify

- **Dasar yang dipakai sekarang:** v2026.12.10-3 (commit `e7cf9d4`), ditambah perbaikan di bawah ini.
  Dasar ini dipakai mulai 12 Des 2026.
- **Versi kode terakhir:** **v2026.12.12-6** (commit `498f449`).
  - File zip deploy terakhir yang dikirim ke pemilik adalah versi ini (12 Des 2026).
  - **Sudah pasti (13 Des 2026):** pemilik mengirim zip yang di-deploy ke Netlify; `index.html` & `sw.js` di dalamnya
    sama persis dengan commit `498f449` (v2026.12.12-6).
- **Versi baru yang disimpan (tidak dipakai sekarang):** **v2026.12.12-1** (commit `e9df34a`,
  penanda permanen: cabang **`claude/simpan-finishing-5-tahap`**).
  Cara memakainya lagi ada di `docs/versi-tersimpan.md`.

### Ditambahkan di atas dasar v2026.12.10-3

| Versi | Commit | Isi |
|---|---|---|
| v2026.12.12-3 | `ec2169f` | Tahap **Sablon** & **Bordir** dipisah jadi 2 tahap. Upah per titik (🎯 Rinci titik + tarif standar di Pengaturan). **Pasang Kancing** disembunyikan dari order baru. Order lama tetap tampil "Sablon / Bordir". |
| v2026.12.12-4 | `bd3dc5d` | Tab **🧺 Di Finishing** di Proses Produksi: order & ukuran yang sudah setor jahit, tanda lengkap/belum lengkap, centang, target tanggal, cetak Daftar Kerja Finishing, kirim WA. |
| v2026.12.12-5 | `fcc9a7f` | Cetak Daftar Kerja Finishing: kolom tanda tangan tanpa garis. |
| v2026.12.12-6 | `498f449` | Database Bahan: ✏️ edit penulisan per bahan, 🏷️ cetak stiker stok bahan (logo + nama + subjudul). Menu **Stock Barang** disembunyikan. |

### Fitur besar yang sudah ada sebelumnya (ikut di dasar v2026.12.10-3)

Rincian lengkap ada di `README.md` → "Changelog Versi Terbaru".

- **Pembukuan Tahap 1–4:**
  - Tahap 1: kategori wajib, Laba Rugi akrual.
  - Tahap 2: Kas Tunai / Bank BCA / Dana Op.
  - Tahap 3: jurnal otomatis, Neraca, Arus Kas, Buku Besar, Aset Tetap, Investor, Jurnal Manual, Tutup Buku.
  - Tahap 4: Export Excel/PDF, Paket Akuntan.
- **Laporan Keuangan baru:** Ringkasan, Pusat Laporan, Umur Piutang/Hutang, 🔒 Kunci Biaya.
- **Bahan:** 1 kartu = Nama · Kode · Warna, Pilih bahan, Rapikan data lama, input bahan sederhana.
- **Daftar Belanja:** harga terakhir, subtotal & estimasi, bahan manual.
- **SIJEK:** paket gaya Gojek, banyak tujuan, catatan di titik Dari, pekerjaan di luar SIJEK, rekap gaji & kasbon.
- **Lain-lain:**
  - Komisi marketing berubah sesudah rekap → masuk Input Kinerja.
  - Share Link Marketing.
  - Kalkulator HPP dengan Tempat Sampah 30 hari.
  - Export Excel di beberapa menu.

### Hanya ada di v2026.12.12-1 (tidak ada di versi yang dipakai sekarang)

- Finishing Produksi borongan Bagian 1–5B:
  - papan admin, HP karyawan, absen/jam kerja, Ikut Harian;
  - notifikasi, Monitor/TV, paket setelan/toga, template harga finishing;
  - papan rapi, 📊 Kemampuan karyawan, pengaman paket (v-11).
- Di versi lama, proses finishing kembali memakai tahap **Finishing** biasa di Proses Produksi.

---

## 2. Belum selesai / masih bermasalah

### Masalah yang masih terbuka

1. **Push ke GitHub ditolak (HTTP 403) di akun lama — sudah teratasi (13 Des 2026).**
   - Pekerjaan dilanjutkan di akun baru; push ke cabang kerja berhasil.
   - File yang **hilang** (tidak sempat naik): `docs/rencana-so-setelan.html` (commit `f692345`) dan preview
     `di-finishing-gambar.html`. Bila dibutuhkan, buat ulang dari catatan di dokumen ini.
   - Kode aplikasi v2026.12.12-6 aman di GitHub.
2. **Tab Di Finishing: order yang sudah dikirim kadang masih muncul.**
   - Penyebab: setor finishing tidak dicatat, atau datanya dibuat di versi 5 tahap (v2026.12.12-1).
   - Usulan perbaikan (menunggu jawaban pemilik): hitungan selesai = nilai terbesar dari setor finishing, setor packing, atau yang sudah dikirim.
   - Usulan lain (preview `di-finishing-gambar.html`), menunggu jawaban:
     - gambar produk ikut di cetakan;
     - tombol ✅ Siap kirim.
3. **Uji otomatis lama tidak ada di GitHub** (dulu hanya di sesi akun lama, termasuk uji "kategori" yang sudah usang).
   - Pengganti mulai 13 Des 2026: `scripts/uji/` (lihat bagian 5). Uji fitur baru disimpan di sana.
4. **Bank BCA di Neraca (sudah diaudit, bukan bug).**
   - Kartu "Mulai Pembukuan" hanya menampilkan saldo awal.
   - Pembayaran invoice ke BCA masuk ke Neraca & Buku Besar Bank BCA.
   - Pembayaran bertanggal **sebelum** tanggal mulai pembukuan tidak dihitung.
   - Ditawarkan (belum dikerjakan): catatan penjelasan di kartu Mulai Pembukuan.

### Rencana yang ditunda pemilik

Lanjutkan hanya bila diminta.

- **Sales Order** + Master Instansi + Input Order dari SO + Siap Ditagih.
  - Dokumen: `docs/rencana-sales-order.md/.html`.
  - Kata kunci: "lanjutkan rencana Sales Order".
  - Keputusan yang belum dijawab:
    - 3 tahap;
    - sub-tab instansi;
    - SO tidak wajib;
    - invoice per SJ atau gabung;
    - akses Admin/Marketing/Keuangan;
    - nomor `SO-2612-0001`.
- **Setelan / Paket di Sales Order** (dipesan 1, diproduksi jadi beberapa order, dikirim & ditagih per paket).
  - Dokumen: `docs/rencana-so-paket.html` (disusun ulang 13 Des 2026; file lama `rencana-so-setelan.html` hilang). Sebutan "Setelan" bisa diganti "Paket" lewat Pengaturan.
  - Pertanyaan yang belum dijawab:
    1. Jumlah tiap isi wajib sama?
    2. Kirim satuan boleh (khusus Admin)?
    3. Harga per setel + pembagian perkiraan ke tiap isi?
- **Absen Selfie** (kamera, GPS, persetujuan admin, masuk Absensi Finger).
- **SIJEK Driver** (akun driver, tawaran tugas berdering, posisi di peta) dan **SIJEK Customer** (pesan sendiri seperti Gojek/Grab). Pertanyaan konsep belum dijawab.
- **HPP Ukuran** & kebutuhan bahan per ukuran. Kode lama ada di commit `4ed5831`.
- **Performa absensi:** unduhan dipecah per bulan, Biaya diringankan.
- **Target harian multi-tim.** Dibatalkan; kode lama ada di commit `e76ea5c`.
- **Helper membantu borongan.** Dokumen: `docs/rencana-helper-borongan.md`.
- **Finishing Produksi.** Sudah dibuat di v2026.12.12-1. Bisa dibawa kembali bila pemilik meminta versi baru lagi.

---

## 3. Permintaan & aturan pemilik yang harus selalu diingat

### Cara kerja

- **Preview dulu.** Bila pemilik minta "penjelasan / preview dulu", buat gambaran tampilan nyata di aplikasi dan **jangan mengerjakan** sebelum ada persetujuan ("kerjakan", "sesuai saran", "aman, lanjut").
- **Kerjakan dengan hati-hati.** Setelah selesai, cek & audit menyeluruh: bug dan kesalahan perhitungan.
- **Aplikasi tidak boleh jadi lemot** di HP karyawan maupun PC.
- **Biaya Supabase (egress / compute) tidak boleh naik.**
- **Jawab singkat, bahasa Indonesia, mudah dipahami.** Pemilik bukan orang teknis.
- **Laporan selesai** berisi: apa yang berubah, hasil uji, tingkat risiko, nomor versi, pengingat *refresh* semua perangkat. Lalu kirim file zip deploy + tangkapan layar.
- **Jujur.** Bila ada yang gagal atau belum dicek, katakan.

### Aturan teknis (lihat juga `CLAUDE.md`)

- `index.html` adalah hasil build; jangan diedit langsung.
  - Yang diedit: `src/app.jsx` / `src/index.template.html`.
  - Lalu jalankan `node scripts/build.cjs`; nomor versi naik otomatis.
- Commit `src/`, `index.html`, `README.md`, lalu push ke cabang kerja.
- README diperbarui setiap ada fitur baru (bagian fitur + changelog).
- Setiap fitur punya uji otomatis baru. Uji itu harus gagal di build sebelumnya dan lulus di build baru, lalu uji regresi lama dijalankan.
  - Simpan uji di `scripts/uji/` (bukan hanya di sesi), lalu jalankan `node scripts/uji/cek-dasar.cjs` sesudah setiap build.
- Zip deploy berisi `index.html` + `sw.js`, untuk diunggah lewat Netlify Drop.
- Jangan memanggil database Supabase asli saat uji.
- **Jangan pernah meminta service_role key.** Google API key tidak dikirim lewat chat.
- **Data pribadi** (email pemilik, nomor HP) tidak ditulis di dokumen atau dikirim ke layanan luar. Pakai contoh / placeholder.
- Hindari kelas Tailwind yang bertabrakan. jsPDF, Chart.js, Font Awesome dimuat saat dibutuhkan.

### Keputusan pemilik yang masih berlaku

- Pasang Kancing **disembunyikan** dari order baru. Order lama yang memakainya tetap tampil.
- Sablon & Bordir **dua tahap terpisah**, upah dihitung per titik.
- Menu **Stock Barang disembunyikan**.
- Stiker stok bahan memakai format: logo + nama perusahaan + subjudul.
- Kolom tanda tangan di cetakan **tanpa garis**.
- v2026.12.12-1 "sudah bagus" dan **harus tetap disimpan**. Pemilik akan memintanya lagi suatu saat.

---

## 4. Alasan kembali ke v2026.12.10-3 setelah v2026.12.12-1

- **Keputusan pemilik, 12 Des 2026, bersifat sementara.**
  - Kata pemilik: *"versi baru sudah bagus suatu saat saya minta lagi ya, tolong di simpan data terakhir versinya … sekarang saya sementara mau pakai versi yang lama ini"*.
  - Bukan karena versi baru rusak.
  - **Alasan rinci tidak disebutkan pemilik.**
- **Latar belakang dari percakapan 11 Des 2026.** Ini catatan Claude, bukan alasan yang dinyatakan pemilik.
  - v2026.12.12-1 mengganti tahap Finishing dengan Finishing Produksi borongan 5 tahap. Perubahan ini besar untuk alur kerja karyawan dan admin.
  - Selama uji coba ditemukan beberapa kendala, lalu diperbaiki di v-9 dan v-11:
    - paket setelan/toga tidak muncul di HP saat packing;
    - tahap yang dilewati;
    - catatan tanpa upah;
    - order cara lama tidak muncul di cara baru.
- **Yang dilakukan:**
  1. Kode v2026.12.12-1 disimpan di commit `e9df34a`, cabang `claude/simpan-finishing-5-tahap` (lihat `docs/versi-tersimpan.md`).
  2. Cabang dikembalikan ke dasar `e7cf9d4` (commit `eb62c0f`).
  3. Permintaan baru pemilik dikerjakan di atas dasar lama: Sablon/Bordir, Di Finishing, Database Bahan.
- **Bila nanti kembali ke v2026.12.12-1:**
  - Perubahan sesudah 12 Des harus dibawa ke sana: Sablon/Bordir terpisah + upah titik, tab Di Finishing, edit bahan & stiker, tanda tangan tanpa garis.
  - Data order yang dibuat di versi lama perlu dicek, terutama tahap finishing.
  - Cek apakah fungsi server Supabase `finishing_ambil` / tabel `finishing_klaim` dan fungsi cek absen
    (README v2026.12.12-1, bagian "Fungsi server Finishing Produksi") masih terpasang; bila belum, pasang lagi.

---

## 5. Cara pindah akun Claude (pemilik memakai 2 akun)

GitHub adalah tempat simpan bersama. **Hanya satu akun yang bekerja dalam satu waktu.**

### Sebelum pindah (di akun yang sedang dipakai)
- Pemilik mengetik: **"simpan semua ke GitHub dan perbarui serah terima"**.
- Claude lalu:
  1. commit & push semua perubahan ke cabang `claude/material-purchase-flow-audit-u4155z`;
  2. memperbarui dokumen ini: pekerjaan yang sedang berjalan, yang belum selesai, keputusan pemilik terbaru, nomor versi terakhir & zip yang sudah dikirim;
  3. memastikan preview/uji baru tersimpan di `docs/` atau `scripts/uji/`, bukan hanya di sesi.
- Sebaiknya minta "simpan" setiap satu bagian selesai, jangan menunggu token habis.

### Saat mulai di akun lain
- Pemilik mengetik: **"lanjutkan aplikasi Simpati, baca docs/serah-terima.md di cabang claude/material-purchase-flow-audit-u4155z"**.
- Claude lalu:
  1. sambungkan repo `konveksisimpati84/simpatikonveksi`, ambil cabang kerja terbaru (bukan `main`);
  2. baca dokumen ini + `CLAUDE.md`;
  3. `bash scripts/uji/siapkan.sh` lalu `node scripts/uji/cek-dasar.cjs` → harus LULUS dan versi = versi terakhir di dokumen ini;
  4. bila push ditolak (HTTP 403): minta pemilik menyambungkan ulang GitHub di claude.ai/connect-github.

### Aturan
- Jangan bekerja di 2 akun bersamaan pada cabang yang sama.
- Zip deploy selalu dibuat dari kode yang sudah di-push, supaya Netlify = GitHub.
- Data aplikasi ada di Supabase; ganti akun Claude tidak mengubah data.
- Bila akun lama ternyata sempat push perubahan, ambil dulu (`git fetch`) sebelum mengerjakan apa pun.

### Alat uji & preview (`scripts/uji/`, lihat README di sana)
- Menjalankan aplikasi asli (`index.html`) dengan data contoh; permintaan ke Supabase dijawab data contoh dan sambungan langsung ke Supabase asli diputus.
- `cek-dasar.cjs`: buka semua menu utama, gagal bila ada error / menu hilang / data contoh tidak tampil.
- `preview-so-paket.cjs`, `preview-invoice-sebutan.cjs`: contoh cara membuat preview bergambar di layar aplikasi asli (bagian baru ditandai garis biru + BARU).

### Status terakhir (14 Des 2026)
- Versi terakhir: **v2026.12.13-1** (13 Des): menu Biaya, kotak Cari bisa memakai nomor EXP-... Zip sudah dikirim ke pemilik; deploy dilakukan pemilik.
- **v2026.12.14-2 (14 Des): Dana Operasional "🕐 Baru diinput", khusus Super Admin (akun `admin`)** — pilihan A dari pemilik.
  - Tombol di Riwayat Dana & Penggunaan Dana + tanda "🕐 Diinput dd/mm jj.mm"; akun lain tidak melihat apa pun yang baru. Uji `uji-dana-baru-diinput.cjs`.
  - Waktu input dihitung hanya saat dibutuhkan (diukur: +10–15 ms pada 3.600 data, hanya Super Admin). Tanpa data baru di Supabase.
  - Pemilik meluruskan: "filter nota di Biaya" = cari nomor EXP (v2026.12.13-1). Preview lama: `docs/preview-dana-baru-diinput.html`.
  - Audit 14 Des: saldo dana cepat = hitung langsung (`uji-saldo-dana-konsisten.cjs`), rumus invoice/biaya/nota dibaca ulang, tanggal pakai WIB, polling lama ringan & berhenti saat tab tersembunyi.
- **Paket tanpa Sales Order: DITUNDA (pending) oleh pemilik, 14 Des 2026.** Preview: `docs/preview-paket-tanpa-so.html` (pilihan B: paket = pengikat beberapa order biasa).
- **Sales Order + Paket/Setel: DITUNDA lagi (pending) oleh pemilik, 14 Des 2026.** Jangan dikerjakan sebelum pemilik membuka lagi ("lanjutkan rencana Sales Order").
  - Preview (urut terbaru): `docs/rincian-konsep-sales-order.html`, `docs/preview-so-approval-dp.html`, `docs/preview-cetak-so-vs-invoice.html`, `docs/panduan-alur-sales-order.html`, `docs/preview-input-dari-so.html`, `docs/preview-input-paket.html`, `docs/preview-invoice-sebutan.html`, `docs/preview-so-paket-aplikasi.html` (konsep awal: `docs/rencana-so-paket.html`).
  - Konsep terakhir yang dibahas:
    - 1 SO boleh campur satuan + paket; judul paket ditulis manual; tidak ada kolom sebutan (satuan "setel/paket" otomatis, bisa diubah);
    - order produksi dibuat lewat Input Order → "Dari Sales Order" (terisi otomatis, admin produksi melengkapi); 1 isi paket = 1 order;
    - invoice lama tetap di menu Invoice; invoice baru dari tab "Siap Ditagih"; SO hanya menautkan invoicenya;
    - cetak SO bergaya sama dengan invoice tapi "Konfirmasi Pesanan · Bukan Tagihan", 2 tanda tangan; bukti DP pakai Kwitansi Saldo yang ada;
    - approval Admin Super sebelum cetak/kirim link; link customer dengan upload bukti transfer DP; cek bukti (terima → Saldo DP + kwitansi, tolak → alasan);
      Input Order hanya dari SO yang DP-nya diterima (pengecualian "Izinkan produksi tanpa DP"). Butuh 1 fungsi SQL baru untuk upload dari link.
    - **Keputusan pemilik 14 Des:** setujui SO hanya Super Admin (akun `admin`, Protected); cek bukti DP = Kasir + Super Admin;
      DP diisi saat buat SO (kosong = sesuai customer, atau 10/20/30%/bebas); izinkan produksi tanpa DP khusus Super Admin.
    - **Rincian konsep final + 5 tahap:** `docs/rincian-konsep-sales-order.html` (1 dasar SO & akses, 2 approval + cetak,
      3 link customer + bukti DP, 4 Input Order dari SO, 5 pengiriman per setel + Siap Ditagih). Menunggu jawaban 3 pertanyaan
      (Input Order langsung hanya Admin? pembuat SO? rekening dari Pengaturan Cetak?) lalu "kerjakan tahap 1".
- Catatan: dokumen ini sempat rusak (isi tergandakan ~197 ribu baris, commit e61ff5c s/d f9c1641); dipulihkan 14 Des dari e92a046 + catatan di atas.

### 20 Des 2026 — Katalog Produk untuk customer (v2026.12.20-2, cabang `claude/versi-14-2-berjalan`)
- Pemilik: "Sesuai saran, kerjakan dengan link pribadi dan Unduh QR". Dibuat di versi berjalan (v2026.12.14-2 + Rekap Vendor v2026.12.20-1).
- Menu 🛍️ Katalog (tab Produk | Tim Marketing) + halaman customer `/katalog` & link pribadi `/katalog/<marketing>` + Unduh QR. Tanpa harga/bahan/ukuran (konsultasi WA ke marketing).
- Data: baris `app_data` `katalog`; foto di Supabase Storage bucket `katalog` → **pemilik perlu menjalankan SQL sekali** (`docs/sql-katalog.sql`, juga muncul di aplikasi saat upload pertama gagal).
- Ide "Tempel dari Claude" (Claude mengisi nama/keterangan/titik dari foto) **tidak** dikerjakan — pemilik kembali ke pembahasan katalog.
- Uji `uji-katalog.cjs` (53 cek), gambar `preview-katalog-aplikasi.cjs`. Nanti ikut digabung ke cabang terbaru (Sales Order) bersama Rekap Vendor.

### 20 Des 2026 — Tombol kembali di aplikasi terpasang iPad/iPhone (v2026.12.20-3, cabang `claude/versi-14-2-berjalan`)
- Keluhan pemilik: beberapa halaman yang dibuka di aplikasi (iPad, dipasang di layar utama) tidak bisa kembali → harus menutup aplikasi.
- Audit: 5 tombol link ke halaman aplikasi sendiri, ±36 jendela cetak/PDF, 4 unduhan (QR, PDF label, backup, PDF slip). WA & Maps aman.
- Pemilik: "Sesuai saran, kerjakan semua dengan hati hati" → usulan A–D dikerjakan di satu tempat pusat `installJaringKembali` (lihat README).
- Hanya aktif di aplikasi terpasang (display-mode standalone); unduhan lewat lembar Bagikan hanya iPad/iPhone. Browser biasa tidak berubah.
- Uji `uji-tombol-kembali.cjs` (32 cek; gagal di v2026.12.20-2), `cek-dasar` biasa & `UJI_TERPASANG=1`. Gambar: `preview-tombol-kembali.cjs` (usulan), `preview-tombol-kembali-hasil.cjs` (hasil).

### 20 Des 2026 — Kemampuan Karyawan (v2026.12.20-4, cabang `claude/versi-14-2-berjalan`)
- Permintaan pemilik: tahu kemampuan tiap karyawan menjahit (celana, jas almamater, kaos, dll) per hari/minggu/bulan. Preview usulan: `preview-kemampuan-jahit.cjs`.
- Pemilik bertanya sumber data → dijelaskan: dari ambil/setor di Proses Produksi (pcs = setor, periode = tanggal setor, kecepatan = pcs ÷ hari kerja ambil–setor).
- Pemilik: "Sesuai saran, kerjakan dengan hati hati" → tab 🧵 Kemampuan Karyawan di Laporan Kinerja (lihat README).
- Beda kecil dari preview: Rata-rata/hari = total ÷ hari pengerjaan (lebih tepat), Hadir hanya informasi dari Absensi Finger.
- Uji `uji-kemampuan-karyawan.cjs` (32 cek; gagal di v2026.12.20-3). Gambar hasil: `preview-kemampuan-hasil.cjs`.

### 20 Des 2026 — Perbaikan lapisan putih kosong di iPad (v2026.12.20-5, cabang `claude/versi-14-2-berjalan`)
- Pemilik mengirim foto iPad: Katalog › Lihat sebagai customer hanya bar "‹ Kembali ke aplikasi", isinya putih.
- Penyebab: `netlify.toml` `X-Frame-Options: DENY` memblokir halaman aplikasi sendiri di lapisan (iframe). Lolos uji karena alat uji belum meniru header Netlify (sekarang bisa: opsi `netlify` di `scripts/uji/app.cjs`).
- Preview `preview-katalog-putih.cjs`; pemilik: "Sesuai saran, kerjakan dengan hati hati".
- Dikerjakan: SAMEORIGIN + frame-ancestors 'self' di netlify.toml, panel cadangan (↗ Buka langsung / Bagikan ke WA) di `installJaringKembali`.
- Uji `uji-lapisan-netlify.cjs` (17 cek; versi 20-4 + netlify.toml lama gagal 6 cek). Gambar hasil: `preview-lapisan-hasil.cjs`.

### 21 Des 2026 — Perbaikan katalog customer di HP (v2026.12.21-1, cabang `claude/versi-14-2-berjalan`)
- Pemilik (foto HP Android): katalog terasa lebih lemot & "Zoom & Periksa" terpotong.
- Audit (`preview-katalog-lemot.cjs`): (1) 5+ foto kecil melebarkan kolom grid `1fr` → kotak zoom lebih lebar dari layar;
  (2) permintaan data yang terputus saat pindah/muat ulang halaman menyalakan rem darurat koneksi 30 detik → kueri logo/nama dicoba ulang 1+2+4 detik, katalog menunggu (uji: 8,4 → 1,5 detik).
- Pemilik: "Sesuai saran, kerjakan dengan hati hati" → `minmax(0,1fr)`, katalog tampil duluan, tanda `halamanSedangDitinggal` di penjaga fetch Supabase (beforeunload/pagehide, 4 detik).
- Uji `uji-katalog-cepat.cjs` (19 cek; gagal 10 cek di v2026.12.20-5). `app.cjs`: opsi `tunda` (tahan/putus jawaban), `server503`, `cpu`.

### 21 Des 2026 — Server Absensi Finger: PC cadangan (server-absensi 2026.12.21, cabang `claude/versi-14-2-berjalan`)
- Pemilik bertanya apakah bisa 2 PC (PC 2 cadangan saat PC 1 mati). Masalah lama: server mengunggah seluruh daftar lokal
  ke `absensiRawLogs` (menimpa), jadi PC yang datanya ketinggalan menghapus scan di cloud.
- Pemilik: "Sesuai saran, kerjakan dengan hati hati" → server menggabungkan dengan cloud sebelum mengirim
  (`pastikanSelarasCloud`, `gabungLog`), tanda unik `_kirim` di scan teratas + cek kecil `data->0->>_kirim`,
  internet mati = tidak mengirim. Aplikasi (`index.html`) tidak berubah.
- Uji `uji-server-absensi-cadangan.cjs` (17 cek, cloud tiruan lokal; server lama gagal 12 cek — diuji dengan salinan
  yang hanya diubah baris PORT & SUPABASE_URL ke variabel uji). **Jangan menjalankan file server tanpa variabel uji di container: alamatnya Supabase asli.**
- Panduan pemilik: `docs/panduan-pc-cadangan-absensi.html` (+ `.jpg`). Kedua PC wajib versi baru.

### 21 Des 2026 — Server Absensi di HP Android, nyala sesekali (server-absensi 2026.12.21-2, cabang `claude/versi-14-2-berjalan`)
- Pemilik: server di HP untuk sesekali menyala mengambil data & sebagai cadangan. Preview `docs/preview-server-hp-android.html`;
  pemilik: "Sesuai saran, kerjakan dengan hati hati".
- Dikerjakan: mode `--sesekali` (31 hari, berhenti sendiri, kode 0 SELESAI / 3 belum), flush penanda `_timestamps` saat berhenti
  (juga Ctrl+C di PC — dulu penanda bisa tertinggal 5 menit), IP tak terbaca di Android tidak error, pesan port bentrok non-Windows.
  `scripts/buat-paket-android.cjs` → 1 file `pasang-absensi.sh` (beda dari preview: bukan zip, supaya HP tidak perlu unzip).
- Uji `uji-server-absensi-hp.cjs` (21 cek, cloud & mesin tiruan, juga menjalankan pemasang dengan HOME sementara + npm install);
  server sebelumnya gagal 13 cek. `uji-server-absensi-cadangan.cjs` tetap 17 LULUS.
- Panduan pemilik: `docs/panduan-server-hp-android.html` (+ `.jpg`).

### 21 Des 2026 — Rekap Gaji Driver: Total Gaji sebelum potongan (v2026.12.21-2, cabang `claude/versi-14-2-berjalan`)
- Pemilik (foto link gaji driver): driver tidak tahu total gaji sebelum potongan kasbon, mengira gajinya kecil.
- Preview `scripts/uji/preview-gaji-driver-total.cjs` (`docs/preview-gaji-driver-total.jpg`); pemilik: "Sesuai saran, kerjakan dengan hati hati".
- Dikerjakan di `DriverRekapGajiShareView` (baris TOTAL GAJI `data-rg-total-gaji`, keterangan `data-rg-rumus`), `htmlStrukRekapGaji`
  (baris Total Gaji) dan `kirimSlipWA` (💵 Total gaji). Hanya bila ada potongan; rumus disembunyikan bila angka tersimpan tidak cocok.
- Uji `uji-gaji-driver-total.cjs` (15 cek; v2026.12.21-1 gagal 8 cek). Regresi lain LULUS. Gambar hasil: `docs/hasil-gaji-driver-total.jpg`.

### 21 Des 2026 — Pembayaran Invoice: foto bukti wajib + Cek Pembayaran Super Admin (v2026.12.21-3, cabang `claude/versi-14-2-berjalan`)
- Pemilik: approval pembayaran invoice oleh Super Admin/Direktur + wajib foto bukti transfer. Preview `docs/preview-approval-bayar-invoice.jpg`.
  Keputusan pemilik: **Tunai tetap foto (foto uangnya)**, **DP juga wajib foto**, **hanya Super Admin** yang menyetujui, ada tombol **Buka Invoice**.
  Lalu: "Sesuai saran, kerjakan dengan hati hati".
- Dikerjakan (pilihan A): pembayaran langsung dihitung, bertanda ⏳ Menunggu cek sampai disetujui. Fungsi bantu global `statusCekBayar`,
  `bayarMenungguCek`, `bayarDisetujuiCek`, `getInvoicePaymentsDitolak`, `jumlahMenungguCekInvoice`, `jumlahDitolakBaruInvoice`.
  Di `EnhancedInvoiceView` (prop baru `superAdmin`): `setujuiPembayaran`, `tolakPembayaran`, `daftarCekBayar`, tab `cek_bayar`, dialog tolak,
  aturan DP di `saveInvoice` (`dpSama`, kunci DP disetujui, cegah DP yang sudah ditolak tersimpan lagi dari form lama), `handleDpProofUpload`.
  Pemindahan foto: jenis tugas `invoiceDp` (+ `adoptImageRefs` untuk `invoiceDp.proofImage`).
- Catatan: pembayaran lama (tanpa `cek`) tidak dikunci — perilakunya sama seperti sebelumnya. Saldo DP klien (Data Master → Klien) tidak termasuk.
- Uji `uji-approval-bayar-invoice.cjs` (44 cek; v2026.12.21-2 gagal). Regresi lain LULUS. Buka menu Invoice (300 invoice, HP, CPU 4×): 310 → 366 ms.
