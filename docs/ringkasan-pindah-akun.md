# Ringkasan Lengkap untuk Melanjutkan di Akun Claude Lain — Aplikasi Simpati Konveksi

Dibuat 17 Des 2026. Satu file ini merangkum semua yang sudah dibahas dan dibuat sampai sekarang.
Unggah file ini ke akun Claude yang baru, bersama pesan pembuka di bagian 0.

**Sumber yang lebih rinci (semua di GitHub):**
- Repo: `konveksisimpati84/simpatikonveksi`
- Cabang kerja: **`claude/material-purchase-flow-audit-u4155z`** (bukan `main`)
- Dokumen utama:
  - `CLAUDE.md`
  - `README.md` (bagian fitur + "Changelog Versi Terbaru")
  - `docs/serah-terima.md` (catatan harian paling rinci)
  - `docs/versi-tersimpan.md`
  - `scripts/uji/README.md`

---

## 0. Pesan pembuka untuk akun Claude baru (salin–tempel)

```
Lanjutkan pekerjaan aplikasi Simpati Konveksi di repo konveksisimpati84/simpatikonveksi,
cabang claude/material-purchase-flow-audit-u4155z (bukan main).
Baca dulu: docs/ringkasan-pindah-akun.md, CLAUDE.md, README.md (bagian Changelog)
dan docs/serah-terima.md — di situ ada aturan saya, riwayat fitur dan daftar yang masih pending.
Versi terakhir: v2026.12.16-7 (Hapus SO permanen) — sudah selesai & diuji.
Langkah awal: git fetch cabang itu, bash scripts/uji/siapkan.sh, node scripts/uji/cek-dasar.cjs
(harus LULUS dan versi = v2026.12.16-7).
Pending (jangan dikerjakan sebelum saya setujui): Pesan lagi + Barang reject
(preview: scripts/uji/preview-so-pesan-lagi-reject.cjs) dan Absen selfie.
Aturan: preview dulu sebelum mengerjakan, jawab singkat bahasa Indonesia, aplikasi tidak boleh lemot,
biaya Supabase tidak boleh naik, index.html hasil build (jangan diedit langsung),
jangan pakai database Supabase asli saat uji, data pribadi pakai contoh.
```

---

## 1. Tentang aplikasi

### Gambaran umum

- **Simpati Konveksi** adalah aplikasi web untuk mengelola pabrik konveksi: order, produksi, bahan, pengiriman, invoice, keuangan, gaji karyawan, dan driver.
- Satu file React (`src/app.jsx`) dibangun menjadi `index.html`.
- Data disimpan di **Supabase**, di tabel `app_data` (baris id → jsonb, "yang terakhir menulis yang menang", ada `_timestamps`).
- Hosting di **Netlify**. Deploy dilakukan pemilik lewat Netlify Drop dengan file zip.

### Menu utama

- **Penjualan & order:** Dashboard, **Sales Order**, Input Order, Monitor Antrean (+ layar TV).
- **Produksi & bahan:** Pembelian Bahan (+ Database Bahan, Daftar Belanja, Harga Bahan), Proses Produksi (+ tab 🧺 Di Finishing).
- **Pengiriman & penagihan:** Pengiriman (Surat Jalan), Invoice (+ Price List, Siap Ditagih), Klien/Instansi, Tracking Instansi.
- **Keuangan:** Biaya, Dana Operasional, Laporan Keuangan (pembukuan lengkap), Laporan Per Order, Kalkulator HPP.
- **Karyawan & gaji:** Laporan Kinerja (gaji/komisi), Data Karyawan, Absensi Finger.
- **SIJEK (driver):** pengiriman barang oleh driver, gaya Gojek.
- **Pengaturan & bantuan:** Pengaturan Cetak, Master Akun (hak akses), ❓ Panduan (tur + Tanya).

### Peran

- **Admin:** akun `admin` adalah **Super Admin / Admin Super**, berstatus Protected.
- **Mandor**, **Kasir**.
- **Karyawan:** termasuk akun Marketing dan Driver.

---

## 2. Status versi & deploy

- **Versi kode terakhir di GitHub:** **v2026.12.16-7** (commit `0cb7814`, Hapus SO permanen). Sudah selesai dan diuji.
- **Versi di Netlify:** pemilik yang men-deploy. Cek nomor versi di bawah menu samping, di menu ☰ HP, atau di layar login.
  Riwayat zip:
  - Versi terakhir yang pasti ter-deploy dan tercatat: v2026.12.12-6 (13 Des).
  - Sesudahnya zip dikirim per versi. Pastikan sendiri apakah v2026.12.16-7 sudah diunggah.
