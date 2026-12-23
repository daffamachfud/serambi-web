import { describe, expect, it } from 'vitest'
import { seedHalaqah } from '../seed-halaqah'

describe('seed halaqah', () => {
  it('Haizum dan Ar-Rahmah ikhwan, Az-Zahra akhwat', () => {
    expect(seedHalaqah.map((h) => [h.nama, h.untuk])).toEqual([
      ['Haizum', 'ikhwan'],
      ['Ar-Rahmah', 'ikhwan'],
      ['Az-Zahra', 'akhwat'],
    ])
  })

  it('anggota seed sesuai jenis halaqah', () => {
    for (const halaqah of seedHalaqah) {
      expect(halaqah.daftar.some((d) => d.bulanHijriah === null)).toBe(true)
      for (const anggota of halaqah.anggota) {
        expect(anggota.jenis).toBe(halaqah.untuk)
      }
    }
  })
})
