# Simpati Konveksi — Sistem Manajemen Produksi

Aplikasi web manajemen operasional pabrik konveksi, dibangun sebagai Single-Page Application (SPA) berbasis React 18 + Supabase.

---

## Fitur Utama

| Menu | Deskripsi |
|------|-----------|
| Dashboard | Ringkasan status order, progres produksi, dan AI Insight |
| Input Order | Form order baru: ukuran, desain, alur tahap produksi |
| Monitor Antrean | Antrean produksi terurut deadline, Mode Layar TV |
| Pembelian Bahan | Manajemen bahan baku per order, rekap vendor, pembayaran |
| Proses Produksi | Log kerja per tahap (Cutting, Sablon, Jahit, Kancing, Finishing) |
| Pengiriman | Surat Jalan otomatis, accordion per instansi, riwayat |
| Katalog | Katalog model untuk customer (link `/katalog`, link pribadi marketing, QR), tanpa harga |
| Tombol kembali | Aplikasi terpasang di iPad/iPhone: halaman link, jendela cetak & unduhan tidak lagi buntu (selalu ada "‹ Kembali ke aplikasi") |
| Kemampuan Karyawan | Laporan Kinerja › 🧵 Kemampuan Karyawan: pcs per karyawan per jenis produk (Celana, Jas Almamater, Kaos…) per hari/minggu/bulan, ≈ pcs/hari, ⭐ tercepat |
| Biaya | Pencatatan biaya operasional |
| Invoice | Invoice multi jenis/size, saldo klien, komisi marketing |
| Klien / Instansi | Database klien, riwayat transaksi, saldo DP |
| Tracking Instansi | Status order per instansi untuk customer |
| Laporan Kinerja | Rekap gaji produksi/harian/lembur/komisi, summary siap rekap |
| Laporan Keuangan | Dashboard keuangan, Laba Rugi, Buku Kas (standar akuntansi) |
| Laporan Per Order | Detail biaya dan keuntungan per order |
| Data Karyawan | Manajemen karyawan, kasbon, gaji harian, filter divisi |
| Pengaturan Cetak | Kop surat, tanda tangan, logo perusahaan |
| Master Akun | Akun pengguna dan hak akses menu per role |

---

## Arsitektur

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 18.3.1 (CDN) + Tailwind CSS 3.4.17 (CSS dibuat saat build); JSX diterjemahkan saat build (tanpa Babel di browser) |
| Backend / DB | Supabase (PostgreSQL) |
| Cache Offline | localStorage |
| AI (opsional) | Google Gemini API |

### Build `index.html`

`index.html` adalah **file hasil build** — jangan diedit langsung, perubahan akan tertimpa.

- Kode aplikasi: `src/app.jsx`
- Kerangka HTML (head, library CDN, layar loading): `src/index.template.html`

Setelah mengubah salah satu file di atas, rakit ulang:

```bash
npm install --no-save @babel/core@8 @babel/preset-react@8 tailwindcss@3.4.17 terser@5.31.6   # sekali saja
node scripts/build.cjs
```

Commit `src/` **dan** `index.html` hasil build bersama-sama.

---

## Setup Supabase

### 1. Buat Tabel `app_data`

```sql
create table app_data (
  id text primary key,
  data jsonb,
  updated_at timestamptz default now()
);
```

### 2. Konfigurasi RLS

Untuk **single-organisasi** (satu tim internal), opsi paling aman adalah membatasi anon key hanya bisa read/write ke tabel ini dengan restrict pada kolom `id` yang dikenal:

```sql
-- Aktifkan RLS
alter table app_data enable row level security;

-- Izinkan anon key hanya akses row dengan id yang dikenal aplikasi
create policy "allow_anon_access" on app_data
  for all
  using (id in (
    'accounts','employees','orders','rekapKinerja',
    'riwayatPengiriman','expenses','invoices','clients','templates'
  ))
  with check (id in (
    'accounts','employees','orders','rekapKinerja',
    'riwayatPengiriman','expenses','invoices','clients','templates'
  ));
```

> **Catatan:** Jika ingin lebih sederhana (tim kecil terpercaya), bisa nonaktifkan RLS dan batasi akses via Supabase Dashboard → API → Allowed Origins (whitelist domain Netlify Anda).

### 3. Edit Konfigurasi di `index.html`

Cari dan ganti dua baris ini di bagian atas `index.html`:

```js
const SUPABASE_URL = 'https://XXXXX.supabase.co';
const SUPABASE_ANON_KEY = 'eyJ...';
```

### 4. Fungsi untuk Link Share (agar cepat dibuka di HP)

Link share (tracking customer, invoice, slip gaji, link driver, laporan marketing/investor/promosi) memakai fungsi kecil
ini supaya hanya mengunduh data yang diperlukan, bukan seluruh daftar. Jalankan **sekali** di Supabase → **SQL Editor** →
tempel semua teks di bawah → **Run**. Aman dijalankan ulang. Sebelum fungsi ini dipasang, link share tetap berjalan
dengan cara lama (lebih lambat).

```sql
-- Isi daftar <koleksi> yang kolom <kolom> = <nilai>
create or replace function public.share_cocok(koleksi text, kolom text, nilai text)
returns jsonb language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(e), '[]'::jsonb)
  from app_data a
  cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
  where a.id = koleksi and e ->> kolom = nilai;
$$;

-- Isi daftar <koleksi> dengan id tertentu
create or replace function public.share_ids(koleksi text, ids text[])
returns jsonb language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(e), '[]'::jsonb)
  from app_data a
  cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
  where a.id = koleksi and e ->> 'id' = any(ids);
$$;

-- Order satu instansi (nama sudah huruf kecil & spasi dirapikan)
create or replace function public.share_order_instansi(nama text[])
returns jsonb language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(e), '[]'::jsonb)
  from app_data a
  cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
  where a.id = 'orders'
    and btrim(regexp_replace(lower(coalesce(e ->> 'client', '')), '\s+', ' ', 'g')) = any(nama);
$$;

-- Invoice milik seorang marketing (id karyawan atau nama)
create or replace function public.share_invoice_marketing(emp_id text, nama text)
returns jsonb language sql stable security invoker set search_path = public as $$
  select coalesce(jsonb_agg(e), '[]'::jsonb)
  from app_data a
  cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
  where a.id = 'invoices'
    and (e ->> 'marketingEmpId' = emp_id
         or lower(regexp_replace(coalesce(e ->> 'marketing', ''), '^\s+|\s+$', '', 'g')) = nama);
$$;

grant execute on function public.share_cocok(text, text, text) to anon, authenticated;
grant execute on function public.share_ids(text, text[]) to anon, authenticated;
grant execute on function public.share_order_instansi(text[]) to anon, authenticated;
grant execute on function public.share_invoice_marketing(text, text) to anon, authenticated;
```

Hasil fungsi tetap disaring ulang oleh aplikasi dengan aturan yang sama seperti sebelumnya, jadi isi halaman share tidak berubah.

---

## Deploy ke Netlify

### Cara Termudah: Netlify Drop

