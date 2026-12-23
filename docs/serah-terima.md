# Serah Terima — Aplikasi Konveksi Simpati

Dibuat 13 Des 2026. Cabang kerja: `claude/material-purchase-flow-audit-u4155z`.
Isi di sini dirangkum dari riwayat commit, `README.md`, dan percakapan dengan pemilik.
Bagian yang tidak bisa dipastikan diberi tanda **(belum pasti)**.

---

## 1. Fitur yang sudah selesai & versi yang dipakai

### Versi yang dipakai di Netlify

- **20 Des 2026 — DUA JALUR KODE (penting):**
  - Pemilik **sementara memakai v2026.12.14-2** (commit `07f3c23`) di Netlify; versi terbaru (Sales Order dst., cabang
    kerja ini, v2026.12.16-7) **belum di-deploy**, masih diuji coba pemilik.
  - Fitur tambahan untuk versi yang dipakai dikerjakan di cabang **`claude/versi-14-2-berjalan`** (dari `07f3c23`):
    - **v2026.12.20-1**: Pembelian Bahan › tab **📋 Rekap Vendor** (rekap tagihan per vendor + cek nota/pembayaran dobel,
      Cetak/PDF, WA, Excel) + kolom **No. Nota dari Vendor** dengan peringatan dobel saat simpan.
      Uji `scripts/uji/uji-rekap-vendor.cjs` (38 cek). Preview `scripts/uji/preview-rekap-vendor.cjs`.
  - **WAJIB sebelum versi terbaru di-deploy:** gabungkan semua commit cabang `claude/versi-14-2-berjalan` ke cabang
    kerja ini (rencana: digabung tiap fitur selesai & disetujui pemilik), build ulang, jalankan semua uji.
    Menu Pembelian Bahan hampir tidak berubah di cabang kerja → penggabungan diperkirakan mudah.
  - Nomor versi kedua jalur bisa sama tanggalnya (mis. v2026.12.20-1 di kedua cabang) — cek nama cabang/commit.
- **20 Des 2026 — BRAND KEDUA "UMSA Garment" (PENDING, belum dikerjakan):**
  - Pemilik ingin aplikasi yang sama untuk usaha konveksi lain: nama **UMSA Garment**, warna **ungu & emas**,
    logo di `scripts/uji/aset-preview/umsa-logo.png` (ikon `umsa-ikon.png`). Dasar: **versi terbaru (ada Sales Order)**.
    Preview: `scripts/uji/preview-umsa-branding.cjs` (kode aplikasi belum diubah).
  - Rencana yang disetujui arahnya: **1 repo GitHub & 1 kode → 2 hasil build/zip** (Simpati tetap sama persis, dijaga uji;
    UMSA dari folder mis. `branding/umsa/`). Rekap Vendor digabung dulu ke versi terbaru. Netlify: situs baru di akun sama.
    Data UMSA mulai kosong; akun admin pertama dibuat lewat file SQL setup (password sementara, langsung diganti).
  - **Belum diputuskan:** database UMSA → saran **project Supabase baru** (data & kunci terpisah; kemungkinan tambah
    ± US$10/bln compute, pemilik cek Billing) vs **ikut project Simpati** dgn tabel terpisah (biaya tidak naik, tapi
    anon key sama → data saling bisa dibaca, server & kuota & backup berbagi). Tunggu keputusan pemilik + "sesuai saran".
  - Saat diminta fitur: tanyakan/catat **untuk dua-duanya / khusus UMSA / khusus Simpati** (bawaan: dua-duanya).
  - Repo GitHub saat ini **publik**; sudah disarankan (opsional) diubah ke private — keputusan pemilik.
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
- **Zip deploy WAJIB lengkap 13 file** — buat dengan `bash scripts/buat-zip-deploy.sh` (skrip menolak bila ada file kurang).
  Zip v2026.12.13-1 & versi pertama v2026.12.14-2 hanya berisi index.html + sw.js (kesalahan Claude, 14 Des); diganti zip lengkap.
- **v2026.12.14-2 (14 Des): Dana Operasional "🕐 Baru diinput", khusus Super Admin (akun `admin`)** — pilihan A dari pemilik.
  - Tombol di Riwayat Dana & Penggunaan Dana + tanda "🕐 Diinput dd/mm jj.mm"; akun lain tidak melihat apa pun yang baru. Uji `uji-dana-baru-diinput.cjs`.
  - Waktu input dihitung hanya saat dibutuhkan (diukur: +10–15 ms pada 3.600 data, hanya Super Admin). Tanpa data baru di Supabase.
  - Pemilik meluruskan: "filter nota di Biaya" = cari nomor EXP (v2026.12.13-1). Preview lama: `docs/preview-dana-baru-diinput.html`.
  - Audit 14 Des: saldo dana cepat = hitung langsung (`uji-saldo-dana-konsisten.cjs`), rumus invoice/biaya/nota dibaca ulang, tanggal pakai WIB, polling lama ringan & berhenti saat tab tersembunyi.
