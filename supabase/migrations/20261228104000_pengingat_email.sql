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
