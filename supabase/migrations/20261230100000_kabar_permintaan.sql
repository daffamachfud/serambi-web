-- Host melihat jumlah permintaan menunggu di daftar halaqah.
-- Setelah permintaan diterima, host bisa mengambil kabar untuk email anggota.
-- Email anggota tidak dikirim ke peramban, hanya dibaca aksi server.

begin;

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
      ),
      'jumlahPermintaan', case
        when k.peran = 'host' then (
          select count(*)::int from public.permintaan_gabung p
          where p.halaqah_id = h.id and p.status = 'menunggu'
        )
        else 0
      end
    ) order by k.bergabung_pada, r.nama)
    from public.keanggotaan k
    join public.halaqah h on h.id = k.halaqah_id
    join public.ruang r on r.id = h.ruang_id
    where k.profile_id = auth.uid() and k.status = 'aktif'
  ), '[]'::jsonb);
end;
$$;

create or replace function public.kabar_diterima(gid uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  g public.permintaan_gabung;
  hasil jsonb;
begin
  perform public.profil_saya_halaqah();
  select * into g from public.permintaan_gabung where id = gid;
  if g.id is null or not public.is_host(g.halaqah_id) then
    raise exception 'Hanya host yang bisa melihat kabar permintaan';
  end if;
  if g.status <> 'diterima' then
    raise exception 'Permintaan ini belum diterima';
  end if;

  select jsonb_build_object(
    'email', coalesce(u.email, ''),
    'nama', p.nama,
    'halaqahId', h.id,
    'halaqah', r.nama
  )
  into hasil
  from public.profiles p
  join public.halaqah h on h.id = g.halaqah_id
  join public.ruang r on r.id = h.ruang_id
  left join auth.users u on u.id = p.id
  where p.id = g.profile_id;

  return hasil;
end;
$$;

revoke all on function public.kabar_diterima(uuid) from public, anon, authenticated;
grant execute on function public.kabar_diterima(uuid) to authenticated;

notify pgrst, 'reload schema';

commit;
