-- Pengaturan halaqah oleh host. Hanya kunci yang dikirim yang diubah, supaya dua
-- host yang mengatur bagian berbeda tidak saling menimpa.

create or replace function public.pengaturan_halaqah(hid uuid)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
begin
  if not coalesce(public.is_host(hid), false) then return null; end if;
  return (
    select jsonb_build_object(
      'id', h.id,
      'nama', r.nama,
      'lokasi', r.lokasi,
      'tampil', r.tampil,
      'untuk', h.untuk,
      'jadwal', h.jadwal,
      'tempat', h.tempat,
      'acuan', h.acuan_kalender,
      'geserHari', h.geser_hari,
      'bolehMundur', h.boleh_mundur,
      'lat', h.lat,
      'lng', h.lng,
      'zonaWaktu', h.zona_waktu,
      'sebutan', k.sebutan,
      'ikutMengisi', k.ikut_mengisi
    )
    from public.halaqah h
    join public.ruang r on r.id = h.ruang_id
    join public.keanggotaan k on k.halaqah_id = h.id and k.profile_id = auth.uid()
    where h.id = hid
  );
end;
$$;

create or replace function public.atur_halaqah(hid uuid, p jsonb)
returns void
language plpgsql
set search_path = public
as $$
declare
  rid uuid;
begin
  if not coalesce(public.is_host(hid), false) then
    raise exception 'Hanya host yang bisa mengatur halaqah';
  end if;
  if p ? 'nama' and char_length(trim(coalesce(p->>'nama', ''))) not between 2 and 80 then
    raise exception 'Nama halaqah harus 2 sampai 80 karakter';
  end if;
  if p ? 'tampil' and coalesce(p->>'tampil', '') not in ('publik', 'tertutup', 'tersembunyi') then
    raise exception 'Pilihan tampil belum benar';
  end if;
  if p ? 'untuk' and coalesce(p->>'untuk', '') not in ('ikhwan', 'akhwat', 'campur') then
    raise exception 'Pilih ikhwan, akhwat, atau campur';
  end if;
  if p ? 'acuan'
    and coalesce(p->>'acuan', '') not in ('ummul_qura', 'pemerintah_ri', 'muhammadiyah')
  then
    raise exception 'Acuan kalender belum benar';
  end if;
  if p ? 'geserHari' and coalesce((p->>'geserHari')::integer, 9) not between -2 and 2 then
    raise exception 'Geser tanggal paling jauh 2 hari';
  end if;
  if p ? 'bolehMundur' and coalesce((p->>'bolehMundur')::integer, 9) not between 0 and 3 then
    raise exception 'Isi mundur paling lama 3 hari';
  end if;
  if (p ? 'lat' or p ? 'lng' or p ? 'zonaWaktu') and (
    coalesce((p->>'lat')::numeric, 999) not between -90 and 90
    or coalesce((p->>'lng')::numeric, 999) not between -180 and 180
    or not exists (select 1 from pg_timezone_names where name = p->>'zonaWaktu')
  ) then
    raise exception 'Kota belum benar';
  end if;

  select ruang_id into rid from public.halaqah where id = hid for update;

  -- trg_jaga_ubah_untuk menolak kalau masih ada anggota yang tidak sesuai.
  update public.halaqah set
    untuk = coalesce(p->>'untuk', untuk),
    jadwal = coalesce(left(trim(p->>'jadwal'), 80), jadwal),
    tempat = coalesce(left(trim(p->>'tempat'), 120), tempat),
    acuan_kalender = coalesce(p->>'acuan', acuan_kalender),
    geser_hari = coalesce((p->>'geserHari')::smallint, geser_hari),
    boleh_mundur = coalesce((p->>'bolehMundur')::smallint, boleh_mundur),
    lat = coalesce((p->>'lat')::numeric, lat),
    lng = coalesce((p->>'lng')::numeric, lng),
    zona_waktu = coalesce(p->>'zonaWaktu', zona_waktu)
  where id = hid;

  update public.ruang set
    nama = coalesce(trim(p->>'nama'), nama),
    lokasi = coalesce(left(trim(p->>'lokasi'), 120), lokasi),
    tampil = coalesce(p->>'tampil', tampil)
  where id = rid;
end;
$$;

-- Hanya menyangkut keanggotaan milik host yang memanggil.
create or replace function public.atur_peran_saya(hid uuid, p jsonb)
returns void
language plpgsql
set search_path = public
as $$
begin
  if not coalesce(public.is_host(hid), false) then
    raise exception 'Hanya host yang bisa mengatur halaqah';
  end if;
  if char_length(coalesce(p->>'sebutan', '')) > 40 then
    raise exception 'Sebutan terlalu panjang';
  end if;
  update public.keanggotaan set
    sebutan = case when p ? 'sebutan'
      then nullif(trim(coalesce(p->>'sebutan', '')), '') else sebutan end,
    ikut_mengisi = coalesce((p->>'ikutMengisi')::boolean, ikut_mengisi)
  where halaqah_id = hid and profile_id = auth.uid();
end;
$$;

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('pengaturan_halaqah', 'atur_halaqah', 'atur_peran_saya')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end;
$$;
