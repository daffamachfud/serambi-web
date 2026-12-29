# Spesifikasi desain Serambi Halaqah v1

Versi dokumen: 1.0, 23 Desember 2026
Sumber: proyek desain "Serambi Apps" (Sistem Dasar, Sistem Komponen, Sistem Halaqah) di `referensi/Serambi Apps.html`, gambar di `referensi/serambi-desain-png/`, dan prototype di `referensi/prototype-serambi-halaqah.html`.

Serambi Halaqah adalah **variasi suasana** di dalam Serambi, bukan merek baru. Huruf, ikon, bar, dan sudut tetap memakai sistem Serambi. Bentuknya mengikuti standar iPhone (Human Interface Guidelines) karena sebagian besar pengguna membuka dari HP.

Prinsip:

- Terasa seperti serambi masjid, tenang dan hangat. Tidak terasa seperti Instagram.
- Satu ketuk untuk hal yang paling sering: menandai amalan Sudah.
- Tidak ada unsur lomba: tanpa api streak, tanpa papan peringkat, tanpa angka per orang yang terlihat teman.

---

## 1. Token

Pasang sebagai CSS variable di `src/styles/tokens.css`, lalu petakan di Tailwind. Mode gelap memakai atribut `data-tema="gelap"` di `<html>` dan mengikuti pengaturan sistem secara default.

### 1.1 Warna dasar

| Token | Terang | Gelap | Pemakaian |
|---|---|---|---|
| `--bg` | #F5F1E8 | #0E1626 | latar layar |
| `--kartu` | #FFFFFF | #1A2540 | kartu, kotak grup |
| `--teks` | #14213D | #F0EADD | teks utama |
| `--sek` | #55617A | #A9B3C6 | teks pendukung |
| `--ter` | #7C8598 | #8490A8 | placeholder, lingkaran kosong |
| `--garis` | #DDD5C4 | #2E3A55 | pemisah baris |
| `--isi` | #E9E2D3 | #25314D | latar chip, segmented, tombol sekunder |
| `--isi2` | #DBD2BF | #33415F | jalur batang progres |
| `--tint` | #8A5200 | #F0A33A | tautan, tab aktif, aksen |
| `--merah` | #A93A26 | #FF8A72 | aksi hapus, "belum isi N hari" |
| `--ok` | #2F7A4F | #7FD3A0 | tanda berhasil |
| `--bar` | #FBF9F4 | #141D31 | tab bar |
| `--seg` | #FFFFFF | #46547A | segmen aktif |
| `--cincin` | #D3CAB7 | #3A4766 | garis lingkar, arsir "tidak" |
| `--amber` | #F0A33A | #F0A33A | tombol utama, label Plus, hitung mundur Ramadhan |

Teks di atas `--amber` selalu #14213D.

### 1.2 Warna amalan

| Token | Terang | Gelap | Pemakaian |
|---|---|---|---|
| `--jadi` | #14213D | #F0EADD | latar kartu amalan penuh |
| `--jadit` | #F5F1E8 | #14213D | teks di kartu penuh |
| `--cek` | #F5F1E8 | #14213D | isi lingkaran centang di kartu penuh |
| `--cekt` | #14213D | #F0EADD | tanda centang |
| `--lingkar` | #14213D | #F0EADD | lingkar kelengkapan hari |
| `--lintas` | #D3CAB7 | #33415F | jalur lingkar |
| `--nyala` | #EBD9B0 | #F0EADD | bagian bulan yang terang |
| `--redup` | #46557A | #3B4866 | bagian bulan yang gelap |
| `--plus` | #F0A33A | #F0A33A | label Plus, segmen "sebagian" di batang rekap |

### 1.3 Langit

Header Hari ini berganti warna mengikuti waktu. Langit hanya ada di header, isi layar tetap memakai warna dasar, kecuali Ramadhan (lihat di bawah).

