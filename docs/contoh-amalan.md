# Contoh amalan Serambi Halaqah

Versi dokumen: 1.0, 23 Desember 2026

Dokumen ini berisi contoh daftar amalan yang disediakan Serambi untuk host. Isinya disusun dari data Haizum. Data yang sama dalam bentuk kode ada di `src/data/contoh-amalan.ts`.

Contoh hanya titik awal. Setelah masuk ke halaqah, setiap amalan milik halaqah itu dan bisa diubah sepenuhnya oleh host: nama, cara mengisi, target, pilihan, nilai pilihan, dan gugur saat udzur.

---

## 1. Kapan contoh dipakai

**Saat membuka halaqah baru**, host memilih daftar amalan awal:

| Pilihan | Hasil |
|---|---|
| Pakai contoh Serambi | Tiga daftar langsung terisi: Harian, Pemanasan Ramadhan (bulan Syakban), dan Ramadhan. Versinya mengikuti pilihan Untuk: ikhwan, akhwat, atau campur. |
| Salin dari halaqah lain | Semua daftar dari halaqah lain yang ia pegang disalin apa adanya. |
| Mulai kosong | Hanya ada daftar Harian tanpa amalan. |

**Saat daftar masih kosong atau ingin menambah**, tab Amalan menampilkan baris "Mulai dari contoh amalan" (kalau daftar kosong) atau "Ambil dari contoh" (kalau sudah ada isinya). Baris itu membuka lembar **Contoh amalan** berisi empat kelompok: Harian, Pemanasan Ramadhan, Ramadhan, dan Tambahan. Host mengetuk tanda plus untuk menambahkan satu amalan ke daftar yang sedang dibuka. Amalan yang namanya sudah ada di daftar ditandai "Sudah ada".

Aturan teknis:

- Menambah dari contoh berarti **menyalin**. Perubahan pada contoh Serambi di kemudian hari tidak mengubah halaqah yang sudah menyalinnya.
- Setiap salinan mendapat id amalan baru. Id pilihan dan id bagian ikut disalin karena hanya perlu unik di dalam amalan itu.
- Kelompok Pemanasan Ramadhan dan Ramadhan di lembar contoh hanya menampilkan amalan yang belum ada di kelompok Harian, supaya tidak dobel.

---

## 2. Cara membaca tabel

| Kolom | Arti |
|---|---|
| Cara | **Sudah**: satu lingkaran Sudah, ditambah pilihan lain. **Grup**: beberapa bagian dengan bobot, tiap bagian punya pilihan sendiri. **Jumlah**: angka dibanding target. **Pekanan** dan **Bulanan**: angka yang dihitung per pekan atau per bulan Hijriah. |
| Target | Arti lingkaran Sudah. Untuk Jumlah, Pekanan, Bulanan berupa angka dan satuan. |
| Pilihan lain (nilai) | Pilihan buatan host di luar Sudah. Nilai persen dihitung sebagai sebagian, misalnya 50%. Nilai **plus** berarti lebih dari target: dihitung beres (100%) dan diberi catatan plus. Nilai 100% berarti cara lain yang tetap dianggap penuh, contohnya tarawih di rumah. |
| Gugur saat udzur | Kalau "ya", amalan ini tidak dihitung di hari anggota menandai udzur. |

"Tidak melakukan" dan "Kosongkan" selalu tersedia untuk anggota di setiap amalan, jadi tidak ditulis di tabel.

---

## 3. Daftar Harian

Dipakai di semua bulan yang tidak punya daftar musiman.