- **SO 5 tahap DIDAHULUKAN (keputusan 14 Des)**, sebelum absen selfie/jam khusus/driver.
  - **15 Des: SO TAHAP 1 SELESAI (v2026.12.15-1)**, pemilik setuju semua saran ("Sesuai saran semua, kerjakan dengan hati hati"): format SO-2612-0001 (urutan per bulan), 1 invoice = 1 SO, order langsung yang belum disetujui Super Admin tidak masuk Proses Produksi/SPK.
    - Isi Tahap 1: menu Sales Order, data `salesOrders`, form satuan + paket + DP, saran Price List, daftar/filter/cari, detail, Ubah, Batalkan (tidak menghapus), akses menu SO (Admin, Kasir, akun Marketing) + akses "Cek bukti DP" (Kasir + Super Admin). Rincian di README "Sales Order — Tahap 1".
    - Uji: `scripts/uji/uji-sales-order-tahap1.cjs` (33 cek). Screenshot: `docs/so-tahap1/`.
    - Pemilik: "aman, lanjut" (15 Des).
  - **15 Des: SO TAHAP 2 SELESAI (v2026.12.15-2)**: Ajukan approval, angka + banner untuk Super Admin, panel persetujuan (harga vs Price List, DP, deadline), Setujui / Minta revisi (wajib alasan), Cetak SO terkunci sampai disetujui, approval diulang bila harga/jumlah/DP berubah. Uji `scripts/uji/uji-sales-order-tahap2.cjs` (39 cek). Screenshot `docs/so-tahap2/`.
    - Belum: "Izinkan produksi tanpa DP" (khusus Super Admin, wajib alasan) dikerjakan bersama Tahap 4 (Input Order dari SO).
    - Tahap 3 SELESAI (v2026.12.15-3): link customer `#so=SOL-…` (buat/kirim WA/ganti/cabut, terkunci sebelum disetujui), halaman HP (4 langkah, DP, rekening Bank 1/2 + Salin, upload maks. 3 foto ±300 KB, nominal wajib bila DP kosong), bukti di data terpisah `soBukti` + foto `img:sob:…` (hanya lewat fungsi SQL `so_kirim_bukti`, security definer, teks di README Setup Supabase bagian 5 — PEMILIK HARUS MENJALANKANNYA SEKALI), Cek bukti DP (hasCekBuktiDp): tolak wajib alasan / terima → Saldo DP klien (klien baru otomatis) + Kwitansi Saldo + status siap; Catat DP manual. Keputusan di SO `dpKeputusan`, `dpDiterima`. Uji 53 cek.
    - MENUNGGU "aman, lanjut" untuk Tahap 4 (Input Order dari SO / langsung + approval Super Admin, nomor ORD-YYMM-NNNN-A, "Izinkan produksi tanpa DP").
  - **15 Des: SO BAGIAN A–D SELESAI (v2026.12.15-7)**, disetujui pemilik ("kerjakan dengan hati hati ya") dari "Rincian pekerjaan" 4 bagian. Rincian di README (Bagian A/B/C/D).
    - A: tab 📣 Marketing (Gabungkan = tulisan nama di order data utama/invoice belum direkap/SO DIGANTI ke nama resmi, `marketingLama` + `namaLain`, bisa dibatalkan; ini mengikuti rincian terakhir, bukan preview awal "tulisan lama tidak diubah"), Klien & Instansi (filter jenis, nama ganda hapus / nama lain / 🔒), marketing dipilih dari daftar, MIRIP di form SO. Uji `uji-nama-tidak-dobel.cjs` (37).
    - B (Tahap 4): Input Order dari SO / Langsung, ORD-YYMM-NNNN-A, order langsung non-Super Admin `approval: 'menunggu'` (disaring lewat `ordersProduksi` di App), izin tanpa DP, peringatan DP sebelum kirim di Pengiriman, perbaikan `orderInputSeq`. Uji `uji-input-order-dari-so.cjs` (35).
    - C: rincian harga per ukuran + harga setelan per ukuran + cetak SO = invoice. Uji `uji-sales-order-rincian-harga.cjs` (33).
    - D: DP bertahap; SQL `so_kirim_bukti` diperbarui → PEMILIK HARUS MENJALANKAN ULANG SEKALI. Uji `uji-sales-order-dp-bertahap.cjs` (38).
    - Berikutnya: Tahap 5 (pengiriman per setel, Invoice Siap Ditagih, nomor SJ/INV/KW mengikuti SO). Tunggu persetujuan pemilik.
  - **15 Des: 3 PREVIEW baru (belum dikerjakan, menunggu persetujuan):**
    - `docs/preview-so-tampilan-baru.html` (skrip `scripts/uji/preview-so-tampilan-baru.cjs`): daftar SO dengan 4 kotak ringkasan, kartu + garis tahap Draf→Approval→DP→Produksi→Kirim→Selesai, batang DP, sisa hari, "👉 langkah berikutnya"; filter 1 baris geser; detail SO: kartu ringkas, tab Barang/Bayar/Order/Link/Riwayat, barang jadi kartu (tabel HP terpotong), tombol Cetak/WA/Ubah menempel bawah. Komputer: 2 kolom.
    - `docs/preview-tombol-kembali.html`: TEMUAN UTAMA = aplikasi tidak memakai history (tidak ada pushState/popstate) → back HP/browser menutup aplikasi dari layar mana pun (uji: goBack → about:blank). Usul: urutan back popup → menu ☰ → detail/form → menu sebelumnya → Beranda "tekan sekali lagi untuk keluar"; bar kembali menempel (Produksi update pengerjaan, detail/form SO); nama menu di header HP; form berisi → tanya "Isian belum disimpan". Ada 116 popup (`fixed inset-0`): yang sering dipakai ikut back, sisanya minimal tidak menutup aplikasi.
    - Jawaban pemilik: (1) daftar SO dibuat ke bawah → `docs/preview-so-daftar.html` (1 baris = 1 SO, kelompok ⚡ Perlu tindakan / 🏭 Sedang berjalan, garis warna status, 6 ruas tahap, deadline merah ≤3 / oranye ≤7 hari, ringkasan tipis, filter + Urut + Marketing, tetap 20/halaman); (2) tombol back DITUNDA pemilik; (3) kiriman bertahap → `docs/preview-invoice-kirim-bertahap.html`: saran INVOICE BARU per kiriman (INV-…-2, DP dipotong di invoice pertama, sisa DP ke berikutnya) + Rekap tagihan SO; opsi b tunggu semua terkirim lalu centang beberapa SJ = 1 invoice; opsi c tambah ke invoice lama hanya bila belum ada pembayaran, bulan belum Tutup Buku, komisi belum direkap. Menunggu jawaban.
    - Pemilik: tampilan daftar SO "sudah bagus" (disetujui sebagai rancangan; tunggu "kerjakan"). Pertanyaan: SO jadi patokan + bayar lewat SO → `docs/preview-so-rekap-pembayaran.html`: link SO jadi "Rekap pesanan & pembayaran" (status tiap barang, invoice + status, dibayar, sisa), bayar tagihan saat ini / lunasi semua + upload bukti (perlu update SQL so_kirim_bukti lagi), kasir "Catat pembayaran" di SO dibagi otomatis (lunasi invoice SO terlama dulu, kelebihan → Saldo DP SO), invoice cetak memuat "Ringkasan pesanan SO", kirim/cetak rekap WA. Invoice tetap per pengiriman (pendapatan saat barang dikirim). Usul dikerjakan bersama Tahap 5. Menunggu jawaban.
    - Pemilik TIDAK mau 3 invoice untuk 3 kiriman; ingin 1 SO = 1 invoice. → `docs/preview-invoice-satu-per-so.html` (skrip `scripts/uji/preview-invoice-satu-per-so.cjs`): "invoice berjalan" — 1 nomor INV per SO, tiap kiriman menambah kelompok baris "Kiriman ke-N · tanggal · SJ", barang belum dikirim tampil abu-abu "belum ditagih", semua pembayaran di invoice yang sama, sisa = terkirim − dibayar, cetak ulang "diperbarui (tanggal)". Di belakang: pendapatan & komisi dicatat per kiriman (tanggal SJ) supaya Tutup Buku/komisi benar; baris kiriman di bulan yang sudah ditutup terkunci; hanya kiriman terakhir yang bisa dikeluarkan. Perlu ubah cara rekap komisi (sekarang commissionRekapId per invoice) untuk invoice dari SO; invoice manual/lama tetap. Menggantikan usulan "invoice per kiriman". Menunggu "kerjakan".
    - Pemilik minta panduan tur untuk pengguna baru → `docs/preview-panduan-tur.html` (skrip `scripts/uji/preview-panduan-tur.cjs`): sambutan saat pertama masuk + tur sorotan (spotlight) langkah demi langkah (Lanjut/Kembali/Lewati), tawaran tur saat pertama buka sebuah menu, tombol "❓ Panduan" di header → Pusat Panduan (daftar tur, progres, tanda ADA FITUR BARU, sakelar tawaran), isi tur per peran (langkah yang menunya tidak ada dilewati). Tanpa pustaka tambahan, dimuat saat dibuka; status selesai disimpan di perangkat (localStorage), bukan di Supabase. Saran: dikerjakan setelah Tahap 5 + daftar SO + 1 SO = 1 invoice. Menunggu "kerjakan".
    - Pemilik minta rincian pekerjaan (Paket 1: A daftar SO, B Tahap 5 pengiriman per setel, C 1 SO = 1 invoice, D detail SO pengiriman & tagihan, E link customer rekap + upload pelunasan; Paket 2: panduan tur). Lalu bertanya pembayaran lewat SO atau invoice (DP 1..DP 4 + pelunasan) → `docs/preview-pembayaran-satu-daftar.html` (skrip `scripts/uji/preview-pembayaran-satu-daftar.cjs`): saran 1 daftar pembayaran milik SO, otomatis tampil di link customer, detail SO, invoice, kwitansi (KW-SO-n); kasir catat dari SO atau invoice (form sama, tidak dobel); sebutan otomatis DP n / Pelunasan; tagihan sekarang = dikirim − dibayar; sebelum kirim = uang muka (Saldo DP) seperti sekarang; kelebihan dipakai kiriman berikutnya. Menunggu jawaban/"kerjakan".
    - Pemilik minta rincian lagi (diberikan: Paket 1 A daftar SO, B pengiriman per setel, C 1 SO = 1 invoice, D 1 daftar pembayaran, E detail SO & link customer rekap + SQL; Paket 2 tur). Lalu bertanya: SO = total seluruh pesanan, invoice = yang sudah dikirim, benar beda? → `docs/preview-angka-so-vs-invoice.html` (skrip `scripts/uji/preview-angka-so-vs-invoice.cjs`): ya, disengaja; 5 angka selalu tampil berdampingan (total pesanan, sudah dikirim = isi invoice, sudah dibayar, tagihan sekarang, sisa seluruh pesanan); di akhir SO = invoice; laporan: dikirim = pendapatan, dibayar = kas, tagihan = piutang, lebih bayar = uang muka (sama dengan cara sekarang). Menunggu "kerjakan".
    - `docs/preview-tahap5.html`: kirim setelan per setel lengkap (min isi per ukuran, kirim satuan hanya Admin + alasan), SJ-YYMM-NNNN-1/-2 + status tagih di Riwayat, Invoice tab "📦 Siap Ditagih" (harga SO, potong Saldo DP SO, cegah tagih dobel), cetak invoice baris setel + isi, detail SO "Pengiriman & tagihan".
  - Jawaban: Input Order langsung boleh tapi perlu approval Super Admin (usul: status menunggu, belum masuk produksi/SPK); pembuat SO = Marketing, Admin, Kasir; rekening dari Pengaturan Cetak.
  - Usul nomor satu induk: SO-2612-0001 → ORD-2612-0001-A/B → SJ-2612-0001-1/2 → INV-2612-0001 (-2) → KW-2612-0001-1; order langsung ikut urutan yang sama (ORD-2612-0002); data lama tidak diubah. Preview `docs/preview-nomor-dokumen.html` (skrip `scripts/uji/preview-nomor-dokumen.cjs`). Menunggu: format bulan vs berjalan, invoice gabungan beda SO, konfirmasi order langsung belum masuk produksi.
  - Catatan teknis: logika nomor ORD sekarang `/ORD-(\d+)/` → format baru ORD-2612-… akan terbaca 2612; wajib disesuaikan. SJ & INV sekarang genId acak (nomor tidak tampil di daftar invoice).
  - **15 Des: PAKET 1 SELESAI** ("Kerjakan paket 1, tambahkan juga kotak pesanan berjalan"). Rincian di README "Sales Order — Paket 1".
    - A daftar SO ke bawah (`uji-so-daftar.cjs`), B pengiriman per setel + SJ-YYMM-NNNN-n (`uji-kirim-per-setel.cjs`), C/D/E + kotak Pesanan berjalan (`uji-so-invoice-bayar.cjs`, 36 cek).
    - JUJUR ke pemilik: di dalam aplikasi tiap kiriman tetap 1 catatan invoice (`INV-…-K1`, `-K2`, field `invGrup`, `kirimanKe`, `sjId`, `soId`) agar pendapatan/komisi/umur piutang/Tutup Buku per tanggal kiriman; cetak & customer hanya melihat 1 nomor `INV-…`.
    - Pembayaran SO = `dpKeputusan` (status diterima/ditolak/dihapus; `alokasi`, `bayarId`, `dpId`, `sebutan`). Pembayaran invoice SO membawa `bayarId`; sisa → baris Saldo DP klien dengan `soId`. Hapus pembayaran hanya Super Admin (`soHapusBayar`).
    - SQL `so_kirim_bukti` diperbarui lagi (status tungguDp/siap/produksi/sebagian/selesai, maks. 30) → PEMILIK HARUS MENJALANKAN ULANG SEKALI.
    - Paket 2 (panduan) dikerjakan sesudahnya, lihat di bawah; tombol back tetap ditunda.
  - **15 Des: PAKET 2 SELESAI** ("kerjakan Paket 2 + Tanya pilihan A", v2026.12.15-11). Rincian di README "Paket 2 — Panduan". Preview: `docs/preview-panduan-tur.html`, `docs/preview-tanya-panduan.html`.
    - Kode: `PanduanApp`, `PanduanTur`, `TombolPanduan`, `panduanDaftarTur`, `panduanDaftarTanya` (± 65 tanya-jawab), `panduanCari` di `src/app.jsx` (sebelum `const App`). Komunikasi lewat event `simpati-panduan`.
    - Penyimpanan hanya `localStorage.simpati_panduan_v1` per akun (per perangkat). Tidak ada tabel/SQL baru.
    - Uji `uji-panduan.cjs` (44 cek). Uji lain: `app.cjs` menyetel `simpati_panduan_uji_mati=1` supaya sambutan tidak menutupi layar.
    - Perawatan: bila tampilan menu berubah, periksa teks tur/tanya-jawab dan penanda `data-panduan`.
  - 15 Des (malam): pemilik minta tampilan detail SO & input SO lebih menarik → preview `docs/preview-so-detail-form.html` (skrip `scripts/uji/preview-so-detail-form.cjs`): detail = kartu atas berwarna (instansi, deadline, 6 tahap, total/dibayar/sisa + garis), 👉 Langkah berikutnya 1 tombol, tab Pesanan/Bayar/Kirim & tagih/Link/Riwayat di iPad & HP (komputer 2 kolom), pembayaran garis waktu, link ringkas, tombol bawah tetap; form = penunjuk ① Pemesan ② Barang ③ DP ④ Periksa, deadline +14/+21/+30, tabel ukuran Jumlah/Harga (HP ke bawah), barang lain diringkas, DP tombol besar, daftar Periksa, bar Total + Draf + Simpan & ajukan. Menunggu keputusan: tab vs 1 halaman, Simpan & ajukan, warna.
  - **15 Des: TAMPILAN BARU DETAIL SO & INPUT SO SELESAI (v2026.12.15-12)** — pemilik: "sesuai saran, kerjakan dengan hati hati ya" (tab di iPad/HP, tambah 📤 Simpan & ajukan, warna biru-ungu). Rincian di README "Sales Order — tampilan baru Detail SO & Input SO".
    - Kode: blok `if (mode === 'detail' && detail)` (bagian `kartuOrder/kartuBarang/kartuData/kartuTahap/kartuBayar/kartuKirim/kartuLink/kartuRiwayat`, `langkah`, `barAksi`) dan blok form di `SalesOrderView`; `SoUkuranEditor` (tabel ukuran). State baru: `tabSo`, `aksiLain`, `bayarLain`, `lihatPesanWa`, `itemTutup`. `simpan(e, ajukanJuga)`.
    - Semua penanda `data-so-*` lama dipertahankan. Uji `uji-sales-order-rincian-harga` disesuaikan: rincian barang bukan tabel lagi → `closest('[data-so-barang]')`.
    - Beda kecil dari preview: tombol DP tetap Sesuai customer / 10% / 20% / 30% / % lain / Nominal / Bertahap (tidak ada 50%); status order per barang tetap di kartu 🏭 Order produksi (bukan di kartu barang); foto bukti tetap di kartu bukti (tidak ada tombol 🔍 Bukti terpisah).
    - Teks tur & 💬 Tanya SO ikut diperbarui (Draf / Simpan & ajukan, tab Bayar, ⋯ Lainnya).
  - **16 Des: REVISI SO + FOTO BAYAR WAJIB SELESAI (v2026.12.16-1)** — pemilik: "sesuai saran, kerjakan dengan hati hati ya". Rincian di README "Sales Order — Revisi SO, order tambahan, foto bayar wajib, HPP & popup produksi".
    - Keputusan pemilik: barang lengkap tidak bisa dibuat ulang (tambahan lewat Revisi SO → muncul ＋ Order tambahan di Input Order); popup produksi hanya keterangan jumlah (tanpa tombol cepat); foto wajib juga di Invoice; tanpa foto hanya Super Admin + alasan; teks "Dicatat oleh"; kwitansi tidak diubah.
    - Kode: `soSisaOrderBarang`, `soCekRevisi`, `soTerapkanRevisi`, `SO_BISA_REVISI` (setelah `soOrderBarang`); `unggahFotoBayar`, `cekFotoBayar`, `FotoBayarInput`, `InfoDicatatBayar` (setelah `StoredImg`); state `revisiSo/bukaKanan/lihatHarga/lihatData` di `SalesOrderView`; `saveInvoicePayment` jadi async; draf HPP di `HppKalkulatorView`; `info` di `setPendingWorkConfirm` (Produksi).
    - Panduan: tanya-jawab baru `so-revisi`, `bayar-foto`, `hpp-draf`.
  - **16 Des: DETAIL SO DI KOMPUTER PAKAI TAB (v2026.12.16-2)** — pemilik: "tampilan sales order seperti di ipad pakai tab lebih rapi"; preview `scripts/uji/preview-so-tab-komputer.cjs` (A = tab seperti iPad, B = tab di kolom kanan); pemilik pilih A.
    - Kode: `tampilTab` di `SalesOrderView` (bagian lain `hidden` di semua layar), bar `data-so-tabs` tanpa `lg:hidden`, state `bukaKanan`/`barisKanan` dihapus. `bukaDetail` membuka tab Bayar bila `soBuktiMenunggu` ada.
    - Uji: `app.cjs` menekan tab yang berisi elemen sebelum klik/isi; `uji-so-tampilan.cjs` cek tab komputer (gagal di v2026.12.16-1).
  - **16 Des: PROSES PRODUKSI BARU + KARYAWAN NONAKTIF (v2026.12.16-4)** — pemilik: "sesuai saran, kerjakan dengan hati hati ya" (preview `scripts/uji/preview-produksi-baru.cjs`, audit `scripts/uji/audit-produksi.cjs`). Rincian di README "Proses Produksi tampilan baru, konfirmasi tugaskan karyawan & karyawan nonaktif".
    - Kode: `IKON_TAHAP` + `ringkasProduksi(order)` (setelah `hitungTotalTahapPerUkuran`); di `ProduksiView`: state `prodTampilan`, `filterTahap`, `warnaBuka`, `batalTugas` + `batalkanTugas`, memo `ringkasPerOrder` / `ringkasAngka` / `jumlahPerTahap`. Nonaktif: `tampilNonaktif` + `pinNonaktif` + `pinPunyaDataAbsen` (Absensi Finger), `tampilNonaktifLK` (LaporanView), `tampilNonaktifDana` (DanaOperasionalView), `statusFilterKar` (KaryawanView).
    - Catatan: Riwayat Produksi, Di Finishing, laporan lama tidak diubah. Tampilan karyawan (akun Karyawan) tetap: tombol "Mulai Kerjakan / Setor", tanpa tombol prioritas.
  - **16 Des: HAPUS DP KEMBALI MENUNGGU DP + GAMBAR DESAIN DI SO (v2026.12.16-5)** — pemilik: "hapus so pending dulu kerjakan sesuai saran" (preview `scripts/uji/preview-so-hapus-dp-desain.cjs`; kasus order sudah dibuat = pilihan A, produksi tetap jalan). Rincian di README "Hapus DP kembali ke Menunggu DP & gambar desain di Sales Order".
  - **16 Des: TEMPEL (Ctrl+V) & SERET GAMBAR + PERINGATAN FOTO DOBEL (v2026.12.16-6)** — pemilik: "sesuai saran kerjakan dengan peringatan foto double" (preview `scripts/uji/preview-tempel-seret-gambar.cjs`; 1 kotak untuk klik / seret / tempel; SIJEK & absen selfie tetap wajib kamera; tunai tidak wajib kamera). Rincian di README "Tempel (Ctrl+V) & seret gambar + peringatan foto bukti dobel".
  - **16 Des: HAPUS SO PERMANEN (v2026.12.16-7)** — pemilik: "sesuai saran, kerjakan dengan hati hati ya" (preview `scripts/uji/preview-hapus-so-permanen.cjs`; Super Admin saja; 6 tahapan dicek + tombol Buka; tanpa hapus berantai; Catatan SO dihapus: ya; SO batal boleh dihapus bila bersih). Rincian di README "Hapus SO permanen dengan cek tahapan tersambung".
    - Kode: `soSambunganHapus` (sebelum `soTotalDpDiterima`); di `SalesOrderView`: prop `onBukaMenu`, state `hapusSoId` / `alasanHapusSo` / `ketikNomorSo` / `lihatTerhapus`, `hapusSoPermanen`, `modalHapusSo`; App meneruskan `onBukaMenu` (cek `canOpen`).
    - Kode: `soHapusBayar` (param `alasan`, `keCustomer`; set `status`/`dpDihapus`), `soDpBaruDihapus` / `soDpBelumMasuk` (setelah `soTotalDpDiterima`), `terimaDp` mengosongkan `dpDihapus`, `soUntukCustomer` meneruskan alasan bila dicentang. Desain: `kompresGambarDesain`, `unggahGambarDesain`, `soAmbilDesain`, `SoDesainBarang` (setelah `unggahFotoBayar`), `soBarangProduksi` membawa `desain1/2`, `soSalinDesain` dipakai `soTerapkanRevisi`, `ubahDesainSO` di detail, `isiDariSO` + `desainDariSO` di Input Order.
    - Ditunda pemilik: tombol 🗑 Hapus SO — dikerjakan di v2026.12.16-7 (hapus permanen; pulihkan hanya dari Backup).
