import { describe, expect, it } from 'vitest'
import { kunciTab } from '../tab'

describe('tab aplikasi', () => {
  it('anggota melihat Hari ini, Raport, dan Halaqah', () => {
    expect(kunciTab({ mengisi: true, host: false })).toEqual([
      'hari',
      'raport',
      'halaqah',
    ])
  })

  it('host yang ikut mengisi mendapat tab Pantau', () => {
    expect(kunciTab({ mengisi: true, host: true })).toEqual([
      'hari',
      'raport',
      'pantau',
      'halaqah',
    ])
  })

  it('host yang tidak mengisi hanya melihat Pantau dan Halaqah', () => {
    expect(kunciTab({ mengisi: false, host: true })).toEqual([
      'pantau',
      'halaqah',
    ])
  })

  it('akun tanpa halaqah tetap memakai tab anggota', () => {
    expect(kunciTab({ mengisi: false, host: false })).toEqual([
      'hari',
      'raport',
      'halaqah',
    ])
  })
})
