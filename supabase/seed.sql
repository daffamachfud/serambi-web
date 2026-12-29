-- Seed Haizum, Ar-Rahmah, Az-Zahra. Jalankan sebagai postgres setelah migrasi.

create extension if not exists pgcrypto;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000101',
  'authenticated',
  'authenticated',
  'hanif@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Hanif","jenis":"ikhwan"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000101',
  '{"sub":"00000000-0000-4000-8000-000000000101","email":"hanif@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000101',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000101', 'Hanif', 'ikhwan')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000102',
  'authenticated',
  'authenticated',
  'fajar@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Fajar","jenis":"ikhwan"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000102',
  '00000000-0000-4000-8000-000000000102',
  '{"sub":"00000000-0000-4000-8000-000000000102","email":"fajar@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000102',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000102', 'Fajar', 'ikhwan')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000103',
  'authenticated',
  'authenticated',
  'raka@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Raka","jenis":"ikhwan"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000103',
  '00000000-0000-4000-8000-000000000103',
  '{"sub":"00000000-0000-4000-8000-000000000103","email":"raka@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000103',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000103', 'Raka', 'ikhwan')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000104',
  'authenticated',
  'authenticated',
  'umar@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Umar","jenis":"ikhwan"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000104',
  '00000000-0000-4000-8000-000000000104',
  '{"sub":"00000000-0000-4000-8000-000000000104","email":"umar@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000104',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000104', 'Umar', 'ikhwan')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000105',
  'authenticated',
  'authenticated',
  'hasan@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Hasan","jenis":"ikhwan"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000105',
  '00000000-0000-4000-8000-000000000105',
  '{"sub":"00000000-0000-4000-8000-000000000105","email":"hasan@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000105',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000105', 'Hasan', 'ikhwan')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000201',
  'authenticated',
  'authenticated',
  'nuraini@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Nur Aini","jenis":"akhwat"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000201',
  '{"sub":"00000000-0000-4000-8000-000000000201","email":"nuraini@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000201',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000201', 'Nur Aini', 'akhwat')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000202',
  'authenticated',
  'authenticated',
  'nadia@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Nadia","jenis":"akhwat"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000202',
  '00000000-0000-4000-8000-000000000202',
  '{"sub":"00000000-0000-4000-8000-000000000202","email":"nadia@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000202',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000202', 'Nadia', 'akhwat')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  '00000000-0000-4000-8000-000000000203',
  'authenticated',
  'authenticated',
  'nisa@seed.serambi.test',
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"nama":"Nisa","jenis":"akhwat"}'::jsonb,
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  '00000000-0000-4000-8000-000000000203',
  '00000000-0000-4000-8000-000000000203',
  '{"sub":"00000000-0000-4000-8000-000000000203","email":"nisa@seed.serambi.test"}'::jsonb,
  'email',
  '00000000-0000-4000-8000-000000000203',
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;

insert into public.profiles (id, nama, jenis)
values ('00000000-0000-4000-8000-000000000203', 'Nisa', 'akhwat')
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;

insert into public.ruang (
  id, jenis, nama, slug, lokasi, deskripsi, tampil, palet, dibuat_oleh
) values (
  '00000000-0000-4000-8000-000000000001', 'komunitas', 'Haizum', 'haizum',
  'Antapani, Bandung', 'Halaqah pekanan ikhwan. Kajian kitab, setoran yaumiyyah, dan saling menguatkan.', 'tertutup',
  'haizum', '00000000-0000-4000-8000-000000000101'
) on conflict (id) do nothing;