- **Pesan lagi (repeat order / 📅 Rencana) & ↩ Barang reject sesudah SO selesai: PENDING atas permintaan pemilik (17 Des).** Preview: `scripts/uji/preview-so-pesan-lagi-reject.cjs` (gambar di `scripts/uji/hasil/preview-so-pesan-lagi-reject/`). Belum ada kode. Saran yang menunggu keputusan: upah produksi ulang dibayar biasa; barang reject ditarik dicatat stok reject; pencatat reject Admin + Super Admin; harga Pesan lagi bawaan = Price List sekarang. Kerjakan hanya setelah pemilik bilang "kerjakan / sesuai saran / aman, lanjut".
- **Absen selfie: menunggu keputusan pemilik (14 Des).** Preview: `docs/preview-absen-selfie.html` (skrip `scripts/uji/preview-absen-selfie.cjs`).
  - Konsep LAMA (catatan serah terima): "kamera, GPS, persetujuan admin, masuk Absensi Finger" = absen menunggu disetujui admin. Perbandingan: `docs/preview-absen-selfie-lama-vs-baru.html` (skrip `scripts/uji/preview-absen-selfie-banding.cjs`). Saran: gabungan (di lokasi langsung masuk, di luar lokasi menunggu persetujuan).
  - 14 Des (lanjutan): nama tempat otomatis dari Daftar Lokasi SIJEK (gratis), HP karyawan pakai halaman sendiri "📸 Absen" (menu bawah), laporan admin di Absensi Finger (Log Absensi semua karyawan + tab Persetujuan Selfie). Preview: `docs/preview-absen-selfie-lokasi.html` (skrip `scripts/uji/preview-absen-selfie-lokasi.cjs`).
  - 14 Des (lanjutan 2): divisi Driver di Data Karyawan → transport harian (dari absen, per hari hadir) masuk SIJEK Rekap Gaji, tidak masuk Input Kinerja; Marketing tetap Input Kinerja, cara absen Finger/Selfie/keduanya. Preview: `docs/preview-driver-transport-harian.html` (skrip `scripts/uji/preview-driver-transport-harian.cjs`). Catatan: divisi "Driver" belum ada di daftar divisi; driver SIJEK masih daftar terpisah (drivers) → perlu dihubungkan ke karyawan.
  - KEPUTUSAN PEMILIK (14 Des): transport harian per driver; syarat = absen masuk DAN pulang; driver tanpa gaji harian lain (semua lewat SIJEK); Marketing boleh Finger + Selfie.
  - Shift Marketing (Pagi 07-12, Siang 12-17, Malam 18-21) + usul upah per jam → gaji harian/potong/lebih jam otomatis; perlu fitur Tambah Shift (sekarang hanya 3 shift tetap). Preview: `docs/preview-shift-marketing.html` (skrip `scripts/uji/preview-shift-marketing.cjs`). Menunggu 4 jawaban (upah per jam? lebih jam maks 1 jam? shift tetap/berganti? datang awal dihitung?).
  - Revisi pemilik: nama umum "Shift Jam Khusus" + tipe gaji "Per Jam" (semua divisi, bukan hanya Marketing); Absensi Finger hanya jam (tanpa nominal), nominal di Laporan Kinerja. Preview: `docs/preview-shift-jam-khusus.html` (skrip `scripts/uji/preview-shift-jam-khusus.cjs`).
  - KEPUTUSAN PEMILIK (14 Des, jam khusus): nama "Shift Jam Khusus" + "Per Jam" SETUJU; lebih jam maks 1 jam/shift; shift TETAP per karyawan; jam kerja dihitung MULAI JAM MASUK shift (datang awal tidak dihitung; bawaan: hanya untuk tipe Per Jam).
  - RENCANA KERJA 4 tahap (menunggu "kerjakan" + urutan vs SO 5 tahap): `docs/rencana-jam-khusus-selfie-driver.html`. 1) Shift Jam Khusus & Per Jam; 2) Absen selfie dasar (halaman 📸 Absen HP, kamera, jam server, GPS + nama tempat Daftar Lokasi, cara absen per karyawan, Log Absensi gabungan, Permissions-Policy camera/geolocation self); 3) Persetujuan Selfie (gabungan: di luar 100 m menunggu), hapus foto 60 hari; 4) Divisi Driver + transport harian per driver (syarat masuk & pulang) di Rekap Gaji SIJEK.
  - Konsep: absen dari HP karyawan (kamera langsung, jam server, GPS + jarak), cara absen per karyawan (Finger/Selfie/keduanya),
    data selfie bentuknya sama dengan log mesin (source 'selfie') → Log Absensi & gaji ikut; simpan TERPISAH dari absensiRawLogs (mesin menulis ke sana).
  - Tab Foto Selfie (Sesuai/Tolak), foto ±30 KB dihapus otomatis 60 hari. netlify.toml Permissions-Policy perlu camera=(self), geolocation=(self).
  - 5 pertanyaan: siapa pakai selfie, di luar lokasi boleh?, lama simpan foto, jarak, urutan vs Sales Order 5 tahap.
