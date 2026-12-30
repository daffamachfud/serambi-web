import { describe, expect, it } from 'vitest'
import {
  buatEmailDiterima,
  jumlahPermintaanMasuk,
  labelLencana,
} from '../kabar'

describe('kabar permintaan', () => {
  it('menjumlahkan permintaan hanya dari halaqah yang dipegang', () => {
    expect(
      jumlahPermintaanMasuk([
        { peran: 'host', jumlahPermintaan: 2 },
        { peran: 'anggota', jumlahPermintaan: 4 },
        { peran: 'host' },
      ]),
    ).toBe(2)
  })

  it('menulis lencana sampai 9 lalu 9+', () => {
    expect(labelLencana(0)).toBe('')
    expect(labelLencana(3)).toBe('3')
    expect(labelLencana(12)).toBe('9+')
  })

  it('menyusun email diterima tanpa titik koma atau tanda pisah panjang', () => {
    const email = buatEmailDiterima(
      {
        email: 'bilal@contoh.com',
        nama: 'Bilal',
        halaqahId: 'h1',
        halaqah: 'Al-Fajr',
      },
      'https://serambiapp.com/',
    )
    expect(email.judul).toBe('Permintaan kamu diterima')
    expect(email.teks).toContain('Assalamualaikum, Bilal.')
    expect(email.teks).toContain('https://serambiapp.com/halaqah/h1')
    expect(email.teks).not.toMatch(/[;—]/)
    expect(email.html).toContain('Permintaan bergabung ke Al-Fajr sudah diterima')
    expect(email.html).toContain('Buka halaqah')
    expect(email.html).not.toContain('—')
  })
})
