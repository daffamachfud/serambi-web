import { describe, expect, it } from 'vitest'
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

describe('tanggal', () => {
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
