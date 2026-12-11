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

### 5. Fungsi server Finishing Produksi (pengaman "Ambil" anti-dobel + cek absen HP)

Dipakai menu **Finishing Saya** (HP karyawan). Saat karyawan menekan **Ambil**, server mengecek sisa barang dari data
order di Supabase + ambilan HP lain yang belum tersimpan, dengan antrean per order/tahap/ukuran, sehingga dua HP yang
menekan Ambil bersamaan tidak mendapat barang yang sama. Jalankan **sekali** di Supabase → **SQL Editor** → tempel → **Run**.
Aman dijalankan ulang. Fungsi kedua (`absen_scan_hari_ini`) dipakai HP untuk cek "sudah absen?" hanya untuk PIN-nya sendiri
(tanpa mengunduh seluruh data absensi). Sebelum dipasang, HP tetap bisa mengambil (dicek di HP saja), absen belum bisa dicek,
dan papan admin menampilkan peringatan. **Bila sudah pernah memasang versi Bagian 2, jalankan ulang seluruh teks ini.**

```sql
-- Pengaman "Ambil" Finishing Produksi dari HP (anti-dobel). Aman dijalankan ulang.
create table if not exists public.finishing_klaim (
  id text primary key,
  order_id text not null,
  tahap text not null,
  ukuran text not null,
  qty integer not null,
  emp_id text,
  dibuat timestamptz not null default now()
);
alter table public.finishing_klaim enable row level security;
revoke all on public.finishing_klaim from anon, authenticated;

create or replace function public.finishing_ambil(p_id text, p_order text, p_tahap text, p_ukuran text, p_qty integer, p_emp text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o jsonb; flow jsonb; ff jsonb; urutan text[] := array[]::text[]; t text; idx int;
  batas int := 0; terpakai int := 0; pending int := 0; semua_id text[];
begin
  if p_qty is null or p_qty <= 0 or coalesce(p_id, '') = '' then
    return jsonb_build_object('ok', false, 'alasan', 'jumlah');
  end if;
  -- satu antrean per order + tahap + ukuran: dua HP yang menekan Ambil bersamaan dilayani bergiliran
  perform pg_advisory_xact_lock(hashtext(p_order || '|' || p_tahap || '|' || p_ukuran));
  if exists (select 1 from finishing_klaim where id = p_id) then
    return jsonb_build_object('ok', true, 'ulang', true);
  end if;
  select e into o from app_data a, jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
   where a.id = 'orders' and e ->> 'id' = p_order limit 1;
  if o is null or coalesce(o ->> 'isDeleted', 'false') = 'true' then
    return jsonb_build_object('ok', false, 'alasan', 'order');
  end if;
  flow := coalesce(o -> 'processFlow', '{}'::jsonb);
  ff := coalesce(o -> 'finishingFlow', '{}'::jsonb);
  if coalesce(o ->> 'finishingBaru', 'false') <> 'true' then
    return jsonb_build_object('ok', false, 'alasan', 'tahap');
  end if;
  foreach t in array array['cutting', 'sablon', 'jahit'] loop
    if coalesce(flow ->> t, 'true') <> 'false' then urutan := urutan || t; end if;
  end loop;
  foreach t in array array['f_lobang', 'f_pasang', 'f_bersih', 'f_setrika', 'f_packing'] loop
    if coalesce(ff ->> t, 'true') <> 'false' then urutan := urutan || t; end if;
  end loop;
  idx := array_position(urutan, p_tahap);
  if idx is null or p_tahap not like 'f\_%' then
    return jsonb_build_object('ok', false, 'alasan', 'tahap');
  end if;
  -- batas = setoran tahap aktif tepat sebelumnya (atau jumlah order bila tahap pertama)
  if idx = 1 then
    batas := coalesce(nullif(o -> 'sizes' ->> p_ukuran, '')::numeric, 0)::int;
  else
    select coalesce(sum(coalesce(nullif(l ->> 'submittedQty', '')::numeric, nullif(l ->> 'qty', '')::numeric, 0)), 0)::int into batas
      from jsonb_array_elements(coalesce(o -> 'progress' -> urutan[idx - 1] -> 'workLogs', '[]'::jsonb)) l
     where coalesce(l ->> 'isDeleted', 'false') <> 'true' and coalesce(l ->> 'checkAfter', 'false') = 'true' and l ->> 'size' = p_ukuran;
  end if;
  -- yang sudah diambil/disetor di tahap ini (aturan sama dengan aplikasi)
  select coalesce(sum(case when coalesce(l ->> 'checkAfter', 'false') = 'true'
                           then coalesce(nullif(l ->> 'submittedQty', '')::numeric, nullif(l ->> 'qty', '')::numeric, 0)
                           else coalesce(nullif(l ->> 'qty', '')::numeric, 0) end), 0)::int into terpakai
    from jsonb_array_elements(coalesce(o -> 'progress' -> p_tahap -> 'workLogs', '[]'::jsonb)) l
   where coalesce(l ->> 'isDeleted', 'false') <> 'true' and l ->> 'size' = p_ukuran
     and (coalesce(l ->> 'checkBefore', 'false') = 'true' or coalesce(l ->> 'checkAfter', 'false') = 'true');
  select coalesce(array_agg(l ->> 'id'), array[]::text[]) into semua_id
    from jsonb_array_elements(coalesce(o -> 'progress' -> p_tahap -> 'workLogs', '[]'::jsonb)) l;
  -- klaim dari HP lain yang belum sempat tersimpan ke data order (maks. 15 menit)
  select coalesce(sum(k.qty), 0)::int into pending from finishing_klaim k
   where k.order_id = p_order and k.tahap = p_tahap and k.ukuran = p_ukuran
     and k.dibuat > now() - interval '15 minutes' and not (k.id = any(semua_id));
  if terpakai + pending + p_qty > batas then
    return jsonb_build_object('ok', false, 'alasan', 'habis', 'sisa', greatest(batas - terpakai - pending, 0));
  end if;
  insert into finishing_klaim(id, order_id, tahap, ukuran, qty, emp_id) values (p_id, p_order, p_tahap, p_ukuran, p_qty, p_emp);
  delete from finishing_klaim where dibuat < now() - interval '3 days';
  return jsonb_build_object('ok', true, 'sisa', batas - terpakai - pending - p_qty);
end $$;

grant execute on function public.finishing_ambil(text, text, text, text, integer, text) to anon, authenticated;

-- Cek absen ringan untuk HP karyawan finishing: jam-jam scan satu PIN pada satu tanggal (tanpa mengunduh semua data absensi)
create or replace function public.absen_scan_hari_ini(p_pin text, p_tanggal text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(left(e ->> 'jam', 5) order by e ->> 'jam'), '[]'::jsonb)
  from app_data a
  cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
  where a.id = 'absensiRawLogs'
    and btrim(coalesce(e ->> 'pin', '')) = btrim(coalesce(p_pin, ''))
    and e ->> 'tanggal' = p_tanggal
    and coalesce(e ->> 'isDeleted', 'false') <> 'true';
$$;

grant execute on function public.absen_scan_hari_ini(text, text) to anon, authenticated;
```