| Suasana | Kapan | langit | g1 | g2 | g3 | teks | teks2 | bulan terang | bulan gelap | jalur busur | busur |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Subuh | adzan Subuh sampai syuruq | #2B3F63 | #5F7697 | #A9AFB4 | #E3CDB0 | #F5F1E8 | #CFDCE8 | #F5F1E8 | #43597F | #4A6087 | #F5F1E8 |
| Siang | syuruq sampai 1 jam sebelum maghrib | #BCD4E4 | #CCDDE6 | #DCE6E6 | #EAECE6 | #14213D | #3B4964 | #FFFFFF | #8FB0C8 | #9DBDD2 | #14213D |
| Menjelang maghrib | 1 jam terakhir | #EBB680 | #F0C699 | #F4D5B2 | #F6E3CB | #14213D | #4B3A2C | #FFF8EA | #C98F58 | #D39C64 | #14213D |
| Malam | sejak maghrib | #14213D | #26365A | #46587E | #8A98B0 | #F5F1E8 | #B9C4D6 | #F5F1E8 | #2C3B5C | #33446A | #F5F1E8 |
| Ramadhan siang | Ramadhan, sebelum maghrib | #0B1222 | #2A2112 | #5A3E17 | #8E5F1E | #F5F1E8 | #B9C4D6 | #F6D9A2 | #26324E | #26324E | #F0A33A |
| Ramadhan malam | Ramadhan, sejak maghrib | #0B1222 | #121B30 | #19243C | #222E4A | #F5F1E8 | #B9C4D6 | #F6D9A2 | #26324E | #26324E | #F0A33A |
| Udzur | hari yang ditandai udzur, berlaku untuk semua anggota | #D6E0D9 | #DFE7E1 | #E7ECE7 | #EEF0EA | #14213D | #46584C | #FFFFFF | #B5C6BA | #BCCDC1 | #4E6B5A |

- g1, g2, g3 adalah tiga garis cakrawala setinggi 8 px di bawah header.
- **Ramadhan** memakai palet gelap untuk seluruh layar Hari ini, apa pun pengaturan tema: latar #0E1626, kartu #1A2540, teks #F0EADD. Kartu penuh berwarna #4A3818 dengan centang amber #F0A33A.
- **Udzur** membuat kartu penuh berwarna hijau #4E6B5A. Langit udzur tidak ikut jam.

### 1.4 Tipografi

Huruf antarmuka: **Hanken Grotesk** (Google Fonts), berat 400 sampai 800. Huruf serif untuk kutipan ayat: Source Serif 4.

| Token | Berat | Ukuran / tinggi baris | Pemakaian |
|---|---|---|---|
| `lt` | 800 | 34 / 41, tracking -0.02em | judul besar layar (Pantau, Raport) |
| `t1` | 800 | 28 / 34 | judul halaqah, angka besar di rewind |
| `t2` | 800 | 22 / 28 | tanggal Hijriah di header |
| `t3` | 800 | 20 / 25 | judul bagian (Harian, Perlu disapa) |
| `hl` | 600 | 17 / 22 | judul kartu, judul baris tebal |
| `bd` | 400 | 17 / 22 | isi baris |
| `co` | 400 | 16 / 21 | teks panjang |
| `sh` | 400 | 15 / 20 | subjudul |
| `fn` | 400 | 13 / 18 | keterangan, catatan kaki grup |
| `c1` | 400 | 12 / 16 | label kecil, nama hari di strip |

Mode teks besar (aksesibilitas) menaikkan setiap ukuran sekitar 2 px. Angka memakai `font-variant-numeric: tabular-nums`.

### 1.5 Ruang dan sudut

| Unsur | Nilai |
|---|---|
| Tepi layar | 16 px |
| Jarak antarbagian | 20 sampai 28 px |
| Jarak antarkartu amalan | 10 px |
| Kotak grup (`Group`) | sudut 20 px, `corner-shape: squircle` bila didukung |
| Kartu amalan | sudut 16 px, padding 14 px 16 px |
| Tombol utama | tinggi 50 px, sudut 20 px |
| Segmented control | sudut 9 px, padding 2 px |
| Chip | tinggi 34 px, sudut 17 px |
| Lembar (sheet) | sudut atas 14 px |
| Target sentuh minimum | 44 x 44 px |
| Nav bar | 44 px di bawah status bar |
| Tab bar | 49 px + area aman bawah |

