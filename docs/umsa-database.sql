-- =====================================================================
-- UMSA GARMENT — siapkan database (jalankan SEKALI di project Supabase UMSA)
-- Supabase → project "Umsagarment" → SQL Editor → New query → tempel semua isi file ini → Run
--
-- SEBELUM Run: di bagian 1 di bawah, ganti tulisan  GANTI_PASSWORD_ADMIN  dengan password login admin pilihan Anda
-- (minimal 8 huruf/angka, jangan pakai tanda kutip ').  Password otomatis diacak (hash) oleh aplikasi setelah login pertama.
-- Jika lupa diganti, SQL ini berhenti dengan pesan dan TIDAK ada yang dibuat.
--
-- Aman dijalankan ulang: tidak menghapus data yang sudah ada.
-- JANGAN jalankan file ini di project Simpati.
-- =====================================================================

-- 1. Tabel data aplikasi (sama dengan Simpati)
create table if not exists public.app_data (
  id text primary key,
  data jsonb,
  updated_at timestamptz default now()
);

-- 1b. Akun pertama: Super Admin (username "admin"). Hanya dibuat jika belum ada akun.
do $$
declare
  pw text := 'GANTI_PASSWORD_ADMIN';   -- <<< GANTI DI SINI (tetap di antara tanda kutip)
begin
  if pw = 'GANTI_PASSWORD_ADMIN' or length(trim(pw)) < 8 then
    raise exception 'Password admin belum diganti (atau kurang dari 8 huruf). Ganti GANTI_PASSWORD_ADMIN di bagian 1b lalu Run lagi.';
  end if;
  insert into public.app_data (id, data) values
    ('accounts', jsonb_build_array(jsonb_build_object(
       'id', 1, 'name', 'Super Admin', 'role', 'Admin', 'username', 'admin', 'password', trim(pw))))
  on conflict (id) do nothing;
  insert into public.app_data (id, data) values ('_timestamps', '{}'::jsonb) on conflict (id) do nothing;
end $$;

-- 2. Pengaman (RLS): aplikasi hanya boleh BACA, TAMBAH, UBAH. HAPUS baris ditutup
--    (aplikasi memang tidak pernah menghapus baris; data dihapus dengan tanda isDeleted).
alter table public.app_data enable row level security;

drop policy if exists "umsa baca" on public.app_data;
drop policy if exists "umsa tambah" on public.app_data;
drop policy if exists "umsa ubah" on public.app_data;
create policy "umsa baca"   on public.app_data for select to anon, authenticated using (true);
create policy "umsa tambah" on public.app_data for insert to anon, authenticated with check (true);
create policy "umsa ubah"   on public.app_data for update to anon, authenticated using (true) with check (true);

revoke all on public.app_data from anon, authenticated;
grant select, insert, update on public.app_data to anon, authenticated;

-- 3. Realtime: perangkat lain langsung tahu ada data baru (lewat baris _timestamps)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_data') then
    alter publication supabase_realtime add table public.app_data;
  end if;
end $$;

-- 4. Sales Order: customer mengirim bukti transfer DP lewat link (#so=…) tanpa login.
--    Hanya menambah bukti untuk SO yang kode link-nya cocok & statusnya "Disetujui · tunggu DP" (maks. 3 foto JPEG, maks. 10 kiriman per SO).
create or replace function public.so_kirim_bukti(token text, nominal numeric, catatan text, foto text[], kunci text default '')
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  so jsonb; ada jsonb; so_id text; jml int; refs text[] := '{}'; f text; i int := 0; sekarang text; bid text;
begin
  if token is null or token !~ '^SOL-[0-9a-f]{20}$' then return jsonb_build_object('ok', false, 'alasan', 'link'); end if;
  select e into so from app_data a
    cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
    where a.id = 'salesOrders' and e ->> 'shareToken' = token and coalesce(e ->> 'isDeleted', 'false') <> 'true' limit 1;
  if so is null then return jsonb_build_object('ok', false, 'alasan', 'link'); end if;
  if coalesce(so ->> 'status', '') <> 'tungguDp' then return jsonb_build_object('ok', false, 'alasan', 'status'); end if;
  if nominal is null or nominal <= 0 or nominal > 100000000000 then return jsonb_build_object('ok', false, 'alasan', 'nominal'); end if;
  if foto is null or coalesce(array_length(foto, 1), 0) < 1 or array_length(foto, 1) > 3 then return jsonb_build_object('ok', false, 'alasan', 'foto'); end if;
  foreach f in array foto loop
    if f is null or left(f, 23) <> 'data:image/jpeg;base64,' or length(f) > 700000 then return jsonb_build_object('ok', false, 'alasan', 'foto'); end if;
  end loop;
  so_id := so ->> 'id';
  insert into app_data (id, data) values ('soBukti', '[]'::jsonb) on conflict (id) do nothing;
  perform 1 from app_data where id = 'soBukti' for update;
  if coalesce(kunci, '') <> '' then
    select e into ada from app_data a
      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
      where a.id = 'soBukti' and e ->> 'kunci' = kunci limit 1;
    if ada is not null then return jsonb_build_object('ok', true, 'id', ada ->> 'id', 'at', ada ->> 'at'); end if;
  end if;
  select count(*) into jml from app_data a
    cross join lateral jsonb_array_elements(case when jsonb_typeof(a.data) = 'array' then a.data else '[]'::jsonb end) e
    where a.id = 'soBukti' and e ->> 'soId' = so_id;
  if jml >= 10 then return jsonb_build_object('ok', false, 'alasan', 'batas'); end if;
  sekarang := to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  bid := 'SOB-' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint || '-' || substr(md5(random()::text), 1, 8);
  foreach f in array foto loop
    i := i + 1;
    insert into app_data (id, data) values ('img:sob:' || bid || ':' || i, to_jsonb(f)) on conflict (id) do update set data = excluded.data;
    refs := refs || ('img:sob:' || bid || ':' || i);
  end loop;
  update app_data set data = (case when jsonb_typeof(data) = 'array' then data else '[]'::jsonb end)
    || jsonb_build_array(jsonb_build_object('id', bid, 'soId', so_id, 'nominal', round(nominal), 'catatan', left(coalesce(catatan, ''), 300),
       'foto', to_jsonb(refs), 'kunci', left(coalesce(kunci, ''), 40), 'at', sekarang, '_syncUpdatedAt', sekarang))
    where id = 'soBukti';
  update app_data set data = (case when jsonb_typeof(data) = 'object' then data else '{}'::jsonb end) || jsonb_build_object('soBukti', sekarang)
    where id = '_timestamps';
  return jsonb_build_object('ok', true, 'id', bid, 'at', sekarang);
end;
$$;
revoke all on function public.so_kirim_bukti(text, numeric, text, text[], text) from public;
grant execute on function public.so_kirim_bukti(text, numeric, text, text[], text) to anon, authenticated;

-- 5. Katalog Produk: tempat foto (publik, maks. 1 MB per foto, hanya JPEG, hanya izin MENAMBAH foto)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('katalog', 'katalog', true, 1048576, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];
drop policy if exists "katalog unggah foto" on storage.objects;
create policy "katalog unggah foto" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'katalog');

-- 6. Cek hasil: harus muncul 2 baris (_timestamps & accounts)
select id, left(data::text, 60) as isi from public.app_data order by id;
