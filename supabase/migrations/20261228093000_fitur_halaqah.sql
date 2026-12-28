-- Buat, cari, bergabung, undangan, dan keluar dari halaqah.
begin;

create or replace function public.profil_saya_halaqah()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  j text;
begin
  if auth.uid() is null then
    raise exception 'Masuk dulu untuk melanjutkan';
  end if;

  select jenis into j from public.profiles where id = auth.uid();
  if j is null then
    insert into public.profiles (id, nama, jenis, no_wa)
    select u.id, trim(u.raw_user_meta_data->>'nama'),
           u.raw_user_meta_data->>'jenis',
           nullif(u.raw_user_meta_data->>'no_wa', '')
    from auth.users u
    where u.id = auth.uid()
      and coalesce(trim(u.raw_user_meta_data->>'nama'), '') <> ''
      and u.raw_user_meta_data->>'jenis' in ('ikhwan', 'akhwat')
    on conflict (id) do nothing;

    select jenis into j from public.profiles where id = auth.uid();
  end if;

  if j is null then
    raise exception 'Lengkapi profil kamu dulu';
  end if;
  return j;
end;
$$;

create or replace function public.buat_halaqah(p jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  j text := public.profil_saya_halaqah();
  v_nama text := trim(coalesce(p->>'nama', ''));
  v_untuk text := p->>'untuk';
  v_tampil text := coalesce(p->>'tampil', 'tertutup');
  v_awal text := coalesce(p->>'awal', 'kosong');
  v_ikut boolean := coalesce((p->>'ikutMengisi')::boolean, false);
  rid uuid := gen_random_uuid();
  hid uuid := gen_random_uuid();
  did uuid;
  sumber uuid;
  d jsonb;
  a jsonb;
  ld record;
  di integer := 0;
  ai integer;
begin
  if char_length(v_nama) < 2 or char_length(v_nama) > 80 then
    raise exception 'Nama halaqah harus 2 sampai 80 karakter';
  end if;
  if v_untuk is null or v_untuk not in ('ikhwan', 'akhwat', 'campur') then
    raise exception 'Pilih ikhwan, akhwat, atau campur';
  end if;
  if v_untuk <> 'campur' and v_untuk <> j then
    raise exception 'Jenis akun kamu tidak sesuai dengan halaqah ini';
  end if;
  if v_tampil not in ('tertutup', 'tersembunyi') then
    raise exception 'Pilihan tampil belum benar';
  end if;
  if char_length(coalesce(p->>'sebutan', '')) > 40 then
    raise exception 'Sebutan terlalu panjang';
  end if;

  perform 1 from public.profiles where id = uid for update;

  insert into public.ruang (id, jenis, nama, slug, lokasi, tampil, palet, dibuat_oleh)
  values (
    rid, 'komunitas', v_nama,
    coalesce(nullif(trim(both '-' from regexp_replace(lower(v_nama), '[^a-z0-9]+', '-', 'g')), ''), 'halaqah')
      || '-' || substr(replace(rid::text, '-', ''), 1, 8),
    left(trim(coalesce(p->>'lokasi', '')), 120),
    v_tampil,
    case when v_untuk = 'akhwat' then 'azzahra' when v_untuk = 'campur' then 'navy' else 'haizum' end,
    uid
  );

  insert into public.halaqah (id, ruang_id, untuk, jadwal, tempat, lat, lng, zona_waktu)
  values (
    hid, rid, v_untuk,
    left(trim(coalesce(p->>'jadwal', '')), 80),
    left(trim(coalesce(p->>'tempat', '')), 120),
    coalesce((p->>'lat')::numeric, -6.2088),
    coalesce((p->>'lng')::numeric, 106.8456),
    coalesce(nullif(p->>'zonaWaktu', ''), 'Asia/Jakarta')
  );

  insert into public.keanggotaan (halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status)
  values (hid, uid, 'host', v_ikut, nullif(trim(coalesce(p->>'sebutan', '')), ''), 'aktif');

  if v_awal like 'salin:%' then
    sumber := substr(v_awal, 7)::uuid;
    if not public.is_host(sumber) then
      raise exception 'Kamu hanya bisa menyalin halaqah yang kamu pegang';
    end if;
    for ld in
      select * from public.daftar_amalan where halaqah_id = sumber order by urutan
    loop
      insert into public.daftar_amalan (halaqah_id, nama, bulan_hijriah, urutan)
      values (hid, ld.nama, ld.bulan_hijriah, ld.urutan)
      returning id into did;

      insert into public.amalan (
        daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
        target_sepekan, target, satuan, pilihan, bagian, aktif
      )
      select did, m.urutan, m.nama, m.jenis, m.tanda, m.keterangan, m.gugur_saat_udzur,
             m.target_sepekan, m.target, m.satuan, m.pilihan, m.bagian, true
      from public.amalan m
      where m.daftar_id = ld.id and m.aktif = true
      order by m.urutan;
    end loop;
  elsif v_awal = 'contoh' then
    if jsonb_typeof(p->'daftar') is distinct from 'array' then
      raise exception 'Daftar amalan awal belum benar';
    end if;
    for d in select value from jsonb_array_elements(p->'daftar')
    loop
      insert into public.daftar_amalan (halaqah_id, nama, bulan_hijriah, urutan)
      values (hid, d->>'nama', (d->>'bulanHijriah')::smallint, di)
      returning id into did;
      ai := 0;
      for a in select value from jsonb_array_elements(coalesce(d->'amalan', '[]'::jsonb))
      loop
        insert into public.amalan (
          daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
          target_sepekan, target, satuan, pilihan, bagian, aktif
        ) values (
          did, ai, a->>'nama', a->>'jenis', a->>'tanda', coalesce(a->>'keterangan', ''),
          coalesce((a->>'gugurSaatUdzur')::boolean, false),
          (a->>'targetSepekan')::smallint, (a->>'target')::numeric, a->>'satuan',
          coalesce(a->'pilihan', '[]'::jsonb), coalesce(a->'bagian', '[]'::jsonb), true
        );
        ai := ai + 1;
      end loop;
      di := di + 1;
    end loop;
  elsif v_awal = 'kosong' then
    insert into public.daftar_amalan (halaqah_id, nama, bulan_hijriah, urutan)
    values (hid, 'Harian', null, 0);
  else
    raise exception 'Daftar amalan awal belum benar';
  end if;

  if not exists (
    select 1 from public.daftar_amalan where halaqah_id = hid and bulan_hijriah is null
  ) then
    raise exception 'Halaqah harus punya daftar harian';
  end if;

  return hid;
end;
$$;

create or replace function public.daftar_halaqah_saya()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.profil_saya_halaqah();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', h.id,
      'nama', r.nama,
      'lokasi', r.lokasi,
      'tampil', r.tampil,
      'palet', r.palet,
      'jadwal', h.jadwal,
      'peran', k.peran,
      'sebutan', k.sebutan,
      'ikutMengisi', k.ikut_mengisi,
      'jumlahAnggota', (
        select count(*) from public.keanggotaan x
        where x.halaqah_id = h.id and x.status = 'aktif' and x.ikut_mengisi
      )
    ) order by k.bergabung_pada, r.nama)
    from public.keanggotaan k
    join public.halaqah h on h.id = k.halaqah_id
    join public.ruang r on r.id = h.ruang_id
    where k.profile_id = auth.uid() and k.status = 'aktif'
  ), '[]'::jsonb);