Tabel `finishing_klaim` hanya bisa dibaca/ditulis lewat fungsi ini (bukan oleh aplikasi langsung). Klaim lebih dari 3 hari dihapus otomatis.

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

## Finishing Produksi (borongan per tahap) — Bagian 1

Menu **Finishing Produksi** (papan admin). Menggantikan tahap lama *Pasang Kancing* & *Finishing* dengan **5 tahap borongan berurutan**: Lobang Kancing → Pasang Kancing → Bersih Benang → Setrika → Packing. Upah = pcs disetor × harga tahap di order (tanpa target).

- **Aktifkan sekarang** (Admin, sekali): order yang jahitnya belum ada setoran pindah ke cara baru (centang tahap mengikuti centang lama: Pasang Kancing → Lobang & Pasang; Finishing → Bersih, Setrika, Packing; harga dari template). Order yang sudah berjalan tetap tahap lama sampai selesai. Order baru dari Input Order otomatis cara baru.
- **Input Order / Edit Order**: bagian "🧵 Finishing Produksi · harga borongan per pcs" (centang tahap + harga). Harga terisi dari **template per jenis barang** (Pengaturan; jenis order yang mengandung nama template, mis. "Kemeja PDH" → Kemeja). Tahap yang sudah ada catatan tidak bisa dimatikan.
- **Proses Produksi**: order cara baru menampilkan tahap produksi + grup "🧵 Finishing Produksi" (5 tab) dengan penjelasan tahap & harga. Barang tiap tahap diambil dari setoran tahap tepat sebelumnya (tidak melompat). Order lama tetap tab Pasang Kancing/Finishing.
- **Papan**: per tahap *Bisa diambil · Dipegang · Selesai hari ini · Total selesai*, daftar order cara baru, tombol **Catat ambil/setor ›** (membuka Proses Produksi di tahap yang ada barang).
- **Catat selesai tanpa upah** (Admin, alasan wajib): pcs dianggap selesai di tahap itu, tidak masuk gaji siapa pun (`empId: '__tanpa_upah__'`, `isReported: true`), ada riwayat & bisa dibatalkan. **Lewati tahap** per order (bila belum ada catatan), **Kembalikan ke cara lama** (bila tahap finishing belum ada catatan), **Pindahkan** order lama yang masih memenuhi syarat.
- **Gaji**: setoran tahap finishing masuk daftar rekap borongan di Laporan Kinerja seperti tahap lain (harga `productionPrices.f_*`). **Pengiriman**: pcs siap kirim = setor tahap terakhir (Packing).
- **Nonaktifkan** kapan saja: order baru kembali memakai tahap lama; order cara baru yang berjalan tetap lanjut; tidak ada data diubah.
- Data: `templates.finishingBorongan {aktif, aktifSejak, riwayat, hargaTemplate, penjelasan}`, order `finishingBaru`, `finishingFlow`, `progress.f_lobang … f_packing`, `finishingCatatan`.
- Hak akses: centang "Finishing Produksi (papan admin)" di Master Akun (Admin selalu).

