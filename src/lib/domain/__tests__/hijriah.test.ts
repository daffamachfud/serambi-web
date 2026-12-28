import { describe, expect, it } from 'vitest'
import { daftarBulan, hijriah, labelHijriah, namaBulan } from '../hijriah'
import { tambahHari } from '../waktu'

describe('hijriah', () => {
  it('cocok dengan acuan Ummul Qura tanpa geser', () => {
    expect(hijriah('2026-12-23', { geserBulan: {} })).toEqual({
      tahun: 1448,
      bulan: 7,
      tanggal: 14,
    })
    expect(hijriah('2027-02-08', { geserBulan: {} })).toEqual({
      tahun: 1448,
      bulan: 9,
      tanggal: 1,
    })
    expect(hijriah('2027-02-19', { geserBulan: {} })).toEqual({
      tahun: 1448,
      bulan: 9,
      tanggal: 12,
    })
    expect(hijriah('2027-03-09', { geserBulan: {} })).toEqual({
      tahun: 1448,
      bulan: 10,
      tanggal: 1,
    })
  })

  it('menggeser awal satu bulan tanpa mengubah bulan lain', () => {
    const lambat = { geserBulan: { '1448-09': 1 } }
    expect(labelHijriah(hijriah('2027-02-07', lambat))).toBe('30 Syakban 1448')
    expect(labelHijriah(hijriah('2027-02-08', lambat))).toBe('31 Syakban 1448')
    expect(labelHijriah(hijriah('2027-02-09', lambat))).toBe('1 Ramadhan 1448')
    expect(labelHijriah(hijriah('2027-03-08', lambat))).toBe('28 Ramadhan 1448')
    expect(labelHijriah(hijriah('2027-03-09', lambat))).toBe('1 Syawal 1448')

    const awal = { geserBulan: { '1448-09': -1 } }
    expect(labelHijriah(hijriah('2027-02-06', awal))).toBe('29 Syakban 1448')
    expect(labelHijriah(hijriah('2027-02-07', awal))).toBe('1 Ramadhan 1448')
    expect(labelHijriah(hijriah('2027-03-08', awal))).toBe('30 Ramadhan 1448')
  })

  it('tanggal selalu berurutan di sekitar bulan yang digeser', () => {
    for (const a of [-2, -1, 0, 1, 2]) {
      for (const b of [-2, -1, 0, 1, 2]) {
        const h = { geserBulan: { '1448-09': a, '1448-10': b } }
        let lalu = hijriah('2027-01-01', h)
        for (let i = 1; i < 120; i++) {
          const kini = hijriah(tambahHari('2027-01-01', i), h)
          if (kini.bulan === lalu.bulan) {
            expect(kini.tanggal).toBe(lalu.tanggal + 1)
          } else {
            expect(kini.tanggal).toBe(1)
            expect(kini.bulan).toBe(lalu.bulan + 1)
          }
          lalu = kini
        }
      }
    }
  })

  it('mendaftar awal bulan beserta panjangnya', () => {
    const awal = (geser: Record<string, number>, hari = '2026-12-28') =>
      daftarBulan(hari, geser, 4).map((b) => [b.kunci, b.mulai, b.panjang])
    expect(awal({})).toEqual([
      ['1448-07', '2026-12-10', 30],
      ['1448-08', '2027-01-09', 30],
      ['1448-09', '2027-02-08', 29],
      ['1448-10', '2027-03-09', 30],
    ])
    expect(awal({ '1448-09': 1 }).slice(1)).toEqual([
      ['1448-08', '2027-01-09', 31],
      ['1448-09', '2027-02-09', 28],
      ['1448-10', '2027-03-09', 30],
    ])
    // Hari yang masih masuk bulan lalu karena awal bulan ini dimundurkan.
    const [syakban, ramadhan] = daftarBulan('2027-02-08', { '1448-09': 1 }, 2)
    expect(syakban).toMatchObject({ kunci: '1448-08', acuan: '2027-01-09' })
    expect(ramadhan).toMatchObject({
      acuan: '2027-02-08',
      mulai: '2027-02-09',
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
