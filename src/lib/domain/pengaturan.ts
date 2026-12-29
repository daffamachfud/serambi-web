import { kotaHalaqah, type RingkasHalaqah, type Untuk } from './halaqah'
import { tanggalMasehi } from './hari-ini'
import type { GeserBulan } from './hijriah'
import type { JenisAkun } from './profil'

export const ACUAN = ['ummul_qura', 'pemerintah_ri', 'muhammadiyah'] as const

export type Acuan = (typeof ACUAN)[number]

export const OPSI_ACUAN: Record<Acuan, { nama: string; keterangan: string }> = {
  ummul_qura: {
    nama: 'Ummul Qura',
    keterangan: 'Hisab, dipakai kalender umum',
  },
  pemerintah_ri: {
    nama: 'Pemerintah RI',
    keterangan: 'Mengikuti sidang isbat Kemenag',
  },
  muhammadiyah: {
    nama: 'Muhammadiyah',
    keterangan: 'Kalender Hijriah Global Tunggal',
  },
}

export type UbahHalaqah = Partial<{
  nama: string
  lokasi: string
  tampil: RingkasHalaqah['tampil']
  untuk: Untuk
  jadwal: string
  tempat: string
  acuan: Acuan
  awalBulan: { kunci: string; geser: number }
  bolehMundur: number
  lat: number
  lng: number
  zonaWaktu: string
}>

export type UbahPeran = Partial<{ sebutan: string; ikutMengisi: boolean }>

export type DataPengaturan = Required<Omit<UbahHalaqah, 'awalBulan'>> & {
  id: string
  geserBulan: GeserBulan
  sebutan: string | null
  ikutMengisi: boolean
}

export function namaAcuan(acuan: string | undefined): string {
  return (OPSI_ACUAN[acuan as Acuan] ?? OPSI_ACUAN.pemerintah_ri).nama
}

export function susunLokasi(daerah: string, kota: string): string {
  const d = daerah.trim()
  return d && d.toLowerCase() !== kota.toLowerCase() ? `${d}, ${kota}` : kota
}

// Kebalikan susunLokasi. Kota kosong kalau lokasi tidak memakai kota di daftar.
export function pisahLokasi(lokasi: string): { kota: string; daerah: string } {
  const bagian = lokasi.split(',').map((x) => x.trim())
  const akhir = bagian.at(-1)?.toLowerCase()
  const kota = kotaHalaqah.find((k) => k.nama.toLowerCase() === akhir)
  if (!kota) return { kota: '', daerah: lokasi }
  return { kota: kota.id, daerah: bagian.slice(0, -1).join(', ') }
}

export type OpsiSebutan = {
  nama: string
  keterangan: string
  ikutMengisi: boolean
}

export function sebutanPemimpin(untuk: Untuk, jenis: JenisAkun): string {
  return untuk === 'akhwat' || (untuk === 'campur' && jenis === 'akhwat')
    ? 'Murabbiyah'
    : 'Murabbi'
}

export function opsiSebutan(pemimpin: string): OpsiSebutan[] {
  return [
    {
      nama: pemimpin,
      keterangan: 'Memantau dan mengatur, biasanya tidak ikut mengisi',
      ikutMengisi: false,
    },
    {
      nama: 'PJ',
      keterangan: 'Penanggung jawab halaqah, ikut mengisi seperti anggota',
      ikutMengisi: true,
    },
    {
      nama: 'Koordinator',
      keterangan: 'Untuk grup yang dikelola teman sebaya',
      ikutMengisi: true,
    },
    {
      nama: 'Pendamping',
      keterangan: 'Untuk mentoring kampus atau sekolah',
      ikutMengisi: true,
    },
    { nama: 'Host', keterangan: 'Sebutan netral', ikutMengisi: true },
  ]
}

export function tanggalLengkap(hari: string): string {
  return `${tanggalMasehi(hari)} ${hari.slice(0, 4)}`
}
