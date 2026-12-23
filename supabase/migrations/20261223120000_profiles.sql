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
