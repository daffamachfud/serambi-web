# Spesifikasi teknis Serambi Halaqah v1

Versi dokumen: 1.0, 23 Desember 2026
Target: siap dipakai Haizum sebelum 1 Ramadhan 1448 H (perkiraan Senin, 8 Februari 2027)

Dokumen ini acuan kode. Acuan tampilan ada di `desain.md`. Acuan perilaku yang bisa diklik ada di `referensi/prototype-serambi-halaqah.html`.

---

## 1. Stack dan alasannya

| Bagian | Pilihan | Alasan |
|---|---|---|
| Framework | Next.js 16, App Router, TypeScript strict | Satu proyek untuk tampilan dan server. Server Actions cukup untuk semua penulisan data. |
| Styling | Tailwind CSS + `src/styles/tokens.css` | Token desain Serambi dipasang sekali sebagai CSS variable, Tailwind memetakannya. |
| Database | Supabase PostgreSQL, region Singapura | Postgres penuh, login, dan Row Level Security dalam satu layanan. |
| ORM | Drizzle | Tipe aman, migrasi berupa SQL biasa. |
| Login | Supabase Auth: masuk dengan email, lalu Google | Gratis. OTP WhatsApp tidak masuk v1 karena belum ada dana implementasinya. |
| PWA | Manifest bawaan Next.js + service worker sendiri (`public/sw.js`) | Bisa dipasang di layar utama dan tetap terbuka saat sinyal lemah. |
| Ikon | Phosphor | Sama dengan desain. |
| Waktu salat | `adhan` (adhan-js) | Hitung maghrib per lokasi halaqah. |
| Validasi | Zod | Setiap Server Action memvalidasi input. |
| Tes | Vitest, Playwright | Logika domain wajib dites. Alur utama dites end to end. |
| Pemantauan | Sentry | Menangkap error di produksi. |
| Hosting | Vercel paket gratis, domain sendiri menyusul | Online sejak pekan pertama. Produksi mengikuti cabang `master`. |

Paket gratis Supabase menjeda proyek yang tidak aktif selama sepekan dan membatasi database 500 MB. Selama dipakai setiap hari, aman. Naik ke paket Pro kalau butuh backup harian.

---

## 2. Struktur folder

```
serambi/
├── AGENTS.md
├── README.md
├── docs/
│   ├── spesifikasi-teknis.md
│   ├── desain.md
│   ├── contoh-amalan.md
│   └── referensi/
│       ├── prototype-serambi-halaqah.html
│       ├── Serambi Apps.html
│       └── serambi-desain-png/
├── public/
│   ├── icons/                     ikon PWA 192, 512, maskable
│   └── fonts/                     Hanken Grotesk (opsional, kalau tidak pakai next/font)
├── src/
│   ├── app/
│   │   ├── layout.tsx             font, tema, provider
│   │   ├── globals.css
│   │   ├── manifest.ts            web app manifest
│   │   ├── offline/page.tsx       halaman saat offline
│   │   ├── masuk/page.tsx         masuk dengan email, lalu Google
│   │   ├── u/[token]/page.tsx     buka undangan dari tautan WA
│   │   └── (app)/                 semua layar setelah login, punya tab bar
│   │       ├── layout.tsx         tab bar dinamis
│   │       ├── hari-ini/page.tsx
│   │       ├── raport/page.tsx
│   │       ├── raport/rewind/[bulan]/page.tsx
│   │       ├── pantau/page.tsx
│   │       ├── pantau/[id]/page.tsx          rekap halaqah (khusus host)
│   │       ├── pantau/[id]/[orang]/page.tsx  rincian anggota dan catatan host
│   │       ├── halaqah/page.tsx               daftar halaqah saya
│   │       ├── halaqah/cari/page.tsx
│   │       ├── halaqah/baru/page.tsx
│   │       ├── halaqah/[id]/page.tsx          profil halaqah
│   │       ├── halaqah/[id]/kelola/page.tsx   rekap, anggota, amalan, kalender (khusus host)
│   │       └── profil/page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── NavBar.tsx
│   │   │   ├── TabBar.tsx
│   │   │   ├── Group.tsx          kotak berisi baris (grouped list)
│   │   │   ├── Row.tsx
│   │   │   ├── Segmented.tsx
│   │   │   ├── Sheet.tsx          lembar dari bawah
│   │   │   ├── AlertDialog.tsx
│   │   │   ├── Chip.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Switch.tsx
│   │   │   ├── Stepper.tsx
│   │   │   ├── Toast.tsx
│   │   │   ├── Avatar.tsx
│   │   │   └── EmptyState.tsx
│   │   └── halaqah/
│   │       ├── LangitHeader.tsx   langit, busur, bulan, tanggal
│   │       ├── BusurKelengkapan.tsx
│   │       ├── FaseBulan.tsx
│   │       ├── LingkarHari.tsx
│   │       ├── StripHari.tsx
│   │       ├── KartuAmalan.tsx    satu, grup, jumlah
│   │       ├── PilihanLain.tsx
│   │       ├── KalenderBulan.tsx
│   │       ├── BatangRekap.tsx
│   │       ├── RakRewind.tsx
│   │       ├── RewindStory.tsx
│   │       ├── EditorAmalan.tsx
│   │       └── EditorPilihan.tsx
│   ├── lib/
│   │   ├── domain/                logika murni, wajib dites
│   │   │   ├── waktu.ts           hariAmalan, tambahHari, awalPekan
│   │   │   ├── maghrib.ts         waktuMaghrib(lokasi, tanggal)
│   │   │   ├── hijriah.ts         hijriah(hari, halaqah), namaBulan
│   │   │   ├── daftar.ts          daftarAktif, amalanHarian
│   │   │   ├── nilai.ts           nilaiIsian, statusIsian, plusIsian, teksIsian
│   │   │   ├── periode.ts         kunciPekan, kunciBulan, hariDalamBulan
│   │   │   ├── rekap.ts           skorHari, rataRata, rekapAmalan, perluDisapa
│   │   │   ├── types.ts           tipe Amalan, Pilihan, Bagian, KodeIsian
│   │   │   └── __tests__/
│   │   ├── db/
│   │   │   ├── schema.ts          skema Drizzle
│   │   │   ├── client.ts
│   │   │   └── queries/           halaqah.ts, isian.ts, rekap.ts
│   │   ├── supabase/
│   │   │   ├── server.ts
│   │   │   ├── browser.ts
│   │   │   └── middleware.ts
│   │   └── utils/
│   ├── server/
│   │   └── actions/
│   │       ├── isian.ts
│   │       ├── halaqah.ts
│   │       ├── keanggotaan.ts
│   │       ├── amalan.ts
│   │       └── catatan.ts
│   ├── data/
│   │   └── contoh-amalan.ts       contoh Serambi dari data Haizum
│   ├── styles/
│   │   └── tokens.css
│   └── middleware.ts              refresh sesi Supabase, proteksi rute
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   └── seed.ts
├── tests/
│   └── e2e/
├── drizzle.config.ts
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
└── playwright.config.ts
```

