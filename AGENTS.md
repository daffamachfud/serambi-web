# AGENTS.md

Panduan untuk agen AI (Cursor, Claude, dan lainnya) yang bekerja di repo Serambi. Baca file ini dulu sebelum menulis kode. Untuk detail, buka dokumen di folder `docs/`.

## Tentang proyek

Serambi adalah platform dakwah anak muda. Masjid, komunitas, media, lembaga, dan individu membuka "ruang" untuk kelas, kajian, karya, program, dan kelompok.

Versi pertama (v1) adalah **Serambi Halaqah**, yaitu mode yaumiyyah. Anggota halaqah mengisi amalan harian sepanjang tahun dengan kalender Hijriah. Host memantau dan mengatur. Target v1: dipakai halaqah Haizum mulai Ramadhan 1448 H (perkiraan 1 Ramadhan jatuh pada Senin, 8 Februari 2027).

Dokumen acuan:

- `docs/spesifikasi-teknis.md`: stack, struktur folder, skema database, aturan akses, logika domain, urutan pengerjaan.
- `docs/desain.md`: token desain, komponen, layar, aturan teks.
- `docs/contoh-amalan.md`: contoh daftar amalan (Harian, Pemanasan Ramadhan, Ramadhan, Tambahan) dan panduan menulis pilihan. Datanya ada di `src/data/contoh-amalan.ts`.
- `docs/referensi/prototype-serambi-halaqah.html`: prototype yang bisa diklik. Ini acuan perilaku dan tampilan, **bukan** acuan kode. Jangan menyalin struktur kodenya.
- `docs/referensi/Serambi Apps.html`: proyek desain Serambi Apps yang diekspor. Pakai untuk mencocokkan sistem dasar, komponen, dan layar.
- `docs/referensi/serambi-desain-png/`: gambar desain yang lebih rinci, termasuk layar Halaqah dan sistem desain.

Kalau dokumen dan prototype berbeda, ikuti dokumen. Kalau dokumen dan permintaan di chat berbeda, ikuti chat lalu usulkan pembaruan dokumen.

## Stack

- Next.js 16 (App Router) dengan TypeScript mode strict
- React Server Components dan Server Actions untuk semua penulisan data
- Tailwind CSS dengan token dari `src/styles/tokens.css`
- Supabase: PostgreSQL, Auth, Row Level Security (region Singapura)
- Drizzle ORM untuk skema dan query, migrasi SQL di `supabase/migrations`
- Service worker PWA ditulis sendiri di `public/sw.js`, tanpa Serwist (tidak cocok dengan `cacheComponents`)
- Ikon: Phosphor (`@phosphor-icons/react`)
- Tes: Vitest untuk `src/lib/domain` dan komponen, cakupan kode lewat `pnpm test:coverage`, Playwright untuk alur UI
- CI: GitHub Actions menjalankan typecheck, lint, tes, cakupan, build, dan Playwright saat pull request atau push ke `master_versi_1.0.0` dan `master`. Cabang `development` tidak menjalankan CI.
- CD: setelah CI lolos, `master_versi_1.0.0` di-deploy sebagai preview Vercel, `master` di-deploy sebagai produksi Vercel. Paket gratis.
- Paket: pnpm

## Perintah

```bash
pnpm install
pnpm dev                 # server lokal
pnpm build               # build produksi
pnpm lint                # ESLint
pnpm typecheck           # tsc --noEmit
pnpm test                # Vitest
pnpm test:coverage       # Vitest dengan laporan cakupan
pnpm test:e2e            # Playwright
pnpm db:generate         # buat migrasi dari skema Drizzle
pnpm db:migrate          # jalankan migrasi ke Supabase lokal
pnpm db:seed             # isi data contoh (Haizum, Ar-Rahmah, Az-Zahra)
```

Sebelum menyatakan tugas selesai, jalankan `pnpm typecheck`, `pnpm lint`, dan `pnpm test`. Semuanya harus lolos. CI di `.github/workflows/ci.yml` menjadi syarat merge ke `master_versi_1.0.0` dan `master`.

OTP WhatsApp tidak dibangun di v1. Nomor WA boleh disimpan tanpa verifikasi.

## Struktur folder (ringkas)

```
src/
  app/                  rute (App Router)
  components/ui/        komponen dasar: Row, Group, Segmented, Sheet, Chip, Button, Switch, Stepper
  components/halaqah/   komponen khusus: KartuAmalan, LangitHeader, StripHari, LingkarHari, FaseBulan, BatangRekap
  lib/domain/           logika murni tanpa I/O: waktu, hijriah, maghrib, nilai, periode, rekap
  lib/db/               skema Drizzle dan query
  lib/supabase/         client server dan browser
  server/actions/       Server Actions, satu file per area
  styles/tokens.css     token desain
  data/                 contoh daftar amalan
supabase/migrations/    migrasi SQL dan kebijakan RLS
tests/e2e/              tes Playwright
```