| No | Amalan | Cara | Target | Pilihan lain (nilai) | Gugur saat udzur |
|---|---|---|---|---|---|
| 1 | Bangun sebelum adzan Subuh<br><small>Tandai kalau sudah bangun sebelum adzan Subuh.</small> | Sudah | Sudah | Bangun setelah adzan (50%) | tidak |
| 2 | 5 waktu di masjid | Grup | Di masjid, bobot dalam waktu | Subuh: Shalat, tidak di masjid (50%)<br>Dzuhur: Shalat, tidak di masjid (50%)<br>Ashar: Shalat, tidak di masjid (50%)<br>Maghrib: Shalat, tidak di masjid (50%)<br>Isya: Shalat, tidak di masjid (50%) | ya |
| 3 | Dzikir pagi | Sudah | Sudah | Sesudah syuruq (50%) | tidak |
| 4 | Tilawah 5 lembar<br><small>Minimal 5 lembar sehari.</small> | Jumlah | 5 lembar | stepper angka, lebih dari target jadi plus | tidak |
| 5 | Dhuha 4 rakaat | Sudah | 4 rakaat | 2 rakaat (50%), Lebih dari 4 rakaat (plus) | ya |
| 6 | Shalat rawatib | Grup | Sesuai rakaat, bobot dalam rakaat | Qobliyah Subuh 2 rakaat<br>Qobliyah Dzuhur 4 rakaat: Hanya 2 rakaat (50%)<br>Ba'da Dzuhur 2 rakaat<br>Ba'da Maghrib 2 rakaat<br>Ba'da Isya 2 rakaat | ya |
| 7 | 3 rakaat sebelum tidur<br><small>Menjaga qiyam awal malam.</small> | Sudah | 3 rakaat | 1 rakaat (33%), Lebih dari 3 rakaat (plus) | ya |
| 8 | Menulis faidah bermanfaat<br><small>Satu faidah atau insight setiap hari.</small> | Sudah | Sudah | tidak ada | tidak |
| 9 | Jasadiyah 30 menit<br><small>Aktivitas fisik, targetnya tiga kali sepekan.</small> | Sudah | 30 menit, 3 kali sepekan | Kurang dari 30 menit (50%) | tidak |
| 10 | Puasa sunnah | Pekanan | 2 hari | stepper angka | ya |
| 11 | Khatam Al-Qur'an | Bulanan | 1 kali | stepper angka | tidak |

Catatan:

- Jasadiyah punya target 3 kali sepekan, jadi tidak masuk nilai harian. Yang dihitung adalah jumlah hari penuh dalam pekan itu.
- Rawatib memakai bobot rakaat. Qobliyah Subuh, Qobliyah Dzuhur, dan Ba'da Dzuhur yang dikerjakan penuh menghasilkan 8 dari 12 rakaat, atau 67%.
- Puasa sunnah dan Khatam Al-Qur'an muncul di bagian Pekan ini dan Bulan ini, bukan sebagai kartu harian.

---

## 4. Daftar Pemanasan Ramadhan (Syakban)

Aktif otomatis selama bulan Syakban menurut kalender halaqah, lalu kembali ke Harian.

| No | Amalan | Cara | Target | Pilihan lain (nilai) | Gugur saat udzur |
|---|---|---|---|---|---|
| 1 | 3 rakaat sebelum tidur<br><small>Menjaga qiyam awal malam.</small> | Sudah | 3 rakaat | 1 rakaat (33%), Lebih dari 3 rakaat (plus) | ya |
| 2 | Bangun sebelum adzan Subuh<br><small>Tandai kalau sudah bangun sebelum adzan Subuh.</small> | Sudah | Sudah | Bangun setelah adzan (50%) | tidak |
| 3 | 5 waktu di masjid | Grup | Di masjid, bobot dalam waktu | Subuh: Shalat, tidak di masjid (50%)<br>Dzuhur: Shalat, tidak di masjid (50%)<br>Ashar: Shalat, tidak di masjid (50%)<br>Maghrib: Shalat, tidak di masjid (50%)<br>Isya: Shalat, tidak di masjid (50%) | ya |
| 4 | Dzikir pagi | Sudah | Sudah | Sesudah syuruq (50%) | tidak |
| 5 | Tilawah 5 lembar<br><small>Minimal 5 lembar sehari.</small> | Jumlah | 5 lembar | stepper angka, lebih dari target jadi plus | tidak |
| 6 | Sedekah Subuh | Sudah | Sudah | tidak ada | tidak |
| 7 | Dhuha 4 rakaat | Sudah | 4 rakaat | 2 rakaat (50%), Lebih dari 4 rakaat (plus) | ya |
| 8 | Rawatib 12 rakaat | Grup | Sesuai rakaat, bobot dalam rakaat | Qobliyah Subuh 2 rakaat<br>Qobliyah Dzuhur 4 rakaat: Hanya 2 rakaat (50%)<br>Ba'da Dzuhur 2 rakaat<br>Ba'da Maghrib 2 rakaat<br>Ba'da Isya 2 rakaat | ya |
| 9 | Menulis faidah bermanfaat<br><small>Satu faidah atau insight setiap hari.</small> | Sudah | Sudah | tidak ada | tidak |
| 10 | Jasadiyah 30 menit<br><small>Aktivitas fisik, targetnya tiga kali sepekan.</small> | Sudah | 30 menit, 3 kali sepekan | Kurang dari 30 menit (50%) | tidak |