### Bagian 2: HP karyawan (Finishing Saya) & hak akses

- **Finishing Saya** (akun Karyawan yang terhubung ke data karyawan, centang "Finishing Saya" di Master Akun; login langsung ke menu ini). Hanya jumlah pcs, **tanpa uang**: Disetor hari ini, Dipegang, *Sedang saya pegang*, *Bisa diambil* (tahap akhir didahulukan), Riwayat hari ini, Laporan saya, panduan "Cara pakai", penjelasan tahap.
- **Ambil**: pilih ukuran + jumlah (saran = sisa ÷ orang yang bisa mengerjakan tahap itu). Wajib online; dicek di server (SQL bagian 5 di atas). Maksimal **2 ambilan** belum disetor.
- **Setor** boleh sebagian (sisanya tetap dipegang sebagai catatan baru), **Batal setor** dalam **10 menit** (ditolak bila tahap berikutnya sudah mengambil), **Kembalikan** sebagian/semua.
- **Lapor ke admin**: jenis cepat (jumlah kurang/lebih, rusak/salah ukuran, kancing/bahan habis, lainnya) + pekerjaan terkait + pcs + keterangan → data `finishingLaporan`, tampil di papan sampai "Tandai selesai".
- **Keahlian** (opsional) di Data Karyawan (divisi Finishing/Pasang Kancing): "Bisa mengerjakan" → HP hanya menampilkan tahap itu. Kosong = semua tahap.
- **Papan admin**: daftar laporan, *Sedang dipegang karyawan* + **Lepaskan**, peringatan bila SQL belum dipasang.
- **Akses khusus "Kelola Finishing"** (Master Akun, diatur Admin): catat tanpa upah, lewati tahap, lepaskan ambilan, tandai laporan. Aktifkan/Nonaktifkan, Pengaturan, Pindahkan/Kembalikan cara lama tetap hanya Admin.

### Bagian 3: absen, jam kerja, lanjut besok, gambar produk

- **Wajib absen**: HP menanyakan jam scan PIN karyawan hari ini ke server (`absen_scan_hari_ini`, tiap 3 menit / saat dibuka / tombol Cek lagi). Belum scan → "Mohon absen dahulu", pekerjaan tidak tampil. PIN finger kosong → minta admin. Scan dianggap *lembur* bila ≥ jam mulai lembur Absensi Finger; scan pulang = scan terakhir sesudah titik tengah shift.
- **Jam HP** (Pengaturan Finishing, bawaan): pagi terbuka setelah scan masuk s.d. **17.30**; tutup 17.30–19.00; **lembur 19.00–22.00** setelah scan lembur (tanpa persetujuan); sesudah 22.00 tutup. Sudah scan pulang → hanya setor s.d. **30 menit** sesudahnya. Peringatan bila jam lembur Absensi Finger berbeda (uang lembur tetap dihitung dari Absensi Finger).
- **Admin** (papan): **Buka sekarang (darurat)** untuk semua/karyawan tertentu sampai jam tertentu (maks. tutup lembur), **Izinkan tanpa absen hari ini** (mesin mati / PIN belum ada) — keduanya wajib alasan, tercatat, bisa dibatalkan (`templates.finishingBorongan.bukaDarurat / izinTanpaAbsen`).
- **Lanjut besok**: tombol di HP, dan otomatis bila masih dipegang saat tutup. **Pulang lebih awal** → "besok masuk?": *Ya, lanjut besok* (tanda `lanjutBesok`, `pulangAwal`) / *Kembalikan ke antrean*. Besok: peringatan merah, pekerjaan baru **terkunci** sampai pekerjaan kemarin disetor/dikembalikan. Papan: notifikasi ambilan ≥ 2 hari + **Pindahkan** ke karyawan lain (`pindahDari`, `dipindahOleh`).
- **Gambar produk**: gambar desain depan/belakang order tampil kecil di kartu HP & papan; ketuk → layar penuh, bisa di-zoom. Gambar diunduh saat dibutuhkan lalu disimpan di HP.

### Bagian 4: Ikut Harian & pembantu bagian lain

