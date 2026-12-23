import { describe, expect, it } from 'vitest'
import { awalPekan, tambahHari, tanggalDiZona } from '../waktu'

describe('waktu', () => {
  it('menambah hari tanpa memakai jam lokal', () => {
    expect(tambahHari('2026-12-23', 1)).toBe('2026-12-24')
    expect(tambahHari('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('membaca tanggal di zona Asia/Jakarta', () => {
    const malamUtc = new Date('2026-12-23T18:30:00Z')
    expect(tanggalDiZona(malamUtc, 'Asia/Jakarta')).toBe('2026-12-24')
  })

  it('awal pekan jatuh di Senin', () => {
    expect(awalPekan('2026-12-23')).toBe('2026-12-21')
    expect(awalPekan('2026-12-21')).toBe('2026-12-21')
    expect(awalPekan('2026-12-27')).toBe('2026-12-21')
  })
})
