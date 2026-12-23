# Serambi Halaqah

Fondasi proyek Serambi Halaqah v1. Dokumen produk ada di `docs/` dan `AGENTS.md`.

Acuan desain tambahan ada di `docs/referensi/Serambi Apps.html` dan `docs/referensi/serambi-desain-png/`.

## Cabang git

- `development`: kerja harian Serambi Halaqah v1
- `master_versi_1.0.0`: cabang rilis v1, menerima merge dari `development`
- `master`: produksi utama

CI hanya jalan untuk pull request dan push ke `master_versi_1.0.0` serta `master`. Merge ditahan kalau typecheck, lint, tes, cakupan, build, atau Playwright gagal.

Hosting memakai Vercel paket gratis. Setelah CI lolos, push ke `master_versi_1.0.0` membuat preview, push ke `master` masuk produksi. CD membutuhkan secret GitHub `VERCEL_TOKEN`, `VERCEL_ORG_ID`, dan `VERCEL_PROJECT_ID`.

Versi ini berisi arsitektur kode, token desain, komponen dasar, tes, dan CI. Login, database, dan OTP WhatsApp belum dipasang. OTP WhatsApp tidak masuk v1.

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
pnpm test:e2e
pnpm build
```

## Struktur

- `src/lib/domain` logika murni, wajib dites
- `src/components/ui` komponen dasar sesuai `docs/desain.md`
- `src/app` rute Next.js
- `tests/e2e` tes Playwright
- `.github/workflows/ci.yml` CI untuk merge ke cabang rilis