- **Ikut Harian** (HP, hanya jam shift & sudah absen, tidak sedang memegang pekerjaan): alasan cepat (pekerjaan habis / diminta membantu / tulis sendiri) → data `finishingHarian` (`jenis: 'harian'`, status menunggu → berjalan → selesai / ditolak / batal). Selama menunggu tetap borongan; selama berjalan tidak bisa ambil borongan; **Kembali borongan** mengakhiri. Boleh berkali-kali sehari.
- **Persetujuan**: Admin atau akun dengan akses khusus **"Setujui / tolak Ikut Harian"** (Master Akun). Papan menampilkan tarif, jam pulang shift, ⚠ sisa pekerjaan yang masih bisa dikerjakan & yang masih dipegang. Lonceng **"🔔 N minta Ikut Harian"** + bunyi pendek di menu lain. Waktu dihitung sejak disetujui.
- **Hitungan**: menit di dalam jam shift (shift Absensi Finger per PIN, atau jam masuk/pulang umum) dikurangi **istirahat** (Pengaturan Finishing, bawaan 12.00–13.00) × **Tarif Ikut Harian** (Data Karyawan; kosong = tarif lebih jam) ÷ 60, dibulatkan rupiah. Sudah **scan pulang** tapi lupa "Kembali borongan" → berhenti di jam scan pulang (dibaca HP lewat fungsi server cek absen); "Pulang lebih awal" juga mengakhirinya; bila tetap terlupa → ditutup otomatis di jam pulang shift (komputer Admin).
- **Masuk gaji**: komputer **Admin** otomatis mencatat sesi selesai sebagai **produksi manual** karyawan (`IH-LOG-<id>`, mis. "Ikut Harian 10.02–11.22 (80 menit × Rp 6.000/jam) · alasan · disetujui Sinta") → Input Kinerja, rekap, slip, link HP & WA seperti biasa. Tidak dicatat dobel (id tetap). (Sejak Bagian 5A HP menampilkan Pendapatan hari ini — perkiraan.)
- **Pembantu dari bagian lain** (akses Kelola Finishing): **＋ Tambah pembantu hari ini** (karyawan non-finishing yang punya akun Karyawan, tahap yang boleh, jam mulai) → menu Finishing Saya muncul di HP-nya **hari itu saja**; dibayar borongan per pcs. **Selesai bantu** (ditolak bila masih memegang pcs; lupa → ditutup di jam pulang). Bila gajinya Harian: jam membantu dipotong dari gaji harian hari itu = menit bantu ÷ menit kerja shift (tanpa istirahat) × gaji harian, tampil sebagai "Bantu finishing" di rincian harian.

- **Data di HP karyawan finishing** (akun Karyawan yang menunya hanya Finishing Saya / Pekerjaan Saya / Laporan Rekap Saya): Biaya, Invoice, Klien, Pengiriman, Pembelian Bahan, Dana Operasional, Investor, SIJEK, Stock, kartu kredit, bagi hasil, Database Bahan **tidak diunduh** dan salinan lamanya dihapus dari HP; Rekap Kinerja juga tidak diunduh bila menu Laporan Rekap Saya tidak dicentang. HP juga tidak pernah mengirim data itu. **Masih terunduh** (dibutuhkan aplikasi): akun (password berbentuk hash), data karyawan (termasuk pengaturan gaji karyawan lain), order, pengaturan, absensi. Saat HP baru pertama kali membuka halaman login (belum login), semua data masih terunduh sekali lalu dihapus setelah login sebagai karyawan.

### Bagian 5A: nama menu, pendapatan hari ini, notifikasi, rekomendasi orang, biaya per order, Monitor/TV

- **Nama menu**: di sidebar & menu HP ada judul grup **PRODUKSI** berisi **Potong & Jahit** (dulu "Proses Produksi") dan **Finishing** (dulu "Finishing Produksi"). Id menu tidak berubah (hak akses lama tetap berlaku). Akun Karyawan tetap "Pekerjaan Saya" / "Finishing Saya".
- **💰 Pendapatan hari ini (perkiraan)** di HP Finishing Saya (hanya untuk karyawan itu sendiri): total saja (sejak 5B tanpa rincian). Isi: gaji harian (bila tipe Harian & sudah scan masuk) ± lebih/kurang jam (rumus sama dengan rekap: selisih bersih dari jam shift, toleransi; sebelum scan pulang hanya telat yang dihitung), potongan jam bantu finishing, lembur ≥ 60 menit × uang lembur, borongan yang disetor hari ini (pcs × harga tahap order), Ikut Harian hari ini (yang berjalan dihitung sampai sekarang). Tidak termasuk kasbon/bonus. Absen dibaca lewat fungsi server cek absen; tanpa fungsi itu gaji harian/lembur belum ikut (ada catatan). Tanpa unduhan tambahan.
- **Notifikasi Tingkat 1**: popup + bunyi di menu mana pun untuk **Lapor ke admin** (akun Admin / akses Kelola Finishing) dan **minta Ikut Harian** (Admin / akses Setujui Ikut Harian). Dari popup bisa **Setujui**, **Tolak** (wajib alasan), **Tandai selesai**, **Lihat**, atau ✕ (tidak muncul lagi di perangkat itu). Di papan Finishing popup disembunyikan.
- **Notifikasi Tingkat 2**: notifikasi sistem HP/PC saat aplikasi **terbuka di latar** (diminimalkan/tab lain). Aktifkan sekali per perangkat lewat "Izinkan" di popup atau tombol **🔔 Notifikasi HP/PC** di papan Finishing (bisa dimatikan lagi). Klik notifikasi → kembali ke papan Finishing (`sw.js` ikut diperbarui). Bila aplikasi benar-benar ditutup, notifikasi belum bisa (perlu server push — Tingkat 3, menyusul).
- **Hemat kuota Supabase**: notifikasi memakai data yang memang sudah diunduh. Saat di latar, hanya catatan kecil `finishingLaporan`/`finishingHarian` yang diambil, dan hanya di perangkat yang mengaktifkan notifikasi sistem (order & data lain tetap menunggu sampai aplikasi dibuka). Cek absen di HP karyawan dijarangkan dari tiap 3 menit menjadi **tiap 5 menit** (hanya saat layar menyala).
- **👥 Rekomendasi jumlah orang** (papan Finishing): nilai pekerjaan tersedia (pcs yang sudah masuk finishing tapi belum selesai di tiap tahap × harga), bekerja hari ini / **🔎 Cek absen** (hadir menurut scan, dicek hanya saat tombol ditekan), dibutuhkan = nilai ÷ **pendapatan wajar per orang per hari** (Pengaturan, bawaan Rp 100.000), lalu saran kelebihan/kurang orang.
- **Biaya finishing per order** (Laporan Per Order, order cara baru): tabel per tahap = pcs disetor × harga tahap; setoran tanpa upah dihitung Rp 0. Ikut Harian tidak terikat order sehingga tidak masuk tabel ini.
- **Monitor Antrean / Layar TV**: tiap kartu order cara baru menampilkan progres 5 tahap finishing (selesai/total), plus ringkasan **"pcs siap diambil"** per tahap di atas daftar.