Aturan penempatan:

- Komponen yang dipakai lebih dari satu layar masuk `components/`. Komponen yang hanya dipakai satu rute boleh tinggal di folder rute itu.
- Query baca dipanggil dari Server Component lewat `lib/db/queries`. Penulisan selalu lewat `server/actions`.
- Tidak ada logika tanggal atau nilai di komponen. Komponen memanggil fungsi dari `lib/domain`.

---

## 3. Konsep dan istilah

| Istilah | Arti |
|---|---|
| Ruang | Wadah di Serambi milik masjid, komunitas, media, lembaga, atau individu. Di v1 setiap halaqah punya ruang sendiri. Tidak ada ruang induk. |
| Halaqah | Kelompok yaumiyyah di dalam ruang. |
| Untuk | Penetapan halaqah: `ikhwan`, `akhwat`, atau `campur`. Dipilih host saat membuka halaqah, dan boleh diubah kemudian. Menentukan daftar contoh Serambi dan siapa yang boleh masuk. |
| Anggota | Orang yang mengisi amalan di halaqah. Halaqah ikhwan hanya menerima anggota ikhwan. Halaqah akhwat hanya menerima anggota akhwat. Halaqah campur menerima keduanya. |
| Host | Orang yang mengatur halaqah: melihat rekap, menerima anggota, menyusun amalan, mengatur kalender. Satu halaqah boleh punya beberapa host dengan akses sama. |
| Sebutan | Nama peran host yang dilihat anggota: Murabbi (Murabbiyah untuk halaqah akhwat), PJ, Koordinator, Pendamping, Host. Berlaku per orang per halaqah. |
| Ikut mengisi | Pengaturan host. PJ ikut mengisi dan isiannya masuk rekap seperti anggota. Murabbi biasanya tidak. |
| Hari amalan | Tanggal yang dipakai menyimpan isian. Berganti saat maghrib di lokasi halaqah. |
| Daftar amalan | Kumpulan amalan milik satu halaqah. Ada satu daftar harian (default) dan boleh ada daftar musiman per bulan Hijriah, misalnya Pemanasan Ramadhan untuk Syakban. |
| Isian | Catatan satu anggota untuk satu amalan di satu hari amalan. |
| Udzur | Tanda pribadi setiap anggota, ikhwan maupun akhwat, misalnya saat sakit, safar, atau berhalangan. Amalan yang gugur saat udzur tidak dihitung hari itu. |

**Untuk halaqah.**

- Host memilih `untuk` saat membuka halaqah: ikhwan, akhwat, atau campur.
- Host boleh mengubah `untuk` kemudian. Daftar amalan yang sudah ada tidak ikut berubah otomatis.
- Mengubah `untuk` ditolak selama masih ada anggota aktif yang tidak sesuai jenis baru. Halaqah campur menerima semua anggota aktif.
- Anggota tidak melihat `untuk` di profil halaqah, cari, atau undangan. Host melihat dan mengubahnya di pengaturan halaqah.
- Saat pertama kali masuk, setelah mengisi nama, pengguna memilih Ikhwan atau Akhwat. Pilihan itu disimpan di profil.
- Jenis boleh diubah di profil, kecuali pengguna masih anggota halaqah yang tidak sesuai jenis baru. Dalam keadaan itu, ubah jenis ditolak sampai ia keluar dari halaqah tersebut. Halaqah campur tidak menghalangi perubahan jenis.

**Peran di halaqah tidak dipilih saat daftar akun.** Menu muncul dari apa yang dikerjakan seseorang:

- Mengisi di minimal satu halaqah: tab Hari ini, Raport, (Pantau kalau host), Halaqah.
- Host yang tidak mengisi di mana pun: tab Pantau, Halaqah.
- Tidak punya halaqah: tab Hari ini dengan keadaan kosong dan ajakan cari halaqah atau buka tautan.

---

