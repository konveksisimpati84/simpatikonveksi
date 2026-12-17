-- Sales Order: customer mengirim bukti transfer DP lewat link (#so=…) tanpa login.
-- Hanya menambah bukti untuk SO yang kode link-nya cocok & statusnya "Disetujui · tunggu DP" (maks. 3 foto JPEG, maks. 10 kiriman per SO).
-- Foto disimpan di baris sendiri (img:sob:…), daftar bukti di baris 'soBukti'. Data lain tidak bisa diubah lewat fungsi ini.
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
  perform 1 from app_data where id = 'soBukti' for update; -- kiriman bersamaan diproses satu per satu
  -- Tombol kirim ditekan ulang (sinyal putus): kiriman yang sama tidak dicatat dua kali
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
  -- Catatan perubahan: aplikasi admin tahu ada bukti baru tanpa mengunduh ulang semua data
  update app_data set data = (case when jsonb_typeof(data) = 'object' then data else '{}'::jsonb end) || jsonb_build_object('soBukti', sekarang)
    where id = '_timestamps';
  return jsonb_build_object('ok', true, 'id', bid, 'at', sekarang);
end;
$$;
revoke all on function public.so_kirim_bukti(text, numeric, text, text[], text) from public;
grant execute on function public.so_kirim_bukti(text, numeric, text, text[], text) to anon, authenticated;
