import { contohAkhwat, contohIkhwan } from '@/data/contoh-amalan'
import type { DaftarContoh } from '@/lib/domain/types'

export type UntukHalaqah = 'ikhwan' | 'akhwat' | 'campur'
export type JenisAkunSeed = 'ikhwan' | 'akhwat'

export type AnggotaSeed = {
  id: string
  nama: string
  email: string
  jenis: JenisAkunSeed
  peran: 'anggota' | 'host'
  ikutMengisi: boolean
  sebutan: string | null
}

export type HalaqahSeed = {
  kunci: 'haizum' | 'rahmah' | 'azzahra'
  ruangId: string
  halaqahId: string
  nama: string
  slug: string
  palet: string
  lokasi: string
  deskripsi: string
  tampil: 'tertutup'
  untuk: UntukHalaqah
  jadwal: string
  tempat: string
  lat: string
  lng: string
  bolehMundur: number
  pengingat: string
  daftar: DaftarContoh[]
  anggota: AnggotaSeed[]
}

function idTetap(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
}

export const seedHalaqah: HalaqahSeed[] = [
  {
    kunci: 'haizum',
    ruangId: idTetap(1),
    halaqahId: idTetap(2),
    nama: 'Haizum',
    slug: 'haizum',
    palet: 'haizum',
    lokasi: 'Antapani, Bandung',
    deskripsi:
      'Halaqah pekanan ikhwan. Kajian kitab, setoran yaumiyyah, dan saling menguatkan.',
    tampil: 'tertutup',
    untuk: 'ikhwan',
    jadwal: 'Rabu, 19.30',
    tempat: 'Rumah Fikri, Antapani',
    lat: '-6.913500',
    lng: '107.658000',
    bolehMundur: 2,
    pengingat: '21:00',
    daftar: contohIkhwan,
    anggota: [
      {
        id: idTetap(101),
        nama: 'Hanif',
        email: 'hanif@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'host',
        ikutMengisi: false,
        sebutan: 'Murabbi',
      },
      {
        id: idTetap(102),
        nama: 'Fajar',
        email: 'fajar@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'host',
        ikutMengisi: true,
        sebutan: 'PJ',
      },
      {
        id: idTetap(103),
        nama: 'Raka',
        email: 'raka@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'anggota',
        ikutMengisi: true,
        sebutan: null,
      },
    ],
  },
  {
    kunci: 'rahmah',
    ruangId: idTetap(3),
    halaqahId: idTetap(4),
    nama: 'Ar-Rahmah',
    slug: 'ar-rahmah',
    palet: 'rahmah',
    lokasi: 'Cicaheum, Bandung',
    deskripsi: 'Halaqah pekanan ikhwan pekerja muda, kumpul tiap Jumat malam.',
    tampil: 'tertutup',
    untuk: 'ikhwan',
    jadwal: 'Jumat, 20.00',
    tempat: 'Musala kantor, Cicaheum',
    lat: '-6.903000',
    lng: '107.657000',
    bolehMundur: 1,
    pengingat: '21:30',
    daftar: contohIkhwan,
    anggota: [
      {
        id: idTetap(101),
        nama: 'Hanif',
        email: 'hanif@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'host',
        ikutMengisi: false,
        sebutan: 'Murabbi',
      },
      {
        id: idTetap(104),
        nama: 'Umar',
        email: 'umar@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'host',
        ikutMengisi: true,
        sebutan: 'PJ',
      },
      {
        id: idTetap(105),
        nama: 'Hasan',
        email: 'hasan@seed.serambi.test',
        jenis: 'ikhwan',
        peran: 'anggota',
        ikutMengisi: true,
        sebutan: null,
      },
    ],
  },
  {
    kunci: 'azzahra',
    ruangId: idTetap(5),
    halaqahId: idTetap(6),
    nama: 'Az-Zahra',
    slug: 'az-zahra',
    palet: 'azzahra',
    lokasi: 'Dago, Bandung',
    deskripsi: 'Halaqah pekanan akhwat mahasiswi.',
    tampil: 'tertutup',
    untuk: 'akhwat',
    jadwal: 'Sabtu, 15.30',
    tempat: 'Rumah Nadia, Dago',
    lat: '-6.870500',
    lng: '107.613500',
    bolehMundur: 2,
    pengingat: '21:00',
    daftar: contohAkhwat,
    anggota: [
      {
        id: idTetap(201),
        nama: 'Nur Aini',
        email: 'nuraini@seed.serambi.test',
        jenis: 'akhwat',
        peran: 'host',
        ikutMengisi: false,
        sebutan: 'Murabbiyah',
      },
      {
        id: idTetap(202),
        nama: 'Nadia',
        email: 'nadia@seed.serambi.test',
        jenis: 'akhwat',
        peran: 'anggota',
        ikutMengisi: true,
        sebutan: null,
      },
      {
        id: idTetap(203),
        nama: 'Nisa',
        email: 'nisa@seed.serambi.test',
        jenis: 'akhwat',
        peran: 'anggota',
        ikutMengisi: true,
        sebutan: null,
      },
    ],
  },
]

export function idDaftar(halaqahKe: number, daftarKe: number): string {
  return idTetap(1000 + halaqahKe * 10 + daftarKe)
}

export function idAmalan(
  halaqahKe: number,
  daftarKe: number,
  amalanKe: number,
): string {
  return idTetap(10000 + halaqahKe * 1000 + daftarKe * 50 + amalanKe)
}