## 4. Skema database

Semua tabel di schema `public`. Kolom waktu pakai `timestamptz`. Kolom tanggal hari amalan pakai `date` dan selalu berarti tanggal Masehi siang hari amalan (lihat bagian 5.1).

### 4.1 Tabel

**profiles**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | sama dengan `auth.users.id` |
| nama | text | wajib |
| jenis | text | `ikhwan` atau `akhwat`. Dipilih setelah isi nama. Boleh diubah sendiri, kecuali masih anggota halaqah yang tidak sesuai jenis baru |
| no_wa | text null | belum diverifikasi di v1 |
| dibuat_pada | timestamptz | default now() |

**ruang**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| jenis | text | `komunitas`, `masjid`, `media`, `lembaga`, `personal` |
| nama | text | |
| slug | text unik | |
| lokasi | text | contoh "Antapani, Bandung" |
| deskripsi | text | |
| tampil | text | `publik`, `tertutup`, `tersembunyi` |
| palet | text | kunci palet warna, lihat `desain.md` |
| dibuat_oleh | uuid FK profiles | |
| dibuat_pada | timestamptz | |

**halaqah**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| ruang_id | uuid FK ruang | v1: satu ruang satu halaqah |
| untuk | text | `ikhwan`, `akhwat`, atau `campur`. Dipilih saat `buatHalaqah`, boleh diubah lewat `aturHalaqah`. Mengunci keanggotaan, kecuali `campur`. |
| jadwal | text | contoh "Rabu, 19.30" |
| tempat | text | |
| acuan_kalender | text | `ummul_qura`, `pemerintah_ri`, `muhammadiyah` |
| geser_bulan | jsonb | selisih awal bulan dari acuan, per bulan Hijriah. Contoh `{"1448-09": 1}` berarti 1 Ramadhan 1448 jatuh satu hari setelah acuan. Bulan yang tidak ada mengikuti acuan. Selisih -2 sampai 2, layar menawarkan -1 sampai 1 |
| lat, lng | numeric | lokasi untuk menghitung maghrib |
| zona_waktu | text | default `Asia/Jakarta` |
| boleh_mundur | smallint | 0 sampai 3 hari, default 2 |
| pengingat | time | default 21:00 |
| dibuat_pada | timestamptz | |

**keanggotaan**

| Kolom | Tipe | Catatan |
|---|---|---|
| halaqah_id | uuid FK | PK gabungan |
| profile_id | uuid FK | PK gabungan |
| peran | text | `anggota`, `host` |
| ikut_mengisi | boolean | selalu true untuk anggota. Host bebas memilih. |
| sebutan | text null | khusus host. Null berarti "Host". |
| status | text | `aktif`, `keluar` |
| bergabung_pada | timestamptz | |

Pola peran:

- Anggota biasa: `peran = anggota`, `ikut_mengisi = true`.
- PJ: `peran = host`, `sebutan = PJ`, `ikut_mengisi = true`.
- Murabbi: `peran = host`, `sebutan = Murabbi`, `ikut_mengisi = false` (bisa dinyalakan).

Yang dihitung di rekap adalah semua keanggotaan aktif dengan `ikut_mengisi = true`.

**permintaan_gabung**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| halaqah_id | uuid FK | |
| profile_id | uuid FK | |
| pesan | text | kenalan singkat |
| status | text | `menunggu`, `diterima`, `ditolak`, `dibatalkan` |
| diputus_oleh | uuid null | |
| dibuat_pada, diputus_pada | timestamptz | |

**undangan**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| halaqah_id | uuid FK | |
| token | text unik | acak, minimal 16 karakter, dipakai di `/u/[token]` |
| peran | text | `anggota` atau `host` |
| sebutan | text null | untuk undangan host |
| aktif | boolean | host bisa mematikan tautan |
| dibuat_oleh | uuid | |
| dibuat_pada | timestamptz | |

Siapa pun yang membuka tautan undangan anggota yang aktif lalu login langsung menjadi anggota, tanpa persetujuan, selama lolos kunci `untuk` halaqah itu.

**daftar_amalan**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| halaqah_id | uuid FK | |
| nama | text | contoh "Harian", "Pemanasan Ramadhan" |
| bulan_hijriah | smallint null | null untuk daftar harian. 1 sampai 12 untuk musiman. Unik per halaqah di antara daftar yang masih dipakai. |
| urutan | smallint | |
| mulai | date null | hari amalan pertama daftar ini dipakai. null berarti sejak awal |
| selesai | date null | hari amalan pertama daftar ini tidak dipakai lagi. null berarti masih dipakai. Daftar harian selalu null |

Setiap halaqah wajib punya tepat satu daftar dengan `bulan_hijriah` null.

Masa berlaku (`mulai` dan `selesai`, juga ada di `amalan`) menjaga riwayat. Perubahan host berlaku mulai hari amalan saat itu, dan hari yang sudah lewat tetap memakai daftar serta amalan yang berlaku waktu itu. Menghapus berarti mengisi `selesai`. Hak DELETE pada kedua tabel dicabut dari pengguna login, karena menghapus baris ikut menghapus isian anggota.

