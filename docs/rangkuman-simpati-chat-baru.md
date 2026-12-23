# [SIMPATI] Rangkuman untuk chat baru (23 Des 2026)

> Tempel isi file ini di awal chat baru khusus **Simpati Konveksi**.
> Pembahasan **UMSA Garment** tetap di chat lama, jangan dicampur.

## 1. Kalimat pembuka untuk Claude (salin ke chat baru)

Ini chat khusus aplikasi **SIMPATI KONVEKSI**. Repo `konveksisimpati84/simpatikonveksi`, cabang kerja `claude/versi-14-2-berjalan`.
Versi yang sedang dipakai: **v2026.12.21-3** (konveksisimpati.com).
Sebelum mulai, baca `docs/rangkuman-simpati-chat-baru.md`, `docs/serah-terima.md`, `CLAUDE.md` dan `scripts/uji/README.md` di cabang itu.
Jangan ubah aplikasi UMSA (cabang `claude/umsa-garment`).

## 2. Posisi sekarang

| Hal | Isi |
|---|---|
| Versi live | **v2026.12.21-3**, di Netlify project **konveksisimpati.com** |
| Cabang kerja | `claude/versi-14-2-berjalan` (commit `1d5a69d`; isi aplikasinya sama dengan `19d32e7` v2026.12.21-3) |
| Zip cadangan versi live | `simpati-deploy-v2026.12.21-3.zip` (13 file). Buat ulang dengan `bash scripts/buat-zip-deploy.sh`, **tanpa build ulang**. |
| Database | Supabase project Simpati (`rnmbsjntfdamuhkejpxx`), tabel `app_data` (id, data jsonb) |
| Versi yang wajib disimpan | v2026.12.12-1 (Finishing 5 tahap), cabang `claude/simpan-finishing-5-tahap` (`e9df34a`). Jangan dihapus. |
| Sales Order | **Belum ada di Simpati.** Baru ada di cabang preview `claude/material-purchase-flow-audit-u4155z` dan di aplikasi UMSA. Kalau nanti Simpati ingin Sales Order, cabang itu perlu digabung. Contoh penggabungan ada di cabang UMSA, commit `708d487` + `3bad8aa`. |

**Isi v2026.12.21-3** (tambahan sesudah v2026.12.14-2):
- Rekap Vendor
- Katalog Produk untuk customer (link `/katalog`, link pribadi marketing, QR)
- Tombol "‹ Kembali ke aplikasi" di iPad/iPhone
- Kemampuan Karyawan
- Perbaikan lapisan putih di iPad
- Perbaikan katalog di HP
- Server absensi: PC cadangan dan HP Android (mode `--sesekali`)
- Total Gaji driver sebelum potongan
- Pembayaran invoice: foto bukti wajib (tunai juga) + Cek Pembayaran oleh Super Admin. Super Admin hanya username `admin`.

## 3. Aturan kerja pemilik (wajib)

**Cara berkomunikasi:**
- Jawab singkat, bahasa Indonesia sederhana, dan sarankan pilihan terbaik.
- Pemilik bukan orang teknis.
- **Preview dulu.** Jangan menulis kode sebelum pemilik bilang "kerjakan" / "sesuai saran" / "aman, lanjut".
- Laporan per fitur berisi:
  - apa yang berubah;
  - hasil tes;
  - risiko;
  - versi;
  - pengingat "refresh/muat ulang semua perangkat";
  - zip dan screenshot.
- Lalu tunggu "aman, lanjut".
- Tandai setiap laporan dan zip dengan **[SIMPATI]**. Ubah hanya aplikasi yang pemilik sebut.

**Biaya dan data:**
- Aplikasi tidak boleh jadi lambat, dan biaya Supabase tidak boleh naik.
- **Jangan pakai database asli saat tes.** Pakai data contoh (`scripts/uji/app.cjs` mencegat semua permintaan ke Supabase).
- Jangan menulis email, nomor HP pemilik, atau nama customer asli di dokumen atau preview.
- **Jangan pernah meminta kunci service_role.** Kunci Google API tidak dikirim lewat chat.

**Kode dan tes:**
- `index.html` adalah hasil build. Ubah `src/app.jsx` atau `src/index.template.html`, lalu jalankan `node scripts/build.cjs`.
- Jangan build ulang sesudah commit, karena versinya akan naik.
- Jangan build selama tes yang berjalan di latar belakang belum selesai.
- Setiap fitur wajib punya tes baru `scripts/uji/uji-*.cjs`. Tes itu harus gagal di build lama dan lulus di build baru.
- Perbarui `README.md`, `docs/serah-terima.md` dan `scripts/uji/README.md` di setiap fitur.

**Server absensi:**
- **Jangan menjalankan file server-absensi yang tidak punya `SUPABASE_URL_UJI` / `PORT_ABSENSI`.** Tanpa itu, data tes masuk ke Supabase asli.

**Git:**
- Pesan commit dalam bahasa Indonesia.
- Selalu `git fetch` dulu.
- Jika push ditolak (403), minta pemilik menyambungkan ulang GitHub. Jangan mencoba berulang-ulang.

## 4. Yang masih terbuka

1. **Absensi selfie** (baru ditanyakan pemilik, belum ada preview). Usulan:
   - link absensi pribadi per karyawan di HP;
   - kamera langsung, tanpa pilihan galeri;
   - GPS dicatat;
   - foto ±40 KB, dihapus otomatis setelah 3 bulan;
   - hasilnya masuk rekap absensi yang sama dengan finger.

   Pertanyaan yang belum dijawab:
   - untuk siapa: semua karyawan, atau hanya yang tidak bisa finger (saran);
   - lokasi: wajib di area konveksi, atau dicatat saja;
   - cara buka: link pribadi (saran), atau satu tablet di pintu.

   Catatan teknis: `netlify.toml` saat ini memasang `Permissions-Policy: camera=(), geolocation=()`, yang memblokir kamera dan GPS. Bagian ini perlu diubah untuk halaman absensi.
2. **Supabase `app_data` berstatus "RLS disabled / UNRESTRICTED".** Saran sebelumnya: jangan klik tombol itu sekarang; dibahas terpisah nanti. Lihat juga poin 5.
3. **Netlify:** satu akun dipakai untuk Simpati dan UMSA, dan kuota bulan ini sudah lebih dari 75%. Upload seperlunya saja. Jangan aktifkan "credit recharge" tanpa tahu biayanya.

## 5. Hubungan dengan UMSA (supaya tidak merusak)

- UMSA adalah aplikasi terpisah: cabang `claude/umsa-garment`, database Supabase sendiri, project Netlify sendiri.
- Fitur UMSA **"Salin dari Simpati"** membaca data Simpati sekali (**GET saja**, kunci publik Simpati), yaitu baris `app_data` dengan id `employees`, `clients`, `masterBahan`, `purchaseNotes`.
  - Kalau di Simpati nama baris atau bentuk data itu diubah, atau pengaman RLS membatasi baca anon, fitur salin di UMSA ikut berhenti.
  - Simpati tetap aman, karena UMSA tidak pernah menulis ke Simpati.
- Cabang Simpati berisi file `docs/umsa-database.sql`. Itu hanya dokumen untuk UMSA; abaikan untuk Simpati.
- Zip Simpati bernama `simpati-deploy-…zip` dan diupload ke project **konveksisimpati.com**. Zip UMSA bernama `umsa-deploy-…zip` dan diupload ke project UMSA. **Jangan tertukar.**