1. Buka **[netlify.com/drop](https://netlify.com/drop)**
2. Seret **folder proyek** (berisi `index.html`, `netlify.toml`, `_redirects`, `README.md`) ke halaman tersebut
3. Selesai — aplikasi langsung online

### Cara 2: GitHub + Netlify (Auto-Deploy)

1. Push repository ini ke GitHub
2. Login ke Netlify → **Add new site** → **Import an existing project**
3. Pilih repository ini
4. Build settings:
   - **Build command**: *(kosongkan)*
   - **Publish directory**: `.`
5. Klik **Deploy site**

### Cara 3: Netlify CLI

```bash
npm install -g netlify-cli
netlify deploy --prod --dir .
```

---

## Checklist Sebelum Go-Live

- [ ] Ganti `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `index.html`
- [ ] Buat tabel `app_data` di Supabase
- [ ] Konfigurasi RLS atau Allowed Origins di Supabase
- [ ] Login pertama dan ganti **semua password default** di menu Master Akun
- [ ] Upload logo perusahaan di menu Pengaturan Cetak
- [ ] Isi nama perusahaan, subtitle, dan kontak di Pengaturan Cetak
- [ ] Test buka di 2 perangkat berbeda dan pastikan data sync
- [ ] Test cetak invoice dan surat jalan (pastikan pop-up browser diizinkan)

---

## Akun Login

Aplikasi **tidak lagi punya akun bawaan** (admin/123 dll. sudah dihapus). Login hanya memakai akun yang tersimpan di Supabase (`app_data`, id `accounts`). Jika data akun belum termuat (koneksi bermasalah), login ditolak dengan pesan untuk memuat ulang.

Untuk instalasi baru (database kosong), buat baris akun pertama secara manual di Supabase:

```sql
insert into app_data (id, data) values ('accounts', '[{"id": 1, "username": "admin", "password": "GANTI-PASSWORD-KUAT", "role": "Admin", "name": "Super Admin"}]');
```

Password disimpan **teracak** (SHA-256 + salt, kolom `passwordHash`/`passwordSalt`), bukan teks asli. Akun lama yang masih teks asli otomatis diacak saat ada pengguna login. Instalasi baru di atas tetap boleh memakai `password` teks asli — akan diacak otomatis setelah login pertama.

Kelola akun lain di: **Master Akun**. Admin juga bisa mengunduh **Backup Data** (seluruh tabel `app_data`) dari menu tersebut.

---

## Hak Akses Per Role

| Menu | Admin | Mandor | Kasir | Karyawan |
|------|:-----:|:------:|:-----:|:--------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Input Order | ✅ | ✅ | ✅ | — |
| Monitor Antrean | ✅ | ✅ | ✅ | ✅ |
| Pembelian Bahan | ✅ | ✅ | ✅ | — |
| Proses Produksi | ✅ | ✅ | — | ✅ |
| Pengiriman | ✅ | ✅ | ✅ | — |
| Biaya | ✅ | — | ✅ | — |
| Invoice | ✅ | — | ✅ | — |
| Klien / Instansi | ✅ | — | ✅ | — |
| Laporan Kinerja | ✅ | ✅ | ✅ | ✅* |
| Laporan Keuangan | ✅ | — | ✅ | — |
| Data Karyawan | ✅ | ✅ | — | — |
| Master Akun | ✅ | — | — | — |

*Karyawan hanya melihat rekap gaji mereka sendiri

---

## Fitur AI (Opsional)

Fitur **AI Insight** di Dashboard menggunakan Google Gemini API:

1. Buka [Google AI Studio](https://aistudio.google.com/) → Get API Key
2. Masukkan API Key saat diminta di halaman Dashboard
3. API Key tersimpan di localStorage (tidak dikirim ke server selain Google)

---

## Catatan Teknis

- **Sync**: Perubahan dari perangkat lain diterima lewat Supabase Realtime (catatan `_timestamps`). Kabar pertama diproses
  ±1 detik; kabar beruntun sesudahnya digabung menjadi satu unduhan (±5 detik); tab yang tersembunyi/diminimalkan tidak
  mengunduh dan langsung memperbarui datanya saat dibuka lagi. Simpan order / nota pembelian langsung dikirim (tanpa jeda).
- **Cetak data terbaru**: sebelum mencetak SPK/Lembar Kerja, Surat Pesanan Bahan, dan Checklist Belanja, aplikasi mengecek
  `_timestamps`; bila ada data lebih baru dari perangkat lain, data dimuat dulu baru dicetak.
- **Daftar Belanja**: isian (vendor, jumlah dibeli, catatan, tanda dicetak) disimpan per bahan per order sebagai baris kecil
  `belanja:<isian>:<order>:<kunci>`. Semua tampilan memakai satu sinkronisasi bersama: unduhan penuh paling sering 6 jam
  sekali, di antaranya hanya isian yang berubah. Tanda `belanja:p:` (dicetak) dipakai untuk 🆕 BARU / 🖨 Dicetak / ⚠ Berubah
  dan mencegah dobel pesan saat mencetak.
- **Bahan manual Daftar Belanja** (tombol "＋ Tambah bahan manual"): baris `belanja:m:manual:<id>:…` (`o = 'manual:<id>'`, kunci `m`) berisi nama, kode,
  warna, jumlah, satuan, dan "untuk" (order aktif atau umum); hapus = `hapus: true`. Vendor/catatan/jumlah dibeli ikut
  baris `belanja:*` biasa dengan order `manual:<id>`. Bahan manual **tidak ikut** status bahan order (Dashboard, Tracking
  Instansi, link customer) dan tidak mengubah data order. Filter "Asal" (semua / dari order / manual).
  Pop up-nya tidak tertutup saat klik di luar kotak, supaya isian tidak hilang;
  tutup lewat ✕ / Batal / Simpan.
- **Sematkan (pin) Daftar Belanja**: memakai `useSharedPins('belanja')` → baris `pin:belanja:<id>` (`b-<hash bahan>` atau
  `o-<order>`), sama untuk semua perangkat seperti pin Dashboard; bahan/order tersemat tampil paling atas.
- **Status bahan order** ("Pembelian Bahan" / "Bahan Sudah Dibeli") hanya tampilan, dihitung dari Daftar Belanja selama
  produksi belum mulai; status di data order tidak diubah. Link customer membaca isian Daftar Belanja order instansi itu saja.
- **Samakan nama bahan**: aturan nama baku (Admin, di Database Bahan) disimpan di `masterBahan` sebagai catatan
  `jenis: 'aliasNama'` (dan `aliasAbaikan` untuk "bukan bahan sama"). Data order, nota & stok asli tidak diubah; aturan
  dipakai saat menghitung stok, rekomendasi bahan, dan Daftar Belanja, dan bisa dibatalkan.
- **Simpan order hemat kuota**: bila versi order di cloud sama dengan yang dipegang perangkat, order langsung disimpan
  tanpa diunduh dulu; beberapa detik kemudian dicek bahwa perubahan benar-benar ada di cloud (bila tidak, digabung ulang).
- **Arsip order lama**: order Riwayat yang tidak berubah lebih dari 3 bulan (bisa diubah di Pengaturan) dipindah otomatis
  oleh perangkat Admin ke baris `ordersArsip:<tahun>`, dicatat di `ordersArsipIndex`, dengan cadangan terakhir di
  `ordersCadangan`. Semua menu tetap menampilkan order arsip. **Jangan menghapus baris-baris ini di Supabase.**
- **Link slip gaji (karyawan & driver)**: tampilan kartu berwarna dengan urutan sama seperti nota, status bayar
  (Belum dibayar / Dibayar sebagian / Lunas) dan satu tombol **Simpan PDF**. PDF berisi nota struk yang sama dengan cetakan
  admin (fungsi `htmlSlipGajiKaryawan` / `htmlStrukRekapGaji`), dibuat di HP dengan jsPDF + html2canvas yang baru diunduh
  saat tombol ditekan. Skrip kecil di `<head>` (src/index.template.html) mulai mengambil data rekap & pengaturan sejak
  halaman dibuka; alamat & kunci publik Supabase diisi otomatis saat build. Salinan kecil link terakhir (maks. 6, 30 hari)
  disimpan di HP agar dibuka ulang langsung tampil, lalu diperbarui dari server.
  Alur PDF: Simpan PDF → Menyiapkan PDF… → ✓ PDF siap: **💾 Simpan ke HP** / **📤 Bagikan** (menu bagikan HP; di iPhone/iPad
  "Simpan ke HP" membuka menu Apple berisi "Simpan ke File"). Bila lebih dari 25 detik, tombol kembali "Coba lagi".
- **Ikon aplikasi**: `favicon.ico`, `favicon-32.png` dan `apple-touch-icon.png` (logo kotak Simpati) ada di samping `index.html`
  dan **wajib ikut di-upload saat deploy** — dipakai tab browser (termasuk Safari/Chrome iPhone & iPad) dan ikon layar utama HP.
- **Pasang di HP seperti aplikasi** (Chrome Android: menu ⋮ → *Instal aplikasi* / *Tambahkan ke layar utama*):
  `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`
  ada di samping `index.html` dan **wajib ikut di-upload saat deploy**. Ikon Android dibuat dari `src/logo-kotak-sumber.png`
  dengan `node scripts/buat-ikon-aplikasi.cjs` (tanpa bingkai merah agar rapi saat dipotong bulat). `sw.js` selalu
  mengambil halaman dari server dulu (versi baru langsung terpakai); hanya saat tanpa internet halaman terakhir dipakai.
  Link share (`#rekap-gaji=`, `#invoice-share=`, dll.) tidak ditawari pasang & tidak memasang service worker.
- **SIJEK & Google Maps (opsional)**: Admin menempel kode API Google Maps di SIJEK → tab **🗺️ Google Maps** (disimpan di
  Pengaturan `googleMapsKey`), lalu **Tes kode**. Bila aktif, cari tempat (Places API New) & jarak jalan (Routes API) di
  Driver & Tarif memakai Google; bila kode kosong/ditolak/kuota habis otomatis kembali ke OpenStreetMap (gratis). Di Google
  Cloud aktifkan Maps JavaScript API, Places API (New), Routes API; batasi kode ke `https://konveksisimpati.com/*`.
  Link driver punya tombol **🧭 Rute ke ambil / tujuan** (link Google Maps biasa, tanpa kode & kuota).
- **Biaya — nota per item & beberapa foto bukti**: tiap baris item bisa diberi foto nota sendiri (`items[i].fotoNota`);
  `fotoNota` lama di tingkat biaya tetap tampil sebagai "Nota umum". Pembayaran tetap satu untuk total biaya; satu
  pembayaran boleh punya sampai 3 foto bukti (`proofImage` = foto pertama, `buktiLain[]` = sisanya; `fotoBuktiBayar`).
  Tombol **📎 Lihat semua lampiran** (rincian & link share) memakai `lampiranBiaya`. Foto item & bukti tambahan ikut dipindah
  ke baris gambar terpisah (`img:bi:` / `img:bp:`) agar data Biaya tetap ringan. Qty boleh berkoma (`normQty` / `tampilQty`:
  disimpan "2.5", tampil "2,5"; juga di Pembelian Bahan); subtotal per baris dibulatkan ke rupiah.
- **Data scan absensi hemat**: `refreshAbsensiRawLogs` mengecek versi `_timestamps.absensiRawLogs` dulu (permintaan kecil) dan
  hanya mengunduh data scan bila ada scan baru (tombol ↻ Refresh tetap memaksa); batas waktu 30 detik. Aplikasi **tidak lagi
  mengunggah balik** `absensiRawLogs` (dulu salinan perangkat bisa menimpa data server); menu Absensi tidak lagi berlangganan
  baris data scan penuh lewat Realtime — pembaruan lewat sinyal `_timestamps` (server PC, ±5 menit).
- **SIJEK — ketik lokasi (gaya Gojek) & beberapa tujuan**: form Pengiriman punya 2 mode (diingat per perangkat,
  `localStorage` `simpati_sijek_mode`): **📍 Ketik lokasi** (bawaan) dan **📋 Rute tersimpan** (cara lama, tidak berubah).
  Ketik lokasi: Dari = titik gudang (`ekspedisiTitikAwal`), Ke = layar "Mau ke mana?" (`CariLokasiPanel`: lokasi tersimpan,
  hasil peta, pilih lewat peta, tempel koordinat), **＋ Tambah tujuan**, **↩ Kembali ke gudang**; km tiap ruas dihitung
  otomatis satu per satu (bisa diubah manual, ↺ kembali ke peta). Ongkir = max(km total × tarif, minimum — sekali) +
  *tambahan per tujuan* × (jumlah tujuan − 1). Trip menyimpan `rute: { dari, tujuan:[{nama,lat,lng,km}], balik, kmBalik }`,
  `distance` = km total, `tarifId` = tarif per km; trip lama tanpa `rute` tetap dibaca seperti biasa (`teksRuteTrip`).
  Data baru disimpan di baris **`driverTarifs`** sebagai catatan ber-`jenis` (tarif rute lama tanpa `jenis`):
  `umum` (tarif per km: nama, pricePerKm, minPrice, tambahTujuan — dikelola di Driver & Tarif), `lokasi` (Daftar Lokasi;
  `sembunyi: true` = dihapus dari daftar) dan `jarak` (jarak jalan tersimpan per pasangan titik, id `JRK-lat,lng>lat,lng`;
  km manual tidak disimpan). Tab **📍 Lokasi** (Admin): nama dari tarif lama ikut tampil (⚠️ belum ada titik → Beri titik),
  ubah nama/titik, hapus dari daftar — trip lama tidak berubah. Link driver: langkah **📍 Sampai di …** per tujuan (foto +
  jam), status "x/n tujuan", tombol rute ke tujuan berikutnya & **🗺️ seluruh rute** (Google Maps waypoints); pesan WA
  berisi daftar tujuan + catatan dan **hanya 1 link** (konfirmasi driver) agar pratinjau WA memakai kartu logo aplikasi (link pertama
  menentukan pratinjau); seluruh rute ada di dalam link driver. ↩ Kembali = ke **gudang** (`rute.kembaliKe`, walau berangkat
  dari toko/sekolah; trip lama tanpa `kembaliKe` → titik berangkat). Rekap gaji tetap menghitung 1 trip. **Pilih di peta** (`PetaPilihTitik`): pin tetap di
  tengah (geser peta / ketuk), nama jalan di bawah pin (Photon reverse), layar penuh di HP; kotak cari & kolom nama
  menerima koordinat / link Google Maps panjang (`bacaKoordinat`; tanda minus yang terlupa dibetulkan, link pendek
  `maps.app.goo.gl` tidak bisa dibaca browser → diminta salin angkanya).
  **Catatan tugas per tujuan** (`rute.tujuan[i].catatan`, maks. 200 huruf): diisi lewat "＋ catatan" di form, ikut di pesan
  WA, struk, pencarian, ↻ Ulangi, dan bisa diubah lewat ✏️ Edit (tujuan/titik/km tidak berubah). Link driver menampilkan
  kotak **📋 Tugas di …** untuk tujuan yang sedang dituju; tulisan foto netral "📷 Foto bukti di …" (barang diserahkan /
  diambil / nota). Tombol 🧭 rute memakai koordinat persis; rute lama tanpa titik memakai titik Daftar Lokasi / gudang bernama
  sama (`lengkapiTitikTarif`), bila tetap tidak ada → peringatan "Titik … belum diatur". Driver & Tarif: tanda
  **⚠️ belum ada titik** + **📍 Beri titik** (tersimpan di tarif & Daftar Lokasi).
- **Pengaman link share**: semua kode link baru dibuat acak & panjang (tidak bisa ditebak). Link Tracking Instansi memakai
  kode `#customer-tracking=TI-…` (disimpan di baris `app_data` **`trackingLinks`**); link lama yang berisi nama sekolah
  tidak berlaku lagi. Tombol **🔄 Ganti link** (Tracking Instansi, invoice, marketing, investor, bagi hasil promosi,
  dana operasional, nota vendor) membuat kode baru — link lama langsung tidak bisa dibuka.
- **Dana Operasional sebagai sumber bayar**: selain Biaya, Pembelian Bahan, Laporan Kinerja & Bagi Hasil Promosi,
  kini **SIJEK Bayar gaji driver**, **SIJEK Kasbon driver** dan **Data Karyawan → Kasbon** bisa dibayar dari dana
  operasional seorang karyawan (`operasionalKaryawanId` pada pembayaran / kasbon, `dari: 'dana'`). Sisa dana karyawan
  berkurang, muncul di *Penggunaan dana* (Gaji Driver / Kasbon Driver / Kasbon Karyawan + **Lihat ›**), dan **tidak**
  dihitung dua kali (uangnya sudah keluar saat transfer dana). Kasbon karyawan tidak bisa diambil dari
  dana miliknya sendiri. Data lama tidak berubah.
- **Link Laporan Marketing** (`#marketing-share=`): tab bawaan **Perlu ditagih** — kotak atas sisa tagihan + Total
  tagihan / Sudah dibayar / Sisa + bilah persen terbayar + pembagian umur (> 60 / 31–60 / ≤ 30 hari). Kartu per customer
  (urut sisa terbesar / paling lama / A–Z): kepala hijau tua (nama, jumlah invoice, umur, sisa), lalu tiap invoice di kartu
  terpisah bernomor 1, 2, … dengan keterangan pesanan (jenis pertama + jenis lain · total pcs) dan hitungan seperti nota:
  total − DP / saldo DP dipakai / bayar ke-n (tanggal, cara) = sisa, lalu ringkasan & tombol kirim di bawah. Tombol **Kirim tagihan ke customer (WA)** + **Salin** (pesan berisi total, sudah dibayar, sisa
  per invoice + link tagihan). Tab **Semua invoice** tetap ada (kotak Termin = sisa).
- **Link tagihan invoice otomatis**: invoice baru langsung punya `invoiceShareToken`; invoice lama yang belum pernah
  dibuatkan link diberi kode sekali di latar belakang saat Admin membuka aplikasi. Kode `null` (link sengaja dicabut)
  tidak dibuatkan lagi; saat diedit kode lama tetap.
- **Komisi invoice tanpa marketing = Rp 0** (`getKomisiInvoiceBerlaku`) di Laporan Marketing ("—"), daftar invoice,
  dan Laporan Keuangan (laba). Rekap komisi marketing tidak berubah.
- **Tab Posisi Uang & Untung/Rugi sebenarnya DIHAPUS** (permintaan pemilik). Data lama (`templates.posisiUang`,
  `templates.pembukuan`) tetap tersimpan tetapi tidak dipakai. Akibatnya:
  - Tab pertama Laporan Keuangan = **Dashboard**.
  - **Buku Kas** tanpa baris "Penyesuaian awal" (saldo = saldo kas awal bila diisi + transaksi); dana operasional
    "tidak kembali" selalu dihitung sebagai kas keluar.
  - Catatan **"Selisih kas"** lama (`sumberPosisi`) di menu Biaya jadi biaya biasa (bisa diedit/dihapus), tetap hanya
    terlihat oleh akun yang punya akses Laporan Keuangan.
  - Data scan absensi tidak lagi diunduh hanya karena akses Laporan Keuangan.
- **Daftar harga** (`DaftarHargaPanel` / `susunDaftarHarga` / `htmlDaftarHarga`, hanya membaca data): tab **💲 Harga
  Bahan** di Pembelian Bahan (item nota; nama baku dari "Samakan nama bahan", per nama+kode+satuan, satuan dirapikan
  `normBahanUnit`) dan tab **💲 Daftar Harga** di Biaya (item biaya keluar per uraian+satuan, tanpa selisih kas; bawaan
  hanya yang dibeli ≥ 2 kali & bukan satuan "kali"). Per baris: harga terakhir, naik/turun vs pembelian sebelumnya (boleh
  di luar periode), vendor & tanggal terakhir; rincian: riwayat harga, perbandingan vendor (TERMURAH hanya bila benar-benar
  lebih murah), terendah/tertinggi/rata-rata. Filter cari/vendor (kategori di Biaya)/periode/status/urut; cetak A4
  **Ringkas** / **Lengkap** (maks. 6 riwayat per bahan) & **Salin WA** mengikuti filter. Ejaan nama = yang paling sering.
- **📋 Rekap Vendor** (tab di Pembelian Bahan, `RekapVendorPanel` / `cariDobelNota` / `htmlRekapVendor` / `teksWaRekapVendor`,
  v2026.12.20-1, cabang `claude/versi-14-2-berjalan` di atas v2026.12.14-2): rekap seluruh tagihan 1 vendor untuk dikirim ke
  vendor. Pilih vendor (bawaan: sisa terbesar; nama beda huruf besar/spasi digabung) & nota yang direkap (**Belum lunas saja**
  = bawaan, semua tanggal; atau **Semua nota** pada rentang tanggal). Kartu jumlah nota / total tagihan / sudah dibayar / sisa;
  centang ☑ per nota (nota yang dikeluarkan hanya untuk tampilan ini, tidak disimpan). Rumus sama dengan daftar nota
  (`noteTotal` / `notePaid` / `noteStatus`); nota lama "Dibayar Sebagian" tanpa rincian bayar ditandai "?" dan tidak masuk
  Dibayar/Sisa. **Cek dobel otomatis** (tidak menghapus apa pun): *Pasti dobel* = nomor nota vendor sama; *Sangat mungkin* =
  tanggal, isi & total sama; *Mungkin* = total sama, selisih ≤ 7 hari; *Pembayaran dobel?* = tanggal & jumlah bayar sama ≥ 2×
  di 1 nota. Tombol **📄 Buka nota** (tab Nota Pembelian hanya nota itu + "↩ Kembali ke Rekap Vendor") & **✓ Bukan dobel**
  (khusus role Admin; disimpan di nota `bukanDobel: ['n:<id nota>' | 'p:<tgl>|<jumlah>']`, ikut terbawa saat nota diedit).
  Kirim: **🖨 Cetak / PDF** (A4: daftar nota, pembayaran yang sudah dikirim, sisa, tanda tangan tanpa garis), **💬 Kirim WA**
  (ringkas, maks. 60 baris), **⬇ Excel** (Daftar nota + Pembayaran). Ada peringatan bila masih ada kemungkinan dobel saat
  cetak/kirim. Tanpa data baru & tanpa biaya Supabase tambahan.
- **No. Nota dari Vendor** (opsional, `noNotaVendor`, maks. 40 huruf) di form nota pembelian: tampil di kartu nota ("No. …"),
  bisa dicari, ikut Excel (kolom No Nota Vendor). Saat **Simpan Nota**: peringatan bila nomor yang sama (huruf besar/kecil &
  tanda baca diabaikan) sudah dipakai nota vendor itu, atau bila sudah ada nota vendor itu dengan tanggal & total sama — boleh
  tetap disimpan. Saat edit, peringatan hanya muncul bila vendor/tanggal/total/nomor berubah.
- **Riwayat isian Biaya** (`IsiRiwayat`, `cariMirip`): kolom **Uraian item** & **Penerima/Pembayar** menampilkan isian
  yang pernah dipakai (dari data biaya, per jenis Keluar/Masuk, tanpa selisih kas; beda huruf besar/spasi digabung, ejaan
  tersering; maks. 8, tersering di atas). Memilih item mengisi nama baku + satuan (bila masih "pcs"/kosong) + harga
  terakhir (bila harga belum diisi). Peringatan **"Sudah ada: … — pakai ini?"** bila yang diketik hanya beda huruf
  besar/spasi atau salah 1–2 huruf (≥ 4 / ≥ 8 huruf) dari isian yang ada, termasuk ejaan salah lama yang jarang dipakai.
- **Kategori Biaya** (`PilihKategoriBiaya`): satu kotak dropdown + bisa ketik sendiri (pengganti deretan tombol).
  Daftar: **Sering dipakai** (kategori yang pernah dipakai pada jenis yang sama, beda huruf besar/spasi digabung, ejaan
  terbanyak, maks. 12, tanpa catatan selisih kas) lalu **Pilihan lain** (daftar bawaan). Ketik untuk mencari; nama baru
  lewat "＋ Pakai …". Enter hanya menutup daftar (tidak menyimpan form). Data lama tidak berubah.
- **Biaya untuk order / instansi** (menu Biaya, `PilihTautanBiaya`): tiap item biaya keluar boleh diberi `orderId`
  (order tertentu) atau `instansi` (tanpa order tertentu); kosong = biaya umum. Daftar & rincian Biaya menampilkan tanda
  🔗. Laporan Keuangan → Detail → **Biaya per Instansi** (layar, HP & cetak) punya kolom **Biaya lain**
  (`tautanBiaya`): bagian yang dibayar pada periode, potongan harga dibagi proporsional ke tiap item; item instansi saja
  tampil sebagai baris "Biaya tanpa order" di instansinya. Total biaya, Buku Kas, Laporan L/R, status bahan order,
  Daftar Belanja & stok tidak berubah. Edit catatan "Selisih kas" tetap menyimpan tanda `sumberPosisi`.
- **Price List customer** (menu Invoice → tab **Price List**, `PriceListCustomer` / `susunPriceList`, hanya membaca
  invoice): per customer (nama klien / nama di invoice, beda huruf besar/spasi digabung) jenis pesanan dari semua invoice
  digabung, per ukuran harga dari invoice TERBARU (harga/pcs setelah diskon per pcs & diskon %; diskon total & ongkir
  tidak dihitung). Bila harga pernah beda: ▲ naik / ▼ turun + harga lama & bulannya. Ukuran berurutan yang harga &
  riwayatnya sama digabung (mis. "S – XL"). Cari customer/jenis, **Salin (WA)** tanpa riwayat, **Cetak** A5 per customer
  atau semua (pilihan dengan/tanpa kolom perubahan).
  Satu invoice yang memuat beberapa harga untuk jenis & ukuran yang sama (mis. beda warna) dihitung 1 harga
  (jumlah pcs terbanyak), harga lainnya tampil sebagai keterangan "juga …", bukan perubahan harga.
  Mengikuti filter **Periode** menu Invoice (keterangan + tombol "Lihat semua tahun"); pencarian menampilkan hanya
  jenis yang cocok (nama customer cocok → semua jenis), tombol "Tampilkan semua jenis", hasil ≤ 3 terbuka otomatis.
  Cetak price list memakai kertas **A4 tegak** (margin 12 mm; dulu A5 sehingga tercetak kecil di kertas A4), judul tabel
  diulang tiap halaman, satu jenis tidak terpotong antarhalaman.
- **Sumber dana pembayaran gaji (Laporan Kinerja)**: Riwayat Pembayaran rekap memakai kolom **Sumber dana**
  (`operasionalKaryawanId` → "👤 Dana <nama>", kosong → "🏦 Kas perusahaan") + ringkasan "Dibayar dari"; daftar rekap
  memberi tanda bila ada pembayaran dari dana karyawan. Hanya tampilan.
- **Cetak Daftar Harga (Price List HPP)**: dokumen tersendiri (`htmlDaftarHargaHpp`) — `@page` A4 margin 0, latar
  krem penuh, ornamen sudut (gambar latar SVG) & kaki nama/kontak di setiap halaman, judul kolom diulang, baris tidak
  terpotong, tanpa halaman kosong.
- **Surat Penawaran**: harga net per pcs setelah diskon % dibulatkan ke rupiah agar harga satuan × jumlah = total.
- **Menu Biaya — cari & total**: kata yang dicari dicocokkan per baris rincian (semua kata harus ada, urutan bebas).
  Kotak **Total pencarian** menjumlah hanya baris yang cocok (qty × harga, diskon dibagi rata); bila kata ada di
  judul/kategori/penerima/catatan, seluruh transaksi dihitung. Uang masuk & keluar dijumlah terpisah, ada rincian per
  bulan. Periode: Semua / Bulan ini / Bulan lalu / per bulan / **Pilih tanggal** (dari–sampai). Filter **Sumber dana**:
  Kas perusahaan / semua dana operasional / per karyawan (yang dihitung hanya bagian yang dibayar dari sumber itu).
- **Menu Biaya — foto & link**: foto nota/struk per biaya (`fotoNota`) dan foto bukti per pembayaran
  (`payments[].proofImage`), dipindah otomatis ke baris `img:b:…` / `img:bp:…` seperti Pembelian Bahan. Link status
  pembayaran untuk penerima `#biaya=BY-…` (`shareToken`, lewat `share_cocok`) + pesan WhatsApp + **🔄 Ganti link**.
  Halaman link tidak menampilkan kategori, catatan, maupun nama karyawan pemegang dana. Uang Masuk & catatan selisih
  kas tidak punya link.
- **Kartu link WhatsApp**: `kartu-wa.jpg` (1200×630, logo Simpati saja) ada di samping `index.html`
  dan **wajib ikut di-upload saat deploy** — dipakai sebagai gambar pratinjau (og:image) saat link dibagikan di WhatsApp.
  Dibuat dari `src/logo-kotak-sumber.png` dengan `node scripts/buat-kartu-wa.cjs`. WhatsApp menyimpan pratinjau lama
  beberapa hari, jadi kartu baru muncul bertahap.
- **Offline**: Aplikasi tetap bisa digunakan saat offline; data tersimpan di perangkat (IndexedDB) dan sync saat kembali online
- **Print**: Fitur cetak menggunakan `window.open()` — pastikan browser mengizinkan pop-up dari domain Netlify Anda
- **Browser**: Chrome/Edge 90+, Firefox 88+, Safari 14+. Tidak mendukung Internet Explorer

---

## Server Absensi Finger (PC konveksi)

File `server-absensi/backend_terpadu_absensi_konveksi.js` adalah program server yang berjalan di PC konveksi
(folder `C:\AbsensiServer`). Mesin AT-620 mengirim scan ke server ini, lalu server mengirimnya ke Supabase
(`app_data` id `absensiRawLogs`) dan memperbarui `_timestamps.absensiRawLogs` (paling sering 1x per 5 menit)
agar aplikasi di semua perangkat tahu ada scan baru.

Cara memperbarui di PC: tutup server dengan Ctrl+C (scan yang belum terkirim dikirim dulu), cadangkan file lama,
salin file baru dengan nama yang sama ke `C:\AbsensiServer`, lalu jalankan `start_absensi_server.bat`.
Jangan mengganti/menghapus `absensi_logs.json`.

Program berjalan di Express 4 maupun 5 (isi kiriman dibaca sendiri, tanpa body-parser). `package.json` mencatat
versi yang dipakai; untuk pemasangan di PC baru jalankan `npm install` di folder tersebut (Node.js 18 ke atas).

Pengaturan jaringan mesin (menu Ethernet): IP mesin harus berbeda dari IP modem (mis. 192.168.1.201),
Gateway & DNS = IP modem. Menu Cloud Server Setting: Server Address = IP PC server, port 8081.

### PC cadangan (server versi 2026.12.21)

Server sekarang **menggabungkan** daftar scan dengan cloud sebelum mengirim (tidak lagi menimpa). Saat menyala,
data cloud diunduh sekali lalu digabung dengan `absensi_logs.json` (scan sama tidak dobel, scan yang dihapus tetap terhapus).
Setiap kiriman memberi tanda unik `_kirim` di scan teratas; sebelum mengirim, server hanya membaca tanda itu
(`data->0->>_kirim`, beberapa byte). Bila tanda berbeda (PC lain sempat mengirim), data cloud diunduh & digabung dulu.
Bila cloud tidak bisa dibaca (internet mati) server tidak mengirim apa pun dan mencoba lagi tiap 1 menit.

Jadi PC 2 boleh dipasangi program yang sama sebagai cadangan: saat PC 1 mati, ganti Server Address di mesin ke IP PC 2.
**Kedua PC wajib memakai versi server ini.** Panduan bergambar: `docs/panduan-pc-cadangan-absensi.html`
(gambar: `docs/panduan-pc-cadangan-absensi.jpg`). Langkah lengkap pasang di PC 2 (Node.js, salin folder, npm install, Firewall,
IP tetap, cek `/api/status`): `docs/panduan-pasang-pc2-absensi.html` (gambar 3 bagian `docs/panduan-pasang-pc2-absensi-1..3.jpg`). Uji: `scripts/uji/uji-server-absensi-cadangan.cjs`.
Variabel `PORT_ABSENSI` dan `SUPABASE_URL_UJI` hanya untuk uji (cloud tiruan); di PC tidak perlu diisi.

### Server di HP Android (Termux, nyala sesekali)

HP Android bisa menjalankan server yang sama lewat Termux (dari F-Droid). iPad/iPhone tidak bisa.
`node scripts/buat-paket-android.cjs` membuat **1 file** `kirim/pasang-absensi.sh` (program server + `package.json` dalam base64,
tombol widget Termux:Widget "Ambil Data Absensi"). Di HP: `termux-setup-storage`, lalu `bash ~/storage/downloads/pasang-absensi.sh`
(memasang Node.js bila belum ada, menyalin ke `~/absensi`, `npm install`; pasang ulang = memperbarui, `absensi_logs.json` tidak disentuh,
server lama dicadangkan `.lama.js`).

Tombol widget menjalankan `node backend_terpadu_absensi_konveksi.js --sesekali`: minta data 31 hari ke mesin, berhenti sendiri bila
semua scan terkirim dan 2 menit tidak ada kiriman dari mesin (paling lama 15 menit; bila belum terkirim/mesin tidak terhubung keluar
dengan peringatan, kode 3). Bila mesin menolak batas tanggal, langsung diminta ulang tanpa batas. Tanpa `--sesekali` (PC) tetap 7 hari &
menyala terus. Saat berhenti (Ctrl+C atau sesekali selesai) penanda `_timestamps.absensiRawLogs` yang masih menunggu jadwal 5 menit
dikirim dulu. IP yang tidak bisa dibaca (Android baru) ditampilkan sebagai petunjuk "lihat Pengaturan WiFi".
Panduan: `docs/panduan-server-hp-android.html` (+ `.jpg`). Uji: `scripts/uji/uji-server-absensi-hp.cjs`.
`UJI_SESEKALI_TENANG_MS` / `UJI_SESEKALI_MAKS_MS` hanya untuk uji.

---

## Pembukuan — Tahap 1 (kategori & Laba Rugi akrual)

- **Kategori Biaya wajib** dipilih dari daftar resmi (bisa diketik untuk mencari, tidak bisa membuat teks bebas). Setiap kategori terhubung ke kelompok laporan:
  - HPP (Bahan Pembantu, Maklun) · Beban operasional (Listrik, Sewa, BBM, dll.)
  - **Bukan biaya**: Beli Mesin & Peralatan (aset, minimal Rp 1.000.000) dan Diambil Pemilik (Prive, khusus Admin)
  - Uang masuk: Pendapatan (Penjualan tunai, Jual sisa kain) · **Bukan pendapatan**: Modal Masuk (khusus Admin), Pinjaman, Pelunasan Piutang Lama, Refund dari Vendor (mengurangi biaya)
- **Kategori per item** untuk satu nota berisi barang beda jenis. Admin bisa menambah kategori baru (`templates.kategoriBiayaTambahan`).
- **Sesuaikan Kategori Lama** (Admin, menu Biaya): kategori lama yang diketik bebas dipasangkan ke kategori resmi dengan saran otomatis. Nama lama disimpan di `templates.kategoriLamaArsip` dan bisa diurungkan.
- **Divisi Produksi/Kantor** (Data Master › Divisi, Admin). Bawaannya Marketing, Administrasi, Direktur, dan Komisaris = Kantor.
  - Gaji harian/lembur/bonus divisi Kantor masuk **Gaji Kantor (Beban Usaha)**.
  - Upah borongan dari setoran produksi selalu masuk **Upah Produksi (HPP)**.
- **Kunci hapus**: nota bahan dan biaya yang sudah ada pembayarannya tidak bisa dihapus sebelum pembayarannya dihapus.
- **Laba Rugi akrual** (bawaan), dengan tombol **Basis Kas**:
  - pendapatan dihitung di tanggal invoice;
  - bahan dihitung di tanggal nota dengan nilai penuh;
  - biaya dihitung di tanggal biaya;
  - gaji dihitung di tanggal rekap;
  - komisi dihitung di tanggal invoice (komisi yang sudah direkap dibagi ke invoice-invoicenya).
  - Prive, beli mesin, modal, pinjaman, dan pelunasan piutang lama tidak dihitung laba. Dana operasional yang dinolkan dan tidak kembali dihitung sebagai beban.
  - Dashboard, tab L/R, grafik, dan cetakan memakai satu perhitungan yang sama.
- Posisi kewajiban kini juga menampilkan hutang vendor, hutang biaya, gaji belum dibayar, dan komisi belum direkap.

## Pembukuan — Tahap 2 (Kas Tunai / Bank BCA / Dana Op.)

- **Dibayar dari** (uang keluar) satu pilihan: 💵 Kas Tunai / 🏦 Bank BCA / 💼 Dana Op. karyawan (dengan sisa dananya). Ada di:
  - Pembelian Bahan (Catat Bayar & termin di form nota);
  - Biaya (saat input & Catat Pembayaran);
  - Rekap gaji (Laporan Kinerja) dan Kasbon karyawan;
  - SIJEK (bayar gaji driver & kasbon driver);
  - Bagi Hasil Promosi.
- **Diterima di** (uang masuk): Bayar invoice, DP invoice, Saldo DP klien, dan pemasukan Biaya. Cara Tunai → Kas Tunai; Transfer / QRIS / Debit → Bank BCA.
- Dana Operasional: "Dikirim dari" Bank BCA / Kas Tunai; sisa dana dikembalikan ke Bank BCA / Kas Tunai.
- Tidak ada kolom lama yang dihapus. Akun dibaca dari data yang sudah ada (`method`, `dari`, `operasionalKaryawanId`), jadi data lama otomatis terpetakan dan perangkat lama tetap bisa membaca. Pembayaran baru juga menyimpan `kasAkun: 'tunai' | 'bca' | 'dana'`.
- **Buku Kas per akun** (Laporan Keuangan):
  - tabel saldo Awal / Masuk / Keluar / Pindah dana / Akhir untuk tiap akun;
  - kolom Akun di tabel dan di cetakan;
  - tombol filter akun.
  - Transfer dana operasional dan pengembaliannya dicatat sebagai **pindah dana**, sehingga total kas tidak berubah. Dana Op. minus berarti talangan karyawan yang belum diganti.
- Dashboard menampilkan saldo hari ini per akun.
- **Saldo kas awal** diisi terpisah: Kas Tunai + Bank BCA (`templates.saldoKasAwal = { tanggal, nominal, tunai, bca }`). Data lama yang hanya berisi satu angka dianggap seluruhnya di Bank BCA sampai diubah.
- **Kategori lengkap**: ditambah 22 kategori. Kategori yang diatur khusus:
  - HPP: Kemasan & Packing, Bahan Sablon & Bordir, Upah Tenaga Lepas, Ongkos Angkut Bahan;
  - beban di luar usaha: Bunga & Biaya Pinjaman;
  - aset: Beli Kendaraan / Komputer & Elektronik / Perabot & Renovasi;
  - bukan biaya: **Bayar Cicilan Pokok Pinjaman**;
  - pendapatan: Pendapatan Jasa dan Bunga & Bagi Hasil Bank.
- Saran otomatis diperluas. Barang "Beli …" di bawah Rp 1.000.000 disarankan masuk Peralatan Kecil.
- **Bawaan Bank BCA**: Biaya (input, Catat Pembayaran, Diterima di) dan bayar gaji driver SIJEK kini bawaannya Bank BCA / Transfer (dulu Tunai). Di semua pilihan, Bank BCA ditaruh paling atas. Data lama tanpa cara bayar dianggap Bank BCA.
- **Koreksi Akun** (Admin, Laporan Keuangan › Buku Kas): menampilkan transaksi Biaya (uang keluar, biaya lama tanpa rincian bayar, uang masuk) dan gaji driver yang tercatat Kas Tunai.
  - Bisa disaring per sumber dan tanggal, dicentang satu-satu atau "Pilih semua", lalu dipindah ke Bank BCA (`method` → Transfer, `kasAkun` → bca). Nominal, kategori, dan laba tetap.
  - Koreksi terakhir bisa diurungkan. Cara bayar lamanya disimpan di `templates.koreksiAkunArsip`.

## Pembukuan — Tahap 3A (Neraca & laporan dari jurnal otomatis)

- **Jurnal otomatis (akrual)**: setiap transaksi dari semua menu dibuat jadi jurnal debit/kredit. Menu yang dibaca: Invoice & pembayarannya, saldo DP klien, Biaya, nota bahan, rekap gaji, komisi, kasbon, SIJEK, Bagi Hasil Promosi, dan Dana Operasional. Tidak ada data yang ditulis; jurnal dihitung saat laporan dibuka.
- Laba di jurnal sama dengan Laporan L/R akrual. Kartu kredit dan investor belum dihubungkan.
- **Bagan akun** (`AKUN_SISTEM` + kode kategori Biaya):
  - 1 aset: Kas Tunai, Bank BCA, Dana Op. di karyawan, piutang, kasbon, aset tetap;
  - 2 kewajiban: hutang vendor, hutang biaya, hutang gaji / gaji driver / komisi, saldo DP klien, hutang bagi hasil, pinjaman;
  - 3 modal: modal pemilik, prive, laba ditahan, laba berjalan;
  - 4 pendapatan, 5 HPP, 6 beban usaha, 7 pendapatan di luar usaha, 8 beban di luar usaha.
- **Mulai Pembukuan** = tanggal saldo kas awal.
  - Kas Tunai dan Bank BCA diisi sendiri.
  - Piutang, hutang, kasbon, saldo DP, dan dana di karyawan dihitung otomatis dari data sebelum tanggal itu.
  - Modal awal = penyeimbang (aset − kewajiban). Laba sebelum tanggal mulai sudah termasuk di dalamnya.
  - Buku Kas kini juga menghitung dana operasional yang masih dipegang karyawan pada tanggal mulai.
- Tab **Neraca & Laporan** di Laporan Keuangan:
  - **Neraca** per akhir periode, dengan tanda seimbang;
  - **Arus Kas** metode langsung (operasi / investasi / pendanaan), dicek sama dengan saldo Buku Kas;
  - **Neraca Saldo** (debit = kredit);
  - **Buku Besar** per akun dengan saldo berjalan;
  - **Mulai Pembukuan**.
- Dashboard menampilkan **Posisi keuangan hari ini**: kas & bank, piutang, aset, kewajiban, modal.

## Pembukuan — Tahap 3B (Aset Tetap)

- Laporan Keuangan › **Aset Tetap**. Semua yang punya akses Laporan Keuangan bisa melihat; yang bisa mengubah hanya **Admin**.
- Data disimpan di `templates.asetTetap`, isinya `{ id: 'AST-001', n, kel, tgl, harga, umur (bulan), sisa, lok, pj, seri, catatan, biayaId, status: aktif | jual | rusak, tglLepas, hargaJual, akunJual }`.
- **Kelompok & umur bawaan**: mesin produksi 5 th; mesin bordir 8 th; peralatan produksi, kendaraan, komputer & elektronik, perabot & renovasi 4 th. Umur bisa diubah per aset. Minimal nilai aset Rp 1.000.000.
- **Penyusutan garis lurus**, mulai bulan pembelian, dicatat otomatis tiap akhir bulan sampai bulan berjalan.
  - Produksi → HPP (Penyusutan Mesin Produksi); lainnya → Beban Usaha.
  - Masuk ke Laporan L/R akrual dan jurnal (akun Akumulasi Penyusutan 1-2900).
- **Dari menu Biaya**: pembelian kategori "Beli …" muncul sebagai pengingat "belum didaftarkan". Tombol **Daftarkan** mengisi nama, tanggal, harga, dan kelompok.
  - Aset yang tidak lewat Biaya (aset lama atau barang dari pemilik) dicatat menambah modal pemilik.
  - Aset yang dibeli sebelum tanggal mulai pembukuan otomatis jadi saldo awal (harga beli − akumulasi).
- **Jual / rusak-dibuang**:
  - penyusutan berhenti mulai bulan itu;
  - selisih dengan nilai buku → Laba Penjualan Aset (7-2000) atau Rugi Pelepasan Aset (8-2000);
  - uang hasil jual masuk Buku Kas (Bank BCA / Kas Tunai) dan Arus Kas bagian investasi;
  - bisa dibatalkan.
- **Riwayat servis**: di Biaya kategori Perawatan & Servis Mesin atau Perawatan Kendaraan ada pilihan **Untuk aset** (`expense.asetId`). Riwayatnya tampil di detail aset.
- **Cetak label** kode aset (3 kolom per baris di A4) untuk ditempel di mesin.

## Pembukuan — Tahap 3C (Investor, Jurnal Manual, Tutup Buku)

- **Investor → Laporan Keuangan**: setiap investor punya tombol **Masuk Laporan Keuangan** (`investor.masukLaporan`, bawaan mati) dan pilihan "Modal diterima di" Bank BCA / Kas Tunai (`akunModal`).
  - Kalau hidup:
    - modal = Pinjaman Investor (2-2100) dan kas masuk di tanggal mulai;
    - catatan bagi hasil = Beban Bagi Hasil Investor (8-3000, beban di luar usaha) dan Hutang Bagi Hasil (2-2200);
    - masuk Neraca, Laba Rugi, Buku Kas, dan Arus Kas.
  - Kalau mati: laporan tidak terpengaruh.
- **Catat Pelunasan** (`investor.pelunasan = [{ id, tanggal, nominal, akun, catatan }]`):
  - boleh bertahap; melunasi bagi hasil dulu, lalu pokok;
  - tidak boleh melebihi sisa;
  - investor otomatis lunas saat sisanya 0;
  - pelunasan bisa dihapus.
  - Untuk investor yang masuk laporan, "Tandai Lunas" lama diganti Catat Pelunasan.
- **Jurnal Manual** (Laporan Keuangan › Neraca & Laporan › Jurnal Manual, tambah/hapus khusus Admin; `templates.jurnalManual`):
  - untuk koreksi yang tidak punya menu, misalnya selisih kas;
  - debit harus sama dengan kredit;
  - tidak bisa sebelum tanggal mulai atau di bulan yang sudah ditutup;
  - masuk Laba Rugi, Neraca, Buku Kas (bila menyentuh kas), dan Arus Kas.
- **Tutup Buku** (`templates.tutupBuku = { sampai: 'YYYY-MM', rekKoran, riwayat }`), tutup/buka khusus Admin:
  - Bulan ditutup berurutan mulai bulan Mulai Pembukuan. Bulan berjalan belum bisa ditutup.
  - Pemeriksaan wajib: Neraca seimbang dan semua biaya bulan itu punya kategori.
  - Peringatan (tidak wajib): pembelian aset belum didaftarkan, tagihan belum dibayar, saldo BCA dibanding rekening koran.
  - Setelah ditutup, transaksi bertanggal bulan itu atau sebelumnya ditolak di menu Biaya, Pembelian Bahan, Invoice & pembayaran, DP klien, Bagi Hasil Promosi, rekap gaji & pembayarannya, kasbon, SIJEK, Dana Operasional, Investor (yang masuk laporan), Aset Tetap, dan Jurnal Manual.
  - Mulai Pembukuan / saldo awal ikut terkunci. Sesuaikan Kategori Lama dan Koreksi Akun tidak menyentuh bulan tertutup.
  - Pemeriksa: `tglTerkunci()` / `tolakTerkunci()`.
  - Perangkat yang belum di-refresh (versi lama) belum mengenal kunci ini.

## Pembukuan — Tahap 4 (Export laporan & Paket Akuntan)

- **Neraca & Laporan**: setiap laporan (Neraca, Arus Kas, Perubahan Modal, Neraca Saldo, Buku Besar) punya tombol **⬇ Excel** dan **🖨 Cetak / PDF**. Cetak membuka jendela cetak browser; pilih "Simpan sebagai PDF" untuk membuat PDF.
- **Perubahan Modal** (sub-tab baru): modal awal + modal awal pembukuan + setoran − prive + laba (rugi) = modal akhir. Ada tanda ✓ bila modal akhir sama dengan Total Modal di Neraca.
- **📦 Paket Akuntan**: satu file Excel untuk periode terpilih. Isinya 7 sheet:
  - Laba Rugi (akrual), Neraca, Arus Kas, Perubahan Modal, Neraca Saldo, Jurnal, Daftar Aset.
  - Tombol **🖨 Cetak semua** mencetak laporan yang sama tanpa Jurnal, satu laporan per halaman.
- **Sheet Jurnal** memakai kolom `Tanggal | No Bukti | Kode Akun | Nama Akun | Debit | Kredit | Keterangan`:
  - Satu No Bukti untuk satu transaksi: `JU-YYYYMM-0001`, atau `SA-…` untuk saldo awal pembukuan.
  - Debit = kredit di setiap bukti (dibulatkan ke rupiah). No referensi asli (invoice, nota, dll.) ditulis di Keterangan.
  - Ini format umum. Belum dicocokkan dengan template impor Accurate/Kledo; kolom mungkin perlu disusun ulang sesuai template aplikasi tujuan.
- **Laporan L/R** punya tombol ⬇ Excel yang mengikuti pilihan Akrual atau Basis Kas. Tombol lama "Cetak Laba Rugi" tetap ada.
- **Aset Tetap** punya tombol ⬇ Excel dan 🖨 Cetak untuk Daftar Aset per hari ini, berisi harga beli, penyusutan per bulan, akumulasi, nilai buku, dan status.
- **Format file:**
  - Kop sama seperti Export Excel lain: nama perusahaan, judul, periode, waktu unduh, dan pengunduh.
  - Laporan berbentuk daftar memakai baris bagian dan total; angka minus tampil dalam kurung tetapi tetap tersimpan sebagai angka.
  - Laporan berbentuk tabel memakai baris TOTAL `SUBTOTAL` di atas kepala kolom, serta filter.
- **Kode:**
  - `xlSheetLaporan`, `htmlCetakLaporan` (global);
  - `specLabaRugi`, `specNeraca`, `specArusKas`, `specPerubahanModal`, `specNeracaSaldo`, `specBukuBesar`, `specJurnal`, `specAset`, `specPaketAkuntan` (di `LaporanKeuanganView`);
  - satu spec dipakai untuk Excel dan cetak.

## Bahan: 1 bahan = Nama · Kode · Warna

- **Database Bahan → "Per bahan"** (bawaan): setiap kombinasi **nama + kode + warna** = 1 kartu.
  - Contoh: Drill · 390 · Navy dan Drill · 430 · Navy = 2 kartu, stok sendiri-sendiri.
  - Isi kartu hanya milik bahan itu: stok (per satuan), harga terakhir, vendor, pemakai, terakhir beli, **+ Stok** (warna terkunci), Riwayat/Koreksi.
  - Warna yang belum pernah dibeli memakai harga terakhir jenis kainnya, ditandai "(harga jenis kain)".
  - Kode / warna kosong ditandai kuning **tanpa kode / tanpa warna**.
  - Urut nama → kode → warna, dengan judul kecil per nama bahan.
  - Bahan manual dengan warna "Navy, Putih" = 2 kartu, ditandai "Diisi bersama warna …". Edit / Hapus mengubah isian aslinya.
  - Tombol **"Per jenis kain"** = tampilan lama (1 kartu per nama + kode). Pilihan diingat per perangkat (`localStorage` `dbBahanTampilan`).
- **Kotak "🔍 Pilih bahan"** di Order (Bahan/Kain), Nota Pembelian, Daftar Belanja → bahan manual, dan Database Bahan → + Tambah.
  - Ketik nama / kode / warna / instansi (semua kata harus cocok), maks. 8 hasil per bahan lengkap, dengan stok & harga terakhir.
  - Klik → nama, kode, warna & satuan terisi sekaligus.
  - Nama + warna sama tetapi kode berbeda → catatan "Ada 2 kode … pastikan kodenya".
  - Harga: **Nota tidak diisi** (harga nota harus harga sebenarnya). **Daftar Belanja manual diisi** harga terakhir (bisa diubah / "Kosongkan").
  - Di bawah isian: tanda **✓ Bahan dari database** / **Bahan baru**.
- **Input sederhana** (Order Bahan/Kain, item Nota Pembelian, Daftar Belanja → bahan manual): kolom Nama · Kode · Warna **disembunyikan**.
  - Baris/item baru = kotak 🔍 Pilih bahan. Bahan dari database tampil sebagai **label + Ganti** (`data-kotak-bahan="pilih|label|isi"`).
  - Kolom isian hanya muncul lewat **"＋ Bahan baru"** (tombol atas di Order menggantikan "+ Tambah kain"), atau bila isian lama tidak ada di database (mis. edit nota lama).
  - Baris yang sedang diketik manual tetap berupa kolom walau isinya cocok dengan database (tidak berpindah saat mengetik). "← Pilih dari database" kembali ke kotak pilih; "Batal ganti" kembali ke keadaan semula.
  - Isi data yang disimpan tetap sama (nama, kode, warna, satuan).
- **Kode berisi nama warna** (mis. kode "Putih"): tidak dipakai sebagai saran kode di mana pun. Di form muncul saran "adalah nama warna, bukan kode" → Pindahkan ke Warna (warna kosong) / Kosongkan kode.
- **Tombol "Pindahkan"**: warna di akhir nama (warna yang sudah pernah dipakai) dan/atau kode di nama (kode yang sudah dipakai bahan dengan nama itu).
  - Hanya bila sisa namanya nama bahan yang dikenal. Tidak menghalangi simpan; "Biarkan" menyembunyikan saran.
- **Daftar Belanja:** kolom Bahan memakai label Nama | Kode | Warna (kolom Warna terpisah dihapus). Cetakan & WA tidak berubah.
- **🧹 Rapikan data lama (Admin, Database Bahan):** mencari warna di nama, kode di nama, tanpa kode (nama itu punya kode), tanpa warna (nama + kode itu punya warna).
  - **Pasti** (1 kemungkinan) → Setujui / **Setujui sekaligus** (daftar ditampilkan dulu).
  - **Perlu dipilih** → Admin memilih kode / warna; kode dengan vendor yang sama ditandai "vendor sama".
  - Disimpan sebagai aturan "Samakan nama bahan" (`aliasNama`, `asal: 'rapikan'`) → stok ikut pindah, bisa dibatalkan di "Samakan nama bahan".
  - "Biarkan" = `aliasAbaikan` dengan kunci `rapikan:<kunci varian>`.
  - Jenis **"warna di kolom kode"** (PERLU DIPERIKSA, tampil paling atas): kode yang isinya nama warna → kosongkan kode / pindahkan ke warna. "Bukan, itu memang kodenya" = biarkan.
  - **✏️ Tulis sendiri** di setiap saran: nama, kode, warna bisa diketik (dropdown dari database), dengan status "sudah ada · digabung" / "kombinasi baru" dan peringatan kode berisi warna. Tulisan yang sama dengan penulisan lama ditolak.
  - Data order, nota & stok asli tidak pernah diubah.

## Komisi berubah sesudah rekap: koreksi lewat Input Kinerja

- **Rekap yang sudah dibuat tidak diubah lagi** (angka, status bayar, slip). Tombol lama "Terapkan perubahan komisi" (yang mengubah rekap lama → Dibayar Sebagian / Lebih Bayar → kasbon) **dihapus**.
- Bila invoice yang komisinya sudah direkap berubah (qty, harga, diskon, persen/tarif, dihapus, ganti marketing), selisihnya muncul di **Laporan Kinerja → Input Kinerja** karyawan itu:
  - naik → **＋ Tambahan komisi**; turun → **− Potongan komisi** (kolom sendiri, **bukan kasbon**);
  - tiap baris berketerangan: invoice, customer, "dari rekap dd/mm/yyyy", sebab (mis. qty, invoice dihapus, marketing diganti), komisi lama → sekarang.
- Koreksi **dihitung dari data** (tidak disimpan) sampai direkap: `komisi invoice sekarang − (komisi saat rekap asal + penyesuaian lama yang diterapkan + koreksi yang sudah pernah direkap)` (`hitungKoreksiKomisiSemua`). Berubah berkali-kali sebelum direkap = tetap 1 baris; kembali ke angka semula = hilang sendiri.
- **Buat rekap**: koreksi tampil di bagian "Koreksi Komisi (rekap sebelumnya)", bisa dicentang/tidak. Disimpan di rekap baru: `komisiKoreksi[]` (rekapAsalId, invId, nilai, sebab…), `komisiTambahan`, `komisiPotongan`.
  - Bruto = komponen lain + komisi invoice + tambahan − potongan; bersih = bruto − kasbon. `marketingCommission` tetap = komisi invoice rekap itu saja.
  - Potongan lebih besar dari gaji → dipotong sebanyak yang ada (bruto tidak minus); sisanya tetap menunggu di Input Kinerja (`nilaiPenuh`).
- **Ganti marketing** sesudah direkap: potongan untuk marketing lama + tambahan untuk marketing baru. Dianggap pindah hanya bila jelas milik karyawan lain (ID/nama karyawan lain) atau nama marketing dikosongkan; nama lama/salah ketik yang tidak cocok siapa pun tetap milik pemilik rekap.
- **Abaikan** (di rincian Input Kinerja) wajib alasan; dicatat di rekap asal (`komisiDiabaikan`, `komisiDiabaikanInfo`). Muncul lagi bila invoice berubah lagi.
- Rekap asal tidak bisa dibatalkan/dikembalikan ke Input bila koreksinya sudah ikut rekap lain (cegah dobel).
- Rekap Kinerja: tanda "Koreksi komisi" + penjelasan "Rekap ini tidak diubah" + tombol "Lihat di Input Kinerja". Slip cetak, slip link HP, dan teks WA menampilkan koreksi beserta asalnya.
- **Laporan keuangan**: komisi bersih rekap (= invoice + tambahan − potongan) melunasi hutang komisi; koreksi diakui sebagai beban komisi **di tanggal rekap yang membawanya** (periode lama/tutup buku tidak berubah). Koreksi yang belum direkap belum dibukukan (sama seperti selisih yang belum diterapkan dulu).
- **Data lama** (Rekap Kinerja → "🧹 Penyesuaian komisi lama", admin):
  - A. selisih yang belum diterapkan → otomatis jadi koreksi di Input Kinerja (tanpa tindakan);
  - C. penyesuaian sudah diterapkan tapi belum tuntas (tidak ada pembayaran sesudahnya) → rekap dikembalikan ke angka saat dibayar, selisih pindah ke Input Kinerja;
  - D. kasbon lebih bayar komisi yang belum dipotong → kasbon dihapus, diganti potongan komisi;
  - B. sudah tuntas (ada pembayaran sesudah penyesuaian / kasbonnya sudah terpotong) → dibiarkan.
  - Bisa **Batalkan** per rekap (selama koreksinya belum ikut rekap lain). Buku Kas tidak berubah.

## Daftar Belanja: harga perkiraan & estimasi biaya

- **Saran harga terakhir** di kolom *Harga / satuan* dibaca dari item **Nota Pembelian** (sama seperti tab Harga Bahan; ikut "Samakan nama bahan").
  - Kuncinya: nama + kode baku + satuan.
  - Vendor dipilih → harga terakhir **di vendor itu** (💡 + **Pakai**).
  - Belum pernah beli di vendor itu → keterangan kuning berisi harga & vendor lain.
  - Vendor kosong → harga terakhir vendor mana pun.
  - Satuan beda (mis. yard vs meter) → hanya info, tidak disarankan.
- Harga dipakai setelah klik **Pakai**, **⚡ Pakai semua harga terakhir** (baris yang vendornya punya riwayat), atau diketik sendiri. Bisa diubah / dihapus (✕).
  - Baris gabungan dengan satu harga + baris belum berharga → tombol "samakan". "Harga beragam" hanya bila ada 2 harga berbeda.
- **Subtotal** = sisa yang perlu dibeli × harga.
  - Kotak **Estimasi biaya yang tampil** (ikut filter) dan "estimasi" di bar centang.
  - Bahan yang sudah dibeli tidak dihitung.
- Disimpan sebagai baris `belanja:h:<order>:<kunci>` berisi `{ harga }` dengan `o = 'harga:<order>'`, supaya link customer (yang mencari `o` = nomor order) tidak pernah mengunduh harga.
- **Cetak:**
  - **Checklist** selalu memuat harga, subtotal, total per vendor & **ESTIMASI TOTAL**.
  - **Surat Pesanan** & **Pesan WA** memuat harga + TOTAL PERKIRAAN hanya bila dicentang "Cantumkan harga perkiraan" (bawaan mati).
- **Bahan manual:** kolom harga opsional + centang **"Simpan juga ke Database Bahan"** (muncul & aktif bila nama belum ada di Database Bahan) → `masterBahan` dengan catatan "Ditambah dari Daftar Belanja".
- Hanya perkiraan: nota, order, dan laporan keuangan tidak berubah.

## SIJEK: catatan di titik Dari & pekerjaan di luar SIJEK

- **Catatan di titik Dari** (form Ketik lokasi): baris **Dari** punya "+ catatan" seperti baris Ke.
  - Contoh isi: tugas saat ambil barang, misalnya "ambil 3 karung kaos di rak belakang, bawa nota".
  - Disimpan di `rute.dari.catatan`.
  - Ikut di pesan WA, cetak struk, pencarian, ↻ Ulangi, dan Edit pengiriman (`data-eks-x-cat-in="dari"`).
  - Di HP driver tampil kotak hijau **"📋 Tugas di … · titik berangkat"** sampai driver menekan **Ambil** (`data-dc-tugas-dari`). Kotak tugas tujuan tetap seperti sebelumnya.
- **🧰 Pekerjaan di luar SIJEK** di jendela Rekap Gaji: baris **tanggal + uraian + nominal**, maksimal 20.
  - Disimpan di rekap sebagai `pekerjaanLain` dan `totalPekerjaanLain`.
  - Gaji diterima = total gaji (ongkir + pekerjaan lain + tip + apresiasi) − potong kasbon.
- **Potong kasbon di Rekap Gaji** (sejak v2026.12.07):
  - Kasbon dipotong dari **seluruh gaji**, termasuk tip & apresiasi.
  - Batasnya = yang lebih kecil antara sisa kasbon dan total gaji.
  - Potongan **mulai dari 0** setiap jendela rekap dibuka.
  - Tombol cepat: Semua / Separuh / Tidak dipotong. Kolom memakai titik ribuan.
  - Bila diisi melebihi batas: muncul keterangan kuning (`data-eks-rekap-potong-batas`), lalu angka disesuaikan saat keluar dari kolom.
  - Tampil sisa kasbon setelah rekap dan rumus "total gaji − potong kasbon".
  - Ubah apresiasi ditolak bila membuat total gaji lebih kecil dari potongan kasbon yang sudah tercatat.
  - Rekap lama tidak berubah.
  - Ikut di slip cetak & WA, link slip driver, Riwayat Rekap, Excel (kolom "Pekerjaan Lain"), Ubah apresiasi, dan Laba Rugi.
  - Di Laba Rugi masuk "Gaji driver (SIJEK)" lewat `drvRekapBruto`.
  - Periode rekap ikut tanggal pekerjaan lain.
- **Rekap tanpa trip**: tombol 📋 Rekap tetap aktif untuk driver yang belum punya trip (ada di lipatan "driver tanpa trip").
  - Rekap boleh disimpan bila ada minimal 1 trip **atau** 1 pekerjaan lain. Rekap kosong ditolak.
  - Baris pekerjaan yang setengah diisi juga ditolak.

## Share Link Laporan Marketing & Edit Biaya pop-up

- **Share Link Laporan Marketing** (menu Invoice → Laporan Marketing): tombol **+ Share / 🔗 Aktif** tampil untuk **semua akun yang punya menu Invoice**.
  - Salin Link dan Kirim WA bisa dipakai semua akun tersebut. Teks WA: "daftar invoice & status pembayaran" (tanpa kata komisi).
  - Link publik `#marketing-share=` hanya berisi daftar invoice & status bayar, **tanpa komisi**.
  - Kolom Komisi & Nilai Barang tetap hanya untuk akun ber-akses gaji sensitif.
  - **Ganti link** dan **Cabut akses** hanya untuk Admin (`isAdmin` di `EnhancedInvoiceView`).
  - Membuat link hanya menambah `marketingShareToken` pada karyawan tersebut; data lain (gaji, dll.) tidak tersentuh.
- **Edit Biaya** membuka **pop-up** (HP: muncul dari bawah, bisa digulir). Form **Catat Transaksi Baru** tetap di atas halaman.
  - Daftar tidak bergeser: selama mengedit, tempat form diganti kotak setinggi form (`data-biaya-form-ganti`).
  - Setelah disimpan, baris yang diedit diberi tanda **✓ diperbarui** selama ±8 detik (`data-biaya-diperbarui`).
  - Tombol ✕ / Batal menutup tanpa menyimpan. Isian yang salah tidak menutup pop-up.
  - Isian transaksi baru yang belum disimpan dikembalikan setelah pop-up ditutup.
  - Tombol Edit di pop-up Rincian juga membuka pop-up edit.

## Kalkulator HPP: pengaman hapus & Tempat Sampah

- Semua tombol hapus di Kalkulator HPP **bertanya dulu**: riwayat, penawaran, riwayat Price List, Master Bahan, Master Ongkos, preset, dan panduan bahan. **Hapus Semua** riwayat harus mengetik kata `HAPUS`.
- Item yang dihapus masuk **🗑 Tempat Sampah** (`app_data` id `hpp_tempat_sampah`, ikut sinkron 3 arah seperti data HPP lain).
  - Isinya `{ id, jenis, nama, data (utuh), t, oleh }`. Data lebih dari 30 hari dibuang otomatis.
  - Ada tombol **↶ Kembalikan**, **Kembalikan semua**, dan **Hapus permanen** (juga bertanya dulu).
  - Bisa dibuka dari HP atau laptop mana pun.
- Setelah menghapus, muncul **"… dihapus · Batalkan ↶"** selama 10 detik.
- Kode: `buangKeSampah`, `kembalikanDariSampah`, `mintaHapus` (di `HppKalkulatorView`).

## Laporan Keuangan: Ringkasan & header ringkas

- **Header satu baris:** Tahun, Bulan, chip Bulan ini / Bulan lalu / Tahun ini / Tahun lalu / Semua, lalu **🔍 Filter** dan **🖨 Cetak ▾**.
  - Panel Filter (Cari, Karyawan, Divisi, Status Kasbon) tersembunyi secara bawaan. Bila ada filter yang dipakai, muncul tanda **"Filter aktif"** + tombol hapus filter.
  - Menu Cetak berisi Laba Rugi, Buku Kas, dan Biaya per Instansi.
- Tab satu baris (bisa digeser di HP). Tab pertama bernama **Ringkasan** (dulu Dashboard).
- **Ringkasan**, dari atas ke bawah:
  - baris peringatan: piutang > 90 hari, biaya belum berkategori, mulai pembukuan, bulan lalu belum tutup buku, saldo kas minus;
  - 4 kartu: Pendapatan, Laba bersih, Kas & bank hari ini, Piutang;
  - tren 6 bulan, Posisi uang hari ini, Ke mana biaya keluar, Yang masih harus dibayar, Pelanggan terbesar, dan Neraca ringkas;
  - setiap kotak punya tautan "›" ke laporan lengkapnya.
  - Rincian Laba Rugi tidak lagi diulang di Ringkasan.
- Grafik **arus kas & saldo kas per bulan** pindah ke tab **Buku Kas**.
- **Perbaikan hitungan "Ke mana biaya keluar":** semua baris HPP + Beban masuk tepat satu kelompok, dengan tambahan kelompok **Penyusutan aset** dan **Lainnya**. Totalnya sekarang selalu = Total HPP + Total Beban Usaha. Sebelumnya penyusutan kendaraan dan bagi hasil investor tidak terhitung, dan penyusutan mesin tercampur ke "Bahan".
- Perubahan dibanding periode lalu memakai **persen hanya bila kedua angka positif**. Bila ada rugi atau angka negatif, ditulis **selisih rupiah**, karena persen dari rugi menyesatkan.

## Laporan Keuangan: tampilan baru (Laba Rugi, Pusat Laporan, Umur Piutang/Hutang)

- **Basis Kas dihapus.** Laba Rugi, grafik Dashboard, Cetak, dan Excel selalu **akrual**, sama dengan Neraca dan Paket Akuntan. Uang yang benar-benar masuk dan keluar dilihat di **Arus Kas / Buku Kas**; di bawah Laba Rugi ada tombol "Lihat Arus Kas ›".
- **Laporan L/R:**
  - **Kartu ringkasan:** Pendapatan, Laba kotor (+ margin), Beban usaha, Laba bersih (+ margin), lengkap dengan ▲▼ dibanding periode pembanding.
  - **Tabel dengan pembanding** (`data-lr-banding`: bulan lalu / bulan sama tahun lalu / tanpa) dan kolom **% dari pendapatan**.
  - **Klik baris** untuk membuka rincian transaksi pembentuknya (`rincianLR`), lengkap dengan tanggal, keterangan, dan no. referensi.
  - **Tren 6 bulan:** pendapatan & laba bersih; sentuh bulan untuk melihat angkanya.
  - Bila periode mencakup tanggal sebelum **mulai pembukuan**, muncul keterangan berapa laba sebelum tanggal itu. Bagian itu di Neraca sudah masuk Modal awal (`labaSebelumMulai`).
- **Neraca & Laporan › 📚 Pusat Laporan** (tampilan pertama): kartu semua laporan dengan angka ringkas, ditambah tombol Paket Akuntan.
- **Umur Piutang** dan **Umur Hutang**:
  - Isinya sisa tagihan invoice per pelanggan, dan sisa nota bahan + biaya per vendor/penerima.
  - Dikelompokkan 0–30, 31–60, 61–90, dan > 90 hari sejak tanggal dokumen, per akhir periode (bulan berjalan: per hari ini).
  - Ada tanda ✓ bila totalnya sama dengan Piutang Usaha atau Hutang Vendor + Hutang Biaya di Neraca.
  - Bisa ⬇ Excel / 🖨 Cetak.
- **Audit data besar** (±7 bulan, 500 invoice, 1.500 biaya, 700 nota) untuk setiap bulan dan setahun: Neraca seimbang, Neraca Saldo D = K, Perubahan Modal & Arus Kas cocok, Umur Piutang/Hutang cocok dengan Neraca, dan semua menu terbuka tanpa error.

## 🔒 Kunci Biaya (transaksi khusus Admin Super)

- **Hak akses:** Master Akun › centang **🔒 Lihat Biaya Terkunci** (`account.biayaKunciLihat`).
  - Bawaannya hanya akun **Admin**.
  - Hanya pemegang akses yang bisa memberi atau mencabutnya, dan minimal satu akun harus tetap punya.
  - Pemeriksa: `hasBiayaKunciAccess()`.
- **Mengunci:** di form Biaya (centang **🔒 Kunci transaksi ini**) atau di rincian (tombol 🔒 Kunci / 🔓 Buka kunci). Disimpan sebagai `expense.terkunci = true / false`.
- **Akun tanpa akses:**
  - **Menu Biaya:** transaksi terkunci tidak tampil sama sekali (daftar, total, pencarian, Excel, cetak, foto).
  - **Menu lain** (Laporan Keuangan, Dana Op., Invoice, Laporan Kinerja, Pembelian Bahan, Karyawan):
    - menerima versi tersamar (`samarkanBiaya`), yaitu nominal, tanggal, akun kas, dan kategori tetap, tetapi uraian, penerima, catatan, dan foto dibuang;
    - Buku Kas dan jurnal menulis **"🔒 Biaya terkunci"**, dan Laba Rugi menggabungkannya menjadi satu baris;
    - saldo kas, laba, dan Neraca tetap sama dengan Admin.
  - **Saat menyimpan:** transaksi terkunci selalu dikembalikan apa adanya (`updateExpensesTanpaKunci`), jadi tidak bisa diubah atau dihapus.
- **Transaksi terkunci:**
  - hanya bisa dibayar dari **Bank BCA / Kas Tunai** (bukan Dana Op. karyawan);
  - tidak bisa ditautkan ke order / instansi;
  - dengan begitu tidak muncul di menu staf lain.
- **Batasan:** ini menyembunyikan di tampilan aplikasi. Data tetap terunduh ke perangkat, jadi bukan pengamanan tingkat server.

## Export Excel (.xlsx)

Tombol **⬇ Excel** ada di 6 menu: Daftar Biaya, Daftar Invoice, Nota Pembelian Bahan, Rekap Kinerja, Dana Operasional, dan SIJEK.

- Pilih data: **sesuai filter yang tampil** atau **semua data**. Pilih isi file (sheet) dengan centang.
- Setiap sheet punya kop (nama perusahaan, judul berwarna, keterangan periode, waktu unduh, dan pengunduh), garis tabel, serta kepala kolom gelap.
- Baris **TOTAL** ada di atas kepala tabel dan memakai rumus `SUBTOTAL`, sehingga ikut berubah saat kolom difilter di Excel.
- Tanggal disimpan sebagai tanggal Excel (`dd/mm/yyyy`), sedangkan uang berformat Rp dan tetap bisa dijumlah.

| Menu | Isi file |
|------|----------|
| Biaya | Ringkas (uang keluar & masuk di kolom terpisah), rincian item, pembayaran, lengkap per transaksi |
| Invoice | Ringkas, rincian item per ukuran, invoice lengkap (dikelompokkan), pembayaran |
| Nota Bahan | Ringkas, rincian bahan, lengkap, pembayaran |
| Rekap Kinerja | Rekap gaji, rincian produksi, rincian harian & lembur, pembayaran. Gaji sensitif mengikuti hak akses. |
| Dana Operasional | Saldo per pemegang dan mutasi masuk/keluar dengan saldo berjalan |
| SIJEK | Pengiriman, rekap gaji driver, kasbon driver. Rekap & kasbon mengikuti filter periode & driver. |

Pustaka `xlsx-js-style@1.2.0` dimuat dari CDN hanya saat tombol Unduh ditekan, jadi aplikasi tidak bertambah berat. Foto/lampiran tidak ikut masuk ke file; yang dicatat hanya jumlahnya.

## Proses Produksi: Sablon & Bordir terpisah, upah per titik, Pasang Kancing disembunyikan

> Mulai 12 Des 2026 aplikasi kembali sementara ke dasar **v2026.12.10-3**. Versi terbaru sebelumnya
> (**v2026.12.12-1**: Finishing Produksi borongan dst.) tetap tersimpan di commit `e9df34a` — lihat `docs/versi-tersimpan.md`.

- **Tahap produksi** (`productionStageOptions`): Cutting → **Sablon** → **Bordir** → Jahit → (Pasang Kancing) → Finishing.
  Bordir = tahap baru (`bordir`, divisi **Bordir**). Karyawan berdivisi lama **Sablon/Bordir** otomatis bisa di tahap Sablon
  maupun Bordir (`divisiCocokTahap`); di HP karyawan seperti itu bisa memilih "Tugas Anda: Sablon / Bordir".
- **Order lama** (tanpa kunci `bordir` di `processFlow`, tanpa `tahapPisah`): tahap `sablon` tetap tampil **"Sablon / Bordir"**
  beserta statusnya (`orderTahapGabungan`, `labelTahap`, `getActiveProductionStages`). Mencentang Bordir di Edit Order memisahkan
  tahapnya (`tahapPisah: true`); setoran & harga lama tidak berubah.
- **Pasang Kancing disembunyikan**: tidak tampil di Input Order (order baru `kancing: false`). Order lama yang memakainya tetap
  menampilkan & menghitung Pasang Kancing; di Edit Order pilihan itu hanya muncul bila order tersebut memakainya. Divisi baru
  yang bisa ditambahkan ke karyawan: Cutting, Sablon, Bordir, Jahit, Finishing, … (Sablon/Bordir lama & Pasang Kancing tidak
  ditawarkan lagi, data lama tetap).
- **Harga per pcs Sablon/Bordir**: tetap 1 kotak biasa (untuk 1 titik / harga total). Tombol kecil **🎯 Rinci titik** membuka
  jendela kecil (`TitikProduksiModal`): baris *letak · ukuran · Rp/pcs*, ＋ Tambah titik, total otomatis. **Pakai** menyimpan
  `order.titikProduksi[tahap]` dan mengisi `productionPrices[tahap]` = jumlah titik; kotak harga lalu menampilkan jumlah +
  "N titik" + keterangan (ubah lewat **🎯 N titik ✎**, **Hapus rincian** = kembali ke cara biasa). Titik tanpa harga ditolak.
- **⚙️ Tarif standar** (dari jendela rincian): ukuran titik + Rp/pcs per titik, per tahap, disimpan di Pengaturan
  `templates.tarifTitik.{sablon,bordir}` (bawaan nama: Kecil/Sedang/Besar dan Nama/Logo kecil/Logo besar, harga diisi sendiri).
  Memilih ukuran mengisi harga otomatis (tetap bisa diubah). Mengubah tarif tidak mengubah order yang sudah dibuat.
- Rekap gaji tetap *pcs disetor × Rp/pcs tahap*. **Cetak SPK** menampilkan kotak "Titik Sablon / Bordir" (letak – ukuran, tanpa harga).
  Nomor tahap di Update Pengerjaan mengikuti tahap yang dipakai order (tidak melompat).
- Data tambahan hanya beberapa baris kecil di order → tidak menambah biaya Supabase.

## Proses Produksi: tab 🧺 Di Finishing (cetak & kirim WA ke bagian finishing)

- Tab baru **🧺 Di Finishing** di menu Proses Produksi (akun Admin/pengelola; akun **Karyawan** yang input pekerjaannya
  sendiri tidak melihat tab ini). Angka di tab = jumlah order yang punya barang di finishing.
- Menampilkan hanya order aktif (bukan arsip/terkirim, tahap Finishing dipakai) yang punya barang **di finishing** =
  setor tahap asal − setor Finishing, per ukuran (`hitungDiFinishing`). Tahap asal = tahap aktif tepat sebelum Finishing
  (Jahit); Pasang Kancing yang dicentang tapi belum pernah dipakai dilewati, bila dipakai maka setor Pasang Kancing yang
  dihitung (`tahapAsalFinishing`). Urut deadline terdekat; bisa dicari.
- **Kelengkapan** per order: ✅ *Lengkap* bila seluruh jumlah order sudah setor jahit; ⚠ *Belum lengkap* menyebut jumlah &
  ukuran yang masih di jahit, dipecah *sedang dijahit* (sudah ambil, belum setor) dan *belum masuk jahit*. Tanda ⚠ juga di
  tiap ukuran (mis. *M 24 ⚠6*) dan garis warna (selesai finishing / di finishing / belum setor jahit).
- **Centang** order (atau Pilih semua) → bilah bawah: jumlah order & pcs, peringatan "⚠ N order belum lengkap", **target
  selesai & siap kirim** (Hari ini / Besok / pilih tanggal), **🖨 Cetak** (A4 "Daftar Kerja Finishing": target, order,
  ukuran & jumlah di finishing, kelengkapan, kotak ✓, paraf, tanda tangan; tanpa harga) dan **💬 Kirim WA** (pesan terisi,
  pilih grup sendiri) + 📋 salin teks.
- Centang & tanggal **tidak disimpan** (hanya untuk cetak/WA) → tidak ada data baru, tidak menambah biaya Supabase.

## Database Bahan: edit penulisan & stiker stok; Stock Barang disembunyikan

(Dibawa dari v2026.12.12-1.)
- **✏ Edit penulisan** di tiap kartu Database Bahan (Admin): ubah nama/kode/warna; disimpan sebagai aturan nama
  (`masterBahan` jenis `aliasNama`, `asal: 'edit'`, sama seperti "Samakan nama") → isi nota & catatan stok asli tidak diubah
  dan bisa dibatalkan di riwayat aturan. Bila sama dengan bahan lain, keduanya digabung (stok dijumlahkan).
- **🏷 Cetak stiker stok bahan** (`cetakStikerBahan`, `dataStikerStok`): tombol 🏷 di tiap stok yang masih ada + **Cetak semua
  stiker stok**. Stiker 60 × 40 mm, satu per halaman: kiri atas **logo kecil + nama usaha + subjudul** (Pengaturan Cetak; tanpa
  logo hanya nama + subjudul), label ungu STOK BAHAN, nama bahan besar, "Kode · Warna", kotak **JUMLAH** (stok sekarang +
  satuan) & **ASAL / CATATAN** (dari stok masuk terakhir) berjudul biru tua, bawah: nomor stok · tanggal masuk · tanggal cetak.
- **Menu Stock Barang disembunyikan** untuk semua akun termasuk Admin (`disabledMenuIds`); datanya tetap tersimpan. Untuk
  memunculkan lagi hapus `stock_barang` dari `disabledMenuIds`.

## Biaya: cari berdasarkan nomor transaksi (EXP-...)

- Kotak **Cari** di menu Biaya juga mencocokkan **nomor transaksi** (`item.id`, mis. `EXP-1765600000000-a1b2c3`), utuh maupun
  sebagian (mis. ujungnya `a1b2c3`), huruf besar/kecil sama saja. Nomor ini yang tampil di detail transaksi & cetak Bukti Transaksi.
- Pencarian tetap di perangkat (tanpa panggilan Supabase tambahan). Uji: `scripts/uji/uji-cari-biaya-exp.cjs`.

## Dana Operasional: "🕐 Baru diinput" (khusus Super Admin)

- Hanya akun Super Admin (`admin`, bertanda Protected di Master Akun) yang melihat tombol **🕐 Baru diinput ▾** dan tanda **🕐 Diinput dd/mm jj.mm**. Akun lain melihat tampilan seperti sebelumnya.
- Tombol ada di **Riwayat Dana** (dana masuk) dan di baris saringan **Penggunaan Dana** (pengeluaran). Pilihannya: Semua / diinput hari ini / 7 hari terakhir / bulan ini, dengan jumlah transaksi. Bentuknya sama seperti "💳 Baru dibayar" di Pembelian Bahan.
- Saat aktif, hanya transaksi yang **dicatat** pada rentang itu yang tampil, termasuk yang tanggal transaksinya lama, dan urutannya terbaru diinput di atas. Tombol ✕ mengembalikan semua.
- Waktu input dibaca dari nomor transaksi (DO-, PAY-, BPAY-, KASBON-… berisi jam dibuat). Tidak ada kolom atau data baru di Supabase. Transaksi yang nomornya tidak berisi jam tidak diberi tanda.
- Saldo, total, dan Excel tidak berubah (filter hanya mengatur tampilan).
- Uji: `node scripts/uji/uji-dana-baru-diinput.cjs`.

## Katalog Produk untuk customer (v2026.12.20-2)

- **Menu 🛍️ Katalog** (Admin otomatis; akun lain lewat centang *Katalog Produk (link customer)* di Master Akun). Tab **Produk** dan **Tim Marketing**.
- **Link customer**: `konveksisimpati.com/katalog` — tanpa login, tanpa pasang aplikasi. Isinya hanya produk bertanda **Tampil** yang punya foto: model 3D yang bisa digeser, zoom foto (ketuk 2× / klik / cubit), titik detail desain (ketuk → zoom ke bagian itu), rak kartu per kategori, tim marketing. **Tanpa harga, bahan & ukuran** — tombol *Tanya* membuka WhatsApp marketing dengan pesan otomatis berisi nama produk.
- **Link pribadi marketing**: `konveksisimpati.com/katalog/<kode>` (mis. `/katalog/rina`) — customer langsung dilayani marketing itu (tanpa memilih). Kode dibuat dari nama saat data marketing pertama kali disimpan dan tidak berubah. Marketing yang tidak tampil → link-nya menampilkan katalog umum.
- **Unduh QR** (umum & per marketing): kartu PNG 1080×1350 siap cetak (logo, QR, alamat link). Pustaka QR (`qrcode-generator@1.4.4`) dimuat dari CDN **hanya saat tombol ditekan**.
- **Data**: satu baris `app_data` id `katalog` → `{ kategori, produk, marketing, pembuka, diubah }`. Simpan selalu membaca data terbaru dulu lalu mengubah bagian yang diedit saja. Data marketing di katalog hanya `id, empId, nama, foto, wa, ahli, jam, tampil` (tanpa gaji/komisi); nama diambil dari Data Master divisi Marketing, nomor WA terisi dari data karyawan dan bisa diubah.
- **Foto**: Supabase Storage bucket `katalog` (publik). Tiap foto produk otomatis dibuat 2 ukuran JPEG di HP/komputer admin: kecil (sisi 720 px, ≤ 130 KB) untuk daftar & besar (sisi 1600 px, ≤ 380 KB) yang hanya diunduh customer saat zoom. Foto marketing 360 px. Warna panggung 3D otomatis dari foto.
- **Halaman customer ringan**: `/katalog` tidak memuat data aplikasi (order, keuangan, karyawan); hanya baris `katalog` + nama/logo usaha (diunduh sejak awal di `<head>`), disimpan di HP agar dibuka ulang langsung tampil. Tidak menawarkan pasang aplikasi & tidak memasang service worker. Alamat `/katalog` dilayani oleh aturan `/*  /index.html  200` yang sudah ada (tanpa file baru).
- **Sekali saja di Supabase (SQL Editor)** agar foto bisa diupload — juga tampil di aplikasi (kotak kuning + tombol salin) bila belum dijalankan. Tidak ada izin ubah/hapus foto lewat aplikasi. File: `docs/sql-katalog.sql`.

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('katalog', 'katalog', true, 1048576, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];

drop policy if exists "katalog unggah foto" on storage.objects;
create policy "katalog unggah foto" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'katalog');
```

- Uji: `node scripts/uji/uji-katalog.cjs` (data & foto contoh dari `scripts/uji/katalog-contoh.cjs`; Supabase & Storage tiruan). Gambar laporan: `node scripts/uji/preview-katalog-aplikasi.cjs`.
- **Perbaikan v2026.12.21-1 (katalog di HP):**
  - "Zoom & Periksa" tidak lagi terpotong bila 1 model punya 5–6 foto: kotak zoom selalu pas lebar layar, deretan foto kecil digeser ke samping.
  - Katalog **tampil duluan**, logo & nama usaha menyusul (dulu katalog ikut menunggu logo/nama).
  - Permintaan data yang terputus karena halaman ditinggalkan (muat ulang, pindah halaman, "Buka langsung", tutup) **tidak lagi dihitung server bermasalah**,
    jadi "rem darurat koneksi" tidak salah menyala 30 detik (dulu katalog jadi menunggu ±7 detik: 3 percobaan ulang 1+2+4 detik). Rem tetap menyala bila server memang bermasalah (5xx / sambungan putus biasa).
  - Uji: `scripts/uji/uji-katalog-cepat.cjs` (19 cek). Gambar: `scripts/uji/preview-katalog-cepat-hasil.cjs`. Audit & ukur: `scripts/uji/preview-katalog-lemot.cjs`.

## Tombol kembali di aplikasi terpasang iPad/iPhone (v2026.12.20-3)

Aplikasi yang dipasang di layar utama ("Tambahkan ke Layar Utama") tidak punya tombol kembali bawaan browser, sehingga beberapa halaman dulu buntu
(harus menutup aplikasi). Sekarang dijaga di **satu tempat pusat** (`installJaringKembali` di `src/app.jsx`), berlaku untuk semua menu:

- **Halaman link milik aplikasi** (Katalog › 👁 Lihat sebagai customer, 👁 Lihat halaman nota vendor & biaya, Lihat tagihan, Buka Preview rekap gaji,
  Link Customer tracking) dibuka di **lapisan di dalam aplikasi** dengan bar **‹ Kembali ke aplikasi** (+ Bagikan ke WA). Tombol kembali HP juga menutupnya.
- **Semua jendela 🖨 Cetak / PDF** (invoice, kwitansi, surat jalan, SPK, stiker, label, laporan, slip, struk, rekap…) mendapat bar
  **‹ Kembali ke aplikasi** + **🖨 Cetak / Simpan PDF**. Bar **tidak ikut tercetak** dan tidak mengubah ukuran kertas struk.
- **Jaring pengaman:** halaman link yang terbuka penuh di aplikasi terpasang menampilkan tombol kecil **‹ Ke aplikasi**. Customer yang membuka dari WA/browser tidak melihatnya.
- **iPad/iPhone:** ⬇ Unduh QR menjadi **📤 Simpan / Bagikan**; PDF Label Maker, backup data & PDF lain lewat lembar Bagikan (Simpan ke Foto/File, WA).
  Bila iPad meminta ketukan ulang, muncul panel kecil "📤 Simpan / Bagikan".
- Di **browser biasa** (komputer / HP yang tidak dipasang) semuanya tetap seperti sebelumnya. Tidak menambah biaya Supabase.
- Uji: `scripts/uji/uji-tombol-kembali.cjs` (32 cek, meniru aplikasi terpasang iPad) · `UJI_TERPASANG=1 node scripts/uji/cek-dasar.cjs` (semua menu dalam mode terpasang).
- **Perbaikan v2026.12.20-5 (lapisan putih kosong di iPad):** `netlify.toml` dulu mengirim `X-Frame-Options: DENY`, sehingga halaman aplikasi sendiri
  dilarang tampil di lapisan (isi putih). Sekarang `X-Frame-Options: SAMEORIGIN` + `Content-Security-Policy: frame-ancestors 'self'`:
  hanya aplikasi sendiri yang boleh menampilkan halamannya, website lain tetap diblokir. **`netlify.toml` wajib ikut diunggah** (sudah ada di zip 13 file).
  Jaring pengaman: bila ±6 detik isi lapisan masih kosong, muncul panel **"Halaman belum tampil di sini"** dengan **↗ Buka langsung**
  (halaman penuh + tombol "‹ Ke aplikasi") dan **Bagikan ke WA**; panel hilang sendiri bila halaman kemudian tampil.
  Uji: `scripts/uji/uji-lapisan-netlify.cjs` (17 cek, memakai header dari `netlify.toml` asli).

## Kemampuan Karyawan (v2026.12.20-4)

Laporan Kinerja › tab **🧵 Kemampuan Karyawan** (tidak tampil untuk akun Karyawan):

- Tabel **karyawan × jenis produk** (Celana, Jas Almamater, Kaos, Kemeja PDH, Jaket, Rompi, Rok, Toga, Topi, + jenis tambahan, Lainnya):
  jumlah pcs dan **≈ pcs/hari**. ⭐ = tercepat di jenis itu (minimal 2 hari pengerjaan). Kolom **Total**, **Hadir** (Absensi Finger, "–" bila tidak ada data), **Rata-rata/hari**.
- Periode **Hari ini / Minggu ini (Senin–hari ini) / Bulan ini / 📅 Pilih tanggal**; pilihan **Tahap** (default Jahit; bisa Cutting, Sablon, Bordir, Finishing…).
- **Sumber data:** setoran yang sudah dicentang di Proses Produksi (ambil & setor). pcs = jumlah setor; masuk periode menurut **tanggal setor**.
  ≈ pcs/hari = pcs ÷ hari pengerjaan (tanggal ambil s/d setor, Senin–Sabtu). Rata-rata/hari = total ÷ gabungan hari pengerjaan. Tanggal = saat admin mencentang.
- Klik nama → **rincian**: per jenis, grafik per minggu (8 minggu), riwayat setoran. Di HP tampil sebagai kartu.
- **⚙️ Atur jenis produk:** nama produk di order dikelompokkan otomatis dari katanya; yang belum dikenali masuk Lainnya (ditandai ⚠) — pilih sekali, bisa tambah jenis baru. Disimpan di `templates.jenisProdukKinerja`.
- **🖨 Cetak / PDF** (A4 mendatar).
- Hanya membaca data yang sudah dimuat (order, karyawan, absensi) — tidak menambah biaya Supabase. Satu-satunya penulisan: saat Simpan di Atur jenis produk.
- Uji: `scripts/uji/uji-kemampuan-karyawan.cjs` (32 cek). Gambar: `scripts/uji/preview-kemampuan-hasil.cjs`.

## Rekap Gaji Driver: Total Gaji sebelum potongan (v2026.12.21-2)

Bila rekap memotong kasbon, link slip gaji driver (`#driver-rekap-gaji=`), Cetak/Simpan PDF (struk) dan pesan WA "Kirim slip"
menampilkan **TOTAL GAJI (sebelum potongan)** = ongkir + pekerjaan lain + tip + apresiasi (`drvRekapBruto`, rumus yang sama dengan
Laporan Keuangan) tepat sebelum baris potongan kasbon. Di bawah GAJI DITERIMA tampil "= Total gaji … − potongan kasbon …" (hanya bila
angka tersimpan cocok dengan rinciannya); apresiasi "Sudah termasuk dalam Total Gaji". Tanpa potongan kasbon tampilan tidak berubah.
Tidak ada data baru. Slip gaji karyawan konveksi tidak diubah. Uji: `scripts/uji/uji-gaji-driver-total.cjs`.