- **Zip deploy WAJIB lengkap 13 file.** Buat dengan `bash scripts/buat-zip-deploy.sh` (skrip menolak bila ada file yang kurang):
  `index.html sw.js _redirects netlify.toml manifest.webmanifest favicon.ico favicon-32.png apple-touch-icon.png icon-192.png icon-512.png icon-maskable-192.png icon-maskable-512.png kartu-wa.jpg`.
  - Zip lama yang hanya berisi `index.html` + `sw.js` dianggap SALAH, karena ikon, manifest, dan pengaturan Netlify ikut terhapus.
- **SQL Supabase yang wajib sudah dijalankan pemilik (sekali, versi terbaru):** fungsi `so_kirim_bukti` (README → Setup Supabase bagian 5).
  - Fungsi ini sudah beberapa kali diperbarui (Tahap 3, Bagian D, Paket 1).
  - Kalau link customer SO gagal mengunggah bukti, kemungkinan SQL terbaru belum dijalankan.
  - Ada juga `docs/supabase-so-kirim-bukti.sql`.
- **Versi yang disimpan, tidak dipakai:** **v2026.12.12-1** (commit `e9df34a`, cabang penanda `claude/simpan-finishing-5-tahap`, jangan dihapus). Lihat bagian 8.

---

## 3. Aturan & kebiasaan pemilik (WAJIB diikuti)

### Cara kerja

1. **Preview dulu.** Bila pemilik bertanya "apa bisa…", "berikan masukan/penjelasan dengan preview", buat **gambaran tampilan nyata di aplikasi**: gambar layar aplikasi asli dengan data contoh, bagian baru ditandai. **Jangan mengerjakan kode** sebelum pemilik bilang "kerjakan", "sesuai saran", atau "aman, lanjut".
2. **Kerjakan dengan hati-hati.** Sesudahnya cek dan audit menyeluruh: bug, kesalahan perhitungan, dan hubungan ke menu lain (gaji, laporan, invoice).
3. **Aplikasi tidak boleh lemot** di HP karyawan maupun PC.
4. **Biaya Supabase (egress/compute) tidak boleh naik.** Hindari unduhan data besar, polling sering, dan tabel baru tanpa alasan. Simpan hal kecil per perangkat di localStorage bila cocok.
5. **Jawab singkat, bahasa Indonesia sederhana.** Pemilik bukan orang teknis. Bila ada pilihan, beri saran yang paling disarankan.
6. **Jujur.** Bila ada yang gagal, belum dicek, atau tidak pasti, katakan.
7. **Laporan setiap fitur selesai** berisi:
   - apa yang berubah dan hasil uji;
   - tingkat risiko dan nomor versi;
   - pengingat "refresh/muat ulang semua perangkat";
   - file zip deploy (13 file) dan tangkapan layar.

   Lalu tunggu "aman, lanjut".
8. Pemilik sering minta **"rincian dulu"** sebelum mengerjakan. Berikan daftar pekerjaan bernomor, singkat.
9. Sebelum pindah akun atau saat sesi panjang, pemilik bisa minta **"simpan semua ke GitHub dan perbarui serah terima"**. Commit, push, perbarui `docs/serah-terima.md`.

### Aturan teknis (lihat `CLAUDE.md`)

- `index.html` adalah **hasil build**; jangan diedit langsung.
  - Edit `src/app.jsx` (atau `src/index.template.html`), lalu `node scripts/build.cjs`. Nomor versi naik otomatis: `vTAHUN.BULAN.TANGGAL-URUTAN`, tanggal WIB.
- Bila alat build belum ada: `npm install --no-save @babel/core@8 @babel/preset-react@8 tailwindcss@3.4.17 terser@5.31.6`.
- Di dalam `src/app.jsx`, teks `</script` ditulis `<\/script`.
- Hindari dua kelas Tailwind sejenis yang bertabrakan pada satu elemen.
- jsPDF, Chart.js, dan Font Awesome dimuat saat dibutuhkan. Jangan ditaruh di `<head>`.
- Commit `src/`, `index.html`, `README.md` (+ `docs/`, `scripts/uji/`). Pesan commit dalam bahasa Indonesia. Push ke cabang kerja.
- README diperbarui setiap fitur: bagian fitur + baris Changelog.
- **Uji:**
  - Setiap fitur punya uji baru di `scripts/uji/uji-*.cjs`.
  - Uji harus **gagal di build sebelumnya** dan **lulus di build baru**.
  - Sesudah setiap build jalankan `node scripts/uji/cek-dasar.cjs` + uji lama yang terkait.