end;
$$;

create or replace function public.cari_halaqah(kata text default '')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  j text := public.profil_saya_halaqah();
  cari text := lower(trim(coalesce(kata, '')));
begin
  return coalesce((
    select jsonb_agg(x.isi)
    from (
      select jsonb_build_object(
        'id', h.id,
        'nama', r.nama,
        'lokasi', r.lokasi,
        'tampil', r.tampil,
        'palet', r.palet,
        'jadwal', h.jadwal,
        'menunggu', exists (
          select 1 from public.permintaan_gabung g
          where g.halaqah_id = h.id and g.profile_id = auth.uid()
            and g.status = 'menunggu'
        )
      ) as isi
      from public.halaqah h
      join public.ruang r on r.id = h.ruang_id
      where r.tampil in ('publik', 'tertutup')
        and h.untuk in ('campur', j)
        and not public.is_anggota(h.id)
        and (
          cari = ''
          or strpos(lower(r.nama), cari) > 0
          or strpos(lower(r.lokasi), cari) > 0
        )
      order by r.nama
      limit 100
    ) x
  ), '[]'::jsonb);
end;
$$;

create or replace function public.permintaan_saya()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.profil_saya_halaqah();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', h.id,
      'permintaanId', g.id,
      'nama', r.nama,
      'lokasi', r.lokasi,
      'tampil', r.tampil,
      'palet', r.palet,
      'jadwal', h.jadwal
    ) order by g.dibuat_pada desc)
    from public.permintaan_gabung g
    join public.halaqah h on h.id = g.halaqah_id
    join public.ruang r on r.id = h.ruang_id
    where g.profile_id = auth.uid()
      and g.status = 'menunggu'
      and r.tampil in ('publik', 'tertutup')
  ), '[]'::jsonb);