Witir sengaja diletakkan paling atas karena dikerjakan malam hari, dan hari amalan sudah berganti sejak maghrib.

---

## 5. Daftar Ramadhan

Aktif otomatis selama Ramadhan. Urutannya mengikuti hari amalan yang berganti saat maghrib: dimulai dari tarawih malam ini dan ditutup dengan ifthor saat maghrib berikutnya.

| No | Amalan | Cara | Target | Pilihan lain (nilai) | Gugur saat udzur |
|---|---|---|---|---|---|
| 1 | Sholat tarawih<br><small>Malam ini, sejak maghrib.</small> | Sudah | Sudah | Di rumah (100%), Tidak sampai witir (50%) | ya |
| 2 | Sholat sunnah malam | Sudah | 4 rakaat | 2 rakaat (50%), 6 rakaat atau lebih (plus) | ya |
| 3 | Bangun dan wudhu | Sudah | Sudah | tidak ada | tidak |
| 4 | Istighfar di waktu sahur dan berdoa | Sudah | Sudah | tidak ada | tidak |
| 5 | Sahur dalam keadaan suci<br><small>Sudah berwudhu saat sahur.</small> | Sudah | Sudah | tidak ada | ya |
| 6 | Menu sahur<br><small>Kurma, air, dan makanan yang menguatkan.</small> | Sudah | Sudah | Seadanya (50%) | tidak |
| 7 | Stay di masjid sebelum adzan Subuh | Sudah | Sudah | tidak ada | ya |
| 8 | Jaga waktu syuruq | Sudah | All in, stay, dzikir, tilawah | Dzikir dan tilawah saja (50%) | tidak |
| 9 | Sedekah Subuh | Sudah | Sudah | tidak ada | tidak |
| 10 | Sholat dhuha | Sudah | 4 rakaat | 2 rakaat (50%), 6 rakaat atau lebih (plus) | ya |
| 11 | Shalat rawatib | Grup | Sesuai rakaat, bobot dalam rakaat | Qobliyah Subuh 2 rakaat<br>Qobliyah Dzuhur 4 rakaat: Hanya 2 rakaat (50%)<br>Ba'da Dzuhur 2 rakaat<br>Ba'da Maghrib 2 rakaat<br>Ba'da Isya 2 rakaat | ya |
| 12 | Tilawah<br><small>Target satu juz sehari.</small> | Jumlah | 1 juz | stepper angka, lebih dari target jadi plus | tidak |
| 13 | Dialog iman | Sudah | Sudah | tidak ada | tidak |
| 14 | Tafakur harian | Sudah | Sudah | tidak ada | tidak |
| 15 | Menulis ilmu dan informasi bermanfaat | Sudah | Sudah | tidak ada | tidak |
| 16 | Ifthor ala Nabi<br><small>Saat maghrib, penutup hari ini.</small> | Sudah | Sudah | Tidak dengan kurma (50%) | ya |

Catatan:

- **Tarawih** di urutan pertama karena dikerjakan setelah maghrib, saat hari amalan sudah berganti. Tarawih Kamis malam tercatat di hari amalan Jumat.
- **Ifthor ala Nabi** di urutan terakhir. Ifthor terjadi tepat saat maghrib, jadi biasanya diisi setelah hari berganti, lewat tombol "Lengkapi [hari sebelumnya]".
- Pilihan "Sedang halangan" dari Haizum tidak dipakai lagi. Gantinya mode udzur yang berlaku untuk semua anggota, ditambah tanda gugur saat udzur di setiap amalan.
- Tilawah di Ramadhan memakai target 1 juz. Host bisa menggantinya dengan lembar, misalnya 20 lembar.

---

## 6. Kelompok Tambahan

