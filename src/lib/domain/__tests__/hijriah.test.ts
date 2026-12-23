import { describe, expect, it } from 'vitest'
import { hijriah, labelHijriah, namaBulan } from '../hijriah'

describe('hijriah', () => {
  it('cocok dengan acuan Ummul Qura tanpa geser', () => {
    expect(hijriah('2026-12-23', { geserHari: 0 })).toEqual({
      tahun: 1448,
      bulan: 7,
      tanggal: 14,
    })
    expect(hijriah('2027-02-08', { geserHari: 0 })).toEqual({
      tahun: 1448,
      bulan: 9,
      tanggal: 1,
    })
    expect(hijriah('2027-02-19', { geserHari: 0 })).toEqual({
      tahun: 1448,
      bulan: 9,
      tanggal: 12,
    })
    expect(hijriah('2027-03-09', { geserHari: 0 })).toEqual({
      tahun: 1448,
      bulan: 10,
      tanggal: 1,
    })
  })

  it('geser -1 membuat 1 Ramadhan jatuh pada 9 Februari 2027', () => {
    expect(hijriah('2027-02-09', { geserHari: -1 })).toEqual({
      tahun: 1448,
      bulan: 9,
      tanggal: 1,
    })
  })

  it('memakai ejaan nama bulan di spesifikasi', () => {
    expect(namaBulan(7)).toBe('Rajab')
    expect(namaBulan(9)).toBe('Ramadhan')
    expect(labelHijriah({ tahun: 1448, bulan: 7, tanggal: 14 })).toBe(
      '14 Rajab 1448',
    )
  })
})