### Bagian 5B: paket setelan/toga + revisi kecil

- **📦 Packing bersama order lain** (papan Finishing, akses Kelola Finishing): di kartu order utama pilih order pasangan dari **klien yang sama** (order cara baru, belum dikirim, belum di-packing, belum ikut paket lain), isi per paket (bawaan 1) dan nama paket otomatis (mis. "Setelan PDH", "Paket Toga"; bisa diganti). Disimpan di order utama `order.paket = { id, nama, isi: [{ orderId, jumlah }], tanpaPasangan }`; order pasangan mendapat `order.ikutPaket` dan tahap Packing-nya dimatikan ("ikut paket").
- **Batas Packing = paket lengkap**: Packing order utama hanya bisa diambil sebanyak paket yang semua isinya sudah selesai (Kemeja siap 10, Celana baru 8 → maks. 8), di HP, papan, dan catat admin. Sisa tanpa pasangan tampil di papan; admin bisa memberi izin **Packing tanpa pasangan** (jumlah pcs). Paket bisa **diubah/dilepas** sampai ada Packing paket itu yang disetor (lalu terkunci). Tahap Packing order paket tidak bisa diubah lewat Lewati tahap / Edit Order.
- **Pengiriman**: order pasangan tidak tampil sendiri; baris order utama bertanda "📦 Setelan PDH (isi: …) · jumlah = setel". Mengirim N setel mengurangi stok semua isi paket (ukuran pasangan diambil dari ukuran yang sama dulu, lalu ukuran lain yang tersedia; ditolak bila isi belum cukup). **Surat Jalan**: "Setelan PDH · isi: Kemeja PDH + Celana PDH · N setel" + **Lampiran ukuran isi paket**; total "X pcs + N setel". Membatalkan Surat Jalan mengembalikan kiriman semua isi paket. Catatan: pengaman server "Ambil" belum tahu paket (HP sudah mencegah), jadi bila dua HP mengambil paket terakhir di detik yang sama, papan bisa menampilkan kelebihan ambil seperti biasa.
- **Revisi**: Pendapatan hari ini di HP hanya **total** + **tulisan kecil** opsional (Pengaturan Finishing, kosong = tidak tampil). **Tampilan HP Finishing Saya lebih rapi**: kartu atas ringkas (pendapatan, disetor/dipegang, label absen, 🔄), tombol Lapor / Ikut Harian / Pulang / Cara pakai di satu baris gelap yang menempel tepat di atas menu bawah (daftar order berhenti di atasnya, tidak pernah tertutup), "Sedang saya pegang" hanya muncul bila ada (dengan "lanjut besok"), laporan saya 1 baris, ukuran huruf mengikuti lebar HP.
- **Database Bahan**: tombol **✏ Edit penulisan** di tiap kartu (Admin) — disimpan sebagai aturan nama seperti "Samakan nama" (nota/stok asli tidak diubah, bisa dibatalkan). **🏷 Cetak stiker** per stok + **Cetak semua stiker stok**: 60 × 40 mm, format sama dengan stiker Stock Barang (logo Pengaturan Cetak, label STOK BAHAN, nama, kode · warna, jumlah + satuan, asal/catatan, nomor stok, tanggal masuk & cetak).
- **Menu Stock Barang disembunyikan** (data tetap tersimpan; untuk memunculkan lagi hapus `stock_barang` dari `disabledMenuIds`). **Monitor Antrean** satu layar untuk semua tahap: tiap kartu menampilkan Potong, Sablon, Jahit, lalu tahap finishing/lama; ringkasan "pcs siap" per tahap.

### Template harga finishing: kata kunci & pilihan template

