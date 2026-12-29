-- Kelola amalan oleh host. Daftar dan amalan punya masa berlaku supaya
-- perubahan hari ini tidak mengubah hari sebelumnya.
-- mulai: hari amalan pertama yang memakai baris ini, null berarti sejak awal.
-- selesai: hari amalan pertama yang tidak lagi memakainya, null berarti masih dipakai.

alter table public.daftar_amalan
  add column if not exists mulai date,
  add column if not exists selesai date;

alter table public.amalan
  add column if not exists mulai date,
  add column if not exists selesai date;

update public.amalan set selesai = current_date where not aktif and selesai is null;

alter table public.daftar_amalan
  drop constraint if exists daftar_harian_selalu_ada;
alter table public.daftar_amalan
  add constraint daftar_harian_selalu_ada
  check (bulan_hijriah is not null or selesai is null);

drop index if exists public.daftar_musiman_unik;
create unique index daftar_musiman_unik
  on public.daftar_amalan (halaqah_id, bulan_hijriah)
  where bulan_hijriah is not null and selesai is null;

-- Menghapus baris akan ikut menghapus isian anggota, jadi host hanya bisa
-- mengakhiri masa berlakunya.
revoke delete on public.daftar_amalan, public.amalan from authenticated;

create or replace function public.periksa_kelola_amalan(hid uuid, p_hari date)
returns void
language plpgsql
stable
set search_path = public
as $$
declare
  lokal date;
begin
  if hid is null or not public.is_host(hid) then
    raise exception 'Hanya host yang bisa mengatur amalan';
  end if;
  select (now() at time zone h.zona_waktu)::date into lokal
  from public.halaqah h where h.id = hid;
  -- Hari amalan maju satu hari setelah maghrib.
  if p_hari is null or p_hari < lokal or p_hari > lokal + 1 then
    raise exception 'Hari sudah berganti. Muat ulang lalu coba lagi';
  end if;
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
      'geserHari', h.geser_hari,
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

create or replace function public.simpan_amalan(
  p_daftar uuid,
  p_id uuid,
  p_hari date,
  p jsonb
)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  v_nama text := trim(coalesce(p->>'nama', ''));
  v_jenis text := p->>'jenis';
  v_urutan smallint;
  lama public.amalan;
  hasil uuid;
begin
  perform public.periksa_kelola_amalan(public.halaqah_dari_daftar(p_daftar), p_hari);
  if char_length(v_nama) < 2 or char_length(v_nama) > 80 then
    raise exception 'Nama amalan harus 2 sampai 80 karakter';
  end if;
  if v_jenis is null or v_jenis not in ('satu', 'grup', 'jumlah', 'pekanan', 'bulanan') then
    raise exception 'Cara mengisi belum benar';
  end if;

  perform 1 from public.daftar_amalan
    where id = p_daftar and selesai is null for update;
  if not found then
    raise exception 'Daftar ini sudah dihapus. Muat ulang halaman';
  end if;

  if p_id is null then
    if (select count(*) from public.amalan where daftar_id = p_daftar and aktif) >= 60 then
      raise exception 'Satu daftar paling banyak berisi 60 amalan';
    end if;
    select coalesce(max(urutan), -1) + 1 into v_urutan
      from public.amalan where daftar_id = p_daftar and aktif;
  else
    select * into lama from public.amalan
      where id = p_id and daftar_id = p_daftar and aktif for update;
    if not found then
      raise exception 'Amalan ini sudah dihapus. Muat ulang halaman';
    end if;
    if lama.jenis = v_jenis then
      update public.amalan set
        nama = v_nama,
        tanda = p->>'tanda',
        keterangan = coalesce(p->>'keterangan', ''),
        gugur_saat_udzur = coalesce((p->>'gugurSaatUdzur')::boolean, false),
        target_sepekan = (p->>'targetSepekan')::smallint,
        target = (p->>'target')::numeric,
        satuan = p->>'satuan',
        pilihan = coalesce(p->'pilihan', '[]'::jsonb),
        bagian = coalesce(p->'bagian', '[]'::jsonb)
      where id = p_id;
      return p_id;
    end if;
    -- Isian lama tidak cocok dengan cara mengisi yang baru, jadi dibuat baris baru.
    update public.amalan set aktif = false, selesai = p_hari where id = p_id;
    v_urutan := lama.urutan;
  end if;

  insert into public.amalan (
    daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
    target_sepekan, target, satuan, pilihan, bagian, aktif, mulai
  ) values (
    p_daftar, v_urutan, v_nama, v_jenis, p->>'tanda',
    coalesce(p->>'keterangan', ''),
    coalesce((p->>'gugurSaatUdzur')::boolean, false),
    (p->>'targetSepekan')::smallint, (p->>'target')::numeric, p->>'satuan',
    coalesce(p->'pilihan', '[]'::jsonb), coalesce(p->'bagian', '[]'::jsonb),
    true, p_hari
  ) returning id into hasil;
  return hasil;
