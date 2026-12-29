# Database Serambi

Migrasi ada di `migrations/`. Seed halaqah contoh ditulis ke `seed.sql`.

Kalau `DATABASE_URL` terisi (connection string Postgres Supabase):

```bash
pnpm db:migrate
pnpm db:seed
```

Tanpa `DATABASE_URL`, buka SQL editor di proyek `serambi-dev`, jalankan migrasi berurutan, lalu jalankan `seed.sql`.

Jangan menaruh kata sandi database atau service role di git.

## Tes akses

```bash
pnpm test:db
```

Tes ini membuat Postgres sementara di komputer, menjalankan semua migrasi dan seed, lalu menghapusnya. Butuh `initdb` dan `pg_ctl`. Kalau tidak ditemukan otomatis, isi `PG_BIN` dengan folder binary Postgres. Tes ini juga berjalan di CI cabang rilis.