- **Jangan memakai database Supabase asli saat uji.** `scripts/uji/app.cjs` menjawab semua permintaan dengan data contoh.
- **Jangan pernah meminta service_role key.** Google API key tidak dikirim lewat chat.
- **Data pribadi** (email pemilik, nomor HP, nama asli customer) tidak ditulis di dokumen atau preview. Pakai contoh / placeholder.
- Jangan bekerja di 2 akun bersamaan pada cabang yang sama. Selalu `git fetch` dulu.
- Bila push ditolak HTTP 403: minta pemilik menyambungkan ulang GitHub di claude.ai/connect-github. Jangan mencoba terus-menerus.

---

## 4. Alat uji & preview (`scripts/uji/`)

- **Persiapan:** `bash scripts/uji/siapkan.sh` (sekali per sesi). Butuh Playwright + Chromium, yang sudah ada di Claude Code cloud.
- **Uji dasar:** `node scripts/uji/cek-dasar.cjs`.
- **`app.cjs`:**
  - membuka `index.html` asli dengan data contoh;
  - opsi `buka({ user, mobile, tamu, hash, data, rpc, panduan })`.
- **`help.js`:** bantu menempel tampilan baru di preview (garis biru putus-putus + label BARU).
- **Hasil gambar:** `scripts/uji/hasil/` (tidak disimpan ke GitHub).
- **Daftar uji dan preview:** tiap uji dan preview dijelaskan di `scripts/uji/README.md`.
  - Contoh uji: `uji-sales-order-tahap1..3`, `uji-so-*`, `uji-kirim-per-setel`, `uji-panduan`, `uji-produksi-tampilan`, `uji-karyawan-nonaktif`.
  - Contoh preview: `preview-*.cjs`. Banyak juga yang sudah jadi HTML di `docs/preview-*.html`.

---

## 5. Fitur yang sudah selesai (ringkas, urut dari lama ke baru)

### Keuangan & pembukuan

**Pembukuan Tahap 1–4**
- Tahap 1: kategori Biaya wajib, divisi Produksi/Kantor, Laba Rugi akrual.
- Tahap 2: "Dibayar dari / Diterima di" (Kas Tunai / Bank BCA / Dana Op.) dan bawaan Bank BCA.
- Tahap 3:
  - jurnal otomatis, Mulai Pembukuan, Neraca, Arus Kas, Neraca Saldo, Buku Besar;
  - Aset Tetap (penyusutan, jual/rusak, servis, label);
  - Investor, Jurnal Manual, Tutup Buku (mengunci semua menu).
- Tahap 4: Export Excel/PDF + Paket Akuntan.

**Laporan Keuangan baru**
- Ringkasan, Laba Rugi dengan pembanding + tren 6 bulan.
- Pusat Laporan, Umur Piutang/Hutang.

**Biaya & dana**
- 🔒 Kunci Biaya: hanya akun ber-akses "Lihat Biaya Terkunci".
- Export Excel di Biaya, Invoice, Nota Bahan, Rekap Kinerja, Dana Operasional, SIJEK.
- Biaya: cari nomor EXP-… (v2026.12.13-1).
- Dana Operasional: "🕐 Baru diinput", khusus Super Admin (v2026.12.14-2).

**Audit Bank BCA (bukan bug)**
- Pembayaran invoice ke BCA masuk Neraca dan Buku Besar BCA.
- Kartu "Mulai Pembukuan" hanya menampilkan saldo awal.
- Pembayaran bertanggal sebelum tanggal mulai tidak dihitung.

### Bahan & belanja

- 1 kartu bahan = Nama · Kode · Warna; Pilih bahan; Rapikan data lama; input bahan sederhana.
- Daftar Belanja: harga terakhir per vendor, subtotal dan estimasi, bahan manual.
- Database Bahan: ✏️ edit penulisan, 🏷️ stiker stok bahan 60×40 (format: logo + nama perusahaan + subjudul).
- Menu **Stock Barang disembunyikan**.

### Produksi

