-- Profil akun. Dijalankan di SQL editor Supabase saat database mulai dipakai.
-- Sampai tabel ini aktif, aplikasi menyimpan nama dan jenis di akun masuk.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null,
  jenis text not null check (jenis in ('ikhwan', 'akhwat')),
  no_wa text,
  dibuat_pada timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profil milik sendiri dibaca"
  on public.profiles
  for select
  using (id = auth.uid());

create policy "profil milik sendiri ditulis"
  on public.profiles
  for insert
  with check (id = auth.uid());

create policy "profil milik sendiri diubah"
  on public.profiles
  for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Skema Serambi Halaqah v1, fungsi bantu, RLS, dan trigger.
-- Jalankan setelah 20261223120000_profiles.sql.

-- ---------------------------------------------------------------------------
-- Tabel
-- ---------------------------------------------------------------------------

create table if not exists public.ruang (
  id uuid primary key default gen_random_uuid(),
  jenis text not null check (jenis in ('komunitas', 'masjid', 'media', 'lembaga', 'personal')),
  nama text not null,
  slug text not null unique,
  lokasi text not null default '',
  deskripsi text not null default '',
  tampil text not null check (tampil in ('publik', 'tertutup', 'tersembunyi')),
  palet text not null default 'navy',
  dibuat_oleh uuid not null references public.profiles (id),
  dibuat_pada timestamptz not null default now()
);

create table if not exists public.halaqah (
  id uuid primary key default gen_random_uuid(),
  ruang_id uuid not null unique references public.ruang (id) on delete cascade,
  untuk text not null check (untuk in ('ikhwan', 'akhwat', 'campur')),
  jadwal text not null default '',
  tempat text not null default '',
  acuan_kalender text not null default 'pemerintah_ri'
    check (acuan_kalender in ('ummul_qura', 'pemerintah_ri', 'muhammadiyah')),
  geser_hari smallint not null default 0 check (geser_hari between -2 and 2),
  lat numeric not null,
  lng numeric not null,
  zona_waktu text not null default 'Asia/Jakarta',
  boleh_mundur smallint not null default 2 check (boleh_mundur between 0 and 3),
  pengingat time not null default '21:00',
  dibuat_pada timestamptz not null default now()
);

create table if not exists public.keanggotaan (
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  peran text not null check (peran in ('anggota', 'host')),
  ikut_mengisi boolean not null,
  sebutan text,
  status text not null default 'aktif' check (status in ('aktif', 'keluar')),
  bergabung_pada timestamptz not null default now(),
  primary key (halaqah_id, profile_id),
  check (peran = 'host' or ikut_mengisi = true),
  check (peran = 'host' or sebutan is null)
);

create table if not exists public.permintaan_gabung (
  id uuid primary key default gen_random_uuid(),
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  pesan text not null default '',
  status text not null default 'menunggu'
    check (status in ('menunggu', 'diterima', 'ditolak', 'dibatalkan')),
  diputus_oleh uuid references public.profiles (id),
  dibuat_pada timestamptz not null default now(),
  diputus_pada timestamptz
);

create unique index if not exists permintaan_menunggu_unik
  on public.permintaan_gabung (halaqah_id, profile_id)
  where status = 'menunggu';

create table if not exists public.undangan (
  id uuid primary key default gen_random_uuid(),
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  token text not null unique check (char_length(token) >= 16),
  peran text not null check (peran in ('anggota', 'host')),
  sebutan text,
  aktif boolean not null default true,
  dibuat_oleh uuid not null references public.profiles (id),
  dibuat_pada timestamptz not null default now()
);

create table if not exists public.daftar_amalan (
  id uuid primary key default gen_random_uuid(),
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  nama text not null,
  bulan_hijriah smallint check (bulan_hijriah between 1 and 12),
  urutan smallint not null default 0
);

create unique index if not exists daftar_harian_unik
  on public.daftar_amalan (halaqah_id)
  where bulan_hijriah is null;

