import { describe, expect, it } from 'vitest'
import { daftarAktif } from '../daftar'
import { jumlahIsian, nilaiIsian, plusIsian, statusIsian } from '../nilai'
import { namaBulan } from '../hijriah'
import type { Amalan } from '../types'

const rawatib: Amalan = {
  id: 'rawatib',
  nama: 'Rawatib',
  jenis: 'grup',
  gugurSaatUdzur: true,
  satuan: 'rakaat',
  pilihan: [],
  bagian: [
    {
      id: 'qobliyah',
      nama: 'Qobliyah',
      bobot: 4,
      pilihan: [{ id: 'dua', nama: '2 rakaat', nilai: 0.5 }],
    },
    {
      id: 'bakdiyah',
      nama: 'Bakdiyah',
      bobot: 2,
      pilihan: [{ id: 'lebih', nama: 'Lebih', nilai: 'plus' }],
    },
  ],
  aktif: true,
}

describe('nilai grup dan cadangan', () => {
  it('menghitung grup berbobot dan plus', () => {
    const kode = { qobliyah: { p: 'dua' }, bakdiyah: { p: 'lebih' } }
    expect(nilaiIsian(rawatib, kode)).toBeCloseTo((4 * 0.5 + 2 * 1) / 6)
    expect(plusIsian(rawatib, kode)).toBe(true)
    expect(jumlahIsian(rawatib, kode)).toBeCloseTo(4)
  })

  it('mengembalikan nol untuk pilihan yang tidak dikenal', () => {
    expect(
      nilaiIsian(
        {
          ...rawatib,
          jenis: 'satu',
          pilihan: [],
          bagian: [],
        },
        { p: 'tidak-ada' },
      ),
    ).toBe(0)
  })

  it('melempar kalau daftar harian tidak ada', () => {
    expect(() => daftarAktif([], 7)).toThrow('Daftar harian tidak ditemukan')
  })

  it('nama bulan di luar rentang kosong', () => {
    expect(namaBulan(0)).toBe('')
  })

  it('menutup cabang plus, jumlah, dan grup kosong', () => {
    const satu: Amalan = {
      ...rawatib,
      jenis: 'satu',
      pilihan: [{ id: 'lebih', nama: 'Lebih', nilai: 'plus' }],
      bagian: [],
    }
    expect(plusIsian(satu, 'ok')).toBe(false)
    expect(plusIsian(satu, 'x')).toBe(false)
    expect(plusIsian(satu, { p: 'lebih' })).toBe(true)
    expect(plusIsian({ ...satu, jenis: 'jumlah', target: 5 }, 3)).toBe(false)
    expect(plusIsian({ ...satu, jenis: 'pekanan' }, 1)).toBe(false)
    expect(plusIsian(rawatib, { qobliyah: 'ok', bakdiyah: 'x' })).toBe(false)
    expect(jumlahIsian({ ...satu, jenis: 'jumlah', target: 5 }, 4)).toBe(4)
    expect(jumlahIsian(satu, 'ok')).toBeNull()
    expect(jumlahIsian(rawatib, { qobliyah: 'ok' })).toBe(4)
    expect(nilaiIsian({ ...satu, jenis: 'jumlah', target: 0 }, 3)).toBe(0)
    expect(nilaiIsian({ ...rawatib, bagian: [] }, {})).toBe(0)
    expect(nilaiIsian(rawatib, {})).toBe(0)
    expect(statusIsian(0.2)).toBe('sebagian')
  })
})