- **Sales Order 5 tahap**: pemilik bertanya "langsung 5 tahap?" → saran berurutan dalam satu rangkaian; menunggu "sesuai saran, kerjakan 5 tahap" + 3 jawaban.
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

### 22 Des 2026 — [UMSA] Aplikasi UMSA Garment terpisah (v2026.12.22-2, cabang `claude/umsa-garment`)
- Pemilik: "kalau saya minta umsa ya cukup umsa, kalau saya bahan simpati ya simpati saja" lalu "umsa dengan fitur terbaru sales order dan
  mesin absensi kerjakan dengan hati hati ya". UMSA = jalur kode sendiri; perubahan Simpati tidak otomatis masuk ke sini.
- Isi: cabang Sales Order (`claude/material-purchase-flow-audit-u4155z`) + semua fitur `claude/versi-14-2-berjalan` sampai v2026.12.21-3
  (digabung 2 tahap). Persetujuan pembayaran disesuaikan dengan pembayaran SO (banyak foto `FotoBayarInput`, `soTerapkanBayar` dipecah ke
  invoice kirim K1/K2 dengan `bayarId` sama):
  - bayar SO dari menu Invoice → `cek` menunggu (Super Admin: setuju otomatis); setujui satu bagian = semua bagian `bayarId` itu disetujui;
  - Tolak tidak tersedia untuk pembayaran SO (`data-cek-tolak-so`) — dihapus lewat Sales Order › tab Bayar; bayar dari Detail SO tanpa `cek`
    (dicek lewat alur Cek DP SO);
  - foto di kartu Cek Pembayaran dibuka di penampil `[data-penampil]`.
