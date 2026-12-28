import { kotaHalaqah, type RingkasHalaqah, type Untuk } from './halaqah'
import { tanggalMasehi } from './hari-ini'
import { hijriah } from './hijriah'
import type { JenisAkun } from './profil'
import { tambahHari } from './waktu'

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
  geserHari: number
  bolehMundur: number
  lat: number
  lng: number
  zonaWaktu: string
}>

export type UbahPeran = Partial<{ sebutan: string; ikutMengisi: boolean }>

export type DataPengaturan = Required<UbahHalaqah> & {
  id: string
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

// Hari pertama bulan itu: yang sedang berjalan, atau yang berikutnya.
export function awalBulan(
  bulan: number,
  hari: string,
  geserHari: number,
): string {
  const kini = hijriah(hari, { geserHari })
  let d = hari
  if (kini.bulan === bulan) return tambahHari(hari, 1 - kini.tanggal)
  while (hijriah(d, { geserHari }).bulan !== bulan) d = tambahHari(d, 1)
  return d
}

export function tanggalLengkap(hari: string): string {
  return `${tanggalMasehi(hari)} ${hari.slice(0, 4)}`
}
