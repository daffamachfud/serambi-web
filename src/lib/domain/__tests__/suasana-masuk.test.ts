import { describe, expect, it } from 'vitest'
import { suasanaMasuk } from '../suasana-masuk'

describe('suasanaMasuk', () => {
  it('memakai langit siang dan tanggal Hijriah untuk siang di Bandung', () => {
    const hasil = suasanaMasuk(new Date('2026-12-29T05:00:00.000Z'))
    expect(hasil.langit).toBe('siang')
    expect(hasil.tanggal).toBeGreaterThanOrEqual(1)
    expect(hasil.label).toMatch(/Rajab 1448|Syakban 1448/)
  })

  it('berganti ke langit malam setelah maghrib', () => {
    const hasil = suasanaMasuk(new Date('2026-12-29T12:30:00.000Z'))
    expect(hasil.langit).toBe('malam')
  })
})