## Pembayaran Invoice: foto bukti wajib + Cek Pembayaran Super Admin (v2026.12.21-3)

- **Foto bukti wajib** untuk setiap pembayaran invoice (Transfer/QRIS/Debit: foto bukti transfer · **Tunai: foto uangnya**) dan untuk
  **DP** di form invoice (DP baru / yang diubah). Tanpa foto tombol Simpan terkunci. DP lama tanpa foto tetap bisa disimpan bila DP tidak diubah.
- Pembayaran/DP dari akun selain Super Admin tersimpan dengan `cek: { status: 'menunggu' }` + `dicatatOleh`/`dicatatAt` (DP: `diinputAt`, `dpId`),
  **langsung mengurangi sisa tagihan** dan bertanda **⏳ Menunggu cek** (daftar invoice & jendela bayar). Data lama tanpa `cek` = dianggap disetujui.
- **Hanya Super Admin (akun `admin`)**: tab **✅ Cek Pembayaran (N)** di menu Invoice — kartu dengan foto (bisa diperbesar), nominal, cara → akun,
  pencatat & jam, sisa tagihan; **✅ Setujui**, **❌ Tolak** (alasan wajib), **☑ Setujui yang dipilih**, **📄 Buka Invoice** (jendela Pembayaran
  Invoice + 👁 Rincian), filter Disetujui / Ditolak. Setujui/tolak juga bisa langsung dari jendela bayar.