create unique index if not exists daftar_musiman_unik
  on public.daftar_amalan (halaqah_id, bulan_hijriah)
  where bulan_hijriah is not null;

create table if not exists public.amalan (
  id uuid primary key default gen_random_uuid(),
  daftar_id uuid not null references public.daftar_amalan (id) on delete cascade,
  urutan smallint not null default 0,
  nama text not null,
  jenis text not null check (jenis in ('satu', 'grup', 'jumlah', 'pekanan', 'bulanan')),
  tanda text,
  keterangan text not null default '',
  gugur_saat_udzur boolean not null default false,
  target_sepekan smallint,
  target numeric,
  satuan text,
  pilihan jsonb not null default '[]'::jsonb,
  bagian jsonb not null default '[]'::jsonb,
  aktif boolean not null default true
);

create table if not exists public.isian (
  id uuid primary key default gen_random_uuid(),
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  amalan_id uuid not null references public.amalan (id) on delete cascade,
  hari date not null,
  kode jsonb not null,
  nilai numeric(4, 3) not null check (nilai >= 0 and nilai <= 1),
  status text not null check (status in ('penuh', 'sebagian', 'tidak')),
  plus boolean not null default false,
  jumlah numeric,
  diubah_pada timestamptz not null default now(),
  unique (profile_id, amalan_id, hari)
);

create table if not exists public.isian_periode (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  amalan_id uuid not null references public.amalan (id) on delete cascade,
  kunci text not null,
  angka numeric not null,
  diubah_pada timestamptz not null default now(),
  primary key (profile_id, amalan_id, kunci)
);

create table if not exists public.udzur (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  hari date not null,
  primary key (profile_id, hari)
);

create table if not exists public.catatan_host (
  id uuid primary key default gen_random_uuid(),
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  tentang uuid not null references public.profiles (id) on delete cascade,
  penulis uuid not null references public.profiles (id) on delete cascade,
  isi text not null,
  dibuat_pada timestamptz not null default now(),
  check (tentang <> penulis)
);

create index if not exists keanggotaan_profile_idx on public.keanggotaan (profile_id);
create index if not exists isian_halaqah_hari_idx on public.isian (halaqah_id, hari);
create index if not exists amalan_daftar_idx on public.amalan (daftar_id);

-- ---------------------------------------------------------------------------
-- Fungsi bantu
-- ---------------------------------------------------------------------------

create or replace function public.is_host(hid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.keanggotaan
    where halaqah_id = hid
      and profile_id = auth.uid()
      and peran = 'host'
      and status = 'aktif'
  );
$$;

create or replace function public.is_anggota(hid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.keanggotaan
    where halaqah_id = hid
      and profile_id = auth.uid()
      and status = 'aktif'
  );
$$;

