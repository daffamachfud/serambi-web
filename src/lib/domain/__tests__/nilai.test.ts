import { describe, expect, it } from 'vitest'
import { amalanDihitung, amalanHarian, daftarAktif } from '../daftar'
import { nilaiIsian, plusIsian, statusIsian } from '../nilai'
import type { Amalan, DaftarAmalan } from '../types'

const tilawah: Amalan = {
  id: 'tilawah',
  nama: 'Tilawah',
  jenis: 'jumlah',
  gugurSaatUdzur: true,
  target: 5,
  satuan: 'lembar',
  pilihan: [],
  bagian: [],
  aktif: true,
}

const dhuha: Amalan = {
  id: 'dhuha',
  nama: 'Dhuha',
  jenis: 'satu',
  gugurSaatUdzur: false,
  pilihan: [
    { id: 'dua', nama: '2 rakaat', nilai: 0.5 },
    { id: 'lebih', nama: 'Lebih dari 8', nilai: 'plus' },
  ],
  bagian: [],
  aktif: true,
}

describe('nilai isian', () => {
  it('menghitung satu, jumlah, dan status', () => {
    expect(nilaiIsian(dhuha, 'ok')).toBe(1)
    expect(nilaiIsian(dhuha, { p: 'dua' })).toBe(0.5)
    expect(nilaiIsian(dhuha, { p: 'lebih' })).toBe(1)
    expect(plusIsian(dhuha, { p: 'lebih' })).toBe(true)
    expect(nilaiIsian(tilawah, 3)).toBe(0.6)
    expect(nilaiIsian(tilawah, 7)).toBe(1)
    expect(plusIsian(tilawah, 7)).toBe(true)
    expect(statusIsian(1)).toBe('penuh')
    expect(statusIsian(0.4)).toBe('sebagian')
    expect(statusIsian(0)).toBe('tidak')
  })
})

describe('daftar aktif', () => {
  const daftar: DaftarAmalan[] = [
    { id: 'h', nama: 'Harian', bulanHijriah: null, urutan: 0 },
    { id: 'p', nama: 'Pemanasan Ramadhan', bulanHijriah: 8, urutan: 1 },
  ]

  it('memakai daftar musiman kalau bulannya cocok', () => {
    expect(daftarAktif(daftar, 8).nama).toBe('Pemanasan Ramadhan')
    expect(daftarAktif(daftar, 7).nama).toBe('Harian')
  })

  it('mengeluarkan amalan gugur saat udzur', () => {
    const hasil = amalanDihitung([dhuha, tilawah], true)
    expect(hasil.map((a) => a.id)).toEqual(['dhuha'])
  })

  it('menyaring amalan harian yang aktif', () => {
    const pekanan: Amalan = {
      ...dhuha,
      id: 'kahfi',
      jenis: 'pekanan',
    }
    const nonaktif: Amalan = { ...dhuha, id: 'lama', aktif: false }
    expect(
      amalanHarian([dhuha, tilawah, pekanan, nonaktif]).map((a) => a.id),
    ).toEqual(['dhuha', 'tilawah'])
    const sepekan: Amalan = { ...dhuha, id: 'pekan', targetSepekan: 3 }
    expect(amalanDihitung([dhuha, sepekan], false).map((a) => a.id)).toEqual([
      'dhuha',
    ])
  })
})