- **Pengaturan Finishing → Template harga**: tiap jenis (Kemeja, Kaos, Jaket, …) punya kolom **Kata kunci lain** (pisahkan koma), mis. Kemeja: *PDH, seragam*; Kaos: *polo, jersey*. Disimpan sebagai `hargaTemplate[i].kataKunci`.
- **Pencocokan otomatis**: template dipilih bila nama jenis atau salah satu kata kunci tertulis di Jenis Produksi order (huruf besar/kecil diabaikan); bila beberapa cocok, kata yang paling panjang yang dipakai.
- **Input Order**: bagian Finishing menampilkan **Template: … ▾** (otomatis, dengan keterangan kata yang cocok). Bisa dipilih sendiri (jenis lain / *Tanpa template — isi sendiri*); pilihan sendiri tidak berubah walau Jenis Produksi diganti. Bila tidak ada yang cocok muncul peringatan kuning. Mengganti template saat harga sudah diubah tangan meminta konfirmasi.
- **Edit Order**: **Pakai template** mengganti centang & harga finishing order itu; tahap yang sudah ada catatan ambil/setor tetap dicentang (harga lamanya dipertahankan bila template tidak punya harga tahap itu) dan Packing order paket tidak diubah.

### Finishing v-11: pengaman paket, riwayat dilipat, izin pagi/lembur, peringatan harga kosong

- **Order dalam paket**: Duplikat & Hapus order yang masih ikut paket (utama atau pasangan) ditolak dengan pesan *"… Lepas paket dulu di menu Finishing (kartu … → 📦 Lepas paket)"* (`pesanOrderDalamPaket`). Duplikat order biasa tidak lagi membawa data paket.
- **Packing pasangan**: Packing order pasangan tidak lagi ikut dihitung/diambil di HP kecuali sudah terlanjur ada catatannya (`packingPasanganDipakai`). **Lewati tahap** di order pasangan boleh sampai 0 tahap (Packing ditangani order utama); Edit Order pasangan tidak meminta "minimal satu proses".
- **Riwayat "tanpa upah"** & **🕘 Order cara lama**: dilipat (tekan untuk membuka), 10 per halaman. Riwayat dikelompokkan per order + tahap (*Setrika 5 pcs · 2 ukuran (A 3 · B 2)*) dengan tombol **Batalkan semua**.
- **Batalkan catatan tanpa upah** sekarang mengecek Packing paket: bila pcs tahap itu sudah diambil di Packing paket utama, pembatalan ditolak (*"… sudah diambil di Packing paket … Batalkan/kembalikan ambilan Packing itu dulu"*), data tidak berubah.
- **Label tahap**: chip tahap diberi tanda *· 🆓 tanpa upah* (atau *· 🆓 N tanpa upah*). Tanda **⚠ Harga belum diisi** tidak muncul untuk tahap yang seluruhnya dicatat tanpa upah, dan berubah merah bila sudah ada setoran karyawan (*"upah Rp 0 bila direkap"*).
- **Izin tanpa absen**: pilihan **Pagi saja** (bawaan) / **Lembur saja** / **Pagi & lembur** (`berlaku`). Izin lama tanpa pilihan dianggap pagi & lembur. HP lembur menulis *"Dibuka tanpa scan lembur: izin admin"* bila dibuka oleh izin.
- **Laporan Kinerja**: setoran yang harganya belum diisi ditandai merah *"⚠ belum diisi"* di jendela rekap & di kartu karyawan (*"⚠ N pcs belum ada harganya (Rp 0)"*); menekan Rekap meminta konfirmasi dulu karena setelah direkap upahnya terkunci Rp 0.
- Semua dihitung dari data yang sudah ada di perangkat → tidak ada unduhan/penyimpanan Supabase tambahan.

### 📊 Kemampuan karyawan finishing

- Tombol **📊 Kemampuan** di papan Finishing (Admin & akun **Kelola Finishing**) membuka jendela 3 tab. Semua dihitung **di perangkat admin hanya saat jendela dibuka**, dari setoran yang sudah ada di data order (±100 hari terakhir) → tidak ada unduhan/penyimpanan baru, HP karyawan tidak terpengaruh (`FinKemampuanModal`).
- **📅 Per hari** (terbuka pertama, hari ini; ‹ › / pilih tanggal): ringkasan (pcs disetor, orang bekerja, upah borongan, tahap terbanyak) dan tabel karyawan × tahap (pcs disetor pada tanggal itu, jumlah order, total, jam kerja, ±pcs/jam; hijau = terbanyak di tahap itu). Tekan nama → **rincian per order** (jenis · klien · pcs · jam ambil–setor; "diambil sebelumnya" bila diambil hari lain), upah hari itu, laporan.
- **👤 Rincian karyawan** (7/30 hari): rata-rata pcs per hari kerja, hari terbaik, jumlah hari kerja, rata-rata upah; grafik 14 hari (tekan batang → hari itu); kemampuan **per tahap & jenis barang** (jenis dari template harga: Kemeja, Kaos, …; tanpa template = "Lainnya"); tabel per tanggal.
- **📈 Rata-rata** (7/30/90 hari, saring jenis): karyawan × tahap = rata-rata pcs per hari (hanya hari yang ada setoran tahap itu) dan ±pcs/jam; "⚠ data sedikit" bila < 3 hari.
- Aturan: yang dihitung hanya setoran borongan (bukan "Catat tanpa upah", bukan Ikut Harian). Jam kerja = rentang ambil→setor digabung (bersamaan dihitung sekali), barang yang diambil hari sebelumnya dihitung mulai jam masuk shift, dikurangi jam istirahat finishing & Ikut Harian. Pcs/jam hanya perkiraan.

