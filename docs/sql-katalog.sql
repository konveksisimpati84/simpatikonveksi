-- Katalog Produk: tempat foto (Supabase Storage). Jalankan SEKALI di Supabase → SQL Editor → Run.
-- Bucket publik 'katalog' (foto bisa dilihat customer lewat link). Batas 1 MB per foto, hanya JPEG
-- (aplikasi sudah mengecilkan foto: ≤ 130 KB & ≤ 380 KB).
-- Hanya izin MENAMBAH foto; tidak ada izin mengubah/menghapus foto lewat aplikasi.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('katalog', 'katalog', true, 1048576, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg'];

drop policy if exists "katalog unggah foto" on storage.objects;
create policy "katalog unggah foto" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'katalog');
