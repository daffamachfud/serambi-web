import type { GeserBulan } from './hijriah'
import type { JenisAkun } from './profil'

export type Untuk = 'ikhwan' | 'akhwat' | 'campur'

export type RingkasHalaqah = {
  id: string
  nama: string
  lokasi: string
  tampil: 'publik' | 'tertutup' | 'tersembunyi'
  palet: string
  jadwal: string
  peran?: 'anggota' | 'host'
  sebutan?: string | null
  ikutMengisi?: boolean
  jumlahAnggota?: number
  jumlahPermintaan?: number
  menunggu?: boolean
  permintaanId?: string
}

export type OrangHalaqah = {
  id: string
  nama: string
  peran: 'anggota' | 'host'
  sebutan: string | null
  ikutMengisi: boolean
  saya: boolean
}

export type DetailHalaqah = RingkasHalaqah & {
  jenisRuang: string
  deskripsi: string
  anggotaSaya: boolean
  hostSaya: boolean
  permintaanId?: string | undefined
  tempat?: string
  acuan?: string
  geserBulan?: GeserBulan
  lat?: number
  lng?: number
  zonaWaktu?: string
  sudahIsi?: number
  orang?: OrangHalaqah[]
  untuk?: Untuk
  permintaan?: { id: string; nama: string; pesan: string }[]
  undangan?: {
    id: string
    token: string
    peran: 'anggota' | 'host'
    sebutan: string | null
  }[]
}

export type InfoUndangan = {
  halaqahId: string
  nama: string
  lokasi: string
  tampil: string
  palet: string
  jadwal: string
  peran: 'anggota' | 'host'
  pengundang: string
  sudahAnggota: boolean
}

export const kotaHalaqah = [
  {
    id: 'bandung',
    nama: 'Bandung',
    lat: -6.9175,
    lng: 107.6191,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'jakarta',
    nama: 'Jakarta',
    lat: -6.2088,
    lng: 106.8456,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'yogyakarta',
    nama: 'Yogyakarta',
    lat: -7.7956,
    lng: 110.3695,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'surabaya',
    nama: 'Surabaya',
    lat: -7.2575,
    lng: 112.7521,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'semarang',
    nama: 'Semarang',
    lat: -6.9667,
    lng: 110.4167,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'medan',
    nama: 'Medan',
    lat: 3.5952,
    lng: 98.6722,
    zona: 'Asia/Jakarta',
  },
  {
    id: 'makassar',
    nama: 'Makassar',
    lat: -5.1477,
    lng: 119.4327,
    zona: 'Asia/Makassar',
  },
  {
    id: 'denpasar',
    nama: 'Denpasar',
    lat: -8.6705,
    lng: 115.2126,
    zona: 'Asia/Makassar',
  },
  {
    id: 'jayapura',
    nama: 'Jayapura',
    lat: -2.5916,
    lng: 140.669,
    zona: 'Asia/Jayapura',
  },
] as const

export function pilihanUntuk(jenis: JenisAkun): Untuk[] {
  return [jenis, 'campur']
}

export function sesuaiHalaqah(jenis: JenisAkun, untuk: Untuk): boolean {
  return untuk === 'campur' || untuk === jenis
}

export function peranDariHalaqah(daftar: RingkasHalaqah[]) {
  return {
    mengisi: daftar.some((h) => h.ikutMengisi === true),
    host: daftar.some((h) => h.peran === 'host'),
  }
}

export function tujuanUndangan(nilai: unknown): string | null {
  if (typeof nilai !== 'string') return null
  return /^\/u\/[A-Za-z0-9_-]{16,128}$/.test(nilai) ? nilai : null
}