- Database: Supabase `rwxfupwpbrzzjqutdexx` (kunci publik `sb_publishable_…`), dibuat pemilik dengan `docs/umsa-database.sql`.
  Kunci baru bukan JWT → pemuatan awal (template), unggah foto Storage dan server absensi tidak lagi mengirimnya sebagai `Authorization: Bearer`
  (supabase-js 2.117.3 sendiri tetap mengirim nilai yang sama persis, diterima Supabase).
- Merek: `src/merek.cjs` (palet `blue` Tailwind → ungu UMSA, dipakai `scripts/build.cjs`), `LOGO_BAWAAN = '/logo-umsa.png'` (dipakai bila
  logo Pengaturan Cetak kosong), menu samping/atas/bawah ungu-emas, nama "UMSA Garment" di layar, cetakan, WA, manifest, `sw.js` (`umsa-halaman-v1`),
  og:image `https://umsa-garment.netlify.app/kartu-wa.jpg` (ubah bila nama situs Netlify lain). Ikon dari `scripts/buat-aset-umsa.py`
  (sumber `src/umsa-logo-sumber.jpg`). File backup `backup-umsa-<tgl>.json`. Kunci localStorage `simpati_*` sengaja tidak diganti (domain beda = data terpisah).
- Server absensi UMSA (`server-absensi`, versi 2026.12.22-umsa): kirim ke database UMSA; `start_absensi_server_umsa.bat` untuk PC
  (folder `C:\AbsensiServerUMSA`); pemasang HP `pasang-absensi-umsa.sh` memakai `~/absensi-umsa` + tombol "Ambil Absensi UMSA" (server Simpati di HP
  yang sama tidak tersentuh). Port tetap 8081 — bila satu PC melayani mesin Simpati & UMSA, UMSA perlu port lain.