insert into public.halaqah (
  id, ruang_id, untuk, jadwal, tempat, lat, lng, boleh_mundur, pengingat
) values (
  '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'ikhwan',
  'Rabu, 19.30', 'Rumah Fikri, Antapani', -6.913500, 107.658000,
  2, '21:00'
) on conflict (id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000101', 'host',
  false, 'Murabbi', 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000102', 'host',
  true, 'PJ', 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000103', 'anggota',
  true, null, 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001011', '00000000-0000-4000-8000-000000000002', 'Harian',
  null, 0
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011051', '00000000-0000-4000-8000-000000001011', 0, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011052', '00000000-0000-4000-8000-000000001011', 1, '5 waktu di masjid',
  'grup', 'Di masjid',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011053', '00000000-0000-4000-8000-000000001011', 2, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011054', '00000000-0000-4000-8000-000000001011', 3, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011055', '00000000-0000-4000-8000-000000001011', 4, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011056', '00000000-0000-4000-8000-000000001011', 5, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011057', '00000000-0000-4000-8000-000000001011', 6, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011058', '00000000-0000-4000-8000-000000001011', 7, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011059', '00000000-0000-4000-8000-000000001011', 8, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011060', '00000000-0000-4000-8000-000000001011', 9, 'Puasa sunnah',
  'pekanan', null,
  '', true,
  null, 2,
  'hari',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011061', '00000000-0000-4000-8000-000000001011', 10, 'Khatam Al-Qur''an',
  'bulanan', null,
  '', false,
  null, 1,
  'kali',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001012', '00000000-0000-4000-8000-000000000002', 'Pemanasan Ramadhan',
  8, 1
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011101', '00000000-0000-4000-8000-000000001012', 0, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011102', '00000000-0000-4000-8000-000000001012', 1, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011103', '00000000-0000-4000-8000-000000001012', 2, '5 waktu di masjid',
  'grup', 'Di masjid',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011104', '00000000-0000-4000-8000-000000001012', 3, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011105', '00000000-0000-4000-8000-000000001012', 4, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011106', '00000000-0000-4000-8000-000000001012', 5, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011107', '00000000-0000-4000-8000-000000001012', 6, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011108', '00000000-0000-4000-8000-000000001012', 7, 'Rawatib 12 rakaat',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011109', '00000000-0000-4000-8000-000000001012', 8, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011110', '00000000-0000-4000-8000-000000001012', 9, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001013', '00000000-0000-4000-8000-000000000002', 'Ramadhan',
  9, 2
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011151', '00000000-0000-4000-8000-000000001013', 0, 'Sholat tarawih',
  'satu', null,
  'Malam ini, sejak maghrib.', true,
  null, null,
  null,
  '[{"id":"di-rumah","nama":"Di rumah","nilai":1},{"id":"tidak-sampai-witir","nama":"Tidak sampai witir","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011152', '00000000-0000-4000-8000-000000001013', 1, 'Sholat sunnah malam',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011153', '00000000-0000-4000-8000-000000001013', 2, 'Bangun dan wudhu',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011154', '00000000-0000-4000-8000-000000001013', 3, 'Istighfar di waktu sahur dan berdoa',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011155', '00000000-0000-4000-8000-000000001013', 4, 'Sahur dalam keadaan suci',
  'satu', null,
  'Sudah berwudhu saat sahur.', true,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011156', '00000000-0000-4000-8000-000000001013', 5, 'Menu sahur',
  'satu', null,
  'Kurma, air, dan makanan yang menguatkan.', false,
  null, null,
  null,
  '[{"id":"seadanya","nama":"Seadanya","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011157', '00000000-0000-4000-8000-000000001013', 6, 'Stay di masjid sebelum adzan Subuh',
  'satu', null,
  '', true,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011158', '00000000-0000-4000-8000-000000001013', 7, 'Jaga waktu syuruq',
  'satu', 'All in, stay, dzikir, tilawah',
  '', false,
  null, null,
  null,
  '[{"id":"dzikir-dan-tilawah-saja","nama":"Dzikir dan tilawah saja","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011159', '00000000-0000-4000-8000-000000001013', 8, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011160', '00000000-0000-4000-8000-000000001013', 9, 'Sholat dhuha',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011161', '00000000-0000-4000-8000-000000001013', 10, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011162', '00000000-0000-4000-8000-000000001013', 11, 'Tilawah',
  'jumlah', null,
  'Target satu juz sehari.', false,
  null, 1,
  'juz',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011163', '00000000-0000-4000-8000-000000001013', 12, 'Dialog iman',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011164', '00000000-0000-4000-8000-000000001013', 13, 'Tafakur harian',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011165', '00000000-0000-4000-8000-000000001013', 14, 'Menulis ilmu dan informasi bermanfaat',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000011166', '00000000-0000-4000-8000-000000001013', 15, 'Ifthor ala Nabi',
  'satu', null,
  'Saat maghrib, penutup hari ini.', true,
  null, null,
  null,
  '[{"id":"tidak-dengan-kurma","nama":"Tidak dengan kurma","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.ruang (
  id, jenis, nama, slug, lokasi, deskripsi, tampil, palet, dibuat_oleh
) values (
  '00000000-0000-4000-8000-000000000003', 'komunitas', 'Ar-Rahmah', 'ar-rahmah',
  'Cicaheum, Bandung', 'Halaqah pekanan ikhwan pekerja muda, kumpul tiap Jumat malam.', 'tertutup',
  'rahmah', '00000000-0000-4000-8000-000000000101'
) on conflict (id) do nothing;