**amalan**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| daftar_id | uuid FK | |
| urutan | smallint | |
| nama | text | |
| jenis | text | `satu`, `grup`, `jumlah`, `pekanan`, `bulanan` |
| tanda | text null | label target, contoh "4 rakaat", "Di masjid" |
| keterangan | text | petunjuk untuk anggota |
| gugur_saat_udzur | boolean | |
| target_sepekan | smallint null | khusus `satu`. Kalau diisi, tidak masuk nilai harian. |
| target | numeric null | untuk `jumlah`, `pekanan`, `bulanan` |
| satuan | text null | contoh "lembar", "rakaat", "hari" |
| pilihan | jsonb | daftar `Pilihan`, khusus `satu` |
| bagian | jsonb | daftar `Bagian`, khusus `grup` |
| aktif | boolean | `true` selama amalan masih dipakai. Jadi `false` bersamaan dengan terisinya `selesai` |
| mulai, selesai | date null | masa berlaku, sama seperti di `daftar_amalan`. Amalan yang dihapus host mendapat `selesai` |

Mengubah `jenis` mengakhiri baris lama dan membuat baris baru di urutan yang sama, karena bentuk isiannya berbeda. Perubahan lain langsung di baris yang sama, jadi target dan aturan udzur yang baru juga terbaca saat membuka hari lama. Nilai isian yang sudah tersimpan tetap.

Bentuk JSON (lihat juga `lib/domain/types.ts`):

```ts
type NilaiPilihan = number | 'plus'   // 0.25, 0.33, 0.5, 0.75, 1, atau 'plus'

type Pilihan = {
  id: string            // stabil, jangan pakai indeks
  nama: string          // contoh "2 rakaat", "Sesudah syuruq"
  nilai: NilaiPilihan
}

type Bagian = {
  id: string            // contoh "subuh", "qobliyah-dzuhur"
  nama: string
  bobot: number         // contoh jumlah rakaat, default 1
  pilihan: Pilihan[]
}

type AmalanContoh = {
  nama: string
  jenis: 'satu' | 'grup' | 'jumlah' | 'pekanan' | 'bulanan'
  tanda?: string
  keterangan?: string
  gugurSaatUdzur: boolean
  targetSepekan?: number
  target?: number
  satuan?: string | null
  pilihan?: Pilihan[]
  bagian?: Bagian[]
}

type DaftarContoh = {
  nama: string
  bulanHijriah: number | null
  amalan: AmalanContoh[]
}
```

Contoh lengkap dari data Haizum ada di `src/data/contoh-amalan.ts`: `contohIkhwan`, `contohAkhwat`, `contohCampur`, dan `pustakaTambahan`. Penjelasan untuk manusia ada di `docs/contoh-amalan.md`. Pakai file itu untuk seed, untuk pilihan "Pakai contoh Serambi", dan untuk lembar Contoh amalan. Id pilihan di file itu unik di dalam satu amalan atau satu bagian, cukup untuk v1.

**isian**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| halaqah_id | uuid FK | |
| profile_id | uuid FK | |
| amalan_id | uuid FK | |
| hari | date | hari amalan |
| kode | jsonb | isian mentah, lihat bagian 5.4 |
| nilai | numeric(4,3) | 0 sampai 1, dihitung saat menyimpan |
| status | text | `penuh`, `sebagian`, `tidak` |
| plus | boolean | |
| jumlah | numeric null | angka nyata: lembar untuk `jumlah`, total bobot untuk `grup` |
| diubah_pada | timestamptz | |

Unik: `(profile_id, amalan_id, hari)`. "Kosongkan" berarti menghapus baris, bukan menyimpan null.

**isian_periode** (untuk `pekanan` dan `bulanan`)

| Kolom | Tipe | Catatan |
|---|---|---|
| profile_id, amalan_id | uuid FK | |
| kunci | text | `2026-12-21` (Senin awal pekan) atau `1448-07` (bulan Hijriah) |
| angka | numeric | |
| diubah_pada | timestamptz | |

Unik: `(profile_id, amalan_id, kunci)`.

**udzur**

| Kolom | Tipe | Catatan |
|---|---|---|
| profile_id | uuid FK | PK gabungan |
| hari | date | PK gabungan |

Udzur bersifat pribadi dan berlaku di semua halaqah orang itu. Tidak ada kolom alasan.

**catatan_host**

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid PK | |
| halaqah_id | uuid FK | |
| tentang | uuid FK profiles | anggota yang dicatat |
| penulis | uuid FK profiles | |
| isi | text | |
| dibuat_pada | timestamptz | |

### 4.2 Fungsi bantu di database

Buat fungsi SQL `security definer` dengan `search_path` terkunci:

- `is_host(halaqah_id)`: true kalau `auth.uid()` adalah host aktif di halaqah itu.
- `is_anggota(halaqah_id)`: true kalau `auth.uid()` punya keanggotaan aktif di halaqah itu (anggota atau host).
- `jumlah_sudah_isi(halaqah_id, hari)`: mengembalikan satu angka. Boleh dipanggil semua anggota halaqah. Tidak membocorkan siapa.
- `rekap_halaqah(halaqah_id, dari, sampai)`: khusus host, selain host mendapat null. Mengembalikan data halaqah, daftar amalan, dan per orang per hari: `terisi`, `tidakDihitung`, serta jumlah nilai per daftar. Persentase dihitung di `lib/domain/rekap.ts` karena pembaginya bergantung daftar aktif menurut kalender Hijriah. Hari udzur muncul sebagai `tidakDihitung = true` tanpa nilai dan tanpa kata udzur.
- `rekap_anggota(halaqah_id, profile_id, dari, sampai)`: khusus host. Isian per amalan (tanpa hari udzur) dan catatan host. Catatan bernilai null kalau host membuka dirinya sendiri.
- `tambah_catatan(halaqah_id, tentang, isi)`: `security invoker`, khusus host, 1 sampai 1000 karakter, untuk orang lain yang masih aktif di halaqah.

