Client Supabase untuk sesi login. OTP WhatsApp tidak dipasang di v1.

Kalau `NEXT_PUBLIC_SUPABASE_URL` dan kunci publik terisi, masuk dengan email memakai Supabase Auth. Template email Magic link dan Confirm signup harus memuat `{{ .Token }}` supaya pengguna menerima kode 6 angka. Masuk dengan Google memakai penyedia Google di Supabase, dengan URL kembali `/auth/callback`.

Tanpa kunci itu, pengembangan memakai mode lokal. Kode ditulis ke layar, log server, dan berkas `.otp-...` per email. Google lokal masuk sebagai `google@contoh.com`.
