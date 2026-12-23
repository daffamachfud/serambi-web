import { describe, expect, it } from 'vitest'
import { pathBulan } from '../bulan'
import { kunciBulan, kunciPekan } from '../periode'
import { cn } from '../../utils/cn'

describe('pathBulan', () => {
  it('menggambar fase naik, purnama, dan turun', () => {
    expect(pathBulan(1, 20)).toContain('A')
    expect(pathBulan(8, 20)).toContain('A20 20')
    expect(pathBulan(15, 20)).toMatch(/M0 -20A20 20/)
    expect(pathBulan(22, 20)).toContain('A')
    expect(pathBulan(29, 20)).toContain('A')
    expect(pathBulan(0, 20)).toContain('A')
    expect(pathBulan(30, 20)).toContain('A')
  })
})

describe('periode', () => {
  it('membuat kunci pekan dan bulan', () => {
    expect(kunciPekan('2026-12-23')).toBe('2026-12-21')
    expect(kunciBulan({ tahun: 1448, bulan: 7, tanggal: 14 })).toBe('1448-07')
  })
})

describe('cn', () => {
  it('menggabungkan kelas yang ada', () => {
    expect(cn('a', false, 'b', null)).toBe('a b')
  })
})