Kelola amalan memakai fungsi `security invoker` yang khusus host: `kelola_amalan`, `simpan_amalan`, `hapus_amalan`, `urutkan_amalan`, `buat_daftar_musiman` (menyalin daftar harian), dan `hapus_daftar_musiman`.

Pengaturan memakai `pengaturan_halaqah`, `atur_halaqah`, dan `atur_peran_saya`, juga `security invoker` dan khusus host.

### 4.3 Aturan akses (RLS)

Nyalakan RLS di semua tabel. Ringkasan:

| Tabel | Baca | Tulis |
|---|---|---|
| profiles | diri sendiri, dan nama orang yang satu halaqah | diri sendiri. Mengubah `jenis` ditolak kalau masih anggota halaqah yang tidak sesuai |
| ruang, halaqah | `publik` dan `tertutup`: semua pengguna login. `tersembunyi`: hanya anggota | host halaqah itu |
| keanggotaan | anggota halaqah yang sama | host. Pengguna boleh mengubah baris miliknya sendiri hanya untuk keluar, dan host boleh mengubah `ikut_mengisi` dan `sebutan` miliknya |
| permintaan_gabung | pemohon dan host | pemohon membuat dan membatalkan. Host menerima atau menolak |
| undangan | host | host |
| daftar_amalan, amalan | anggota halaqah | host, tanpa hak DELETE |
| isian, isian_periode | pemilik. Host lewat fungsi `rekap_halaqah`, tidak lewat select langsung | pemilik, dengan syarat `hari >= hari_ini - boleh_mundur` |
| udzur | pemilik saja | pemilik saja |
| catatan_host | host halaqah itu, **kecuali** baris yang `tentang = auth.uid()` | host halaqah itu |

Contoh kebijakan isian (satu statement per kebijakan):

```sql
create policy "isian milik sendiri" on isian
  for all using (profile_id = auth.uid())
  with check (profile_id = auth.uid() and is_anggota(halaqah_id))
```

```sql
create policy "catatan sesama host" on catatan_host
  for select using (is_host(halaqah_id) and tentang <> auth.uid())
```

Batas isi mundur diperiksa di Server Action dan ditegaskan di database dengan trigger, karena perhitungan hari amalan butuh lokasi halaqah.

---

## 5. Logika domain

Semua fungsi di bagian ini tinggal di `src/lib/domain`, murni, dan punya tes.

### 5.1 Hari amalan dan maghrib

Satu hari amalan berganti saat maghrib di lokasi halaqah.

```ts
// waktu.ts
export function hariAmalan(sekarang: Date, halaqah: LokasiHalaqah): string {
  const tanggalLokal = tanggalDiZona(sekarang, halaqah.zonaWaktu)   // 'YYYY-MM-DD'
  const maghrib = waktuMaghrib(halaqah, tanggalLokal)
  return sekarang >= maghrib ? tambahHari(tanggalLokal, 1) : tanggalLokal
}
```

- Kunci hari disimpan sebagai tanggal Masehi siang harinya. Setelah maghrib Rabu 23 Desember, hari amalannya 24 Desember.
- Contoh Ramadhan: tarawih yang diisi Kamis malam masuk ke hari amalan Jumat. Ifthor terjadi tepat saat maghrib, jadi biasanya diisi setelah hari berganti. Karena itu Ifthor diletakkan paling akhir di daftar Ramadhan, dan anggota mengisinya lewat tombol "Lengkapi [hari sebelumnya]".
- Setelah maghrib, Hari ini menampilkan banner "Hari sudah berganti saat maghrib" dengan tombol "Lengkapi [hari sebelumnya]".
- `waktuMaghrib` memakai adhan-js dengan metode Kemenag atau setara. Lokasi diambil dari `halaqah.lat` dan `halaqah.lng`.

### 5.2 Tanggal Hijriah

```ts
// hijriah.ts
const FMT = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric',
})

type GeserBulan = Readonly<Record<string, number>>   // { '1448-09': 1 }

export function hijriah(hari: string, halaqah: { geserBulan: GeserBulan }) {
  // Cari bulan terakhir yang awalnya (acuan + geser bulan itu) sudah lewat,
  // lalu tanggal = selisih hari dari awal bulan + 1. Kode lengkap di hijriah.ts.
}
```

- Label Hijriah dihitung saat ditampilkan, tidak disimpan. Kalau host mengubah `geser_bulan`, isian lama tidak perlu diubah.
- Geser hanya menggerakkan awal bulan yang diatur, jadi panjang bulan itu dan bulan sebelumnya ikut berubah. Layar pengaturan memberi tahu kalau panjangnya bukan 29 atau 30 hari.
- Nilai acuan untuk tes (geser 0): 23 Des 2026 = 14 Rajab 1448, 8 Feb 2027 = 1 Ramadhan 1448, 19 Feb 2027 = 12 Ramadhan 1448, 9 Mar 2027 = 1 Syawal 1448. Dengan `{"1448-09": 1}`, 1 Ramadhan jatuh pada 9 Feb 2027 dan 1 Syawal tetap 9 Mar 2027.
- `acuan_kalender` di v1 hanya label. Semua acuan memakai Ummul Qura, selisihnya diatur lewat `geser_bulan`.
- Nama bulan: Muharram, Safar, Rabiul Awal, Rabiul Akhir, Jumadil Awal, Jumadil Akhir, Rajab, Syakban, Ramadhan, Syawal, Zulkaidah, Zulhijah.

