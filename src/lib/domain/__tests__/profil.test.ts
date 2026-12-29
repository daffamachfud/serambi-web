import { describe, expect, it } from 'vitest'
import {
  jenisSah,
  namaSah,
  profilLengkap,
  rapikanNama,
  rapikanWa,
  tampilWa,
  waSah,
} from '../profil'

describe('profil akun', () => {
  it('merapikan dan menerima nama panggilan', () => {
    expect(rapikanNama('  Daffa   Machfud ')).toBe('Daffa Machfud')
    expect(namaSah('Daffa')).toBe(true)
    expect(namaSah('A')).toBe(false)
    expect(namaSah('')).toBe(false)
  })

  it('hanya menerima jenis ikhwan atau akhwat', () => {
    expect(jenisSah('ikhwan')).toBe(true)
    expect(jenisSah('akhwat')).toBe(true)
    expect(jenisSah('campur')).toBe(false)
  })

  it('menerima nomor WA kosong atau nomor Indonesia', () => {
    expect(waSah('')).toBe(true)
    expect(rapikanWa('+62 812 5550 1234')).toBe('081255501234')
    expect(waSah('0812 5550 1234')).toBe(true)
    expect(waSah('12345')).toBe(false)
    expect(tampilWa('081255501234')).toBe('0812 5550 1234')
  })

  it('menganggap profil lengkap kalau nama dan jenis sudah sah', () => {
    expect(
      profilLengkap({ nama: 'Daffa', jenis: 'ikhwan', noWa: null }),
    ).toBe(true)
    expect(profilLengkap({ nama: 'Daffa', jenis: 'ikhwan' })).toBe(true)
    expect(profilLengkap({ nama: 'Daffa' })).toBe(false)
  })
})