### Finishing v-9: paket tanpa tahap, tampilan lebih ringkas, jam 24 jam

- **Paket: pasangan tanpa tahap** (mis. Topi Toga makloon yang hanya dicentang Packing): saat digabung paket, Packing-nya pindah ke order utama sehingga order itu tidak punya tahap. Sekarang order seperti ini **dianggap siap penuh** (sama seperti tahap pertama yang langsung boleh diambil sejumlah order), jadi Packing paket muncul di HP; di Pengiriman ikut terkirim sesuai jumlah order (`pasanganTanpaTahap`, `totalPcsOrder`).
- Kartu paket di papan: baris **Siap per barang** (mis. *Baju Toga 55 · Kalung Toga 55 · Topi Toga 55 (tanpa tahap, dianggap siap)*).
- **HP karyawan**: "Sedang saya pegang" di atas; "Bisa diambil" tampil 5 teratas + **Lihat semua**; Packing paket yang pasangannya belum lengkap tampil sebagai kotak kuning *"⏳ belum bisa · Menunggu pasangan: … siap 0 dari 4"*; **Riwayat hari ini** dan **Laporan saya** dilipat (tanda merah "baru" bila laporan sudah dijawab admin, disimpan per HP). Baris bawah Lapor · Pulang · Cara pakai tetap.
- **Papan**: daftar order cara baru **10 per halaman** (cari & saringan tetap ke semua order); bagian atas (Jam & absen, Ikut Harian, Pembantu, Laporan, Dipegang) jadi **satu baris tombol** — tekan untuk membuka; yang perlu tindakan berwarna merah + angka; permintaan Ikut Harian baru membuka tombolnya otomatis.
- **Pengaturan** = jendela sendiri dengan tab (Jam kerja · Template harga · Penjelasan tahap · Pendapatan HP · Riwayat), tombol Simpan selalu terlihat.
- **Jam 24 jam** (Pengaturan, Buka darurat, Mulai bantu): kotak jam sendiri, tidak ikut AM/PM HP/PC; "1715", "17.15", "17:15" dirapikan jadi 17.15 (tersimpan `HH:MM`). Jam masuk ditampilkan dari Absensi Finger (hanya baca). Keterangan: jam istirahat tidak dihitung untuk Ikut Harian & tidak dipotong untuk pembantu.
- **Setara per jam**: Data Karyawan (gaji harian) dan form Tambah pembantu menampilkan *"Rp 56.000 = Rp 6.588/jam (jam kerja efektif 8 jam 30 menit)"* + contoh potongan; gaji harian sangat kecil (< Rp 10.000, mis. penjahit borongan) diberi keterangan *"potongan ≈ 0, dibayar borongan"*. Rumus potongan tidak berubah.

### Papan Finishing rapi

- **Kartu order ringkas**: tahap tampil sebagai label kecil satu baris (mis. *✂️ Bersih Benang 4/10*); tahap yang dilewati dicoret. Hanya 3 tombol: **Catat ambil/setor ›**, **💰 Harga**, **⋯ Lainnya** (isi: Catat selesai tanpa upah, Lewati tahap…, Packing bersama order lain…).
- **Harga langsung di papan**: tombol 💰 Harga membuka isian harga per pcs untuk tahap yang aktif; bisa *Isi dari template…* (hanya tahap yang ada harganya di template). Tersimpan ke `productionPrices` dan tercatat di `finishingCatatan` (*ubah harga*). Order yang harganya masih kosong diberi tanda **⚠ Harga belum diisi: …** dan tombolnya kuning (*Isi harga*). Hak: Admin & akun **Kelola Finishing**.
- **Cari & saring**: kotak cari (klien/jenis/no. order) + saringan *Semua · ⚠ Harga belum diisi · Ada pekerjaan · 📦 Paket*.
- Tombol **Kembalikan ke cara lama** dihapus.
- **🕘 Order cara lama yang masih berjalan**: semua order tahap lama yang belum terkirim tampil di papan. Order yang tahap Pasang Kancing/Finishing lamanya belum ada catatan (walau jahit sudah setor) bisa **➜ Pindahkan ke 5 tahap** satu per satu atau **Pindahkan semua yang bisa** (Admin) — catatan potong/jahit tetap, hasil jahit langsung bisa diambil di tahap finishing pertama, harga diisi dari template. Order yang tahap lamanya sudah berjalan diberi tombol **Catat di Potong & Jahit (tahap lama) ›**.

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

## Rencana yang ditunda