create or replace function public.halaqah_dari_daftar(did uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select halaqah_id from public.daftar_amalan where id = did;
$$;

create or replace function public.halaqah_dari_amalan(aid uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select d.halaqah_id
  from public.amalan a
  join public.daftar_amalan d on d.id = a.daftar_id
  where a.id = aid;
$$;

create or replace function public.jumlah_sudah_isi(hid uuid, hari date)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(distinct i.profile_id)::integer
  from public.isian i
  join public.keanggotaan k
    on k.halaqah_id = i.halaqah_id
   and k.profile_id = i.profile_id
  where i.halaqah_id = hid
    and i.hari = jumlah_sudah_isi.hari
    and k.status = 'aktif'
    and k.ikut_mengisi = true
    and public.is_anggota(hid);
$$;

create or replace function public.rekap_halaqah(hid uuid, dari date, sampai date)
returns table (
  profile_id uuid,
  hari date,
  skor numeric,
  tidak_dihitung boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_host(hid) then
    raise exception 'Rekap hanya untuk host';
  end if;

  return query
  with anggota as (
    select k.profile_id
    from public.keanggotaan k
    where k.halaqah_id = hid
      and k.status = 'aktif'
      and k.ikut_mengisi = true
  ),
  hari as (
    select generate_series(dari::timestamp, sampai::timestamp, interval '1 day')::date as hari
  )
  select
    a.profile_id,
    h.hari,
    coalesce(avg(i.nilai), 0)::numeric as skor,
    exists (
      select 1 from public.udzur u
      where u.profile_id = a.profile_id and u.hari = h.hari
    ) as tidak_dihitung
  from anggota a
  cross join hari h
  left join public.isian i
    on i.profile_id = a.profile_id
   and i.halaqah_id = hid
   and i.hari = h.hari
  group by a.profile_id, h.hari;
end;
$$;

create or replace function public.undangan_dari_token(kode text)
returns table (
  halaqah_id uuid,
  peran text,
  sebutan text,
  nama text,
  tampil text,
  untuk text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    u.halaqah_id,
    u.peran,
    u.sebutan,
    r.nama,
    r.tampil,
    h.untuk
  from public.undangan u
  join public.halaqah h on h.id = u.halaqah_id
  join public.ruang r on r.id = h.ruang_id
  where u.token = kode
    and u.aktif = true;
$$;

create or replace function public.nama_sesama_halaqah()
returns table (id uuid, nama text)
language sql
stable
security definer
set search_path = public
as $$
  select distinct p.id, p.nama
  from public.profiles p
  join public.keanggotaan lain on lain.profile_id = p.id and lain.status = 'aktif'
  join public.keanggotaan saya
    on saya.halaqah_id = lain.halaqah_id
   and saya.profile_id = auth.uid()
   and saya.status = 'aktif';
$$;

-- ---------------------------------------------------------------------------
-- Trigger
-- ---------------------------------------------------------------------------

create or replace function public.jaga_jenis_profil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.jenis is distinct from old.jenis then
    if exists (
      select 1
      from public.keanggotaan k
      join public.halaqah h on h.id = k.halaqah_id
      where k.profile_id = new.id
        and k.status = 'aktif'
        and h.untuk <> 'campur'
        and h.untuk <> new.jenis
    ) then
      raise exception 'Jenis tidak bisa diubah selama masih di halaqah yang tidak sesuai';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_jaga_jenis_profil on public.profiles;
create trigger trg_jaga_jenis_profil
  before update on public.profiles
  for each row execute function public.jaga_jenis_profil();

create or replace function public.jaga_keanggotaan()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jenis_akun text;
  untuk_halaqah text;
begin
  if new.status = 'aktif' then
    select jenis into jenis_akun from public.profiles where id = new.profile_id;
    select untuk into untuk_halaqah from public.halaqah where id = new.halaqah_id;
    if untuk_halaqah <> 'campur' and jenis_akun is distinct from untuk_halaqah then
      raise exception 'Jenis akun tidak sesuai halaqah ini';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_jaga_keanggotaan on public.keanggotaan;
create trigger trg_jaga_keanggotaan
  before insert or update on public.keanggotaan
  for each row execute function public.jaga_keanggotaan();

create or replace function public.jaga_ubah_untuk()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.untuk is distinct from old.untuk and new.untuk <> 'campur' then
    if exists (
      select 1
      from public.keanggotaan k
      join public.profiles p on p.id = k.profile_id
      where k.halaqah_id = new.id
        and k.status = 'aktif'
        and p.jenis <> new.untuk
    ) then
      raise exception 'Untuk tidak bisa diubah selama ada anggota yang tidak sesuai';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_jaga_ubah_untuk on public.halaqah;
create trigger trg_jaga_ubah_untuk
  before update on public.halaqah
  for each row execute function public.jaga_ubah_untuk();

create or replace function public.jaga_isian_mundur()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  batas smallint;
  zona text;
  hari_ini date;
  hid uuid;
begin
  hid := coalesce(new.halaqah_id, public.halaqah_dari_amalan(new.amalan_id));
  select boleh_mundur, zona_waktu into batas, zona
  from public.halaqah
  where id = hid;

  hari_ini := (timezone(zona, now()))::date;

  if new.hari < (hari_ini - batas) or new.hari > (hari_ini + 1) then
    raise exception 'Hari ini sudah terkunci';
  end if;

  new.halaqah_id := hid;
  new.diubah_pada := now();
  return new;
end;
$$;

drop trigger if exists trg_jaga_isian_mundur on public.isian;
create trigger trg_jaga_isian_mundur
  before insert or update on public.isian
  for each row execute function public.jaga_isian_mundur();

create or replace function public.jaga_daftar_harian()
returns trigger
language plpgsql
as $$
begin
  if old.bulan_hijriah is null then
    raise exception 'Daftar harian tidak boleh dihapus';
  end if;
  return old;
end;
$$;

drop trigger if exists trg_jaga_daftar_harian on public.daftar_amalan;
create trigger trg_jaga_daftar_harian
  before delete on public.daftar_amalan
  for each row execute function public.jaga_daftar_harian();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.ruang enable row level security;
alter table public.halaqah enable row level security;
alter table public.keanggotaan enable row level security;
alter table public.permintaan_gabung enable row level security;
alter table public.undangan enable row level security;
alter table public.daftar_amalan enable row level security;
alter table public.amalan enable row level security;
alter table public.isian enable row level security;
alter table public.isian_periode enable row level security;
alter table public.udzur enable row level security;
alter table public.catatan_host enable row level security;

drop policy if exists "profil milik sendiri dibaca" on public.profiles;
drop policy if exists "profil milik sendiri ditulis" on public.profiles;
drop policy if exists "profil milik sendiri diubah" on public.profiles;

create policy "profil milik sendiri dibaca"
  on public.profiles for select
  using (id = auth.uid());

create policy "profil milik sendiri ditulis"
  on public.profiles for insert
  with check (id = auth.uid());

create policy "profil milik sendiri diubah"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "ruang dibuat sendiri"
  on public.ruang for insert
  with check (dibuat_oleh = auth.uid());

create policy "ruang terlihat"
  on public.ruang for select
  using (
    auth.uid() is not null
    and (
      tampil in ('publik', 'tertutup')
      or exists (
        select 1
        from public.halaqah h
        where h.ruang_id = ruang.id
          and public.is_anggota(h.id)
      )
    )
  );

create policy "ruang diubah host"
  on public.ruang for update
  using (
    exists (
      select 1 from public.halaqah h
      where h.ruang_id = ruang.id and public.is_host(h.id)
    )
  )
  with check (
    exists (
      select 1 from public.halaqah h
      where h.ruang_id = ruang.id and public.is_host(h.id)
    )
  );

create policy "halaqah dibuat untuk ruang sendiri"
  on public.halaqah for insert
  with check (
    exists (
      select 1 from public.ruang r
      where r.id = ruang_id and r.dibuat_oleh = auth.uid()
    )
  );

create policy "halaqah terlihat"
  on public.halaqah for select
  using (
    auth.uid() is not null
    and (
      public.is_anggota(id)
      or exists (
        select 1 from public.ruang r
        where r.id = ruang_id and r.tampil in ('publik', 'tertutup')
      )
    )
  );

create policy "halaqah diubah host"
  on public.halaqah for update
  using (public.is_host(id))
  with check (public.is_host(id));

create policy "keanggotaan sesama anggota"
  on public.keanggotaan for select
  using (public.is_anggota(halaqah_id) or profile_id = auth.uid());

create policy "keanggotaan ditulis host"
  on public.keanggotaan for insert
  with check (public.is_host(halaqah_id));

create policy "host pertama menulis diri sendiri"
  on public.keanggotaan for insert
  with check (
    profile_id = auth.uid()
    and peran = 'host'
    and exists (
      select 1
      from public.halaqah h
      join public.ruang r on r.id = h.ruang_id
      where h.id = halaqah_id
        and r.dibuat_oleh = auth.uid()
    )
  );

create policy "keanggotaan diubah host"
  on public.keanggotaan for update
  using (public.is_host(halaqah_id))
  with check (public.is_host(halaqah_id));

create policy "anggota keluar sendiri"
  on public.keanggotaan for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid() and status = 'keluar');

create policy "permintaan dibaca pemohon atau host"
  on public.permintaan_gabung for select
  using (profile_id = auth.uid() or public.is_host(halaqah_id));

create policy "permintaan dibuat pemohon"
  on public.permintaan_gabung for insert
  with check (profile_id = auth.uid() and status = 'menunggu');

create policy "permintaan dibatalkan pemohon"
  on public.permintaan_gabung for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid() and status = 'dibatalkan');

create policy "permintaan diputus host"
  on public.permintaan_gabung for update
  using (public.is_host(halaqah_id))
  with check (public.is_host(halaqah_id) and status in ('diterima', 'ditolak'));

create policy "undangan dibaca host"
  on public.undangan for select
  using (public.is_host(halaqah_id));

create policy "undangan ditulis host"
  on public.undangan for insert
  with check (public.is_host(halaqah_id) and dibuat_oleh = auth.uid());

create policy "undangan diubah host"
  on public.undangan for update
  using (public.is_host(halaqah_id))
  with check (public.is_host(halaqah_id));

create policy "daftar dibaca anggota"
  on public.daftar_amalan for select
  using (public.is_anggota(halaqah_id));

create policy "daftar ditulis host"
  on public.daftar_amalan for all
  using (public.is_host(halaqah_id))
  with check (public.is_host(halaqah_id));

create policy "amalan dibaca anggota"
  on public.amalan for select
  using (public.is_anggota(public.halaqah_dari_daftar(daftar_id)));

create policy "amalan ditulis host"
  on public.amalan for all
  using (public.is_host(public.halaqah_dari_daftar(daftar_id)))
  with check (public.is_host(public.halaqah_dari_daftar(daftar_id)));

create policy "isian milik sendiri"
  on public.isian for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid() and public.is_anggota(halaqah_id));

create policy "isian periode milik sendiri"
  on public.isian_periode for all
  using (profile_id = auth.uid())
  with check (
    profile_id = auth.uid()
    and public.is_anggota(public.halaqah_dari_amalan(amalan_id))
  );

create policy "udzur milik sendiri"
  on public.udzur for all
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy "catatan sesama host"
  on public.catatan_host for select
  using (public.is_host(halaqah_id) and tentang <> auth.uid());

create policy "catatan ditulis host"
  on public.catatan_host for insert
  with check (
    public.is_host(halaqah_id)
    and penulis = auth.uid()
    and tentang <> auth.uid()
  );

-- ---------------------------------------------------------------------------
-- Hak akses
-- ---------------------------------------------------------------------------

revoke all on function public.is_host(uuid) from public;
revoke all on function public.is_anggota(uuid) from public;
revoke all on function public.halaqah_dari_daftar(uuid) from public;
revoke all on function public.halaqah_dari_amalan(uuid) from public;
revoke all on function public.jumlah_sudah_isi(uuid, date) from public;
revoke all on function public.rekap_halaqah(uuid, date, date) from public;
revoke all on function public.undangan_dari_token(text) from public;
revoke all on function public.nama_sesama_halaqah() from public;

grant execute on function public.is_host(uuid) to authenticated;
grant execute on function public.is_anggota(uuid) to authenticated;
grant execute on function public.halaqah_dari_daftar(uuid) to authenticated;
grant execute on function public.halaqah_dari_amalan(uuid) to authenticated;
grant execute on function public.jumlah_sudah_isi(uuid, date) to authenticated;
grant execute on function public.rekap_halaqah(uuid, date, date) to authenticated;
grant execute on function public.undangan_dari_token(text) to authenticated;
grant execute on function public.undangan_dari_token(text) to anon;
grant execute on function public.nama_sesama_halaqah() to authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.ruang,
  public.halaqah,
  public.keanggotaan,
  public.permintaan_gabung,
  public.undangan,
  public.daftar_amalan,
  public.amalan,
  public.isian,
  public.isian_periode,
  public.udzur,
  public.catatan_host
to authenticated;

-- Isi profil dari akun yang sudah masuk sebelum tabel ini aktif.
insert into public.profiles (id, nama, jenis, no_wa)
select
  u.id,
  trim(u.raw_user_meta_data->>'nama'),
  u.raw_user_meta_data->>'jenis',
  nullif(u.raw_user_meta_data->>'no_wa', '')
from auth.users u
where coalesce(trim(u.raw_user_meta_data->>'nama'), '') <> ''
  and u.raw_user_meta_data->>'jenis' in ('ikhwan', 'akhwat')
on conflict (id) do nothing;

-- Perbaiki rekursi RLS antara ruang dan halaqah.

create or replace function public.tampil_ruang(rid uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select tampil from public.ruang where id = rid;
$$;

create or replace function public.ruang_dibuat_oleh_saya(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.ruang
    where id = rid and dibuat_oleh = auth.uid()
  );
$$;

create or replace function public.boleh_lihat_ruang(rid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    auth.uid() is not null
    and (
      exists (
        select 1 from public.ruang
        where id = rid and tampil in ('publik', 'tertutup')
      )
      or exists (
        select 1
        from public.halaqah h
        join public.keanggotaan k on k.halaqah_id = h.id
        where h.ruang_id = rid
          and k.profile_id = auth.uid()
          and k.status = 'aktif'
      )
    );
$$;

create or replace function public.halaqah_dari_ruang_saya(hid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.halaqah h
    join public.ruang r on r.id = h.ruang_id
    where h.id = hid and r.dibuat_oleh = auth.uid()
  );
$$;

revoke all on function public.tampil_ruang(uuid) from public;
revoke all on function public.ruang_dibuat_oleh_saya(uuid) from public;
revoke all on function public.boleh_lihat_ruang(uuid) from public;
revoke all on function public.halaqah_dari_ruang_saya(uuid) from public;

grant execute on function public.tampil_ruang(uuid) to authenticated;
grant execute on function public.ruang_dibuat_oleh_saya(uuid) to authenticated;
grant execute on function public.boleh_lihat_ruang(uuid) to authenticated;
grant execute on function public.halaqah_dari_ruang_saya(uuid) to authenticated;

drop policy if exists "ruang terlihat" on public.ruang;
create policy "ruang terlihat"
  on public.ruang for select
  using (public.boleh_lihat_ruang(id));

drop policy if exists "ruang diubah host" on public.ruang;
create policy "ruang diubah host"
  on public.ruang for update
  using (
    exists (
      select 1 from public.halaqah h
      where h.ruang_id = ruang.id and public.is_host(h.id)
    )
  )
  with check (
    exists (
      select 1 from public.halaqah h
      where h.ruang_id = ruang.id and public.is_host(h.id)
    )
  );

drop policy if exists "halaqah dibuat untuk ruang sendiri" on public.halaqah;
create policy "halaqah dibuat untuk ruang sendiri"
  on public.halaqah for insert
  with check (public.ruang_dibuat_oleh_saya(ruang_id));

drop policy if exists "halaqah terlihat" on public.halaqah;
create policy "halaqah terlihat"
  on public.halaqah for select
  using (
    auth.uid() is not null
    and (
      public.is_anggota(id)
      or public.tampil_ruang(ruang_id) in ('publik', 'tertutup')
    )
  );

drop policy if exists "host pertama menulis diri sendiri" on public.keanggotaan;
create policy "host pertama menulis diri sendiri"
  on public.keanggotaan for insert
  with check (
    profile_id = auth.uid()
    and peran = 'host'
    and public.halaqah_dari_ruang_saya(halaqah_id)
  );