### 5.3 Daftar aktif

```ts
export function daftarAktif(daftar: DaftarAmalan[], bulanHijriah: number) {
  return daftar.find(d => d.bulanHijriah === bulanHijriah)
    ?? daftar.find(d => d.bulanHijriah === null)!
}
```

Amalan harian = amalan aktif berjenis `satu`, `grup`, `jumlah` di daftar aktif. Yang dihitung ke nilai harian = amalan harian tanpa `targetSepekan`, dan tanpa yang gugur kalau hari itu udzur.

### 5.4 Kode isian

| Jenis | Kode | Arti |
|---|---|---|
| satu | `"ok"` | Sudah, target terpenuhi |
| satu | `"x"` | Tidak melakukan |
| satu | `{ p: "<id pilihan>" }` | Memilih pilihan buatan host |
| jumlah | angka >= 0 | 0 berarti tidak melakukan |
| grup | `{ "<id bagian>": "ok" \| "x" \| { p: "<id pilihan>" } }` | Bagian yang belum diisi tidak ada di objek |
| (tidak ada baris) | | Belum diisi |

### 5.5 Nilai, status, plus

```ts
// nilai.ts
export function nilaiSatu(pilihan: Pilihan[], kode: KodeSatu): number {
  if (kode === 'ok') return 1
  if (kode === 'x') return 0
  const p = pilihan.find(x => x.id === kode.p)
  if (!p) return 0
  return p.nilai === 'plus' ? 1 : p.nilai
}

export function nilaiIsian(a: Amalan, kode: KodeIsian): number {
  if (a.jenis === 'satu') return nilaiSatu(a.pilihan, kode as KodeSatu)
  if (a.jenis === 'jumlah') return Math.min(1, (kode as number) / a.target!)
  // grup: rata-rata berbobot
  const total = a.bagian.reduce((s, b) => s + b.bobot, 0)
  const isi = kode as KodeGrup
  return a.bagian.reduce((s, b) => s + b.bobot * (isi[b.id] ? nilaiSatu(b.pilihan, isi[b.id]) : 0), 0) / total
}

export const statusIsian = (nilai: number) =>
  nilai >= 1 ? 'penuh' : nilai <= 0 ? 'tidak' : 'sebagian'
```

- **Plus**: `satu` memilih pilihan bernilai `plus`, `jumlah` melebihi target, atau `grup` dengan minimal satu bagian memilih pilihan `plus`. Plus tidak mengubah nilai.
- **Pilihan bernilai 1** (contoh tarawih "Di rumah") dihitung penuh tanpa plus.
- **Jumlah untuk grup** disimpan sebagai total bobot yang tercapai, contoh rawatib 8 dari 12 rakaat.

Teks status di kartu:

| Keadaan | Teks |
|---|---|
| satu, belum diisi | keterangan amalan, atau "Target 4 rakaat" kalau ada tanda |
| satu, ok | "Sudah, 4 rakaat" atau "Sudah" |
| satu, x | "Tidak melakukan" |
| satu, pilihan | nama pilihan, contoh "Sesudah syuruq" |
| jumlah | "3 dari 5 lembar", "Sudah, 5 lembar", "7 lembar, lebih 2 dari target", "Tidak melakukan" |
| grup bobot sama | "3 dari 5 di masjid" (pakai tanda) |
| grup bobot beda | "8 dari 12 rakaat" (pakai satuan) |

### 5.6 Skor hari dan rata-rata

```ts
export function skorHari(items: { amalan: Amalan, isian?: Isian }[]): number | null {
  if (items.length === 0) return null
  return items.reduce((s, i) => s + (i.isian?.nilai ?? 0), 0) / items.length
}
```

- `items` sudah tanpa amalan bertarget sepekan dan tanpa amalan gugur di hari udzur.
- Hari dengan `null` (semua amalan tidak dihitung) tidak ikut rata-rata.
- Hari setelah hari ini tidak dihitung.
- Amalan bertarget sepekan dihitung "x dari 3 kali pekan ini", dari jumlah hari berstatus penuh dalam pekan Senin sampai Ahad.

### 5.7 Periode

- Pekan: Senin sampai Ahad, berdasarkan tanggal hari amalan. Kunci = tanggal Senin.
- Bulan: bulan Hijriah halaqah (dengan geser). Kunci = `tahun-bulan`, contoh `1448-07`.
- Raport tahunan mengikuti tahun Hijriah, terbit setelah Zulhijah selesai.

### 5.8 Rekap per amalan

Untuk satu orang, satu amalan, satu periode: hitung jumlah hari `penuh`, `sebagian`, `tidak`, `kosong` (belum diisi), jumlah hari plus, dan rata-rata nilai. Untuk `jumlah` tambahkan total (contoh total lembar, perkiraan juz = lembar / 20). Untuk grup berbobot tambahkan rata-rata bobot per hari (contoh 9,5 dari 12 rakaat).

### 5.9 Perlu disapa

Anggota yang belum mengisi apa pun selama 2 hari berturut-turut atau lebih, dihitung mundur dari hari ini. Hari udzur dan hari bergabung memutus hitungan. Hitungan berhenti di 30 hari dan tampil sebagai "Belum isi 30 hari lebih". Host yang ikut mengisi tidak muncul di daftar perlu disapa miliknya sendiri.