- Zip deploy `umsa-deploy-<versi>.zip` (14 file, + `logo-umsa.png`); skrip menolak bila index.html belum ke database UMSA / masih ke Simpati.
- Uji baru `uji-umsa-merek.cjs` (29 cek; build Simpati SO gagal 16 cek). `uji-approval-bayar-invoice.cjs` 49 cek (+ blok SO),
  `uji-so-invoice-bayar.cjs` 37, `uji-server-absensi-hp.cjs` 22 (+ server Simpati tidak tersentuh). Regresi 37 berkas uji LULUS.
  `app.cjs` kini melayani gambar di samping index.html (logo/ikon). `uji-tombol-kembali.cjs`: klik "Kembali" boleh gagal karena jendela sudah tertutup.
- Panduan pemilik: `docs/panduan-mulai-umsa.html` (Netlify situs baru, login pertama + ganti password admin, logo cetak, server absensi).

### 23 Des 2026 — [UMSA] Data Master › 📥 Salin dari Simpati (v2026.12.23-1, cabang `claude/umsa-garment`)
- Pemilik: data karyawan, bahan, klien dll. dari Simpati dipakai juga di UMSA. Preview `docs/preview-salin-dari-simpati.jpg`
  (`scripts/uji/preview-salin-dari-simpati.cjs`); pemilik: jenis gaji & tarif ikut, Database Bahan ikut, lalu "kerjakan dengan hati hati ya".