Struktur lengkap ada di `docs/spesifikasi-teknis.md` bagian 2.

## Aturan kode

1. **Logika domain harus murni.** Semua perhitungan tanggal, nilai, status, dan rekap ada di `src/lib/domain`. Fungsi di sana tidak boleh memanggil database, `Date.now()`, atau `fetch`. Waktu "sekarang" selalu dioper sebagai parameter. Setiap fungsi domain wajib punya tes Vitest.
2. **Jangan hitung tanggal dengan jam lokal perangkat.** Pakai zona `Asia/Jakarta` dan fungsi `hariAmalan()`. Satu hari amalan berganti saat maghrib di lokasi halaqah, bukan tengah malam.
3. **Penulisan data hanya lewat Server Actions** di `src/server/actions`. Validasi input dengan Zod di setiap action. Jangan menulis ke Supabase langsung dari komponen client.
4. **Akses data dijaga di database.** Setiap tabel wajib punya kebijakan RLS. Pemeriksaan di kode hanya tambahan, bukan satu-satunya penjaga.
5. **Isian menyimpan nilai saat itu.** Saat anggota mengisi, simpan juga `nilai`, `status`, dan `plus` hasil hitungan. Raport memakai nilai yang tersimpan, supaya perubahan daftar amalan oleh host tidak mengubah riwayat.
6. **Pilihan dirujuk dengan id, bukan indeks.** Pilihan amalan bisa diurutkan ulang atau dihapus oleh host.
7. TypeScript strict, tanpa `any`. Prettier dengan `semi: false` dan `singleQuote: true`.
8. Nama variabel dan fungsi domain memakai bahasa Indonesia agar sama dengan dokumen (`hariAmalan`, `nilaiIsian`, `daftarAktif`). Istilah teknis umum tetap bahasa Inggris (`props`, `state`, `schema`).
9. Komponen server secara default. Pakai `'use client'` hanya untuk bagian yang butuh interaksi.
10. Jangan menambah dependensi baru tanpa alasan yang ditulis di deskripsi perubahan.

## Aturan produk yang tidak boleh dilanggar

- Tidak ada api streak, papan peringkat, atau perbandingan antaranggota.
- Teman halaqah hanya melihat **berapa orang** yang sudah mengisi hari ini, tidak pernah angka per orang.
- Persentase per anggota hanya terlihat oleh host halaqah itu.
- Udzur bisa dipakai semua anggota, ikhwan maupun akhwat. Keterangannya hanya terlihat oleh pemiliknya. Host hanya melihat hari itu sebagai "tidak dihitung".
- Halaqah bisa untuk ikhwan, akhwat, atau campur.
- Halaqah ikhwan hanya untuk anggota ikhwan. Halaqah akhwat hanya untuk anggota akhwat. Halaqah campur boleh keduanya.
- Jenis akun dipilih setelah isi nama. Boleh diubah, kecuali masih anggota halaqah yang tidak sesuai jenis baru.
- Perubahan daftar amalan berlaku langsung untuk hari ini dan seterusnya. Riwayat tidak berubah karena nilai sudah tersimpan di isian.
- Catatan host hanya terbaca oleh sesama host di halaqah yang sama. Anggota yang dicatat tidak bisa membacanya.
- Lebih dari target dihitung 100% dan diberi catatan plus. Plus tidak menambah persen.
- "Tidak melakukan" yang dipilih anggota tercatat dan berbeda dari "belum diisi".
- Raport hanya membandingkan anggota dengan dirinya sendiri.

## Aturan teks antarmuka

- Semua teks antarmuka berbahasa Indonesia, singkat, dan terdengar seperti manusia, bukan seperti AI atau iklan.
- **Dilarang memakai titik koma dan tanda pisah panjang (em dash)** di teks antarmuka, pesan error, toast, dan notifikasi. Pakai koma, titik, atau kata sambung.
- Huruf besar hanya di awal kalimat dan nama. Jangan Title Case.
- Sapa pengguna dengan "kamu".
- Contoh baik: "Hari sudah berganti saat maghrib", "Permintaan terkirim ke Ust. Hanif".
- Contoh buruk: "Selamat! Anda berhasil menyelesaikan amalan hari ini 🎉".

## Cara kerja dengan agen

- Kerjakan satu milestone per cabang git, sesuai urutan di `docs/spesifikasi-teknis.md` bagian 9.
- Sebelum mengubah skema database, tulis dulu rencana perubahannya, lalu buat migrasi baru. Jangan mengedit migrasi lama yang sudah dijalankan.
- Kalau ragu soal perilaku, buka prototype di `docs/referensi/` dan cocokkan.
- Kalau menemukan aturan yang bertentangan atau belum diputuskan, berhenti dan tanyakan. Daftar yang belum diputuskan ada di `docs/spesifikasi-teknis.md` bagian 10.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