### 1.6 Palet halaqah

Setiap ruang punya palet untuk emblem (kotak inisial) dan header profil.

| Kunci | Gelap (d) | Terang (l) | Tengah (m) |
|---|---|---|---|
| navy | #14213D | #E3DCCB | #7C89A0 |
| haizum | #1F4D3A | #CFE3D6 | #4E8B6E |
| rahmah | #4A2C4F | #E6D3E8 | #8C5A93 |
| azzahra | #5B2A3C | #F0D5DE | #A4566F |
| alfajr | #2A3F5B | #D4DFEE | #5D7FA8 |
| arrayyan | #3D4A1F | #E0E8CC | #7A8C45 |

### 1.7 Ikon

Phosphor, ukuran 20 sampai 28 px. Tab bar: `sun-horizon` (Hari ini), `chart-bar` (Raport), `users-three` (Pantau), `door-open` (Halaqah). Ikon aktif memakai varian Fill.

---

## 2. Komponen dasar

| Komponen | Aturan |
|---|---|
| NavBar | Judul kecil di tengah muncul saat judul besar tergulir. Tombol kembali berisi nama layar sebelumnya. Bisa diberi latar (dipakai langit di Hari ini). |
| TabBar | 2 sampai 4 tab tergantung peran (lihat `spesifikasi-teknis.md` bagian 3). Tab aktif warna `--tint`, tebal 600. |
| Group | Kotak `--kartu` berisi baris. Judul kecil di atas (`fn`, `--sek`) dan catatan kaki di bawah. |
| Row | Tinggi minimal 44 px. Boleh berisi ikon atau avatar di kiri, judul dan subjudul, nilai di kanan, chevron, switch, atau centang pilihan. Baris merah untuk aksi hapus. |
| Segmented | Untuk berpindah tampilan di layar yang sama (Hari, Pekan, Bulan, Tahun). |
| Sheet | Lembar dari bawah, bisa ditarik turun. Kepala berisi Batal di kiri, judul, aksi utama di kanan. |
| AlertDialog | Untuk konfirmasi hapus atau keluar. Aksi berbahaya merah. |
| Chip | Pilihan cepat. Terpilih: latar `--teks`, teks `--bg`. |
| Button | Utama amber. Sekunder `--isi`. Satu tombol utama per layar. |
| Switch, Stepper | Gaya iPhone. Stepper berupa tombol minus dan plus bulat dengan angka di tengah. |
| Toast | Kapsul gelap di atas, hilang sendiri setelah 2,5 detik. |
| EmptyState | Ikon, judul, satu kalimat, satu tombol. |

Setiap layar data punya empat keadaan: memuat (kerangka abu), isi, kosong, gagal (dengan tombol Coba lagi).

---

## 3. Komponen Serambi Halaqah

### 3.1 LangitHeader

Urutan dari atas: status bar dan NavBar ("Hari ini", avatar di kanan) dengan latar langit, chip pilih halaqah (kalau anggota lebih dari satu halaqah), busur kelengkapan dengan bulan di tengah, teks, tiga garis cakrawala.

Teks di bawah bulan:

- Baris 1 (`fn`, teks2): nama halaqah. Saat Ramadhan ditambah " · Hari ke-12 Ramadhan".
- Baris 2 (`t2`): "14 Rajab 1448".
- Baris 3 (`sh`, teks2): "Rabu, 23 Desember". Setelah maghrib: "Malam Kamis, sejak maghrib 18.02".
- Baris 4 (`hl`): "3 dari 8 amalan terpenuhi".

Saat Ramadhan sebelum maghrib, di bawah cakrawala ada pita amber: "Menuju maghrib 18.16" di kiri, "34 menit lagi" (`t2`) di kanan.

