import { describe, expect, it } from 'vitest'
import { hijriah } from '../hijriah'
import * as p from '../pengaturan'

describe('lokasi halaqah', () => {
  it('menyusun dan memisahkan daerah dan kota', () => {
    expect(p.susunLokasi('Antapani', 'Bandung')).toBe('Antapani, Bandung')
    expect(p.susunLokasi(' ', 'Bandung')).toBe('Bandung')
    expect(p.susunLokasi('bandung', 'Bandung')).toBe('Bandung')
    expect(p.pisahLokasi('Antapani, Bandung')).toEqual({
      kota: 'bandung',
      daerah: 'Antapani',
    })
    expect(p.pisahLokasi('Bandung')).toEqual({ kota: 'bandung', daerah: '' })
    expect(p.pisahLokasi('Jl. Asia, Dago, Bandung').daerah).toBe(
      'Jl. Asia, Dago',
    )
  })

  it('mempertahankan lokasi di luar daftar kota', () => {
    expect(p.pisahLokasi('Garut')).toEqual({ kota: '', daerah: 'Garut' })
    expect(p.pisahLokasi('')).toEqual({ kota: '', daerah: '' })
  })
})

describe('awal bulan', () => {
  it('mengikuti geser tanggal', () => {
    expect(p.awalBulan(9, '2026-12-28', 0)).toBe('2027-02-08')
    expect(p.awalBulan(9, '2026-12-28', -1)).toBe('2027-02-09')
    expect(p.awalBulan(9, '2026-12-28', 1)).toBe('2027-02-07')
  })

  it('memakai bulan yang sedang berjalan', () => {
    expect(p.awalBulan(9, '2027-02-08', 0)).toBe('2027-02-08')
    expect(p.awalBulan(9, '2027-02-19', 0)).toBe('2027-02-08')
  })

  it('pindah ke tahun berikutnya setelah bulan itu lewat', () => {
    const awal = p.awalBulan(9, '2027-03-09', 0)
    expect(hijriah(awal, { geserHari: 0 })).toEqual({
      tahun: 1449,
      bulan: 9,
      tanggal: 1,
    })
  })

  it('menulis tanggal lengkap', () => {
    expect(p.tanggalLengkap('2027-02-08')).toBe('Senin, 8 Februari 2027')
  })
})

describe('sebutan dan acuan', () => {
  it('menyesuaikan sebutan pemimpin', () => {
    expect(p.sebutanPemimpin('akhwat', 'akhwat')).toBe('Murabbiyah')
    expect(p.sebutanPemimpin('campur', 'akhwat')).toBe('Murabbiyah')
    expect(p.sebutanPemimpin('campur', 'ikhwan')).toBe('Murabbi')
    expect(p.opsiSebutan('Murabbi').map((x) => x.nama)).toEqual([
      'Murabbi',
      'PJ',
      'Koordinator',
      'Pendamping',
      'Host',
    ])
  })

  it('memberi nama acuan', () => {
    expect(p.namaAcuan('muhammadiyah')).toBe('Muhammadiyah')
    expect(p.namaAcuan(undefined)).toBe('Pemerintah RI')
  })
})