- Sablon & Bordir jadi **2 tahap terpisah**, upah **per titik** (🎯 Rinci titik + tarif standar).
- **Pasang Kancing disembunyikan** dari order baru; order lama tetap tampil.
- Tab **🧺 Di Finishing**:
  - menampilkan order/ukuran yang sudah setor jahit, lengkap atau belum;
  - centang item dan isi target tanggal;
  - cetak Daftar Kerja Finishing (tanda tangan tanpa garis) dan kirim WA.
- **Proses Produksi tampilan baru** (v2026.12.16-4):
  - ringkasan, tampilan ▦ Kartu / ☰ Daftar, saring per tahap;
  - popup Tugaskan karyawan + ↩ Batalkan 5 detik;
  - karyawan nonaktif disembunyikan dari menu harian.
- Popup Ambil/Setor menampilkan jumlah; draf HPP tersimpan otomatis.

### SIJEK, komisi, lain-lain

- **SIJEK:**
  - paket gaya Gojek, banyak tujuan, tab Lokasi;
  - catatan di titik Dari;
  - pekerjaan di luar SIJEK di Rekap Gaji;
  - kasbon dipotong dari seluruh gaji.
- **Komisi marketing berubah sesudah rekap:** selisihnya masuk Input Kinerja (tambahan/potongan).
- **Share Link Laporan Marketing** dan Edit Biaya lewat pop-up.
- **Kalkulator HPP:** konfirmasi hapus + Tempat Sampah 30 hari.
- **Tempel (Ctrl+V) & seret gambar** ke semua kotak gambar di komputer, dengan ⚠️ peringatan foto bukti bayar dobel (v2026.12.16-6).

### Sales Order (SO) — dikerjakan 14–16 Des

**Tahap 1 (v2026.12.15-1)**
- Menu Sales Order dengan nomor **SO-YYMM-NNNN**.
- Barang satuan + paket/setelan.
- Saran harga dari Price List.
- DP; Ubah/Batalkan.
- Akses: Admin, Kasir, Marketing.

**Tahap 2 (v2026.12.15-2)**
- Ajukan approval ke **Super Admin**: Setujui / Minta revisi.
- Cetak SO "Konfirmasi Pesanan · Bukan Tagihan".

**Tahap 3 (v2026.12.15-3)**
- Link customer `#so=SOL-…`: halaman HP berisi rekening dan tempat upload bukti DP. Butuh SQL `so_kirim_bukti`.
- Cek bukti DP:
  - terima → masuk Saldo DP + Kwitansi;
  - tolak → wajib alasan.

**Bagian A–D (v2026.12.15-7)**
- A: nama tidak dobel (tab 📣 Marketing, Klien & Instansi, nama ganda).
- B: Input Order dari SO (**ORD-YYMM-NNNN-A**).
  - Order langsung perlu approval Super Admin.
  - Izin produksi tanpa DP.
- C: rincian harga per ukuran; cetak SO = gaya invoice.
- D: DP bertahap.

**Paket 1 (v2026.12.15-10)**
- Daftar SO ke bawah.
- Pengiriman **per setel**, dengan Surat Jalan **SJ-YYMM-NNNN-n**.
- **1 SO = 1 invoice berjalan:**
  - tab Siap Ditagih; di dalam aplikasi tiap kiriman tetap 1 catatan `INV-…-K1/K2`;
  - customer hanya melihat 1 nomor INV.
- 1 daftar pembayaran (DP n / Pelunasan, KW-…-n).
- Link customer berisi 5 angka; kotak Pesanan berjalan.

**Paket 2 Panduan (v2026.12.15-11)**
- Tombol ❓ Panduan, tur sorotan per menu.
- 💬 Tanya dengan ±65 tanya-jawab.
- Disimpan di perangkat (localStorage), tanpa biaya Supabase.

**Tampilan & revisi**
- Tampilan baru Detail SO & Input SO (v2026.12.15-12); tab juga di komputer (v2026.12.16-2).
- **Revisi SO** + order tambahan (v2026.12.16-1).
- **Foto bukti bayar wajib** (maks. 3). Tanpa foto hanya Super Admin + alasan. Tampil "👤 Dicatat oleh".

**Hapus DP & hapus SO**
- **Hapus DP yang belum masuk** (v2026.12.16-5):
  - SO kembali ⏳ Menunggu DP;
  - bila order sudah dibuat: produksi tetap jalan dengan tanda ⚠️ DP belum masuk.