### 3.2 BusurKelengkapan

- Setengah lingkaran, pusat di tengah bawah, jari-jari 148 dalam viewBox 358 x 168, tebal garis 12.
- Dibagi menjadi N segmen, satu per amalan yang dihitung hari itu, dengan celah 3,4 derajat (2,2 derajat kalau lebih dari 12 amalan).
- Setiap segmen punya jalur (warna jalur busur) dan isian (warna busur) sepanjang nilai amalan itu, dari kiri ke kanan.

### 3.3 FaseBulan

Bentuk bulan mengikuti tanggal Hijriah 1 sampai 30. Bulan selalu punya fungsi, tidak pernah sekadar hiasan.

```ts
// path bagian terang, pusat di (0,0), jari-jari r
export function pathBulan(tanggal: number, r: number): string {
  const a = Math.min(27.4, Math.max(2.2, tanggal + 0.3))
  const f = Math.cos((2 * Math.PI * a) / 29.53)
  const x = r * Math.abs(f)
  const naik = a < 14.77
  if (f < -0.985) return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r} ${r} 0 0 1 0 ${-r}Z`
  const sapu = naik ? (f > 0 ? 0 : 1) : (f > 0 ? 1 : 0)
  return `M0 ${-r}A${r} ${r} 0 0 ${naik ? 1 : 0} 0 ${r}A${x.toFixed(2)} ${r} 0 0 ${sapu} 0 ${-r}Z`
}
```

Gambar lingkaran penuh dengan warna bulan gelap, lalu path di atas dengan warna bulan terang.

### 3.4 LingkarHari

Satu hari di strip 7 hari dan di kalender raport. Bulan kecil di tengah, lingkar di luar.

| Keadaan | Lingkar |
|---|---|
| Semua target tercapai | lingkar penuh `--lingkar`, tebal 2,6 |
| Sebagian | jalur `--lintas` + busur `--lingkar` sepanjang skor hari |
| Belum diisi | jalur `--lintas` saja |
| Tidak dihitung (udzur) | lingkar putus-putus `--ter` |
| Belum tiba | lingkar tipis `--lintas`, tanpa bulan di kalender |

Strip 7 hari: 6 hari sebelumnya ditambah hari ini. Label di atas ("Kam", "Hari ini"), lingkar 36 px, tanggal Hijriah di bawah. Tanggal tebal kalau masih bisa diisi, biasa kalau terkunci. Hari terpilih berlatar `--kartu`.

### 3.5 KartuAmalan

Kartu untuk satu amalan harian. Kanan atas selalu ada **lingkaran Sudah** 36 px.

| Keadaan | Kartu | Lingkaran |
|---|---|---|
| Belum diisi | latar `--kartu` | garis `--ter` 1,6 px, kosong |
| Penuh | latar `--jadi`, teks `--jadit` | isi `--cek`, centang `--cekt` |
| Sebagian | latar `--kartu` | terisi sebagian (conic) warna `--jadi` sesuai nilai |
| Tidak melakukan | latar `--kartu` | garis `--sek`, ikon silang |

Isi kartu:

- Judul (`hl`) dan teks status (`fn`, `--sek`) sesuai `spesifikasi-teknis.md` bagian 5.5.
- Label **Plus** kalau isian plus: kapsul amber kecil, teks #14213D.
- Untuk amalan bertarget sepekan, teks status ditambah " · 2 dari 3 kali pekan ini".
- Tautan kecil di bawah: "Pilihan lain" (satu dan jumlah) atau "Pilihan tiap bagian" (grup). Berubah jadi "Tutup pilihan" saat terbuka.

Interaksi:

- Ketuk lingkaran: belum diisi menjadi Sudah. Ketuk lagi: kembali belum diisi.
- **Satu**, Pilihan lain terbuka: chip untuk setiap pilihan buatan host (pilihan plus diberi akhiran ", plus"), chip "Tidak melakukan", dan chip "Kosongkan" kalau sudah terisi.
- **Jumlah**: lingkaran mengisi angka target. Pilihan lain berisi stepper angka, chip "Tidak melakukan", dan "Kosongkan".
- **Grup**: di bawah judul ada deretan lingkaran kecil 40 px, satu per bagian, dengan nama bagian dan bobot (contoh "Qobliyah Dzuhur, 4 rakaat"). Ketuk lingkaran bagian untuk Sudah. Ketuk lingkaran besar untuk menandai semua bagian. Pilihan tiap bagian membuka daftar bagian, masing-masing dengan chip [tanda atau "Sudah"], pilihan bagian itu, dan "Tidak".
- Di kartu penuh, chip berlatar putih transparan 14%.
- Getar ringan (haptic) saat mengisi, kalau perangkat mendukung.

Saat udzur, amalan yang gugur **tidak tampil sebagai kartu**. Gantinya satu kotak `--isi` berjudul "Tidak dihitung saat udzur" berisi chip nama amalan tersebut.

### 3.6 KalenderBulan (Raport)

Grid 7 kolom, Senin sampai Ahad. Setiap sel berisi LingkarHari 34 px dan tanggal Hijriah. Hari ini berlatar `--isi`. Catatan di bawah: "Bentuk bulan mengikuti tanggalnya. Makin penuh lingkarnya, makin lengkap."

### 3.7 BatangRekap

Satu baris per amalan di Raport bulan:

- Judul amalan di kiri, persen (rata-rata nilai) tebal di kanan.
- Batang 10 px, sudut penuh, tiga segmen: penuh `--jadi`, sebagian `--plus`, tidak `--cincin`, sisa jalur `--isi2` untuk kosong.
- Teks: "Penuh 18, sebagian 7, tidak 3, kosong 2" dan label "Plus 4 hari" kalau ada.
- Baris kedua untuk angka nyata: "Total 132 lembar, sekitar 6,6 juz" atau "Rata-rata 9,5 dari 12 rakaat sehari".
- Catatan kaki grup: "Sebagian dihitung sesuai nilai pilihannya. Lebih dari target tetap 100% dan dicatat sebagai plus."

### 3.8 RakRewind dan RewindStory

Rak di bagian atas Raport: kartu 150 x 112 px, bulan terbaru di kiri. Kartu bulan selesai berwarna penuh dengan bulan besar menyembul di kanan. Kartu bulan berjalan ada paling kiri, berlatar `--isi`: "Rajab, 16 hari lagi", rata-rata sementara, dan LingkarHari. Rak memuat paling banyak 12 bulan selesai yang ada isiannya. Bulan yang lebih lama dibuka lewat tab Bulan.

Warna kartu rewind bergiliran per bulan: biru (#2C3F63 / #46587E / #F5F1E8), bata (#7A3E22 / #A85A35 / #F6E3CB), hijau (#3B5244 / #5B7A66 / #E7ECE7). Ramadhan selalu malam (#0B1222 / #26324E / #F6D9A2) dengan aksen amber.

RewindStory adalah lembar penuh layar dengan empat halaman. Ketuk kanan untuk maju, ketuk kiri untuk mundur. Di atas ada garis kemajuan dan tombol tutup. Di bawah ada tombol amber "Bagikan ke status WA". Tombol itu membuat gambar 1080 x 1920 dari halaman yang sedang dibuka di perangkat pengguna, lalu membuka lembar bagikan bawaan HP. Kalau peramban tidak mendukung, gambarnya diunduh.

1. Nama halaqah, "Rewind Jumadil Akhir 1448" (atau "Ramadhanmu"), rata-rata besar "96%", jumlah hari, naik atau turun dibanding bulan sebelumnya. Jumlah hari udzur tidak ditulis karena halaman ini dibagikan.
2. Paling konsisten dan Bisa ditingkatkan.
3. Dalam angka: total amalan jenis jumlah (paling banyak dua, lembar ditambah perkiraan juz), jumlah hari penuh dhuha atau amalan dengan hari penuh terbanyak, dan rata-rata grup berbobot seperti rakaat rawatib.
4. Catatan plus: jumlah plus, kalimat "Dicatat sebagai plus, tidak menambah persen", lalu batang singkat 6 amalan teratas.

Rewind bulan muncul di Hari ini saat maghrib di hari terakhir bulan, lalu tersimpan di rak. Kartunya tampil di Hari ini pada tanggal 1 sampai 3 bulan berikutnya. Rewind Ramadhan muncul 1 Syawal. Angkanya dihitung saat dibuka, jadi isi mundur setelah bulan selesai tetap ikut.

### 3.9 Editor amalan (host)

Lembar besar dengan isian:

- Nama.
- Cara mengisi (segmented): Sudah, Grup, Jumlah, Pekan, Bulan. Di bawahnya satu kalimat penjelasan.
- Tanda sudah (contoh "4 rakaat"). Untuk grup ditambah Satuan bobot (contoh "rakaat").
- **Pilihan lain**: baris berisi kolom nama, pemilih nilai (Sebagian 25%, 33%, 50%, 75%, Dihitung penuh, Lebih dengan catatan plus), dan tombol hapus merah. Baris terakhir "Tambah pilihan". Catatan kaki: lingkaran Sudah dan "Tidak melakukan" selalu ada untuk anggota.
- Target sepekan (stepper, khusus Sudah).
- Untuk grup: daftar bagian. Ketuk bagian untuk membuka layar bagian (nama, bobot, pilihan bagian, hapus bagian). Kembali lewat tombol "Grup" di kiri atas.
- Target dan satuan (khusus Jumlah, Pekan, Bulan).
- Keterangan untuk anggota.
- Switch "Gugur saat udzur".

---

## 4. Layar

### 4.1 Hari ini

Urutan: LangitHeader, (pita hitung mundur saat Ramadhan), (banner setelah maghrib), StripHari, switch udzur, judul daftar aktif ("Harian", "Pemanasan Ramadhan", "Ramadhan") dan kartu-kartu amalan, (kotak tidak dihitung saat udzur), grup "Pekan ini" (stepper amalan pekanan), grup "Bulan Rajab" (stepper amalan bulanan dan total jumlah bulan ini), grup Pengingat dan Yang bisa melihat.

Banner setelah maghrib: ikon `sun-horizon`, judul "Hari sudah berganti saat maghrib", keterangan "Amalan malam ini masuk ke 15 Rajab. Amalan siang tadi ada di hari sebelumnya." (Ramadhan: "Tarawih malam ini masuk ke 13 Ramadhan. Ifthor dan amalan siang tadi dicatat di 12 Ramadhan."), lalu baris tautan "Lengkapi 14 Rajab 1448".

Yang bisa melihat: anggota melihat "Kamu dan murabbi" (gabungan sebutan host). Catatan kaki: "Teman halaqah hanya melihat berapa orang yang sudah mengisi." Host yang ikut mengisi melihat "Kamu PJ di Haizum. Isianmu masuk rekap seperti anggota lain."

Switch udzur tampil untuk semua anggota: judul "Sedang udzur", subjudul "Misalnya sakit, safar, atau berhalangan", catatan kaki "[Sebutan host] hanya melihat hari ini sebagai tidak dihitung, tanpa keterangan udzur. Amalan bertanda tidak dihitung dan tidak dianggap bolong."

Hari terkunci: grup dengan ikon gembok, "Hari ini sudah terkunci", "[Sebutan] mengizinkan isi mundur 2 hari."

### 4.2 Raport

Judul besar "Raport", RakRewind, segmented Hari, Pekan, Bulan, Tahun.

Tab dan periode disimpan di alamat halaman (`tampil`, `periode`), jadi tombol kembali mengikuti pilihan sebelumnya. Tab awal Bulan. Kalau pengguna mengisi di beberapa halaqah, ada chip pilihan halaqah di atas.

Angka memakai nilai yang tersimpan. Hari berjalan yang belum diisi dihitung 0%, sama dengan Pantau. Hari sebelum bergabung tidak dihitung. Saat udzur, amalan yang gugur tidak dihitung dan amalan lain tetap dihitung.

- **Hari**: sepuluh hari terakhir, setiap baris berisi tanggal Hijriah, persen, dan batang kecil. Ketuk untuk membuka hari itu di Hari ini.
- **Pekan**: navigasi pekan, tabel amalan x 7 hari dengan sel bulat (penuh terisi, sebagian setengah, tidak berarsir, kosong bergaris, udzur garis datar), rata-rata pekan, amalan pekanan.
- **Bulan**: navigasi bulan, KalenderBulan, tiga angka (rata-rata, hari terisi, dari bulan lalu), BatangRekap per amalan, tombol "Lihat rewind [bulan]" (sebelum bulan selesai diganti teks "Rewind [bulan] terbit saat maghrib di hari terakhir").
- **Tahun**: 12 bulan Hijriah dengan persen dan batang. Ramadhan diberi ikon bulan. Ketuk satu bulan untuk membuka tab Bulan. Catatan: "Raport tahunan lengkap terbit setelah Zulhijah 1448 selesai. Bulan sebelum kamu bergabung tidak dihitung."

### 4.3 Pantau (host)

Judul besar "Pantau". Kotak tiga angka: isi hari ini (contoh 6/16), jumlah halaqah, perlu disapa. Tanggal Hijriah dengan bulan kecil. Grup "Halaqah yang kamu pegang": emblem, nama, "Murabbi, 4 dari 9 isi hari ini, pekan ini 57%", lencana amber "1 baru" kalau ada permintaan. Grup "Perlu disapa": avatar, nama, "Haizum, belum isi 3 hari" (merah).

Rekap dibuka dari Pantau atau dari profil halaqah, di `/pantau/[id]`. Mengetuk anggota membuka halaman `/pantau/[id]/[orang]`, bukan lembar, supaya tombol kembali tetap bekerja. "Sapa lewat WhatsApp" membuka WhatsApp dengan pesan siap kirim, lalu host memilih kontaknya. Nomor WA anggota tidak ditampilkan ke host.

### 4.4 Kelola halaqah (host)

Judul besar nama halaqah, subjudul "9 anggota, tiap Rabu 19.30, halaqah tertutup". Segmented: Rekap, Anggota, Amalan, Kalender.

- **Rekap**: segmented Hari ini, Pekan, Bulan. Tiga angka. Daftar anggota dengan persen dan batang. Catatan: "Persentase hanya terlihat oleh host." Tombol "Rekap ke grup WA" membuka WhatsApp dengan ringkasan halaqah: jumlah yang sudah isi hari ini dan rata-rata halaqah untuk rentang yang dipilih, tanpa nama dan tanpa angka per orang.
- **Anggota**: permintaan menunggu (Terima, Tolak), daftar host dengan sebutan, daftar anggota. Ketuk anggota membuka lembar: ringkasan pekan dan bulan, tabel 7 hari, catatan host, kolom catatan baru ("Terbaca oleh semua host Haizum. Raka tidak bisa membacanya."), tombol "Sapa lewat WhatsApp". Baris "Undang lewat tautan" dan "Ajak host lain".
- **Amalan**: segmented daftar (Harian, Pemanasan, Ramadhan), daftar amalan dengan jenisnya, Tambah amalan, baris "Ambil dari contoh" (kalau daftar kosong: "Mulai dari contoh amalan" dengan subjudul "Pilih satu per satu, lalu ubah sesukamu"), Tambah daftar musiman, Hapus daftar (khusus musiman), grup Pengaturan (Pengingat harian, Boleh isi mundur, Sebutanmu, switch Ikut mengisi yaumiyyah).
- **Kalender**: Acuan, segmented Mundur 1 hari, Sesuai acuan, Maju 1 hari, pratinjau (Hari ini, 1 Ramadhan, Hari berganti saat maghrib pukul sekian), pilihan Tampil (Publik, Tertutup, Tersembunyi), pilihan Untuk (Ikhwan, Akhwat, Campur). Mengubah Untuk ditolak kalau masih ada anggota yang tidak sesuai.

### 4.5 Halaqah

- Daftar halaqah saya, permintaan yang menunggu, baris Cari halaqah, (host) Buka halaqah baru.
- **Profil halaqah**: header berwarna palet halaqah, "Komunitas, tertutup" dengan gembok, nama besar, jumlah anggota dan jadwal. Lalu "5 dari 9 sudah isi hari ini" dengan titik-titik tanpa nama, pertemuan berikutnya, kalender halaqah, host, anggota (avatar), tombol merah "Keluar dari halaqah".
- **Cari halaqah**: kolom cari, hasil berisi emblem, nama, lokasi, tampil. Catatan: "Halaqah tersembunyi tidak muncul di sini."
- **Undangan** (`/u/[token]`): latar palet halaqah, "Kamu diundang ke Haizum", "Lewat tautan dari Ust. Hanif Ramadhan di grup WhatsApp", ringkasan peran, host, pertemuan, yaumiyyah, tombol "Masuk halaqah" dan "Nanti saja".
- **Contoh amalan** (lembar): empat grup, yaitu Harian, Pemanasan Ramadhan, Ramadhan, Tambahan. Setiap baris berisi nama amalan, jenisnya, dan tombol plus. Yang sudah ada di daftar ditandai "Sudah ada". Kanan atas "Selesai". Isi lengkapnya di `contoh-amalan.md`.
- **Buka halaqah baru** (lembar): nama, untuk (Ikhwan, Akhwat, Campur), tampil, daftar amalan awal (Pakai contoh Serambi, Salin dari [halaqah], Mulai kosong), sebutan untukmu, switch "Kamu ikut mengisi". Anggota tidak melihat Untuk di profil, cari, atau undangan.

### 4.6 Masuk

Halaman awal adalah layar masuk. Langit mengikuti waktu, bulan sesuai tanggal Hijriah, judul "Catat yaumiyyah berjamaah", lalu tombol "Masuk dengan email". Masuk dengan Google ditutup untuk versi ini. Setelah masuk pertama kali: isi nama, pilih Ikhwan atau Akhwat, dan nomor WA (opsional, tanpa verifikasi OTP). Pilihan jenis bisa diubah nanti di Profil, kecuali masih anggota halaqah yang tidak sesuai jenis baru. OTP WhatsApp tidak ada di v1.

---

## 5. Aturan teks

- Bahasa Indonesia sehari-hari yang sopan. Sapa dengan "kamu".
- **Tanpa titik koma dan tanpa tanda pisah panjang** di semua teks antarmuka.
- Huruf besar hanya di awal kalimat dan nama.
- Pendek. Satu gagasan per kalimat. Hindari kata seperti "optimal", "seamless", "solusi".
- Tanpa emoji di antarmuka.
- Angka persen tanpa spasi: "57%". Desimal pakai koma: "6,6 juz".
- Nama bulan Hijriah memakai ejaan di `spesifikasi-teknis.md` bagian 5.2.

Contoh toast:

- "Permintaan terkirim ke Ust. Hanif"
- "Ditandai udzur. Amalan bertanda tidak dihitung"
- "Amalan diubah"
- "Tersimpan di perangkat, dikirim saat online"
- "Kamu diterima di Haizum"

---

## 6. Aksesibilitas

- Kontras teks minimal 4,5:1 di kedua tema.
- Lingkaran Sudah adalah `button` dengan `role="checkbox"` dan `aria-checked`, label berisi nama amalan.
- Chip pilihan memakai `aria-pressed`.
- Strip hari adalah grup tombol dengan label lengkap, contoh "12 Rajab, terkunci".
- Busur, bulan, dan lingkar adalah hiasan (`aria-hidden`). Informasinya juga ada sebagai teks.
- Hormati `prefers-reduced-motion`: matikan animasi lembar dan transisi.
- Mendukung teks besar sistem.
