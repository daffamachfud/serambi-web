# Pengingat email

Anggota mengaktifkan pengingat email sendiri melalui halaman Profil. Awalnya pengingat mati.

Email dikirim melalui Resend sesuai jam pengingat halaqah dan zona waktu halaqah. Anggota tidak menerima email kalau sudah mengisi amalan hari itu, sedang udzur, atau halaqah belum punya amalan harian. Setiap anggota menerima paling banyak satu email per halaqah untuk satu hari amalan.

Pengiriman otomatis dibatasi 60 percobaan dalam 24 jam terakhir agar kuota Resend tetap tersedia untuk email login. Batas ini bisa diubah lewat `PENGINGAT_BATAS_HARIAN`.

## Menyiapkan

1. Terapkan migrasi `supabase/migrations/20261228104000_pengingat_email.sql`.
2. Buat rahasia acak minimal 32 karakter, misalnya dengan `openssl rand -hex 32`. Simpan sebagai `CRON_SECRET` di environment server.
3. Di SQL editor Supabase, simpan hash rahasia tersebut:

```sql
insert into public.pengingat_rahasia (id, hash)
values (true, encode(sha256(convert_to('ISI_CRON_SECRET', 'UTF8')), 'hex'))
on conflict (id) do update set hash = excluded.hash;
```

4. Isi environment server berikut. Jangan menaruh nilainya di git.

```dotenv
RESEND_API_KEY=
PENGINGAT_EMAIL_DARI="Serambi <pengingat@domain-kamu>"
CRON_SECRET=
APP_URL=https://serambi-web.vercel.app
PENGINGAT_EMAIL_AKTIF=1
PENGINGAT_BATAS_HARIAN=60
```

Tanpa domain terverifikasi, Resend hanya mengirim ke email pemilik akun Resend. Untuk mengirim ke semua anggota, verifikasi domain pengirim di Resend.

5. Buka Profil dan pilih **Kirim email uji ke saya** untuk mencoba pengiriman ke email sendiri.

## Penjadwal

Vercel paket gratis hanya menjalankan cron sekali sehari. Pakai Supabase Cron agar setiap halaqah bisa memakai jam pengingat yang berbeda.

Aktifkan ekstensi `pg_cron` dan `pg_net`, lalu jalankan di SQL editor. Ganti alamat dan rahasia sesuai environment yang dipakai.

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('ISI_CRON_SECRET', 'serambi_cron_secret');

select cron.schedule(
  'serambi-pengingat-email',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://serambi-web.vercel.app/api/pengingat',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret
        from vault.decrypted_secrets
        where name = 'serambi_cron_secret'
      )
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
```

Endpoint menerima GET dan POST dengan header `Authorization: Bearer <CRON_SECRET>`. Pengiriman otomatis di deployment preview Vercel tidak berjalan.

Untuk menghentikan penjadwal:

```sql
select cron.unschedule('serambi-pengingat-email');
```

## Mode lokal

Tanpa Supabase, halaman Profil menampilkan contoh email dan tidak mengirim email sungguhan.