Hanya muncul di lembar Contoh amalan, tidak otomatis masuk daftar mana pun.

| No | Amalan | Cara | Target | Pilihan lain (nilai) | Gugur saat udzur |
|---|---|---|---|---|---|
| 1 | Dzikir petang | Sudah | Sudah | Sesudah maghrib (50%) | tidak |
| 2 | Membaca Al-Mulk sebelum tidur | Sudah | Sudah | tidak ada | tidak |
| 3 | Qiyamul lail | Sudah | 2 rakaat | Lebih dari 2 rakaat (plus) | ya |
| 4 | Al-Kahfi di hari Jumat | Pekanan | 1 kali | stepper angka | tidak |
| 5 | Membaca buku | Jumlah | 10 halaman | stepper angka, lebih dari target jadi plus | tidak |
| 6 | Berbakti kepada orang tua<br><small>Membantu, menelepon, atau mendoakan.</small> | Sudah | Sudah | tidak ada | tidak |
| 7 | Itikaf malam<br><small>Untuk sepuluh malam terakhir Ramadhan.</small> | Sudah | Sampai Subuh | Sebagian malam (50%) | tidak |
| 8 | Sedekah harian | Sudah | Sudah | tidak ada | tidak |

---

## 7. Perbedaan versi ikhwan, akhwat, dan campur

Versi akhwat dan campur sama. Perbedaannya dengan versi ikhwan:

| Daftar | Ikhwan | Akhwat dan campur |
|---|---|---|
| Harian | 5 waktu di masjid (Di masjid) | Sholat 5 waktu di awal waktu (Di awal waktu) |
| Pemanasan Ramadhan | 5 waktu di masjid (Di masjid) | Sholat 5 waktu di awal waktu (Di awal waktu) |
| Ramadhan | Stay di masjid sebelum adzan Subuh | Tidak tidur lagi setelah Subuh |
| Ramadhan | Jaga waktu syuruq (All in, stay, dzikir, tilawah) | Jaga waktu syuruq (Dzikir dan tilawah sampai syuruq) |

Amalan "Stay di masjid sebelum adzan Subuh" pada versi ikhwan gugur saat udzur. Penggantinya di versi akhwat dan campur tidak gugur.

Udzur berlaku untuk semua anggota, ikhwan maupun akhwat, misalnya saat sakit, safar, atau berhalangan. Host hanya melihat hari itu sebagai tidak dihitung, tanpa keterangan.

---

## 8. Panduan menulis pilihan sendiri

Untuk host yang menyusun amalan dari nol:

1. **Tulis target sebagai tanda sudah.** Contoh "4 rakaat" atau "Di masjid". Anggota akan melihat "Sudah, 4 rakaat".
2. **Pilihan sebagian pakai nilai proporsional kalau ada angka.** 2 dari 4 rakaat berarti 50%. 1 dari 3 rakaat berarti 33%.
3. **Pilihan tanpa angka cukup 50%.** Contoh "Sesudah syuruq" untuk dzikir pagi, atau "Seadanya" untuk menu sahur.
4. **Pakai plus untuk lebih dari target.** Contoh "Lebih dari 4 rakaat". Plus tidak menambah persen, hanya dicatat.
5. **Pakai 100% untuk cara lain yang setara.** Contoh tarawih "Di rumah" untuk anggota yang berhalangan ke masjid.
6. **Pakai grup kalau amalannya terdiri dari beberapa waktu.** Contoh 5 waktu (bobot 1 per waktu) atau rawatib (bobot sesuai rakaat). Tiap bagian boleh punya pilihannya sendiri, misalnya Qobliyah Dzuhur "Hanya 2 rakaat".
7. **Pakai Jumlah kalau yang dihitung adalah angka.** Contoh lembar tilawah atau halaman buku. Raport akan menampilkan totalnya, misalnya "Total 132 lembar, sekitar 6,6 juz".
8. **Nyalakan gugur saat udzur** untuk amalan yang memang tidak dikerjakan saat berhalangan atau sakit, seperti shalat sunnah.
9. **Batasi jumlah amalan harian.** Delapan sampai dua belas amalan sudah cukup. Daftar yang terlalu panjang membuat anggota cepat lelah mengisi.