end;
$$;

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
    'geserHari', h.geser_hari,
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

create or replace function public.minta_gabung(hid uuid, pesan text default '')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  j text := public.profil_saya_halaqah();
  h public.halaqah;
  tampil_r text;
  gid uuid;
begin
  select * into h from public.halaqah where id = hid for update;
  select tampil into tampil_r from public.ruang where id = h.ruang_id;
  if h.id is null or tampil_r = 'tersembunyi' then
    raise exception 'Halaqah tidak ditemukan';
  end if;
  if h.untuk not in ('campur', j) then
    raise exception 'Jenis akun kamu tidak sesuai dengan halaqah ini';
  end if;
  if public.is_anggota(hid) then
    raise exception 'Kamu sudah tergabung di halaqah ini';
  end if;
  if char_length(coalesce(pesan, '')) > 300 then
    raise exception 'Pesan kenalan maksimal 300 karakter';
  end if;
  if exists (
    select 1 from public.permintaan_gabung
    where halaqah_id = hid and profile_id = auth.uid() and status = 'menunggu'
  ) then
    raise exception 'Permintaan kamu masih menunggu persetujuan';
  end if;

  insert into public.permintaan_gabung (halaqah_id, profile_id, pesan)
  values (hid, auth.uid(), trim(coalesce(pesan, '')))
  returning id into gid;
  return gid;
end;
$$;

