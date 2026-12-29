# Perbaikan QA produksi Serambi Halaqah

Tanggal uji: 29 Desember 2026
Lingkungan: [https://serambi-web.vercel.app/](https://serambi-web.vercel.app/)
Akun uji: `daffamachfud@gmail.com`
Peramban: Google Chrome di laptop

Dokumen ini mencatat temuan uji produksi dan penyesuaian yang perlu dikerjakan. Urutan di bawah mengikuti dampak ke pemakaian Haizum, lalu kerapian produk.

OTP email sebelumnya terkirim 8 digit, sementara aplikasi hanya menerima 6 digit. Pengaturan panjang OTP di Supabase Auth produksi sudah diubah menjadi 6, lalu login email berhasil. Temuan itu sudah selesai dan tidak masuk daftar perbaikan terbuka.

---

## Ringkasan

| No  | Temuan                                                       | Jenis                | Prioritas | Status             |
| --- | ------------------------------------------------------------ | -------------------- | --------- | ------------------ |
| 1   | Data contoh Haizum belum ada di produksi                     | Data dan konfigurasi | Tinggi    | Terbuka            |
| 2   | Pengingat email belum bisa dikirim                           | Konfigurasi produksi | Tinggi    | Terbuka            |
| 3   | Layar Google menampilkan hostname Supabase                   | Konfigurasi login    | Tinggi    | Terbuka            |
| 4   | Jeda kirim ulang OTP 30 detik, Auth menahan sekitar 60 detik | Kode                 | Sedang    | Diperbaiki di kode |
| 5   | Ganti email melewati jeda kirim ulang                        | Kode                 | Sedang    | Diperbaiki di kode |
| 6   | `/pratinjau` terbuka tanpa login                             | Kode                 | Sedang    | Diperbaiki di kode |
| 7   | Pindah hari di strip lambat setelah muat ulang               | Kinerja              | Sedang    | Diperbaiki di kode |
| 8   | `/favicon.ico` 404                                           | Aset                 | Rendah    | Diperbaiki di kode |
| 9   | Alur dua akun belum diuji penuh                              | Uji lanjutan         | Tinggi    | Belum diuji        |

Yang sudah sesuai di produksi dengan satu akun: login OTP 6 digit, lengkapi profil, buat halaqah, isi dan ubah amalan, plus, tidak melakukan, kosongkan, udzur, isi mundur lewat URL hari, hari lama terkunci, raport, rewind kosong, pantau host, rekap WA tanpa nama anggota, tambah amalan, ubah jadwal, ubah sebutan, undangan tamu, matikan tautan, halaqah kosong, host yang tidak ikut mengisi, profil, mode gelap, manifest PWA, isian offline, dan keluar.

---

## 1. Data contoh Haizum belum ada di produksi

**Prioritas:** tinggi

**Yang terlihat**
Pencarian `Haizum` di produksi menampilkan “Tidak ada halaqah”. Database produksi saat uji hanya berisi halaqah yang dibuat akun tes.

**Yang diharapkan**
Spesifikasi v1 menargetkan Haizum mulai Ramadhan 1448 H. Seed lokal berisi Haizum, Ar-Rahmah, dan Az-Zahra. Produksi perlu data yang sama sebelum dipakai halaqah sungguhan.

**Yang perlu disesuaikan**

1. Pastikan migrasi produksi sudah sama dengan repo.
2. Jalankan seed Haizum, Ar-Rahmah, dan Az-Zahra ke Supabase produksi.
3. Jangan menimpa halaqah yang sudah dibuat pengguna.
4. Setelah seed, akun ikhwan harus melihat Haizum di pencarian. Akun akhwat harus melihat Az-Zahra, dan tidak melihat Haizum.

**Catatan uji**
Halaqah yang sudah diikuti memang tidak muncul di pencarian. Itu perilaku yang benar. Hasil kosong saat mencari Haizum terjadi karena datanya belum ada, bukan karena pencarian menyembunyikan halaqah orang lain.

Sumber seed: `supabase/seed.sql`.

---

## 2. Pengingat email belum bisa dikirim

**Prioritas:** tinggi

**Yang terlihat**
Di Profil, saklar Pengingat email tampil. Di bawahnya tertulis “Pengiriman email pengingat belum diatur”.

**Yang diharapkan**
Anggota bisa mengaktifkan pengingat, melihat atau mengirim email uji, dan menerima email sesuai jam halaqah kalau belum mengisi.

**Yang perlu disesuaikan**
Ikuti `docs/pengingat-email.md` di produksi:

1. Pastikan migrasi pengingat sudah diterapkan.
2. Isi environment server Vercel produksi: `RESEND_API_KEY`, `PENGINGAT_EMAIL_DARI`, `CRON_SECRET`, `APP_URL`, `PENGINGAT_EMAIL_AKTIF=1`.
3. Simpan hash `CRON_SECRET` di `pengingat_rahasia`.
4. Verifikasi domain pengirim di Resend sebelum mengirim ke anggota selain pemilik akun Resend.
5. Pasang penjadwal Supabase Cron.
6. Uji dari Profil dengan **Kirim email uji ke saya**.

Jangan menaruh nilai rahasia di git atau di dokumen ini.

---

## 3. Layar Google menampilkan hostname Supabase

**Prioritas:** tinggi

**Yang terlihat**
Setelah **Lanjut dengan Google**, layar Google menulis “Lanjutkan ke `fprbolotvfmtrcjvotxl.supabase.co`”.

**Yang diharapkan**
Pengguna melihat nama Serambi, atau domain aplikasi, saat masuk dengan Google.

**Yang perlu disesuaikan**

1. Di Google Cloud, lengkapi layar persetujuan OAuth: nama aplikasi Serambi, logo, dan domain resmi.
2. Di Supabase Auth produksi, pakai custom domain Auth kalau sudah tersedia, supaya redirect tidak menampilkan hostname proyek.
3. Pastikan redirect Google dan Supabase tetap mengarah ke `https://serambi-web.vercel.app/auth/callback`.
4. Uji ulang sampai layar Google tidak menampilkan hostname `supabase.co`.

Login Google penuh belum selesai di uji ini. Setelah merek layar beres, uji masuk Google sampai masuk aplikasi.

---

## 4. Jeda kirim ulang OTP tidak sama dengan Auth

**Prioritas:** sedang

**Yang terlihat**
Layar kode menulis “Kirim ulang dalam 30 detik”. Kalau kode diminta lagi terlalu cepat, Supabase Auth menolak sekitar 60 detik dan layar menampilkan “Kode belum terkirim. Coba lagi sebentar lagi.”

**Yang diharapkan**
Tombol kirim ulang baru aktif setelah Auth mengizinkan kiriman berikutnya. Pengguna tidak menekan tombol yang pasti gagal.

**Yang perlu disesuaikan**

1. Ubah `JEDA_KIRIM_ULANG` di `src/app/masuk/MasukLayar.tsx` dari 30 menjadi 60.
2. Kalau Auth tetap mengembalikan batas kirim, tampilkan sisa waktu yang selaras, bukan pesan gagal umum.
3. Uji: kirim kode, tunggu jeda layar, kirim ulang, kode baru masuk, kode lama tidak dipakai.

---

## 5. Ganti email melewati jeda kirim ulang

**Prioritas:** sedang

**Yang terlihat**
Di layar kode, **Ganti email** kembali ke isian email. Dari situ kode bisa diminta lagi sebelum jeda kirim ulang selesai.

**Yang diharapkan**
Batas kirim berlaku untuk email yang sama, baik lewat kirim ulang maupun lewat ganti email lalu kirim lagi.

**Yang perlu disesuaikan**

1. Simpan waktu kirim terakhir per email.
2. Saat pengguna kembali ke email yang sama dan menekan kirim, terapkan jeda yang sama dengan kirim ulang.
3. Kalau email diganti ke alamat lain, kiriman baru boleh langsung, selama Auth mengizinkan.
4. Uji kedua jalur: kirim ulang, dan ganti email lalu kirim ke alamat yang sama.

---

## 6. `/pratinjau` terbuka tanpa login

**Prioritas:** sedang

**Yang terlihat**
`https://serambi-web.vercel.app/pratinjau` merespons 200 tanpa masuk. `src/proxy.ts` memasukkan `/pratinjau` ke rute bebas.

**Yang diharapkan**
Halaman pratinjau komponen untuk pengembangan. README menyebutnya untuk pengembangan lokal. Produksi tidak perlu membuka halaman itu ke publik.

**Yang perlu disesuaikan**

1. Di produksi, alihkan `/pratinjau` ke `/masuk`, atau kembalikan 404.
2. Biarkan `/pratinjau` tetap bisa dibuka di pengembangan lokal.
3. Sesuaikan tes `tests/e2e/fondasi.spec.ts` supaya pratinjau tetap diuji di lokal.
4. Uji produksi: buka `/pratinjau` tanpa sesi, halaman komponen tidak tampil.

---

## 7. Pindah hari di strip lambat setelah muat ulang

**Prioritas:** sedang

**Yang terlihat**
Strip 7 hari punya tautan yang benar. Setelah muat ulang Hari ini, ketukan hari kemarin baru berpindah sekitar 2,5 sampai 3,5 detik. Setelah pindah, isian kemarin bisa diisi dan tersimpan. Hari yang lebih lama dari batas mundur terkunci.

**Yang diharapkan**
Ketukan hari terasa langsung, seperti pindah menu bawah.

**Yang perlu disesuaikan**

1. Ukur waktu dari ketukan strip sampai tanggal di header berganti, setelah muat ulang dan setelah pindah biasa.
2. Cek navigasi Next.js untuk perubahan query `hari` di `/hari-ini`.
3. Pastikan service worker tidak menahan perpindahan hari. Service worker hanya boleh memakai simpanan kalau jaringan gagal atau lebih dari 6 detik.
4. Target: pindah hari selesai di bawah 1 detik pada koneksi biasa.
5. Uji ulang 5 kali setelah muat ulang.

Ini penurunan kecepatan, bukan kegagalan simpan isian.

---

## 8. `/favicon.ico` 404

**Prioritas:** rendah

**Yang terlihat**
`https://serambi-web.vercel.app/favicon.ico` merespons 404. Ikon aplikasi `/icon.png` dan ikon PWA `/icons/ikon-192.png` merespons 200. Konsol peramban mencatat gagal muat sumber daya.

**Yang diharapkan**
Permintaan favicon browser mendapat ikon Serambi.

**Yang perlu disesuaikan**

1. Tambahkan `src/app/favicon.ico`, atau berkas ikon yang dilayani Next.js sebagai favicon.
2. Uji: buka aplikasi, `/favicon.ico` tidak 404, konsol tidak mencatat kegagalan itu.

---

## 9. Uji lanjutan yang belum tertutup

**Prioritas:** tinggi untuk kesiapan Haizum

Uji produksi memakai satu akun Gmail. Alur berikut perlu akun kedua.

1. Anggota mencari halaqah tertutup, mengirim permintaan, lalu host menerima atau menolak.
2. Anggota masuk lewat tautan undangan setelah login.
3. Anggota biasa hanya melihat berapa orang yang sudah mengisi, tanpa angka per orang.
4. Host melihat persen anggota. Keterangan udzur hanya terlihat oleh pemiliknya.
5. Catatan host tidak bisa dibaca anggota yang dicatat.
6. Akun ikhwan tidak melihat halaqah akhwat, dan sebaliknya.
7. Login Google sampai masuk aplikasi, termasuk akun yang sudah punya profil.

Lakukan uji ini setelah data Haizum ada di produksi, supaya pencarian dan filter jenis ikut tercek.

---

## Data uji yang tertinggal

Akun `daffamachfud@gmail.com` masih memegang halaqah uji:

- `QA 2b9f62`
- `QA kosong 91d8`

Hapus atau arsipkan setelah tidak dipakai lagi, supaya tidak tercampur dengan halaqah sungguhan.

---

## Urutan pengerjaan yang disarankan

1. Seed data Haizum di produksi.
2. Aktifkan pengingat email produksi.
3. Rapikan merek layar login Google.
4. Samakan jeda OTP, termasuk ganti email.
5. Tutup `/pratinjau` di produksi.
6. Tambahkan favicon.
7. Percepat pindah hari di strip.
8. Ulangi uji dengan akun kedua.

Setiap perbaikan kode mengikuti aturan repo: typecheck, lint, dan tes harus lolos sebelum dianggap selesai.
