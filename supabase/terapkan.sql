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

-- Pengingat harian melalui email. Setiap anggota memilih sendiri untuk mengaktifkannya.
begin;

create table if not exists public.pengingat_email (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  aktif boolean not null default false,
  diubah_pada timestamptz not null default now(),
  uji_terakhir timestamptz
);

create table if not exists public.pengiriman_pengingat (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  halaqah_id uuid not null references public.halaqah (id) on delete cascade,
  hari date not null,
  status text not null check (status in ('mengirim', 'terkirim', 'gagal')),
  percobaan smallint not null default 1,
  dibuat_pada timestamptz not null default now(),
  diubah_pada timestamptz not null default now(),
  primary key (profile_id, halaqah_id, hari)
);

create table if not exists public.pengingat_rahasia (
  id boolean primary key default true check (id),
  hash text not null
);

alter table public.pengingat_email enable row level security;
alter table public.pengiriman_pengingat enable row level security;
alter table public.pengingat_rahasia enable row level security;

revoke all on public.pengingat_email from public, anon, authenticated;
revoke all on public.pengiriman_pengingat from public, anon, authenticated;
revoke all on public.pengingat_rahasia from public, anon, authenticated;

grant select (profile_id, aktif, diubah_pada) on public.pengingat_email to authenticated;
grant insert (profile_id, aktif) on public.pengingat_email to authenticated;
grant update (aktif, diubah_pada) on public.pengingat_email to authenticated;

create policy "pengingat milik sendiri dibaca" on public.pengingat_email
  for select to authenticated using (profile_id = auth.uid());
create policy "pengingat milik sendiri ditulis" on public.pengingat_email
  for insert to authenticated with check (profile_id = auth.uid());
create policy "pengingat milik sendiri diubah" on public.pengingat_email
  for update to authenticated using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create or replace function public.atur_pengingat_email(p_aktif boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles where id = auth.uid()
  ) then
    raise exception 'Masuk dan lengkapi profil kamu dulu';
  end if;
  if p_aktif is null then
    raise exception 'Pilihan pengingat belum benar';
  end if;
  insert into public.pengingat_email (profile_id, aktif)
  values (auth.uid(), p_aktif)
  on conflict (profile_id) do update
    set aktif = excluded.aktif, diubah_pada = now();
end;
$$;

create or replace function public.minta_uji_pengingat()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  hasil uuid;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles where id = auth.uid()
  ) then
    raise exception 'Masuk dan lengkapi profil kamu dulu';
  end if;
  insert into public.pengingat_email (profile_id, aktif, uji_terakhir)
  values (auth.uid(), false, now())
  on conflict (profile_id) do update
    set uji_terakhir = now()
    where public.pengingat_email.uji_terakhir is null
       or public.pengingat_email.uji_terakhir <= now() - interval '5 minutes'
  returning profile_id into hasil;
  return hasil is not null;
end;
$$;

create or replace function public.periksa_rahasia_pengingat(p_rahasia text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_rahasia is null or length(p_rahasia) < 32 or not exists (
    select 1 from public.pengingat_rahasia
    where id = true
      and hash = encode(sha256(convert_to(p_rahasia, 'UTF8')), 'hex')
  ) then
    raise exception 'Akses pengingat ditolak' using errcode = '42501';
  end if;
end;
$$;

create or replace function public.kandidat_pengingat(p_rahasia text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  hasil jsonb;
begin
  perform public.periksa_rahasia_pengingat(p_rahasia);

  select coalesce(jsonb_agg(x.d order by x.profile_id, x.halaqah_id), '[]'::jsonb)
  into hasil
  from (
    select k.profile_id, k.halaqah_id,
      jsonb_build_object(
        'profileId', k.profile_id,
        'email', u.email,
        'nama', p.nama,
        'halaqahId', h.id,
        'halaqah', r.nama,
        'lat', h.lat,
        'lng', h.lng,
        'zonaWaktu', h.zona_waktu,
        'geserBulan', h.geser_bulan,
        'pengingat', to_char(h.pengingat, 'HH24:MI'),
        'sudahIsi', coalesce((
          select jsonb_agg(distinct i.hari::text)
          from public.isian i
          where i.profile_id = k.profile_id and i.halaqah_id = h.id
            and i.hari >= current_date - 3
        ), '[]'::jsonb),
        'udzur', coalesce((
          select jsonb_agg(z.hari::text)
          from public.udzur z
          where z.profile_id = k.profile_id and z.hari >= current_date - 3
        ), '[]'::jsonb),
        'selesai', coalesce((
          select jsonb_agg(s.hari::text)
          from public.pengiriman_pengingat s
          where s.profile_id = k.profile_id and s.halaqah_id = h.id
            and s.hari >= current_date - 3
            and (
              s.status = 'terkirim'
              or s.percobaan >= 3
              or (s.status = 'mengirim' and s.diubah_pada > now() - interval '15 minutes')
            )
        ), '[]'::jsonb),
        'daftar', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', d.id,
            'nama', d.nama,
            'bulanHijriah', d.bulan_hijriah,
            'urutan', d.urutan,
            'adaAmalan', exists (
              select 1 from public.amalan a
              where a.daftar_id = d.id and a.aktif
                and a.jenis in ('satu', 'grup', 'jumlah')
            )
          ) order by d.urutan)
          from public.daftar_amalan d
          where d.halaqah_id = h.id and d.selesai is null
        ), '[]'::jsonb)
      ) as d
    from public.pengingat_email e
    join public.keanggotaan k on k.profile_id = e.profile_id
    join public.halaqah h on h.id = k.halaqah_id
    join public.ruang r on r.id = h.ruang_id
    join public.profiles p on p.id = k.profile_id
    join auth.users u on u.id = k.profile_id
    where e.aktif = true
      and k.status = 'aktif'
      and k.ikut_mengisi = true
      and u.email is not null
      and u.email <> ''
      and u.email_confirmed_at is not null
  ) x;
  return hasil;