create or replace function public.batalkan_permintaan(gid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.profil_saya_halaqah();
  update public.permintaan_gabung
  set status = 'dibatalkan', diputus_pada = now()
  where id = gid and profile_id = auth.uid() and status = 'menunggu';
  if not found then
    raise exception 'Permintaan ini sudah tidak menunggu';
  end if;
end;
$$;

create or replace function public.putuskan_permintaan(gid uuid, terima boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  g public.permintaan_gabung;
  hid uuid;
begin
  perform public.profil_saya_halaqah();
  select halaqah_id into hid from public.permintaan_gabung where id = gid;
  if hid is null or not public.is_host(hid) then
    raise exception 'Hanya host yang bisa memutuskan permintaan';
  end if;
  perform 1 from public.halaqah where id = hid for update;
  select * into g from public.permintaan_gabung where id = gid for update;
  if g.status <> 'menunggu' then
    raise exception 'Permintaan ini sudah tidak menunggu';
  end if;

  if terima then
    insert into public.keanggotaan (halaqah_id, profile_id, peran, ikut_mengisi, status)
    values (hid, g.profile_id, 'anggota', true, 'aktif')
    on conflict (halaqah_id, profile_id) do update
      set peran = 'anggota', ikut_mengisi = true, sebutan = null,
          status = 'aktif', bergabung_pada = now()
      where public.keanggotaan.status = 'keluar';
  end if;

  update public.permintaan_gabung
  set status = case when terima then 'diterima' else 'ditolak' end,
      diputus_oleh = auth.uid(),
      diputus_pada = now()
  where id = gid;
end;
$$;

create or replace function public.buat_undangan(hid uuid, peran_baru text default 'anggota')
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  kode text;
begin
  perform public.profil_saya_halaqah();
  if not public.is_host(hid) then
    raise exception 'Hanya host yang bisa membuat undangan';
  end if;
  if peran_baru is null or peran_baru not in ('anggota', 'host') then
    raise exception 'Peran undangan belum benar';
  end if;
  kode := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into public.undangan (halaqah_id, token, peran, dibuat_oleh)
  values (hid, kode, peran_baru, auth.uid());
  return kode;
end;
$$;

create or replace function public.matikan_undangan(uid_undangan uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  hid uuid;
begin
  perform public.profil_saya_halaqah();
  select halaqah_id into hid from public.undangan where id = uid_undangan;
  if hid is null or not public.is_host(hid) then
    raise exception 'Hanya host yang bisa mematikan undangan';
  end if;
  update public.undangan set aktif = false where id = uid_undangan;
end;
$$;

create or replace function public.lihat_undangan(kode text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'halaqahId', h.id,
    'nama', r.nama,
    'lokasi', r.lokasi,
    'tampil', r.tampil,
    'palet', r.palet,
    'jadwal', h.jadwal,
    'peran', u.peran,
    'pengundang', p.nama,
    'sudahAnggota', coalesce(public.is_anggota(h.id), false)
  )
  from public.undangan u
  join public.halaqah h on h.id = u.halaqah_id
  join public.ruang r on r.id = h.ruang_id
  join public.profiles p on p.id = u.dibuat_oleh
  where u.token = kode and u.aktif;
$$;

create or replace function public.gabung_undangan(kode text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  j text := public.profil_saya_halaqah();
  u public.undangan;
  h public.halaqah;
  k public.keanggotaan;
begin
  select * into u from public.undangan where token = kode and aktif;
  if not found then
    raise exception 'Undangan ini sudah tidak berlaku';
  end if;
  select * into h from public.halaqah where id = u.halaqah_id for update;
  select * into u from public.undangan where token = kode and aktif for share;
  if not found then
    raise exception 'Undangan ini sudah tidak berlaku';
  end if;
  if h.untuk not in ('campur', j) then
    raise exception 'Jenis akun kamu tidak sesuai dengan halaqah ini';
  end if;

  select * into k from public.keanggotaan
  where halaqah_id = h.id and profile_id = auth.uid() for update;

  if not found then
    insert into public.keanggotaan (halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status)
    values (
      h.id, auth.uid(), u.peran,
      case when u.peran = 'host' then false else true end,
      case when u.peran = 'host' then u.sebutan else null end,
      'aktif'
    );
  elsif k.status = 'keluar' then
    update public.keanggotaan
    set peran = u.peran,
        ikut_mengisi = case when u.peran = 'host' then false else true end,
        sebutan = case when u.peran = 'host' then u.sebutan else null end,
        status = 'aktif',
        bergabung_pada = now()
    where halaqah_id = h.id and profile_id = auth.uid();
  elsif u.peran = 'host' and k.peran <> 'host' then
    update public.keanggotaan
    set peran = 'host', sebutan = u.sebutan
    where halaqah_id = h.id and profile_id = auth.uid();
  end if;

  update public.permintaan_gabung
  set status = 'diterima', diputus_pada = now()
  where halaqah_id = h.id and profile_id = auth.uid() and status = 'menunggu';

  return h.id;
end;
$$;

create or replace function public.keluar_halaqah(hid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.profil_saya_halaqah();
  perform 1 from public.halaqah where id = hid for update;
  if not public.is_anggota(hid) then
    raise exception 'Kamu tidak tergabung di halaqah ini';
  end if;
  if public.is_host(hid) and not exists (
    select 1 from public.keanggotaan
    where halaqah_id = hid and profile_id <> auth.uid()
      and peran = 'host' and status = 'aktif'
  ) then
    raise exception 'Halaqah masih membutuhkan host. Ajak host lain sebelum keluar';
  end if;
  update public.keanggotaan set status = 'keluar'
  where halaqah_id = hid and profile_id = auth.uid();
end;
$$;

-- Pengguna yang keluar sendiri hanya boleh mengubah status keanggotaannya.
create or replace function public.jaga_keluar_sendiri()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon')
     and auth.uid() is not null
     and old.profile_id = auth.uid()
     and not public.is_host(old.halaqah_id) then
    if new.halaqah_id is distinct from old.halaqah_id
       or new.profile_id is distinct from old.profile_id
       or new.peran is distinct from old.peran
       or new.ikut_mengisi is distinct from old.ikut_mengisi
       or new.sebutan is distinct from old.sebutan
       or new.bergabung_pada is distinct from old.bergabung_pada
       or new.status <> 'keluar' then
      raise exception 'Kamu hanya bisa keluar dari halaqah ini';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_jaga_keluar_sendiri on public.keanggotaan;
create trigger trg_jaga_keluar_sendiri
before update on public.keanggotaan
for each row execute function public.jaga_keluar_sendiri();

-- Isian harus merujuk amalan dari halaqah yang sama.
create or replace function public.jaga_amalan_isian()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.halaqah_dari_amalan(new.amalan_id) is distinct from new.halaqah_id then
    raise exception 'Amalan ini tidak ada di halaqah tersebut';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_z_jaga_amalan_isian on public.isian;
create trigger trg_z_jaga_amalan_isian
before insert or update on public.isian
for each row execute function public.jaga_amalan_isian();

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'profil_saya_halaqah', 'buat_halaqah', 'daftar_halaqah_saya',
        'cari_halaqah', 'permintaan_saya', 'detail_halaqah',
        'minta_gabung', 'batalkan_permintaan', 'putuskan_permintaan',
        'buat_undangan', 'matikan_undangan', 'lihat_undangan',
        'gabung_undangan', 'keluar_halaqah',
        'jaga_keluar_sendiri', 'jaga_amalan_isian'
      )
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    if f.proname not in ('profil_saya_halaqah', 'jaga_keluar_sendiri', 'jaga_amalan_isian') then
      execute format('grant execute on function %s to authenticated', f.sig);
    end if;
  end loop;
end;
$$;

grant execute on function public.lihat_undangan(text) to anon;

notify pgrst, 'reload schema';

commit;