- **Sales Order, Instansi, Input Order & Siap Ditagih** — konsep lengkap di `docs/rencana-sales-order.md` (preview: `docs/rencana-sales-order.html`). Kata kunci untuk melanjutkan: **"lanjutkan rencana Sales Order"**.
- **Helper membantu pekerjaan borongan** (potong fee borongan senilai harian helper) — `docs/rencana-helper-borongan.md` (preview: `docs/rencana-helper-borongan.html`). Kata kunci: **"lanjutkan rencana helper borongan"**.
- **Finishing Produksi versi target harian** — digantikan versi borongan (Bagian 1 selesai, lihat bagian "Finishing Produksi (borongan per tahap)"). Bagian 2–5 (HP karyawan & anti-dobel, absen & jam kerja, Ikut Harian, paket setelan) dikerjakan setelah disetujui.

## Nomor Versi

- Nomor versi dibuat otomatis oleh `node scripts/build.cjs`: `vTAHUN.BULAN.TANGGAL-URUTAN` (tanggal WIB), mis. `v2026.11.13-1`. Urutan = jumlah pembaruan bernomor versi hari itu + 1 (dibaca dari riwayat git `index.html`), jadi build ulang sebelum commit tidak menaikkan nomor.
- Disimpan di `<meta name="app-versi">` dan tampil di bawah menu samping, menu ☰ HP, dan layar login.
- Saat dibuka dari hosting, aplikasi mengecek bagian awal `index.html` di hosting tiap 30 menit & saat dibuka kembali; bila nomornya lebih baru muncul pita **"Versi baru tersedia"** + tombol **Muat ulang** (tidak muncul saat ada jendela/form terbuka).

## Changelog Versi Terbaru

- ✅ Finishing v-11: duplikat/hapus order paket wajib lepas paket dulu, packing pasangan tidak dobel, lewati tahap pasangan sampai 0, riwayat tanpa upah & order cara lama dilipat + halaman, label tanpa upah, batal tanpa upah cek Packing paket, izin pagi/lembur, peringatan harga kosong di Laporan Kinerja
- ✅ 📊 Kemampuan karyawan finishing: per hari (rincian per order), rincian karyawan (grafik 14 hari, per jenis barang), rata-rata 7/30/90 hari — dihitung saat dibuka, tanpa biaya Supabase tambahan
- ✅ Finishing v-9: paket dengan pasangan tanpa tahap (topi makloon) bisa di-packing & dikirim, siap per barang di kartu paket, HP ringkas (5 teratas, riwayat & laporan dilipat, kotak menunggu pasangan), papan 10 order per halaman + bagian atas jadi tombol, Pengaturan bertab, jam 24 jam, keterangan gaji harian setara per jam
- ✅ Papan Finishing rapi: kartu ringkas (3 tombol), ubah harga langsung + tanda harga belum diisi, cari & saring, hapus "kembali ke cara lama", order cara lama tampil & bisa dipindah ke 5 tahap
- ✅ Template harga finishing: kata kunci lain per jenis + pilihan template di Input Order & Edit Order
- ✅ Bagian 5B + revisi: paket setelan/toga (Packing bersama, batas paket lengkap, packing tanpa pasangan, Pengiriman & Surat Jalan per paket + lampiran ukuran), pendapatan HP total + tulisan kecil, tampilan HP finishing lebih rapi, edit penulisan & stiker stok di Database Bahan, Stock Barang disembunyikan, Monitor Antrean satu layar semua tahap
- ✅ Bagian 5A: grup menu PRODUKSI (Potong & Jahit, Finishing), Pendapatan hari ini (perkiraan) di HP finishing, notifikasi popup + notifikasi HP/PC untuk Lapor & Ikut Harian (Setujui/Tolak dari popup, hemat kuota), rekomendasi jumlah orang, biaya finishing per order, progres finishing di Monitor/TV, cek absen HP tiap 5 menit
- ✅ Finishing Produksi Bagian 4: Ikut Harian dari HP (setujui/tolak + lonceng, per menit dalam shift tanpa istirahat, tutup otomatis jam pulang, otomatis masuk gaji sebagai produksi manual), Tarif Ikut Harian di Data Karyawan, pembantu dari bagian lain hari ini (menu muncul hari itu, potongan harian)
- ✅ Finishing Produksi Bagian 3: wajib absen (cek scan per PIN di server), tutup 17.30, lembur 19.00–22.00, buka darurat & izin tanpa absen, Lanjut besok/Pulang lebih awal + kunci pekerjaan kemarin, notifikasi ≥2 hari + Pindahkan, gambar produk + zoom di HP
- ✅ Finishing Produksi Bagian 2: menu HP Finishing Saya (ambil/setor/kembalikan/batal setor 10 menit, maks 2 ambilan, saran jumlah, tanpa uang), pengaman dobel di server (SQL), keahlian, Lapor ke admin, papan: laporan + dipegang + Lepaskan, akses khusus Kelola Finishing, HP karyawan tidak mengunduh data keuangan
- ✅ Finishing Produksi Bagian 1: 5 tahap borongan (Lobang Kancing, Pasang Kancing, Bersih Benang, Setrika, Packing), harga per order + template per jenis, tombol Aktifkan/Nonaktifkan, papan admin, catat tanpa upah, lewati tahap, gaji & pengiriman dari tahap finishing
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