- **Gambar desain per barang di SO** otomatis ikut ke Input Order.
- **Hapus SO permanen** (v2026.12.16-7):
  - hanya Super Admin;
  - dicek 6 tahapan yang tersambung, dengan tombol Buka;
  - wajib alasan + ketik nomor SO;
  - masuk Catatan SO dihapus;
  - nomor SO tidak dipakai ulang.

---

## 6. PENDING — jangan dikerjakan sebelum pemilik setuju

1. **Pesan lagi (repeat order / 📅 Rencana) & ↩ Barang reject sesudah SO selesai** (17 Des).
   - Preview: `scripts/uji/preview-so-pesan-lagi-reject.cjs`. Belum ada kode.
   - Saran yang menunggu keputusan:
     - upah produksi ulang dibayar biasa;
     - barang reject yang ditarik dicatat sebagai stok reject;
     - pencatat reject: Admin + Super Admin;
     - harga Pesan lagi bawaan = Price List sekarang.
2. **Absen Selfie + Shift Jam Khusus + Driver** (rencana 4 tahap: `docs/rencana-jam-khusus-selfie-driver.html`).
   - Keputusan pemilik yang sudah ada:
     - nama "Shift Jam Khusus" + tipe gaji "Per Jam" untuk semua divisi;
     - lebih jam maks. 1 jam per shift;
     - shift tetap per karyawan;
     - jam dihitung mulai jam masuk shift;
     - transport harian driver: syarat absen masuk DAN pulang, masuk Rekap Gaji SIJEK;
     - Marketing boleh Finger + Selfie.
   - Saran konsep selfie:
     - gabungan: di lokasi langsung masuk, di luar lokasi (>100 m) menunggu persetujuan admin;
     - nama tempat diambil dari Daftar Lokasi SIJEK;
     - foto ±30 KB, dihapus otomatis setelah 60 hari;
     - netlify.toml perlu `camera=(self), geolocation=(self)`.
   - Preview: `docs/preview-absen-selfie*.html`, `docs/preview-shift-*.html`, `docs/preview-driver-transport-harian.html`.
3. **Tombol back HP/browser.** Saat ini menekan back menutup aplikasi. Usulan ada di `docs/preview-tombol-kembali.html`. DITUNDA pemilik.
4. **Paket tanpa Sales Order** (`docs/preview-paket-tanpa-so.html`). DITUNDA.
5. **Tab Di Finishing:** order yang sudah dikirim kadang masih tampil. Usulan perbaikan: selesai = nilai terbesar dari (setor finishing, setor packing, sudah dikirim), plus gambar di cetakan dan tombol ✅ Siap kirim. Menunggu jawaban.
6. **Catatan penjelasan di kartu Mulai Pembukuan** (soal Bank BCA). Ditawarkan, belum dikerjakan.
7. **SIJEK Driver** (akun driver, tawaran tugas berdering, posisi di peta) dan **SIJEK Customer** (pesan sendiri seperti Gojek/Grab). Pertanyaan konsep belum dijawab.
8. **HPP per ukuran** (kode lama di commit `4ed5831`).
9. **Target harian multi-tim** (kode lama di commit `e76ea5c`).
10. **Helper membantu borongan** (`docs/rencana-helper-borongan.md`).
11. **Performa absensi:** unduhan dipecah per bulan.

---

## 7. Keputusan pemilik yang masih berlaku

- Pasang Kancing disembunyikan.
- Sablon & Bordir terpisah, dengan upah per titik.
- Stock Barang disembunyikan.
- Tanda tangan di cetakan tanpa garis.
- Stiker bahan: logo + nama + subjudul.
- **Sales Order:**
  - Setujui SO: hanya Super Admin (akun `admin`).
  - Cek bukti DP: Kasir + Super Admin.
  - Pembuat SO: Marketing, Admin, Kasir.
  - Rekening diambil dari Pengaturan Cetak.
- **1 SO = 1 invoice** (bukan invoice per kiriman). Pendapatan dan komisi tetap dicatat per tanggal kiriman.
- **Nomor dokumen satu induk:** SO-2612-0001 → ORD-2612-0001-A → SJ-2612-0001-1 → INV-2612-0001 → KW-2612-0001-1. Data lama tidak diubah.
- Barang yang sudah lengkap diorder tidak bisa dibuat ulang. Tambahan dilakukan lewat Revisi SO.
- Foto bukti bayar wajib, juga di Invoice. Pembayaran tunai tidak wajib kamera. SIJEK dan absen selfie tetap wajib kamera.
- v2026.12.12-1 "sudah bagus" dan **harus tetap disimpan**. Pemilik akan memintanya lagi suatu saat.

