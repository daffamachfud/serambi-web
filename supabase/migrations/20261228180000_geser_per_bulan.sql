-- Geser tanggal per bulan Hijriah. Mengatur awal Ramadhan tidak mengubah bulan
-- lain. Isinya kunci bulan dan selisih hari dari acuan, contoh {"1448-09": 1}
-- berarti 1 Ramadhan 1448 jatuh satu hari setelah acuan.

alter table public.halaqah
  add column if not exists geser_bulan jsonb not null default '{}'::jsonb;
alter table public.halaqah
  drop constraint if exists geser_bulan_objek;
alter table public.halaqah
  add constraint geser_bulan_objek check (jsonb_typeof(geser_bulan) = 'object');

create or replace function public.detail_halaqah(hid uuid, hari_ini date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  j text := public.profil_saya_halaqah();
  h public.halaqah;
  r public.ruang;
  k public.keanggotaan;
  hasil jsonb;
  anggota boolean;
  host boolean;
begin
  select * into h from public.halaqah where id = hid;
  if not found then return null; end if;
  select * into r from public.ruang where id = h.ruang_id;
  select * into k from public.keanggotaan
    where halaqah_id = hid and profile_id = auth.uid() and status = 'aktif';
  anggota := k.profile_id is not null;
  host := anggota and k.peran = 'host';

  if not anggota then
    if r.tampil = 'tersembunyi' or h.untuk not in ('campur', j) then
      return null;
    end if;
  end if;

  hasil := jsonb_build_object(
    'id', h.id,
    'nama', r.nama,
    'jenisRuang', r.jenis,
    'lokasi', r.lokasi,
    'deskripsi', r.deskripsi,
    'tampil', r.tampil,
    'palet', r.palet,
    'jadwal', h.jadwal,
    'anggotaSaya', anggota,
    'hostSaya', host,
    'permintaanId', (
      select g.id from public.permintaan_gabung g
      where g.halaqah_id = hid and g.profile_id = auth.uid()
        and g.status = 'menunggu'
      limit 1
    )
  );

  if not anggota then return hasil; end if;

  hasil := hasil || jsonb_build_object(
    'tempat', h.tempat,
    'acuan', h.acuan_kalender,
    'geserBulan', h.geser_bulan,
    'lat', h.lat,
    'lng', h.lng,
    'zonaWaktu', h.zona_waktu,
    'jumlahAnggota', (
      select count(*) from public.keanggotaan x
      where x.halaqah_id = hid and x.status = 'aktif' and x.ikut_mengisi
    ),
    'sudahIsi', public.jumlah_sudah_isi(hid, hari_ini),
    'orang', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'nama', p.nama,
        'peran', x.peran,
        'sebutan', x.sebutan,
        'ikutMengisi', x.ikut_mengisi,
        'saya', p.id = auth.uid()
      ) order by (x.peran = 'host') desc, p.nama)
      from public.keanggotaan x
      join public.profiles p on p.id = x.profile_id
      where x.halaqah_id = hid and x.status = 'aktif'
    ), '[]'::jsonb)
  );

  if host then
    hasil := hasil || jsonb_build_object(
      'untuk', h.untuk,
      'permintaan', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', g.id, 'nama', p.nama, 'pesan', g.pesan
        ) order by g.dibuat_pada)
        from public.permintaan_gabung g
        join public.profiles p on p.id = g.profile_id
        where g.halaqah_id = hid and g.status = 'menunggu'
      ), '[]'::jsonb),
      'undangan', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', u.id, 'token', u.token, 'peran', u.peran, 'sebutan', u.sebutan
        ) order by u.dibuat_pada desc)
        from public.undangan u
        where u.halaqah_id = hid and u.aktif
      ), '[]'::jsonb)
    );
  end if;
  return hasil;
end;
$$;

create or replace function public.kelola_amalan(hid uuid)
returns jsonb
language plpgsql
stable
set search_path = public
as $$
begin
  if not public.is_host(hid) then return null; end if;
  return (
    select jsonb_build_object(
      'id', h.id,
      'nama', r.nama,
      'untuk', h.untuk,
      'lat', h.lat,
      'lng', h.lng,
      'zonaWaktu', h.zona_waktu,
      'geserBulan', h.geser_bulan,
      'daftar', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', d.id,
          'nama', d.nama,
          'bulanHijriah', d.bulan_hijriah,
          'urutan', d.urutan,
          'amalan', coalesce((
            select jsonb_agg(jsonb_build_object(
              'id', a.id,
              'nama', a.nama,
              'jenis', a.jenis,
              'tanda', a.tanda,
              'keterangan', a.keterangan,
              'gugurSaatUdzur', a.gugur_saat_udzur,
              'targetSepekan', a.target_sepekan,
              'target', a.target,
              'satuan', a.satuan,
              'pilihan', a.pilihan,
              'bagian', a.bagian,
              'aktif', a.aktif
            ) order by a.urutan, a.id)
            from public.amalan a
            where a.daftar_id = d.id and a.aktif
          ), '[]'::jsonb)
        ) order by d.bulan_hijriah nulls first)
        from public.daftar_amalan d
        where d.halaqah_id = h.id and d.selesai is null
      ), '[]'::jsonb)
    )
    from public.halaqah h
    join public.ruang r on r.id = h.ruang_id
    where h.id = hid
  );
end;
$$;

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
      'geserBulan', h.geser_bulan,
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
  if p ? 'awalBulan' and (
    coalesce(p->'awalBulan'->>'kunci', '') !~ '^1[45][0-9]{2}-(0[1-9]|1[0-2])$'
    or coalesce((p->'awalBulan'->>'geser')::integer, 9) not between -2 and 2
  ) then
    raise exception 'Awal bulan belum benar';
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
    geser_bulan = case
      when not p ? 'awalBulan' then geser_bulan
      when (p->'awalBulan'->>'geser')::integer = 0
        then geser_bulan - (p->'awalBulan'->>'kunci')
      else geser_bulan || jsonb_build_object(
        p->'awalBulan'->>'kunci', (p->'awalBulan'->>'geser')::integer
      )
    end,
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

-- Geser lama berlaku untuk semua bulan, jadi tidak bisa dipindahkan otomatis.
do $$
begin
  if exists (select 1 from public.halaqah where geser_hari <> 0) then
    raise exception 'Masih ada halaqah yang memakai geser_hari';
  end if;
end;
$$;
alter table public.halaqah drop column geser_hari;