insert into public.halaqah (
  id, ruang_id, untuk, jadwal, tempat, lat, lng, boleh_mundur, pengingat
) values (
  '00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000003', 'ikhwan',
  'Jumat, 20.00', 'Musala kantor, Cicaheum', -6.903000, 107.657000,
  1, '21:30'
) on conflict (id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000101', 'host',
  false, 'Murabbi', 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000104', 'host',
  true, 'PJ', 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000105', 'anggota',
  true, null, 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001021', '00000000-0000-4000-8000-000000000004', 'Harian',
  null, 0
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012051', '00000000-0000-4000-8000-000000001021', 0, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012052', '00000000-0000-4000-8000-000000001021', 1, '5 waktu di masjid',
  'grup', 'Di masjid',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012053', '00000000-0000-4000-8000-000000001021', 2, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012054', '00000000-0000-4000-8000-000000001021', 3, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012055', '00000000-0000-4000-8000-000000001021', 4, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012056', '00000000-0000-4000-8000-000000001021', 5, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012057', '00000000-0000-4000-8000-000000001021', 6, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012058', '00000000-0000-4000-8000-000000001021', 7, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012059', '00000000-0000-4000-8000-000000001021', 8, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012060', '00000000-0000-4000-8000-000000001021', 9, 'Puasa sunnah',
  'pekanan', null,
  '', true,
  null, 2,
  'hari',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012061', '00000000-0000-4000-8000-000000001021', 10, 'Khatam Al-Qur''an',
  'bulanan', null,
  '', false,
  null, 1,
  'kali',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001022', '00000000-0000-4000-8000-000000000004', 'Pemanasan Ramadhan',
  8, 1
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012101', '00000000-0000-4000-8000-000000001022', 0, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012102', '00000000-0000-4000-8000-000000001022', 1, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012103', '00000000-0000-4000-8000-000000001022', 2, '5 waktu di masjid',
  'grup', 'Di masjid',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-masjid","nama":"Shalat, tidak di masjid","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012104', '00000000-0000-4000-8000-000000001022', 3, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012105', '00000000-0000-4000-8000-000000001022', 4, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012106', '00000000-0000-4000-8000-000000001022', 5, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012107', '00000000-0000-4000-8000-000000001022', 6, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012108', '00000000-0000-4000-8000-000000001022', 7, 'Rawatib 12 rakaat',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012109', '00000000-0000-4000-8000-000000001022', 8, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012110', '00000000-0000-4000-8000-000000001022', 9, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001023', '00000000-0000-4000-8000-000000000004', 'Ramadhan',
  9, 2
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012151', '00000000-0000-4000-8000-000000001023', 0, 'Sholat tarawih',
  'satu', null,
  'Malam ini, sejak maghrib.', true,
  null, null,
  null,
  '[{"id":"di-rumah","nama":"Di rumah","nilai":1},{"id":"tidak-sampai-witir","nama":"Tidak sampai witir","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012152', '00000000-0000-4000-8000-000000001023', 1, 'Sholat sunnah malam',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012153', '00000000-0000-4000-8000-000000001023', 2, 'Bangun dan wudhu',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012154', '00000000-0000-4000-8000-000000001023', 3, 'Istighfar di waktu sahur dan berdoa',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012155', '00000000-0000-4000-8000-000000001023', 4, 'Sahur dalam keadaan suci',
  'satu', null,
  'Sudah berwudhu saat sahur.', true,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012156', '00000000-0000-4000-8000-000000001023', 5, 'Menu sahur',
  'satu', null,
  'Kurma, air, dan makanan yang menguatkan.', false,
  null, null,
  null,
  '[{"id":"seadanya","nama":"Seadanya","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012157', '00000000-0000-4000-8000-000000001023', 6, 'Stay di masjid sebelum adzan Subuh',
  'satu', null,
  '', true,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012158', '00000000-0000-4000-8000-000000001023', 7, 'Jaga waktu syuruq',
  'satu', 'All in, stay, dzikir, tilawah',
  '', false,
  null, null,
  null,
  '[{"id":"dzikir-dan-tilawah-saja","nama":"Dzikir dan tilawah saja","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012159', '00000000-0000-4000-8000-000000001023', 8, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012160', '00000000-0000-4000-8000-000000001023', 9, 'Sholat dhuha',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012161', '00000000-0000-4000-8000-000000001023', 10, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012162', '00000000-0000-4000-8000-000000001023', 11, 'Tilawah',
  'jumlah', null,
  'Target satu juz sehari.', false,
  null, 1,
  'juz',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012163', '00000000-0000-4000-8000-000000001023', 12, 'Dialog iman',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012164', '00000000-0000-4000-8000-000000001023', 13, 'Tafakur harian',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012165', '00000000-0000-4000-8000-000000001023', 14, 'Menulis ilmu dan informasi bermanfaat',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000012166', '00000000-0000-4000-8000-000000001023', 15, 'Ifthor ala Nabi',
  'satu', null,
  'Saat maghrib, penutup hari ini.', true,
  null, null,
  null,
  '[{"id":"tidak-dengan-kurma","nama":"Tidak dengan kurma","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.ruang (
  id, jenis, nama, slug, lokasi, deskripsi, tampil, palet, dibuat_oleh
) values (
  '00000000-0000-4000-8000-000000000005', 'komunitas', 'Az-Zahra', 'az-zahra',
  'Dago, Bandung', 'Halaqah pekanan akhwat mahasiswi.', 'tertutup',
  'azzahra', '00000000-0000-4000-8000-000000000201'
) on conflict (id) do nothing;

