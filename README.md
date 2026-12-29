# Serambi Halaqah

Fondasi proyek Serambi Halaqah v1. Dokumen produk ada di `docs/` dan `AGENTS.md`.

Acuan desain tambahan ada di `docs/referensi/Serambi Apps.html` dan `docs/referensi/serambi-desain-png/`.

## Cabang git

- `development`: kerja harian Serambi Halaqah v1
- `master_versi_1.0.0`: cabang rilis v1, menerima merge dari `development`
- `master`: produksi utama

CI hanya jalan untuk pull request dan push ke `master_versi_1.0.0` serta `master`. Merge ditahan kalau typecheck, lint, tes, cakupan, build, atau Playwright gagal.

Hosting memakai Vercel paket gratis. Setelah CI lolos, push ke `master_versi_1.0.0` membuat preview, push ke `master` masuk produksi. CD membutuhkan secret GitHub `VERCEL_TOKEN`, `VERCEL_ORG_ID`, dan `VERCEL_PROJECT_ID`.

Versi ini berisi arsitektur kode, token desain, komponen dasar, tes, CI, masuk dengan email, masuk dengan Google, profil, dan skema database halaqah. OTP WhatsApp tidak masuk v1.

Tanpa kunci Supabase, `pnpm dev` memakai mode lokal. Kode 6 angka muncul di layar masuk dan di log server, belum dikirim ke email. Tombol Google memakai akun lokal `google@contoh.com`. Untuk kode email sungguhan dan Google sungguhan, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, aktifkan penyedia Google, lalu ubah template email agar memuat `{{ .Token }}`.

## Menjalankan

Pakai Node 20 atau lebih baru dan pnpm 9.

```bash
pnpm install
pnpm dev
```

Buka `http://localhost:3000`. Halaman awal adalah layar masuk. Pratinjau komponen ada di `/pratinjau` untuk pengembangan.

## Perintah

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:coverage
pnpm test:db
pnpm test:e2e
pnpm build
```

## Struktur

- `src/lib/domain` logika murni, wajib dites
- `src/components/ui` komponen dasar sesuai `docs/desain.md`
- `src/app` rute Next.js
- `tests/e2e` tes Playwright
- `.github/workflows/ci.yml` CI untuk merge ke cabang rilis
