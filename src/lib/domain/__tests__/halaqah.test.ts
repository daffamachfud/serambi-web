import { describe, expect, it } from 'vitest'
import {
  peranDariHalaqah,
  pilihanUntuk,
  sesuaiHalaqah,
  tujuanUndangan,
  type RingkasHalaqah,
} from '../halaqah'
import { hariAmalan, waktuMaghrib } from '../maghrib'

const dasar: RingkasHalaqah = {
  id: '1',
  nama: 'Haizum',
  lokasi: 'Bandung',
  tampil: 'tertutup',
  palet: 'haizum',
  jadwal: '',
}

describe('halaqah', () => {
  it('membatasi pilihan halaqah sesuai jenis akun', () => {
    expect(pilihanUntuk('ikhwan')).toEqual(['ikhwan', 'campur'])
    expect(pilihanUntuk('akhwat')).toEqual(['akhwat', 'campur'])
    expect(sesuaiHalaqah('ikhwan', 'ikhwan')).toBe(true)
    expect(sesuaiHalaqah('ikhwan', 'akhwat')).toBe(false)
    expect(sesuaiHalaqah('akhwat', 'campur')).toBe(true)
  })

  it('menggabungkan peran dari beberapa halaqah', () => {
    expect(peranDariHalaqah([])).toEqual({ mengisi: false, host: false })
    expect(
      peranDariHalaqah([
        { ...dasar, peran: 'host', ikutMengisi: false },
        { ...dasar, id: '2', peran: 'anggota', ikutMengisi: true },
      ]),
    ).toEqual({ mengisi: true, host: true })
  })

  it('hanya menerima tujuan undangan di dalam aplikasi', () => {
    const token = 'abcdefghijklmnopqrstuvwxyz'
    expect(tujuanUndangan(`/u/${token}`)).toBe(`/u/${token}`)
    expect(tujuanUndangan(undefined)).toBeNull()
    expect(tujuanUndangan('https://contoh.com')).toBeNull()
    expect(tujuanUndangan(`//contoh.com/u/${token}`)).toBeNull()
    expect(tujuanUndangan(`/u/${token}/../profil`)).toBeNull()
    expect(tujuanUndangan('/u/pendek')).toBeNull()
  })
})

describe('maghrib', () => {
  const jakarta = { lat: -6.2088, lng: 106.8456, zonaWaktu: 'Asia/Jakarta' }

  it('menghitung maghrib Jakarta dan kota di zona lain', () => {
    const jam = (d: Date, zona: string) =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone: zona,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(d)

    const j = jam(waktuMaghrib(jakarta, '2026-12-23'), jakarta.zonaWaktu)
    expect(j >= '17:55' && j <= '18:15').toBe(true)

    const makassar = {
      lat: -5.1477,
      lng: 119.4327,
      zonaWaktu: 'Asia/Makassar',
    }
    const m = jam(waktuMaghrib(makassar, '2026-12-23'), makassar.zonaWaktu)
    expect(m >= '18:05' && m <= '18:30').toBe(true)
  })

  it('mengganti hari amalan saat maghrib', () => {
    const maghrib = waktuMaghrib(jakarta, '2026-12-23')
    expect(hariAmalan(new Date(maghrib.getTime() - 60_000), jakarta)).toBe(
      '2026-12-23',
    )
    expect(hariAmalan(maghrib, jakarta)).toBe('2026-12-24')
    expect(hariAmalan(new Date('2026-12-31T12:00:00Z'), jakarta)).toBe(
      '2027-01-01',
    )
  })

  it('tetap memberi waktu di wilayah kutub', () => {
    const kutub = { lat: 89, lng: 0, zonaWaktu: 'UTC' }
    expect(Number.isNaN(waktuMaghrib(kutub, '2026-06-21').getTime())).toBe(
      false,
    )
  })
})