end;
$$;

create or replace function public.klaim_pengingat(
  p_rahasia text,
  p_profile uuid,
  p_halaqah uuid,
  p_hari date,
  p_batas integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  jumlah integer;
begin
  perform public.periksa_rahasia_pengingat(p_rahasia);
  perform pg_advisory_xact_lock(28104000);

  if not exists (
    select 1
    from public.pengingat_email e
    join public.keanggotaan k on k.profile_id = e.profile_id
    where e.profile_id = p_profile and e.aktif
      and k.halaqah_id = p_halaqah and k.status = 'aktif' and k.ikut_mengisi
  ) then
    return false;
  end if;

  if exists (
    select 1 from public.isian
    where profile_id = p_profile and halaqah_id = p_halaqah and hari = p_hari
  ) or exists (
    select 1 from public.udzur where profile_id = p_profile and hari = p_hari
  ) then
    return false;
  end if;

  select coalesce(sum(percobaan), 0)::integer into jumlah
  from public.pengiriman_pengingat
  where diubah_pada >= now() - interval '24 hours';

  if jumlah >= greatest(coalesce(p_batas, 60), 0) then
    return false;
  end if;

  insert into public.pengiriman_pengingat as s (profile_id, halaqah_id, hari, status)
  values (p_profile, p_halaqah, p_hari, 'mengirim')
  on conflict (profile_id, halaqah_id, hari) do update
    set status = 'mengirim',
        percobaan = s.percobaan + 1,
        diubah_pada = now()
    where s.percobaan < 3
      and (
        s.status = 'gagal'
        or (s.status = 'mengirim' and s.diubah_pada <= now() - interval '15 minutes')
      );

  get diagnostics jumlah = row_count;
  return jumlah > 0;
end;
$$;

create or replace function public.selesai_pengingat(
  p_rahasia text,
  p_profile uuid,
  p_halaqah uuid,
  p_hari date,
  p_berhasil boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.periksa_rahasia_pengingat(p_rahasia);
  update public.pengiriman_pengingat
  set status = case when p_berhasil then 'terkirim' else 'gagal' end,
      diubah_pada = now()
  where profile_id = p_profile and halaqah_id = p_halaqah and hari = p_hari
    and status = 'mengirim';
end;
$$;

revoke all on function public.atur_pengingat_email(boolean) from public, anon, authenticated;
revoke all on function public.minta_uji_pengingat() from public, anon, authenticated;
revoke all on function public.periksa_rahasia_pengingat(text) from public, anon, authenticated;
revoke all on function public.kandidat_pengingat(text) from public, anon, authenticated;
revoke all on function public.klaim_pengingat(text, uuid, uuid, date, integer) from public, anon, authenticated;
revoke all on function public.selesai_pengingat(text, uuid, uuid, date, boolean) from public, anon, authenticated;

grant execute on function public.atur_pengingat_email(boolean) to authenticated;
grant execute on function public.minta_uji_pengingat() to authenticated;
grant execute on function public.kandidat_pengingat(text) to anon;
grant execute on function public.klaim_pengingat(text, uuid, uuid, date, integer) to anon;
grant execute on function public.selesai_pengingat(text, uuid, uuid, date, boolean) to anon;

notify pgrst, 'reload schema';
commit;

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