- **Ditolak** = pembayaran dibatalkan (cicilan: `isDeleted` + `cek.status 'tolak'`; DP: nominal jadi 0 dan dipindah ke `inv.dpDitolak`), sisa tagihan & kas
  kembali; kasir melihat **❌ N ditolak** + alasannya (14 hari terakhir di daftar, selalu di jendela bayar).
- **Disetujui** = terkunci: kasir tidak bisa menghapus cicilan / mengubah DP (Super Admin tetap bisa). Input Super Admin sendiri langsung disetujui.
- Simpan form edit invoice memakai daftar pembayaran tersimpan terbaru (persetujuan/hapus tidak tertimpa form yang lama terbuka).
- Foto DP dipindah ke baris gambar terpisah (`img:idp:…`) seperti bukti bayar lain — data invoice tetap ringan.
- Uji: `scripts/uji/uji-approval-bayar-invoice.cjs` (44 cek). Gambar: `docs/preview-approval-bayar-invoice.jpg` (usulan), `docs/hasil-approval-bayar-invoice.jpg` (hasil).

## Rencana yang ditunda

- **Sales Order, Instansi, Input Order & Siap Ditagih** — konsep lengkap di `docs/rencana-sales-order.md` (preview: `docs/rencana-sales-order.html`). Kata kunci untuk melanjutkan: **"lanjutkan rencana Sales Order"**.
- **Helper membantu pekerjaan borongan** (potong fee borongan senilai harian helper) — `docs/rencana-helper-borongan.md` (preview: `docs/rencana-helper-borongan.html`). Kata kunci: **"lanjutkan rencana helper borongan"**.
- **Finishing Produksi** (menu baru karyawan harian: Kancing, Bersih Benang, Setrika, Packing → Pengiriman; target harian poin, ambil/setor dari HP) — `docs/rencana-finishing-produksi.md` (gambaran layar: `docs/rencana-finishing-produksi-alur.html`). Kata kunci: **"lanjutkan rencana finishing produksi"**.

