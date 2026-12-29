-- Pantau untuk host. Database hanya menjumlahkan nilai per orang per hari, dan
-- persentase dihitung di lib/domain/rekap.ts karena bergantung kalender Hijriah.
-- Hari udzur keluar sebagai tidakDihitung tanpa nilai dan tanpa kata udzur.

drop function if exists public.rekap_halaqah(uuid, date, date);

create function public.rekap_halaqah(hid uuid, dari date, sampai date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not coalesce(public.is_host(hid), false) then return null; end if;
  return (
    with peserta as (
      select k.profile_id, k.bergabung_pada, p.nama
      from public.keanggotaan k
      join public.profiles p on p.id = k.profile_id
      where k.halaqah_id = hid and k.status = 'aktif' and k.ikut_mengisi
    ),
    per_daftar as (
      select i.profile_id, i.hari, a.daftar_id,
        coalesce(sum(i.nilai) filter (
          where a.jenis in ('satu', 'grup', 'jumlah')
            and a.target_sepekan is null
            and (a.aktif or a.selesai is not null)
            and (a.mulai is null or i.hari >= a.mulai)
            and (a.selesai is null or i.hari < a.selesai)
        ), 0) as nilai
      from public.isian i
      join public.amalan a on a.id = i.amalan_id
      where i.halaqah_id = hid and i.hari between dari and sampai
      group by i.profile_id, i.hari, a.daftar_id
    ),
    terisi as (
      select x.profile_id, x.hari, jsonb_object_agg(x.daftar_id, x.nilai) as nilai
      from per_daftar x
      group by x.profile_id, x.hari
    ),
    lewat as (
      select u.profile_id, u.hari
      from public.udzur u
      join peserta s on s.profile_id = u.profile_id
      where u.hari between dari and sampai
    ),
    harian as (
      select
        coalesce(t.profile_id, l.profile_id) as profile_id,
        coalesce(t.hari, l.hari) as hari,
        t.profile_id is not null as terisi,
        l.profile_id is not null as tidak_dihitung,
        case when l.profile_id is null then t.nilai else '{}'::jsonb end as nilai
      from terisi t
      full join lewat l on l.profile_id = t.profile_id and l.hari = t.hari
    )
    select jsonb_build_object(
      'id', h.id,
      'nama', r.nama,
      'palet', r.palet,
      'tampil', r.tampil,
      'jadwal', h.jadwal,
      'lat', h.lat,
      'lng', h.lng,
      'zonaWaktu', h.zona_waktu,
      'geserBulan', h.geser_bulan,
      'sebutan', (
        select k.sebutan from public.keanggotaan k
        where k.halaqah_id = hid and k.profile_id = auth.uid()
      ),
      'permintaan', (
        select count(*) from public.permintaan_gabung g
        where g.halaqah_id = hid and g.status = 'menunggu'
      ),
      'daftar', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', d.id,
          'nama', d.nama,
          'bulanHijriah', d.bulan_hijriah,
          'urutan', d.urutan,
          'mulai', d.mulai,
          'selesai', d.selesai,
          'amalan', coalesce((
            select jsonb_agg(jsonb_build_object(
              'id', a.id,
              'nama', a.nama,
              'jenis', a.jenis,
              'targetSepekan', a.target_sepekan,
              'aktif', a.aktif,
              'mulai', a.mulai,
              'selesai', a.selesai
            ) order by a.urutan, a.id)
            from public.amalan a where a.daftar_id = d.id
          ), '[]'::jsonb)
        ) order by d.urutan, d.id)
        from public.daftar_amalan d where d.halaqah_id = hid
      ), '[]'::jsonb),
      'orang', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', s.profile_id,
          'nama', s.nama,
          'saya', s.profile_id = auth.uid(),
          'bergabungPada', s.bergabung_pada,
          'catatan', coalesce((
            select jsonb_agg(jsonb_build_object(
              'hari', x.hari,
              'terisi', x.terisi,
              'tidakDihitung', x.tidak_dihitung,
              'nilai', x.nilai
            ) order by x.hari)
            from harian x where x.profile_id = s.profile_id
          ), '[]'::jsonb)
        ) order by s.nama, s.profile_id)
        from peserta s
      ), '[]'::jsonb)
    )
    from public.halaqah h
    join public.ruang r on r.id = h.ruang_id
    where h.id = hid
  );
end;
$$;

-- Rincian satu anggota. `catatan` kosong (null) kalau host membuka dirinya
-- sendiri, karena catatan tentang seseorang tidak boleh terbaca olehnya.
create or replace function public.rekap_anggota(
  hid uuid, pid uuid, dari date, sampai date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not coalesce(public.is_host(hid), false) then return null; end if;
  if not exists (
    select 1 from public.keanggotaan k
    where k.halaqah_id = hid and k.profile_id = pid
      and k.status = 'aktif' and k.ikut_mengisi
  ) then
    return null;
  end if;
  return jsonb_build_object(
    'isian', coalesce((
      select jsonb_agg(jsonb_build_object(
        'amalanId', i.amalan_id,
        'hari', i.hari,
        'nilai', i.nilai,
        'status', i.status,
        'plus', i.plus
      ) order by i.hari, i.amalan_id)
      from public.isian i
      where i.halaqah_id = hid and i.profile_id = pid
        and i.hari between dari and sampai
        and not exists (
          select 1 from public.udzur u
          where u.profile_id = pid and u.hari = i.hari
        )
    ), '[]'::jsonb),
    'catatan', case when pid = auth.uid() then null else coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'isi', c.isi,
        'penulis', p.nama,
        'saya', c.penulis = auth.uid(),
        'dibuatPada', c.dibuat_pada
      ) order by c.dibuat_pada desc, c.id)
      from public.catatan_host c
      join public.profiles p on p.id = c.penulis
      where c.halaqah_id = hid and c.tentang = pid
    ), '[]'::jsonb) end
  );
end;
$$;

create or replace function public.tambah_catatan(hid uuid, p_tentang uuid, p_isi text)
returns void
language plpgsql
set search_path = public
as $$
begin
  if not coalesce(public.is_host(hid), false) then
    raise exception 'Catatan hanya bisa ditulis host';
  end if;
  if p_tentang = auth.uid() then
    raise exception 'Catatan tidak bisa ditulis untuk diri sendiri';
  end if;
  if char_length(trim(coalesce(p_isi, ''))) not between 1 and 1000 then
    raise exception 'Isi catatan 1 sampai 1000 karakter';
  end if;
  if not exists (
    select 1 from public.keanggotaan k
    where k.halaqah_id = hid and k.profile_id = p_tentang and k.status = 'aktif'
  ) then
    raise exception 'Anggota ini sudah tidak ada di halaqah';
  end if;
  insert into public.catatan_host (halaqah_id, tentang, penulis, isi)
  values (hid, p_tentang, auth.uid(), trim(p_isi));
end;
$$;

revoke all on function public.rekap_halaqah(uuid, date, date)
  from public, anon, authenticated;
revoke all on function public.rekap_anggota(uuid, uuid, date, date)
  from public, anon, authenticated;
revoke all on function public.tambah_catatan(uuid, uuid, text)
  from public, anon, authenticated;
grant execute on function public.rekap_halaqah(uuid, date, date) to authenticated;
grant execute on function public.rekap_anggota(uuid, uuid, date, date) to authenticated;
grant execute on function public.tambah_catatan(uuid, uuid, text) to authenticated;