- Dikerjakan (`src/app.jsx`): `SALIN_SIMPATI_SUMBER` (alamat + kunci publik Simpati), `ambilDataSimpati` (1x GET
  `app_data?id=in.(employees,clients,masterBahan,purchaseNotes)` — tidak pernah menulis ke Simpati), `siapkanSalinSimpati`,
  `buatSalinanSimpati`, komponen `SalinDariSimpati` (tombol di kepala `DataMasterView`, prop baru `salinSimpati`, hanya bila `isSuperAdmin`).
  - Karyawan/Marketing: kolom `SALIN_KOLOM_KARYAWAN` saja (nama, divisi, jenis gaji & tarif, HP, status, PIN); kasbon, gaji harian,
    produksi manual, biodata/foto, link share TIDAK ikut. PIN Finger dikosongkan (bawaan, bisa dimatikan).
  - Klien: `SALIN_KOLOM_KLIEN` (nama, alamat, HP, PIC, catatan, jenis, nama lain), saldo DP kosong.
  - Database Bahan: dihitung dari nota + bahan manual Simpati (`buildDatabaseBahan`), disimpan sebagai bahan manual UMSA
    (nama, kode, warna, satuan, vendor; tanpa harga/stok; catatan "Disalin dari Simpati").
  - Semua salinan: id baru, `asalSimpatiId`, `disalinDariSimpatiAt`, `disalinOleh`. Nama yang sudah ada di UMSA dilewati
    (dicek lagi saat menyimpan, jadi tidak dobel walau ditekan 2x). Karyawan nonaktif tidak dicentang otomatis.
- `buat-zip-deploy.sh` & `uji-umsa-merek.cjs`: alamat Simpati boleh ada 1x (sumber baca ini). `app.cjs`: opsi `simpati` (database Simpati tiruan,
  tulisan dicatat di `rek.simpatiTulis`) & `simpatiGagal`.
- Uji `uji-umsa-salin-simpati.cjs` (42 cek; build sebelumnya gagal). Gambar hasil `docs/hasil-salin-dari-simpati.jpg` (`screenshot-salin-simpati.cjs`).