## Nomor Versi

- Nomor versi dibuat otomatis oleh `node scripts/build.cjs`: `vTAHUN.BULAN.TANGGAL-URUTAN` (tanggal WIB), mis. `v2026.11.13-1`. Urutan = jumlah pembaruan bernomor versi hari itu + 1 (dibaca dari riwayat git `index.html`), jadi build ulang sebelum commit tidak menaikkan nomor.
- Disimpan di `<meta name="app-versi">` dan tampil di bawah menu samping, menu ☰ HP, dan layar login.
- Saat dibuka dari hosting, aplikasi mengecek bagian awal `index.html` di hosting tiap 30 menit & saat dibuka kembali; bila nomornya lebih baru muncul pita **"Versi baru tersedia"** + tombol **Muat ulang** (tidak muncul saat ada jendela/form terbuka).

## Changelog Versi Terbaru

- ✅ Pembayaran Invoice: foto bukti wajib (Tunai: foto uang, DP juga) + tab ✅ Cek Pembayaran khusus Super Admin (Setujui / Tolak dengan alasan / Setujui yang dipilih / Buka Invoice); yang disetujui terkunci untuk kasir (v2026.12.21-3)
- ✅ Rekap Gaji Driver: link slip, Cetak/PDF & pesan WA menampilkan TOTAL GAJI sebelum potongan kasbon + keterangan "= Total gaji − potongan kasbon" (v2026.12.21-2)
- ✅ Server Absensi Finger di HP Android (Termux): 1 file pemasang `pasang-absensi.sh`, tombol widget "Ambil Data Absensi" (minta 31 hari, berhenti sendiri setelah terkirim), penanda cloud dikirim saat server berhenti; panduan `docs/panduan-server-hp-android.html` (server-absensi 2026.12.21-2, aplikasi tetap v2026.12.21-1)
- ✅ Server Absensi Finger (server-absensi 2026.12.21): PC cadangan — data scan digabung dengan cloud, PC yang datanya ketinggalan tidak lagi menimpa scan di cloud; panduan `docs/panduan-pc-cadangan-absensi.html` (aplikasi tetap v2026.12.21-1)
- ✅ Perbaikan katalog customer di HP: Zoom & Periksa tidak terpotong (5–6 foto), katalog tampil duluan, rem darurat koneksi tidak salah menyala saat pindah halaman (v2026.12.21-1)
- ✅ Perbaikan: "Lihat sebagai customer" & halaman link lain tidak lagi putih kosong di aplikasi terpasang iPad (netlify.toml SAMEORIGIN) + panel cadangan "↗ Buka langsung" (v2026.12.20-5)
- ✅ Laporan Kinerja: tab 🧵 Kemampuan Karyawan — pcs per karyawan per jenis produk per hari/minggu/bulan, ≈ pcs/hari, ⭐ tercepat, rincian, atur jenis produk, Cetak/PDF (v2026.12.20-4)
- ✅ Pembelian Bahan: tab 📋 Rekap Vendor (rekap seluruh tagihan 1 vendor + cek nota/pembayaran dobel, Cetak/PDF, WA, Excel) + kolom No. Nota dari Vendor dengan peringatan nota dobel saat simpan (v2026.12.20-1, cabang `claude/versi-14-2-berjalan` di atas v2026.12.14-2)
- ✅ Biaya: kotak Cari bisa memakai nomor transaksi EXP-... (utuh atau sebagian) (v2026.12.13-1)
- ✅ Dana Operasional: tombol "🕐 Baru diinput" + tanda waktu input, khusus Super Admin (v2026.12.14-2)
- ✅ Database Bahan: ✏ edit penulisan per bahan, 🏷 cetak stiker stok bahan 60×40 (logo + nama + subjudul), menu Stock Barang disembunyikan; cetak Daftar Kerja Finishing tanpa garis tanda tangan
- ✅ Proses Produksi: tab 🧺 Di Finishing — order & ukuran yang sudah setor jahit, tanda lengkap/belum lengkap (masih di jahit), centang + target tanggal, cetak Daftar Kerja Finishing & kirim WA
- ✅ Proses Produksi: Sablon & Bordir jadi 2 tahap, upah per titik (🎯 Rinci titik + tarif standar), Pasang Kancing disembunyikan dari order baru, nomor tahap tidak melompat (dasar v2026.12.10-3; versi terbaru tersimpan)
- ✅ Komisi berubah sesudah rekap: rekap lama tidak diubah; selisih masuk Input Kinerja (＋ Tambahan / − Potongan komisi, berketerangan) dan ikut rekap berikutnya; alat pindah penyesuaian komisi lama
- ✅ Input bahan sederhana: pilih dari database (label + Ganti), kolom Nama/Kode/Warna hanya untuk ＋ Bahan baru; Rapikan data lama: ✏️ Tulis sendiri + saran "warna di kolom kode"
- ✅ Bahan: 1 kartu = Nama · Kode · Warna di Database Bahan (+ tampilan Per jenis kain), kotak Pilih bahan di Order/Nota/Daftar Belanja/Database Bahan, tombol Pindahkan warna/kode dari nama, label satu bahan di Daftar Belanja, 🧹 Rapikan data lama (Admin)
- ✅ Daftar Belanja: saran harga terakhir per vendor (klik Pakai), subtotal & estimasi biaya, harga di Checklist (selalu) / Surat Pesanan & WA (bila dicentang), bahan manual bisa disimpan ke Database Bahan
- ✅ Rekap Gaji SIJEK: potong kasbon dari seluruh gaji (termasuk tip & apresiasi), mulai dari 0, tombol Semua/Separuh/Tidak dipotong, batas & sisa kasbon terlihat jelas
- ✅ SIJEK: catatan di titik Dari (tampil di HP driver sampai barang diambil) + 🧰 pekerjaan di luar SIJEK di Rekap Gaji, termasuk rekap gaji manual untuk driver tanpa trip
- ✅ Share Link Laporan Marketing untuk semua akun menu Invoice (ganti/cabut tetap Admin, tanpa komisi); Edit Biaya lewat pop-up, posisi daftar tetap + tanda "✓ diperbarui"
- ✅ Kalkulator HPP: konfirmasi hapus, Tempat Sampah 30 hari, tombol Batalkan
- ✅ Laporan Keuangan: Ringkasan baru yang ringkas, header satu baris (Filter & Cetak dalam menu), tab satu baris, komposisi biaya lengkap
- ✅ Laporan Keuangan: Basis Kas dihapus; Laba Rugi dengan kartu ringkasan, pembanding, % pendapatan, rincian per baris, tren 6 bulan; Pusat Laporan; Umur Piutang & Umur Hutang
- ✅ 🔒 Kunci Biaya: transaksi Biaya terkunci hanya terlihat oleh akun ber-akses "Lihat Biaya Terkunci" (bawaan Admin); staf melihat "🔒 Biaya terkunci" tanpa rincian di Laporan Keuangan
- ✅ Pembukuan Tahap 4: Excel & Cetak/PDF untuk setiap laporan, laporan Perubahan Modal, Paket Akuntan (7 sheet, termasuk Jurnal)
- ✅ Pembukuan Tahap 3C: Investor masuk laporan + Catat Pelunasan, Jurnal Manual, Tutup Buku (kunci di semua menu)
- ✅ Pembukuan Tahap 3B: Aset Tetap (penyusutan otomatis, daftarkan dari Biaya, jual/rusak, riwayat servis, cetak label)
- ✅ Pembukuan Tahap 3A: jurnal otomatis, Mulai Pembukuan, Neraca, Arus Kas, Neraca Saldo, Buku Besar, posisi keuangan di Dashboard
- ✅ Bawaan Bank BCA di Biaya & gaji driver + alat Koreksi Akun (Kas Tunai → Bank BCA) untuk data lama
- ✅ Pembukuan Tahap 2: "Dibayar dari / Diterima di" (Kas Tunai / Bank BCA / Dana Op.) di semua form bayar, Buku Kas & saldo per akun, saldo kas awal Tunai + BCA, daftar kategori lengkap
- ✅ Pembukuan Tahap 1: kategori Biaya wajib + Sesuaikan Kategori Lama, divisi Produksi/Kantor, kunci hapus nota/biaya yang sudah dibayar, Laba Rugi akrual (+ Basis Kas)
- ✅ Tambah: Export Excel (.xlsx) bergaris dengan kop & TOTAL ikut filter di Biaya, Invoice, Nota Bahan, Rekap Kinerja, Dana Operasional, dan SIJEK
- ✅ Fix: Komisi marketing tidak lagi menghitung saldo klien yang di-link ke invoice
- ✅ Fix: ID record menggunakan suffix random untuk mencegah collision multi-user
- ✅ Fix: Guard anti-double-rekap di Laporan Kinerja
- ✅ Tambah: Summary Cards "Gaji Siap Direkap" di tab Input Laporan Kinerja
- ✅ Tambah: Accordion expand/collapse per instansi di menu Pengiriman
- ✅ Tambah: Pagination di Invoice, Pembelian Bahan, Riwayat Produksi, Rekap Kinerja
- ✅ Tambah: Filter Divisi di menu Karyawan
- ✅ Redesign: Tampilan Invoice lebih modern dengan gradient cards dan progress bar
- ✅ Fix: Cetak invoice — catatan & tanda tangan mengikuti panjang tabel
- ✅ Redesign: Laporan Keuangan standar akuntansi (DP = Kewajiban, bukan Pendapatan)