end;
$$;

create or replace function public.hapus_amalan(p_id uuid, p_hari date)
returns void
language plpgsql
set search_path = public
as $$
begin
  perform public.periksa_kelola_amalan(public.halaqah_dari_amalan(p_id), p_hari);
  update public.amalan set aktif = false, selesai = p_hari
    where id = p_id and aktif;
  if not found then
    raise exception 'Amalan ini sudah dihapus. Muat ulang halaman';
  end if;
end;
$$;

create or replace function public.urutkan_amalan(p_daftar uuid, p_ids uuid[])
returns void
language plpgsql
set search_path = public
as $$
begin
  if not coalesce(public.is_host(public.halaqah_dari_daftar(p_daftar)), false) then
    raise exception 'Hanya host yang bisa mengatur amalan';
  end if;
  perform 1 from public.daftar_amalan
    where id = p_daftar and selesai is null for update;
  if not found then
    raise exception 'Daftar ini sudah dihapus. Muat ulang halaman';
  end if;
  if (select array_agg(id order by id) from public.amalan where daftar_id = p_daftar and aktif)
    is distinct from (select array_agg(x order by x) from unnest(p_ids) x)
  then
    raise exception 'Daftar amalan sudah berubah. Muat ulang halaman';
  end if;
  update public.amalan a set urutan = u.ke - 1
    from unnest(p_ids) with ordinality u(id, ke)
    where a.id = u.id;
end;
$$;

create or replace function public.buat_daftar_musiman(
  p_halaqah uuid,
  p_bulan integer,
  p_nama text,
  p_hari date
)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  harian uuid;
  hasil uuid;
begin
  perform public.periksa_kelola_amalan(p_halaqah, p_hari);
  if p_bulan is null or p_bulan not between 1 and 12
    or char_length(trim(coalesce(p_nama, ''))) not between 2 and 80
  then
    raise exception 'Bulan belum benar';
  end if;
  select id into harian from public.daftar_amalan
    where halaqah_id = p_halaqah and bulan_hijriah is null for update;
  if exists (
    select 1 from public.daftar_amalan
    where halaqah_id = p_halaqah and bulan_hijriah = p_bulan and selesai is null
  ) then
    raise exception 'Bulan ini sudah punya daftar';
  end if;

  insert into public.daftar_amalan (halaqah_id, nama, bulan_hijriah, urutan, mulai)
  values (p_halaqah, trim(p_nama), p_bulan, p_bulan, p_hari)
  returning id into hasil;

  insert into public.amalan (
    daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
    target_sepekan, target, satuan, pilihan, bagian, aktif, mulai
  )
  select hasil, a.urutan, a.nama, a.jenis, a.tanda, a.keterangan, a.gugur_saat_udzur,
         a.target_sepekan, a.target, a.satuan, a.pilihan, a.bagian, true, p_hari
  from public.amalan a
  where a.daftar_id = harian and a.aktif;
  return hasil;
end;
$$;

create or replace function public.hapus_daftar_musiman(p_daftar uuid, p_hari date)
returns void
language plpgsql
set search_path = public
as $$
begin
  perform public.periksa_kelola_amalan(public.halaqah_dari_daftar(p_daftar), p_hari);
  if exists (
    select 1 from public.daftar_amalan where id = p_daftar and bulan_hijriah is null
  ) then
    raise exception 'Daftar harian tidak boleh dihapus';
  end if;
  update public.daftar_amalan set selesai = p_hari
    where id = p_daftar and selesai is null;
  if not found then
    raise exception 'Daftar ini sudah dihapus. Muat ulang halaman';
  end if;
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
      and p.proname in (
        'periksa_kelola_amalan', 'kelola_amalan', 'simpan_amalan', 'hapus_amalan',
        'urutkan_amalan', 'buat_daftar_musiman', 'hapus_daftar_musiman'
      )
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end;
$$;

-- Salinan halaqah hanya membawa daftar yang masih dipakai.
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
      select * from public.daftar_amalan
      where halaqah_id = sumber and selesai is null order by urutan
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