Rekap host memakai aturan bagian 5.6 dengan dua tambahan. Hari udzur seluruhnya tidak dihitung, dan hari sebelum anggota bergabung tidak dihitung kecuali terisi. Rata-rata halaqah adalah rata-rata dari persentase tiap orang. Anggota diurutkan dari yang perlu disapa, lalu menurut nama, tidak pernah menurut persentase.

### 5.10 Batas isi mundur

Anggota boleh mengubah isian untuk `hari >= hariIni - boleh_mundur`. Hari yang lebih lama tampil terkunci dengan teks "[Sebutan] mengizinkan isi mundur N hari."

---

## 6. Server Actions

Semua action: validasi Zod, cek sesi, cek peran, lalu tulis. Kembalikan `{ ok: true }` atau `{ ok: false, pesan }` dengan pesan berbahasa Indonesia tanpa titik koma.

| File | Action | Catatan |
|---|---|---|
| isian.ts | `isiAmalan({ halaqahId, amalanId, hari, kode })` | Hitung nilai, status, plus, jumlah di server dengan fungsi domain, lalu upsert |
| isian.ts | `kosongkanIsian({ amalanId, hari })` | Hapus baris |
| isian.ts | `isiPeriode({ amalanId, kunci, angka })` | Untuk pekanan dan bulanan |
| isian.ts | `aturUdzur({ hari, aktif })` | Semua anggota. Berlaku di semua halaqah orang itu |
| halaqah.ts | `buatHalaqah({ nama, untuk, tampil, sebutan, ikutMengisi, awal })` | `untuk`: `ikhwan`, `akhwat`, atau `campur`. `awal`: `contoh`, `salin:<halaqahId>`, `kosong`. Contoh mengikuti `untuk`. Membuat ruang, halaqah, keanggotaan host, daftar amalan |
| halaqah.ts | `aturProfilHalaqah({ id, nama, kota, gantiKota, lokasi, jadwal, tempat })` | Mengganti kota ikut mengganti koordinat dan zona waktu untuk maghrib |
| halaqah.ts | `aturHalaqah(id, { untuk, tampil, bolehMundur, acuan, awalBulan: { kunci, geser } })` | Semua kunci opsional, hanya yang dikirim yang berubah. Mengubah `untuk` tidak mengubah daftar amalan. Ditolak kalau masih ada anggota yang tidak sesuai jenis baru. `pengingat` menyusul bersama pengaktifan pengingat email |
| keanggotaan.ts | `mintaGabung({ halaqahId, pesan })` | Ditolak kalau pemohon tidak sesuai `untuk` halaqah |
| keanggotaan.ts | `batalkanPermintaan`, `terimaPermintaan`, `tolakPermintaan` | |
| keanggotaan.ts | `buatUndangan({ halaqahId, peran })`, `matikanUndangan` | |
| keanggotaan.ts | `gabungLewatUndangan({ token })` | Ditolak kalau pengguna tidak sesuai `untuk` halaqah |
| halaqah.ts | `aturPeranSaya(id, { sebutan, ikutMengisi })` | Khusus host, hanya keanggotaannya sendiri |
| keanggotaan.ts | `keluarHalaqah({ halaqahId })` | Isian tetap tersimpan |
| amalan.ts | `simpanAmalan({ daftarId, amalan })` | Buat atau ubah. Validasi: nama wajib, grup minimal satu bagian, pilihan tanpa nama dibuang |
| amalan.ts | `hapusAmalan`, `urutkanAmalan` | Hapus berarti `aktif = false` |
| amalan.ts | `buatDaftarMusiman({ halaqahId, bulanHijriah })` | Salinan daftar harian |
| amalan.ts | `hapusDaftarMusiman({ daftarId })` | Daftar harian tidak boleh dihapus |
| amalan.ts | `tambahDariContoh({ daftarId, kelompok, kunci })` | Menyalin satu amalan dari contoh Serambi ke daftar. Lihat `contoh-amalan.md` bagian 1 |
| catatan.ts | `tambahCatatan({ halaqahId, tentang, isi })` | Khusus host, tidak boleh tentang diri sendiri |

---

## 7. Login dan masuk lewat tautan

1. Host membuat undangan, lalu membagikan `serambi.id/u/<token>` ke grup WA.
2. Anggota membuka tautan. Halaman menampilkan nama halaqah, host, jadwal, dan tombol "Masuk halaqah".
3. Kalau belum login: masuk dengan email, atau lanjut dengan Google. Setelah login, isi nama, pilih Ikhwan atau Akhwat, dan nomor WA kalau mau. Lalu kembali ke undangan. Kalau jenisnya sesuai `untuk` halaqah, langsung jadi anggota.
4. Jalur kedua: cari halaqah (hanya `publik` dan `tertutup`), kirim permintaan dengan pesan kenalan, lalu menunggu host menerima. Hasil cari hanya menampilkan halaqah campur dan halaqah yang sesuai jenis pengguna.

Nomor WA di v1 hanya disimpan, tanpa verifikasi. OTP WhatsApp tidak dibangun di v1 karena belum ada dana implementasinya. Jangan memasang penyedia OTP WA.

---

## 8. PWA

