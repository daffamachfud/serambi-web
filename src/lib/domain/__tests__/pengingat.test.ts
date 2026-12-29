import { describe, expect, it, vi } from 'vitest'
import {
  buatEmailPengingat,
  hariPengingat,
  instanLokal,
  type KandidatPengingat,
} from '../pengingat'
import { jalankanPengingat } from '@/server/pengingat'

function kandidat(ubah: Partial<KandidatPengingat> = {}): KandidatPengingat {
  return {
    profileId: 'p1',
    email: 'raka@contoh.com',
    nama: 'Raka',
    halaqahId: 'h1',
    halaqah: 'Haizum',
    lat: -6.9175,
    lng: 107.6191,
    zonaWaktu: 'Asia/Jakarta',
    geserBulan: {},
    pengingat: '21:00',
    sudahIsi: [],
    udzur: [],
    selesai: [],
    daftar: [
      {
        id: 'd1',
        nama: 'Harian',
        bulanHijriah: null,
        urutan: 0,
        adaAmalan: true,
      },
    ],
    ...ubah,
  }
}

const waktu = (s: string) => new Date(s)

describe('pengingat email', () => {
  it('mengubah jam lokal halaqah menjadi waktu sebenarnya', () => {
    expect(
      instanLokal('2026-12-28', '21:00', 'Asia/Jakarta').toISOString(),
    ).toBe('2026-12-28T14:00:00.000Z')
    expect(
      instanLokal('2026-12-28', '21:00:00', 'Asia/Jayapura').toISOString(),
    ).toBe('2026-12-28T12:00:00.000Z')
    expect(() => instanLokal('2026-12-28', 'salah', 'Asia/Jakarta')).toThrow()
  })

  it('mengirim sesuai jadwal dan memakai hari amalan setelah maghrib', () => {
    const k = kandidat()
    expect(hariPengingat(waktu('2026-12-28T20:59:00+07:00'), k)).toBeNull()
    expect(hariPengingat(waktu('2026-12-28T21:00:00+07:00'), k)).toBe(
      '2026-12-29',
    )
    expect(hariPengingat(waktu('2026-12-28T22:59:00+07:00'), k)).toBe(
      '2026-12-29',
    )
    expect(hariPengingat(waktu('2026-12-28T23:00:00+07:00'), k)).toBeNull()
    expect(
      hariPengingat(
        waktu('2026-12-28T16:00:00+07:00'),
        kandidat({ pengingat: '16:00' }),
      ),
    ).toBe('2026-12-28')
  })

  it('tetap mengirim jadwal yang melewati tengah malam', () => {
    expect(
      hariPengingat(
        waktu('2026-12-29T00:15:00+07:00'),
        kandidat({ pengingat: '23:45' }),
      ),
    ).toBe('2026-12-29')
  })

  it('melewati anggota yang sudah mengisi, udzur, atau sudah diingatkan', () => {
    const t = waktu('2026-12-28T21:10:00+07:00')
    expect(hariPengingat(t, kandidat({ sudahIsi: ['2026-12-29'] }))).toBeNull()
    expect(hariPengingat(t, kandidat({ udzur: ['2026-12-29'] }))).toBeNull()
    expect(hariPengingat(t, kandidat({ selesai: ['2026-12-29'] }))).toBeNull()
    expect(hariPengingat(t, kandidat({ sudahIsi: ['2026-12-28'] }))).toBe(
      '2026-12-29',
    )
  })

  it('melewati daftar kosong dan pengingat yang melewati pergantian hari', () => {
    const t = waktu('2026-12-28T21:10:00+07:00')
    expect(hariPengingat(t, kandidat({ daftar: [] }))).toBeNull()
    const musiman = kandidat({
      daftar: [
        ...kandidat().daftar,
        {
          id: 'd2',
          nama: 'Ramadhan',
          bulanHijriah: 9,
          urutan: 1,
          adaAmalan: false,
        },
      ],
    })
    expect(
      hariPengingat(waktu('2027-02-19T21:10:00+07:00'), musiman),
    ).toBeNull()
    expect(
      hariPengingat(
        waktu('2026-12-28T18:30:00+07:00'),
        kandidat({ pengingat: '17:30' }),
      ),
    ).toBeNull()
  })

  it('membuat isi email dengan tautan dan mengamankan teks', () => {
    const e = buatEmailPengingat(
      'Raka <b>',
      {
        halaqahId: 'h1',
        halaqah: 'Haizum\n& teman',
        hari: '2026-12-23',
        geserBulan: {},
      },
      'https://contoh.com/',
    )
    expect(e.judul).toBe('Pengingat amalan Haizum & teman')
    expect(e.teks).toContain('14 Rajab 1448')
    expect(e.teks).toContain('https://contoh.com/hari-ini?halaqah=h1')
    expect(e.html).toContain('Raka &lt;b&gt;')
    expect(e.html).toContain('Haizum &amp; teman')
    expect(e.html).not.toContain('<b>')
    const uji = buatEmailPengingat(
      'Raka',
      {
        halaqahId: 'h1',
        halaqah: 'Haizum',
        hari: '2026-12-23',
        geserBulan: {},
      },
      'https://contoh.com',
      true,
    )
    expect(uji.judul).toBe('[Uji coba] Pengingat amalan Haizum')
    expect(uji.teks).toContain('Ini contoh pengingat')
  })

  it('mencatat hasil pengiriman dan mencegah pengiriman ganda', async () => {
    const diambil = new Set<string>()
    const selesai = vi.fn(async () => {})
    const kirim = vi.fn(async (kepada: string) => {
      if (kepada === 'gagal@contoh.com') throw new Error('gagal')
    })
    const jeda = vi.fn(async () => {})
    const simpan = {
      kandidat: async () => [
        kandidat(),
        kandidat({ profileId: 'p2', email: 'gagal@contoh.com' }),
        kandidat({ profileId: 'p3', udzur: ['2026-12-29'] }),
        kandidat({ profileId: 'p4', pengingat: 'salah' }),
      ],
      klaim: async (k: KandidatPengingat, hari: string) => {
        const id = `${k.profileId}:${hari}`
        if (diambil.has(id)) return false
        diambil.add(id)
        return true
      },
      selesai,
    }
    const opsi = {
      sekarang: waktu('2026-12-28T21:05:00+07:00'),
      alamat: 'https://contoh.com',
      simpan,
      kirim,
      jeda,
    }
    expect(await jalankanPengingat(opsi)).toEqual({
      terkirim: 1,
      gagal: 1,
      dilewati: 2,
    })
    expect(jeda).toHaveBeenCalledTimes(1)
    expect(selesai).toHaveBeenCalledWith(
      expect.objectContaining({ profileId: 'p1' }),
      '2026-12-29',
      true,
    )
    expect(selesai).toHaveBeenCalledWith(
      expect.objectContaining({ profileId: 'p2' }),
      '2026-12-29',
      false,
    )
    expect(await jalankanPengingat(opsi)).toEqual({
      terkirim: 0,
      gagal: 0,
      dilewati: 4,
    })
    expect(kirim).toHaveBeenCalledTimes(2)
    expect(await jalankanPengingat({ ...opsi, maksimum: 0 })).toEqual({
      terkirim: 0,
      gagal: 0,
      dilewati: 0,
    })
  })
})