---

## 8. Riwayat penting: kenapa kembali ke v2026.12.10-3

- **12 Des 2026:** pemilik memutuskan sementara memakai versi lama v2026.12.10-3 (commit `e7cf9d4`).
  - Kata pemilik: *"versi baru sudah bagus, suatu saat saya minta lagi, tolong disimpan … sekarang saya sementara mau pakai versi yang lama ini"*.
  - Alasan rinci tidak disebutkan. Penyebabnya bukan versi baru rusak.
- **Latar belakang (catatan Claude, bukan alasan dari pemilik):**
  - v2026.12.12-1 mengganti tahap Finishing dengan **Finishing Produksi borongan 5 tahap**: papan admin, HP karyawan, absen/jam kerja, Ikut Harian, notifikasi, Monitor/TV, paket setelan/toga, 📊 Kemampuan karyawan.
  - Perubahannya besar untuk alur kerja, dan selama uji coba ada beberapa kendala yang lalu diperbaiki:
    - packing paket tidak muncul di HP;
    - tahap terlewati;
    - catatan tanpa upah;
    - order cara lama tidak muncul.
- **Yang dilakukan:**
  - Kode v2026.12.12-1 disimpan di cabang `claude/simpan-finishing-5-tahap`.
  - Semua pekerjaan sesudahnya dibangun di atas dasar lama.
- **Bila nanti kembali ke v2026.12.12-1:**
  - Semua perubahan sesudah 12 Des harus dibawa: Sablon/Bordir, Di Finishing, Bahan, seluruh Sales Order, Panduan, Produksi baru, dan lain-lain.
  - Cek fungsi server Supabase `finishing_ambil` / tabel `finishing_klaim`.
  - Cara pakainya ada di `docs/versi-tersimpan.md`.

---

## 9. Catatan teknis penting untuk Claude berikutnya

- **Struktur:**
  - Komponen besar ada di `src/app.jsx`: `App`, `SalesOrderView`, `ProduksiView`, `DiFinishingView`, `LaporanView`, `DanaOperasionalView`, `KaryawanView`, `PanduanApp`, dll.
  - Nama fungsi penting per fitur tercatat di `docs/serah-terima.md` (bagian status 15–16 Des).
- **Data:**
  - `patchOrders` menormalkan order saat dimuat.
  - Gambar disimpan sebagai penanda `img:` dan disimpan sementara di IndexedDB (`simpati_images`).
  - Desain SO: `img:ds:`; bukti SO: `img:sob:`.
- **Data SO:**
  - `salesOrders`; pembayaran SO di `dpKeputusan`; bukti dari customer di `soBukti`, hanya lewat SQL `so_kirim_bukti` (security definer).
  - Invoice dari SO: `invGrup`, `kirimanKe`, `sjId`, `soId`.
- **Tahap produksi:**
  - Urutan: cutting, sablon, bordir, jahit, kancing (sembunyi), finishing.
  - Order lama tanpa kunci `bordir` dianggap tampil "Sablon / Bordir".
- **Jurnal:** pembayaran invoice mendebit akun kas sesuai pilihan "Diterima di" (mis. 1-1200 Bank BCA) dan mengkredit piutang 1-1400.
- **Sejarah rusak:** `docs/serah-terima.md` pernah rusak (isi tergandakan) dan sudah dipulihkan 14 Des. Hati-hati saat menggabungkan (merge) file ini.
- **Dokumen yang dipulihkan:** `docs/rencana-so-setelan.html` (konsep awal setelan di SO, 12 Des) sempat dianggap hilang. File ini sudah ikut naik lagi bersama ringkasan ini. Versi yang lebih baru: `docs/rencana-so-paket.html` dan `docs/rincian-konsep-sales-order.html`.

---

## 10. Langkah pindah akun (ringkas)

1. **Di akun lama:** "simpan semua ke GitHub dan perbarui serah terima". Pastikan push berhasil.
2. **Di akun baru:**
   - unggah file ini, lalu tempel pesan pembuka di bagian 0;
   - Claude menyambungkan repo, mengambil cabang kerja, membaca dokumen, lalu menjalankan `cek-dasar`.
3. **Hanya satu akun yang bekerja dalam satu waktu.** GitHub adalah tempat simpan bersama. Data aplikasi tetap di Supabase dan tidak berubah karena pindah akun.