- `app/manifest.ts`: nama "Serambi", `display: standalone`, `start_url: /hari-ini`, `theme_color` sesuai langit siang, ikon 192, 512, dan maskable.
- `public/sw.js`: simpan aset statis, simpan halaman Hari ini terakhir per halaqah, halaman `/offline` untuk rute lain. Ditulis sendiri karena Serwist untuk Turbopack memakai `dynamic = 'force-static'` yang tidak bisa dipakai bersama `cacheComponents`. Hanya aktif di build produksi.
- Halaman Hari ini diambil dari jaringan dulu. Kalau gagal atau lebih dari 6 detik, dipakai halaman tersimpan. Hari dan jamnya dihitung ulang dari jam perangkat, jadi hari baru tetap bisa diisi.
- Isian saat offline: tombol tetap bisa ditekan, simpan ke antrean di `localStorage` (`serambi-antrean`), kirim ulang saat online. Tampilkan toast "Tersimpan di perangkat, dikirim saat online". Setiap isian dicatat di antrean sebelum dikirim, supaya tidak hilang kalau aplikasi ditutup.
- Server tetap memeriksa batas isi mundur. Isian yang baru terkirim setelah harinya terkunci ditolak dan pengguna diberi tahu.
- Antrean menyimpan id pengguna dan hanya dikirim oleh pengguna yang sama. Halaman tersimpan dihapus saat layar masuk dibuka.
- Notifikasi push ditunda sampai setelah Ramadhan. Di iPhone, push hanya jalan setelah aplikasi ditambahkan ke Home Screen.
- Tampilkan petunjuk "Tambahkan ke layar utama" sekali setelah pengguna mengisi untuk pertama kali.

---

## 9. Urutan pengerjaan

Satu milestone satu cabang git. Setiap milestone selesai kalau semua kriteria terpenuhi dan `typecheck`, `lint`, `test` lolos.

### M1. Fondasi (23 sampai 31 Desember)

Pekerjaan fondasi dipecah. Versi yang sedang dibangun sekarang adalah fondasi tampilan dan arsitektur, tanpa login dan tanpa OTP.

- Proyek Next.js, Tailwind, token desain, font Hanken Grotesk, komponen `ui/` dasar, tes, dan CI.
- Supabase lokal dan produksi, skema bagian 4, RLS, fungsi bantu. Menyusul setelah fondasi tampilan.
- Masuk dengan email, lalu Google, halaman isi nama, lalu pilih Ikhwan atau Akhwat. Menyusul. OTP WhatsApp tidak termasuk.
- Seed: Haizum dan Ar-Rahmah sebagai halaqah ikhwan dengan `contohIkhwan`. Az-Zahra sebagai halaqah akhwat dengan `contohAkhwat`. Anggota seed memakai jenis yang sesuai halaqahnya.
- Deploy ke Vercel paket gratis. Domain sendiri menyusul.

Selesai kalau: bisa login di domain produksi, tes RLS membuktikan anggota tidak bisa membaca isian orang lain dan catatan host tentang dirinya.

### M2. Hari ini (1 sampai 7 Januari)

- `lib/domain` lengkap dengan tes: hari amalan, maghrib, hijriah, daftar aktif, nilai, status, plus.
- Layar Hari ini: header langit, strip 7 hari, kartu amalan tiga jenis, pilihan lain, pekanan, bulanan.
- Banner setelah maghrib, isi mundur, hari terkunci, udzur untuk semua anggota.

Selesai kalau: semua contoh di bagian 5 lolos tes, dan alur "Sudah, pilih 2 rakaat, plus, tidak melakukan, kosongkan" tersimpan benar.

### M3. Sisi host (8 sampai 14 Januari)

- Buat halaqah untuk ikhwan, akhwat, atau campur, dengan tiga pilihan daftar awal.
- Lembar Contoh amalan untuk menambah amalan satu per satu.
- Undangan lewat tautan, cari halaqah, minta bergabung, terima, tolak.
- Editor amalan: satu dengan pilihan buatan host, grup dengan bagian, bobot, dan pilihan per bagian, jumlah, pekanan, bulanan.
- Daftar musiman, kalender (acuan dan geser), sebutan dan ikut mengisi.

Selesai kalau: host bisa menyusun daftar Pemanasan Ramadhan sendiri dan anggota melihatnya otomatis di bulan Syakban.

### M4. Pantau dan Raport (15 sampai 21 Januari)

- Pantau: ringkasan, halaqah yang dipegang, perlu disapa, rekap per halaqah, lembar anggota dengan catatan host.
- Raport: hari, pekan, bulan (kalender bulan dan batang per amalan), tahun.
- Uji coba di Haizum dengan 1 atau 2 halaqah (Syakban dimulai sekitar 9 Januari).

### M5. PWA dan perbaikan (22 sampai 28 Januari)

- Manifest, service worker, antrean offline, petunjuk pasang.
- Perbaikan dari uji coba, Sentry.

### M6. Siap Ramadhan (29 Januari sampai 7 Februari)

- Semua halaqah Haizum masuk, host menyiapkan daftar Ramadhan.
- Uji beban: semua anggota mengisi bersamaan setelah tarawih.
- Cek geser tanggal setelah sidang isbat.

### Selama Ramadhan

- Rewind bulanan dan Rewind Ramadhan (dibutuhkan 1 Syawal, sekitar 9 Maret 2027).

### Setelah Ramadhan

- Raport tahunan, notifikasi push, verifikasi WA, halaqah publik di Jelajah, lalu fitur Serambi umum: kelas, kajian, karya, program.

---

## 10. Belum diputuskan

- Domain final (`serambi.id` di dokumen ini hanya contoh).

OTP WhatsApp tidak termasuk daftar ini. Fitur itu ditunda sampai setelah v1, saat ada dana implementasinya.