insert into public.halaqah (
  id, ruang_id, untuk, jadwal, tempat, lat, lng, boleh_mundur, pengingat
) values (
  '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000005', 'akhwat',
  'Sabtu, 15.30', 'Rumah Nadia, Dago', -6.870500, 107.613500,
  2, '21:00'
) on conflict (id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000201', 'host',
  false, 'Murabbiyah', 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000202', 'anggota',
  true, null, 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000203', 'anggota',
  true, null, 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001031', '00000000-0000-4000-8000-000000000006', 'Harian',
  null, 0
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013051', '00000000-0000-4000-8000-000000001031', 0, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013052', '00000000-0000-4000-8000-000000001031', 1, 'Sholat 5 waktu di awal waktu',
  'grup', 'Di awal waktu',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013053', '00000000-0000-4000-8000-000000001031', 2, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013054', '00000000-0000-4000-8000-000000001031', 3, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013055', '00000000-0000-4000-8000-000000001031', 4, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013056', '00000000-0000-4000-8000-000000001031', 5, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013057', '00000000-0000-4000-8000-000000001031', 6, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013058', '00000000-0000-4000-8000-000000001031', 7, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013059', '00000000-0000-4000-8000-000000001031', 8, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013060', '00000000-0000-4000-8000-000000001031', 9, 'Puasa sunnah',
  'pekanan', null,
  '', true,
  null, 2,
  'hari',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013061', '00000000-0000-4000-8000-000000001031', 10, 'Khatam Al-Qur''an',
  'bulanan', null,
  '', false,
  null, 1,
  'kali',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001032', '00000000-0000-4000-8000-000000000006', 'Pemanasan Ramadhan',
  8, 1
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013101', '00000000-0000-4000-8000-000000001032', 0, '3 rakaat sebelum tidur',
  'satu', '3 rakaat',
  'Menjaga qiyam awal malam.', true,
  null, null,
  null,
  '[{"id":"1-rakaat","nama":"1 rakaat","nilai":0.33},{"id":"lebih-dari-3-rakaat","nama":"Lebih dari 3 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013102', '00000000-0000-4000-8000-000000001032', 1, 'Bangun sebelum adzan Subuh',
  'satu', null,
  'Tandai kalau sudah bangun sebelum adzan Subuh.', false,
  null, null,
  null,
  '[{"id":"bangun-setelah-adzan","nama":"Bangun setelah adzan","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013103', '00000000-0000-4000-8000-000000001032', 2, 'Sholat 5 waktu di awal waktu',
  'grup', 'Di awal waktu',
  '', true,
  null, null,
  'waktu',
  '[]'::jsonb, '[{"id":"subuh","nama":"Subuh","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"dzuhur","nama":"Dzuhur","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"ashar","nama":"Ashar","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"maghrib","nama":"Maghrib","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]},{"id":"isya","nama":"Isya","bobot":1,"pilihan":[{"id":"shalat-tidak-di-awal-waktu","nama":"Shalat, tidak di awal waktu","nilai":0.5}]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013104', '00000000-0000-4000-8000-000000001032', 3, 'Dzikir pagi',
  'satu', null,
  '', false,
  null, null,
  null,
  '[{"id":"sesudah-syuruq","nama":"Sesudah syuruq","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013105', '00000000-0000-4000-8000-000000001032', 4, 'Tilawah 5 lembar',
  'jumlah', null,
  'Minimal 5 lembar sehari.', false,
  null, 5,
  'lembar',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013106', '00000000-0000-4000-8000-000000001032', 5, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013107', '00000000-0000-4000-8000-000000001032', 6, 'Dhuha 4 rakaat',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"lebih-dari-4-rakaat","nama":"Lebih dari 4 rakaat","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013108', '00000000-0000-4000-8000-000000001032', 7, 'Rawatib 12 rakaat',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013109', '00000000-0000-4000-8000-000000001032', 8, 'Menulis faidah bermanfaat',
  'satu', null,
  'Satu faidah atau insight setiap hari.', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013110', '00000000-0000-4000-8000-000000001032', 9, 'Jasadiyah 30 menit',
  'satu', '30 menit',
  'Aktivitas fisik, targetnya tiga kali sepekan.', false,
  3, null,
  null,
  '[{"id":"kurang-dari-30-menit","nama":"Kurang dari 30 menit","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  '00000000-0000-4000-8000-000000001033', '00000000-0000-4000-8000-000000000006', 'Ramadhan',
  9, 2
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013151', '00000000-0000-4000-8000-000000001033', 0, 'Sholat tarawih',
  'satu', null,
  'Malam ini, sejak maghrib.', true,
  null, null,
  null,
  '[{"id":"di-rumah","nama":"Di rumah","nilai":1},{"id":"tidak-sampai-witir","nama":"Tidak sampai witir","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013152', '00000000-0000-4000-8000-000000001033', 1, 'Sholat sunnah malam',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013153', '00000000-0000-4000-8000-000000001033', 2, 'Bangun dan wudhu',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013154', '00000000-0000-4000-8000-000000001033', 3, 'Istighfar di waktu sahur dan berdoa',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013155', '00000000-0000-4000-8000-000000001033', 4, 'Sahur dalam keadaan suci',
  'satu', null,
  'Sudah berwudhu saat sahur.', true,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013156', '00000000-0000-4000-8000-000000001033', 5, 'Menu sahur',
  'satu', null,
  'Kurma, air, dan makanan yang menguatkan.', false,
  null, null,
  null,
  '[{"id":"seadanya","nama":"Seadanya","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013157', '00000000-0000-4000-8000-000000001033', 6, 'Tidak tidur lagi setelah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013158', '00000000-0000-4000-8000-000000001033', 7, 'Jaga waktu syuruq',
  'satu', 'Dzikir dan tilawah sampai syuruq',
  '', false,
  null, null,
  null,
  '[{"id":"dzikir-dan-tilawah-saja","nama":"Dzikir dan tilawah saja","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013159', '00000000-0000-4000-8000-000000001033', 8, 'Sedekah Subuh',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013160', '00000000-0000-4000-8000-000000001033', 9, 'Sholat dhuha',
  'satu', '4 rakaat',
  '', true,
  null, null,
  null,
  '[{"id":"2-rakaat","nama":"2 rakaat","nilai":0.5},{"id":"6-rakaat-atau-lebih","nama":"6 rakaat atau lebih","nilai":"plus"}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013161', '00000000-0000-4000-8000-000000001033', 10, 'Shalat rawatib',
  'grup', 'Sesuai rakaat',
  '', true,
  null, null,
  'rakaat',
  '[]'::jsonb, '[{"id":"qobliyah-subuh","nama":"Qobliyah Subuh","bobot":2,"pilihan":[]},{"id":"qobliyah-dzuhur","nama":"Qobliyah Dzuhur","bobot":4,"pilihan":[{"id":"hanya-2-rakaat","nama":"Hanya 2 rakaat","nilai":0.5}]},{"id":"ba-da-dzuhur","nama":"Ba''da Dzuhur","bobot":2,"pilihan":[]},{"id":"ba-da-maghrib","nama":"Ba''da Maghrib","bobot":2,"pilihan":[]},{"id":"ba-da-isya","nama":"Ba''da Isya","bobot":2,"pilihan":[]}]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013162', '00000000-0000-4000-8000-000000001033', 11, 'Tilawah',
  'jumlah', null,
  'Target satu juz sehari.', false,
  null, 1,
  'juz',
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013163', '00000000-0000-4000-8000-000000001033', 12, 'Dialog iman',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013164', '00000000-0000-4000-8000-000000001033', 13, 'Tafakur harian',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013165', '00000000-0000-4000-8000-000000001033', 14, 'Menulis ilmu dan informasi bermanfaat',
  'satu', null,
  '', false,
  null, null,
  null,
  '[]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;

insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  '00000000-0000-4000-8000-000000013166', '00000000-0000-4000-8000-000000001033', 15, 'Ifthor ala Nabi',
  'satu', null,
  'Saat maghrib, penutup hari ini.', true,
  null, null,
  null,
  '[{"id":"tidak-dengan-kurma","nama":"Tidak dengan kurma","nilai":0.5}]'::jsonb, '[]'::jsonb, true
) on conflict (id) do nothing;
