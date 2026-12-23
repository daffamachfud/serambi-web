// Contoh daftar amalan Serambi, disusun dari data Haizum.
// Dipakai saat host memilih "Pakai contoh Serambi" dan untuk seed.
// Bentuk data mengikuti docs/spesifikasi-teknis.md bagian 4.1.

import type { AmalanContoh, DaftarContoh } from '@/lib/domain/types'

export const contohIkhwan: DaftarContoh[] = [
  {
    nama: 'Harian',
    bulanHijriah: null,
    amalan: [
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: '5 waktu di masjid',
        jenis: 'grup',
        tanda: 'Di masjid',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Puasa sunnah',
        jenis: 'pekanan',
        gugurSaatUdzur: true,
        target: 2,
        satuan: 'hari',
      },
      {
        nama: "Khatam Al-Qur'an",
        jenis: 'bulanan',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'kali',
      },
    ],
  },
  {
    nama: 'Pemanasan Ramadhan',
    bulanHijriah: 8,
    amalan: [
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: '5 waktu di masjid',
        jenis: 'grup',
        tanda: 'Di masjid',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-masjid',
                nama: 'Shalat, tidak di masjid',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Rawatib 12 rakaat',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
  {
    nama: 'Ramadhan',
    bulanHijriah: 9,
    amalan: [
      {
        nama: 'Sholat tarawih',
        jenis: 'satu',
        keterangan: 'Malam ini, sejak maghrib.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'di-rumah',
            nama: 'Di rumah',
            nilai: 1,
          },
          {
            id: 'tidak-sampai-witir',
            nama: 'Tidak sampai witir',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat sunnah malam',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun dan wudhu',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Istighfar di waktu sahur dan berdoa',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sahur dalam keadaan suci',
        jenis: 'satu',
        keterangan: 'Sudah berwudhu saat sahur.',
        gugurSaatUdzur: true,
        pilihan: [],
      },
      {
        nama: 'Menu sahur',
        jenis: 'satu',
        keterangan: 'Kurma, air, dan makanan yang menguatkan.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'seadanya',
            nama: 'Seadanya',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Stay di masjid sebelum adzan Subuh',
        jenis: 'satu',
        gugurSaatUdzur: true,
        pilihan: [],
      },
      {
        nama: 'Jaga waktu syuruq',
        jenis: 'satu',
        tanda: 'All in, stay, dzikir, tilawah',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'dzikir-dan-tilawah-saja',
            nama: 'Dzikir dan tilawah saja',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sholat dhuha',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Tilawah',
        jenis: 'jumlah',
        keterangan: 'Target satu juz sehari.',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'juz',
      },
      {
        nama: 'Dialog iman',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Tafakur harian',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Menulis ilmu dan informasi bermanfaat',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Ifthor ala Nabi',
        jenis: 'satu',
        keterangan: 'Saat maghrib, penutup hari ini.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'tidak-dengan-kurma',
            nama: 'Tidak dengan kurma',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
]

export const contohAkhwat: DaftarContoh[] = [
  {
    nama: 'Harian',
    bulanHijriah: null,
    amalan: [
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat 5 waktu di awal waktu',
        jenis: 'grup',
        tanda: 'Di awal waktu',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Puasa sunnah',
        jenis: 'pekanan',
        gugurSaatUdzur: true,
        target: 2,
        satuan: 'hari',
      },
      {
        nama: "Khatam Al-Qur'an",
        jenis: 'bulanan',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'kali',
      },
    ],
  },
  {
    nama: 'Pemanasan Ramadhan',
    bulanHijriah: 8,
    amalan: [
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat 5 waktu di awal waktu',
        jenis: 'grup',
        tanda: 'Di awal waktu',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Rawatib 12 rakaat',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
  {
    nama: 'Ramadhan',
    bulanHijriah: 9,
    amalan: [
      {
        nama: 'Sholat tarawih',
        jenis: 'satu',
        keterangan: 'Malam ini, sejak maghrib.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'di-rumah',
            nama: 'Di rumah',
            nilai: 1,
          },
          {
            id: 'tidak-sampai-witir',
            nama: 'Tidak sampai witir',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat sunnah malam',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun dan wudhu',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Istighfar di waktu sahur dan berdoa',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sahur dalam keadaan suci',
        jenis: 'satu',
        keterangan: 'Sudah berwudhu saat sahur.',
        gugurSaatUdzur: true,
        pilihan: [],
      },
      {
        nama: 'Menu sahur',
        jenis: 'satu',
        keterangan: 'Kurma, air, dan makanan yang menguatkan.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'seadanya',
            nama: 'Seadanya',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tidak tidur lagi setelah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jaga waktu syuruq',
        jenis: 'satu',
        tanda: 'Dzikir dan tilawah sampai syuruq',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'dzikir-dan-tilawah-saja',
            nama: 'Dzikir dan tilawah saja',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sholat dhuha',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Tilawah',
        jenis: 'jumlah',
        keterangan: 'Target satu juz sehari.',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'juz',
      },
      {
        nama: 'Dialog iman',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Tafakur harian',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Menulis ilmu dan informasi bermanfaat',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Ifthor ala Nabi',
        jenis: 'satu',
        keterangan: 'Saat maghrib, penutup hari ini.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'tidak-dengan-kurma',
            nama: 'Tidak dengan kurma',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
]

export const contohCampur: DaftarContoh[] = [
  {
    nama: 'Harian',
    bulanHijriah: null,
    amalan: [
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat 5 waktu di awal waktu',
        jenis: 'grup',
        tanda: 'Di awal waktu',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Puasa sunnah',
        jenis: 'pekanan',
        gugurSaatUdzur: true,
        target: 2,
        satuan: 'hari',
      },
      {
        nama: "Khatam Al-Qur'an",
        jenis: 'bulanan',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'kali',
      },
    ],
  },
  {
    nama: 'Pemanasan Ramadhan',
    bulanHijriah: 8,
    amalan: [
      {
        nama: '3 rakaat sebelum tidur',
        jenis: 'satu',
        tanda: '3 rakaat',
        keterangan: 'Menjaga qiyam awal malam.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '1-rakaat',
            nama: '1 rakaat',
            nilai: 0.33,
          },
          {
            id: 'lebih-dari-3-rakaat',
            nama: 'Lebih dari 3 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun sebelum adzan Subuh',
        jenis: 'satu',
        keterangan: 'Tandai kalau sudah bangun sebelum adzan Subuh.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'bangun-setelah-adzan',
            nama: 'Bangun setelah adzan',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat 5 waktu di awal waktu',
        jenis: 'grup',
        tanda: 'Di awal waktu',
        gugurSaatUdzur: true,
        satuan: 'waktu',
        bagian: [
          {
            id: 'subuh',
            nama: 'Subuh',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'dzuhur',
            nama: 'Dzuhur',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ashar',
            nama: 'Ashar',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'maghrib',
            nama: 'Maghrib',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'isya',
            nama: 'Isya',
            bobot: 1,
            pilihan: [
              {
                id: 'shalat-tidak-di-awal-waktu',
                nama: 'Shalat, tidak di awal waktu',
                nilai: 0.5,
              },
            ],
          },
        ],
      },
      {
        nama: 'Dzikir pagi',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'sesudah-syuruq',
            nama: 'Sesudah syuruq',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tilawah 5 lembar',
        jenis: 'jumlah',
        keterangan: 'Minimal 5 lembar sehari.',
        gugurSaatUdzur: false,
        target: 5,
        satuan: 'lembar',
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Dhuha 4 rakaat',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: 'lebih-dari-4-rakaat',
            nama: 'Lebih dari 4 rakaat',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Rawatib 12 rakaat',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Menulis faidah bermanfaat',
        jenis: 'satu',
        keterangan: 'Satu faidah atau insight setiap hari.',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jasadiyah 30 menit',
        jenis: 'satu',
        tanda: '30 menit',
        keterangan: 'Aktivitas fisik, targetnya tiga kali sepekan.',
        gugurSaatUdzur: false,
        targetSepekan: 3,
        pilihan: [
          {
            id: 'kurang-dari-30-menit',
            nama: 'Kurang dari 30 menit',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
  {
    nama: 'Ramadhan',
    bulanHijriah: 9,
    amalan: [
      {
        nama: 'Sholat tarawih',
        jenis: 'satu',
        keterangan: 'Malam ini, sejak maghrib.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'di-rumah',
            nama: 'Di rumah',
            nilai: 1,
          },
          {
            id: 'tidak-sampai-witir',
            nama: 'Tidak sampai witir',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sholat sunnah malam',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Bangun dan wudhu',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Istighfar di waktu sahur dan berdoa',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sahur dalam keadaan suci',
        jenis: 'satu',
        keterangan: 'Sudah berwudhu saat sahur.',
        gugurSaatUdzur: true,
        pilihan: [],
      },
      {
        nama: 'Menu sahur',
        jenis: 'satu',
        keterangan: 'Kurma, air, dan makanan yang menguatkan.',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'seadanya',
            nama: 'Seadanya',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Tidak tidur lagi setelah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Jaga waktu syuruq',
        jenis: 'satu',
        tanda: 'Dzikir dan tilawah sampai syuruq',
        gugurSaatUdzur: false,
        pilihan: [
          {
            id: 'dzikir-dan-tilawah-saja',
            nama: 'Dzikir dan tilawah saja',
            nilai: 0.5,
          },
        ],
      },
      {
        nama: 'Sedekah Subuh',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Sholat dhuha',
        jenis: 'satu',
        tanda: '4 rakaat',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: '2-rakaat',
            nama: '2 rakaat',
            nilai: 0.5,
          },
          {
            id: '6-rakaat-atau-lebih',
            nama: '6 rakaat atau lebih',
            nilai: 'plus',
          },
        ],
      },
      {
        nama: 'Shalat rawatib',
        jenis: 'grup',
        tanda: 'Sesuai rakaat',
        gugurSaatUdzur: true,
        satuan: 'rakaat',
        bagian: [
          {
            id: 'qobliyah-subuh',
            nama: 'Qobliyah Subuh',
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'qobliyah-dzuhur',
            nama: 'Qobliyah Dzuhur',
            bobot: 4,
            pilihan: [
              {
                id: 'hanya-2-rakaat',
                nama: 'Hanya 2 rakaat',
                nilai: 0.5,
              },
            ],
          },
          {
            id: 'ba-da-dzuhur',
            nama: "Ba'da Dzuhur",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-maghrib',
            nama: "Ba'da Maghrib",
            bobot: 2,
            pilihan: [],
          },
          {
            id: 'ba-da-isya',
            nama: "Ba'da Isya",
            bobot: 2,
            pilihan: [],
          },
        ],
      },
      {
        nama: 'Tilawah',
        jenis: 'jumlah',
        keterangan: 'Target satu juz sehari.',
        gugurSaatUdzur: false,
        target: 1,
        satuan: 'juz',
      },
      {
        nama: 'Dialog iman',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Tafakur harian',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Menulis ilmu dan informasi bermanfaat',
        jenis: 'satu',
        gugurSaatUdzur: false,
        pilihan: [],
      },
      {
        nama: 'Ifthor ala Nabi',
        jenis: 'satu',
        keterangan: 'Saat maghrib, penutup hari ini.',
        gugurSaatUdzur: true,
        pilihan: [
          {
            id: 'tidak-dengan-kurma',
            nama: 'Tidak dengan kurma',
            nilai: 0.5,
          },
        ],
      },
    ],
  },
]

// Hanya muncul di lembar Contoh amalan, tidak otomatis masuk daftar.
export const pustakaTambahan: AmalanContoh[] = [
  {
    nama: 'Dzikir petang',
    jenis: 'satu',
    gugurSaatUdzur: false,
    pilihan: [
      {
        id: 'sesudah-maghrib',
        nama: 'Sesudah maghrib',
        nilai: 0.5,
      },
    ],
  },
  {
    nama: 'Membaca Al-Mulk sebelum tidur',
    jenis: 'satu',
    gugurSaatUdzur: false,
    pilihan: [],
  },
  {
    nama: 'Qiyamul lail',
    jenis: 'satu',
    tanda: '2 rakaat',
    gugurSaatUdzur: true,
    pilihan: [
      {
        id: 'lebih-dari-2-rakaat',
        nama: 'Lebih dari 2 rakaat',
        nilai: 'plus',
      },
    ],
  },
  {
    nama: 'Al-Kahfi di hari Jumat',
    jenis: 'pekanan',
    gugurSaatUdzur: false,
    target: 1,
    satuan: 'kali',
  },
  {
    nama: 'Membaca buku',
    jenis: 'jumlah',
    gugurSaatUdzur: false,
    target: 10,
    satuan: 'halaman',
  },
  {
    nama: 'Berbakti kepada orang tua',
    jenis: 'satu',
    keterangan: 'Membantu, menelepon, atau mendoakan.',
    gugurSaatUdzur: false,
    pilihan: [],
  },
  {
    nama: 'Itikaf malam',
    jenis: 'satu',
    tanda: 'Sampai Subuh',
    keterangan: 'Untuk sepuluh malam terakhir Ramadhan.',
    gugurSaatUdzur: false,
    pilihan: [
      {
        id: 'sebagian-malam',
        nama: 'Sebagian malam',
        nilai: 0.5,
      },
    ],
  },
  {
    nama: 'Sedekah harian',
    jenis: 'satu',
    gugurSaatUdzur: false,
    pilihan: [],
  },
]
