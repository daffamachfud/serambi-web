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
