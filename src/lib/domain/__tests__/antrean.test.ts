import { describe, expect, it } from 'vitest'
import * as a from '../antrean'
import type { CatatanHari, Isian } from '../hari-ini'

const HARI = '2026-12-28'

function isi(
  amalanId: string,
  nilai: number | null,
  ubah: { pengguna?: string; halaqahId?: string } = {},
) {
  return {
    pengguna: ubah.pengguna ?? 'raka',
    perubahan: {
      jenis: 'isian' as const,
      amalanId,
      hari: HARI,
      nilai: nilai === null ? null : ({ amalanId, hari: HARI, nilai } as Isian),
    },
    muatan: {
      aksi: 'isian' as const,
      halaqahId: ubah.halaqahId ?? 'h',
      amalanId,
      hari: HARI,
      kode: nilai === null ? null : ('ok' as const),
    },
  }
}

const kosong: CatatanHari = { isian: [], periode: [], udzur: [] }
const milik = { pengguna: 'raka', halaqahId: 'h', sejak: null }

describe('antrean isian', () => {
  it('menyimpan hanya isian terbaru untuk amalan dan hari yang sama', () => {
    const satu = a.tambahEntri([], isi('dhuha', 1), 100)
    const dua = a.tambahEntri(satu.daftar, isi('dhuha', null), 100)
    expect(dua.daftar).toHaveLength(1)
    expect(dua.entri.waktu).toBe(101)
    expect(a.masihBerlaku(dua.daftar, satu.entri)).toBe(false)
    expect(a.masihBerlaku(dua.daftar, dua.entri)).toBe(true)

    const orangLain = a.tambahEntri(
      dua.daftar,
      isi('dhuha', 1, { pengguna: 'umar' }),
      200,
    )
    expect(orangLain.daftar).toHaveLength(2)
  })

  it('tidak menandai isian yang sudah diganti saat dikirim', () => {
    const lama = a.tambahEntri([], isi('dhuha', 0.5), 100)
    const baru = a.tambahEntri(lama.daftar, isi('dhuha', 1), 200)
    expect(a.tandaiTerkirim(baru.daftar, lama.entri)).toEqual(baru.daftar)
    expect(a.buangEntri(baru.daftar, lama.entri)).toEqual(baru.daftar)
    expect(
      a.entriTertunda(a.tandaiTerkirim(baru.daftar, baru.entri), 'raka'),
    ).toEqual([])
    expect(a.buangEntri(baru.daftar, baru.entri)).toEqual([])
  })

  it('mengurutkan yang tertunda dan memisahkan pengguna', () => {
    let d = a.tambahEntri([], isi('witir', 1), 300).daftar
    d = a.tambahEntri(d, isi('dhuha', 1), 100).daftar
    d = a.tambahEntri(d, isi('dhuha', 1, { pengguna: 'umar' }), 50).daftar
    expect(a.entriTertunda(d, 'raka').map((e) => e.waktu)).toEqual([100, 300])
    expect(a.entriTertunda(d, 'umar')).toHaveLength(1)
  })

  it('membuang yang terkirim setelah tujuh hari, yang tertunda tetap ada', () => {
    const sepekan = 7 * 24 * 60 * 60 * 1000
    const s = a.tambahEntri([], isi('dhuha', 1), 100)
    let d = a.tandaiTerkirim(s.daftar, s.entri)
    d = a.tambahEntri(d, isi('witir', 1), 100).daftar
    d = a.tambahEntri(d, isi('tilawah', 1), 101 + sepekan).daftar
    expect(d.map((e) => e.kunci)).toEqual([
      `isian:witir:${HARI}`,
      `isian:tilawah:${HARI}`,
    ])
  })
})

describe('catatan yang dilapisi antrean', () => {
  it('menampilkan isian tertunda milik pengguna dan halaqah ini', () => {
    let d = a.tambahEntri([], isi('dhuha', 1), 100).daftar
    d = a.tambahEntri(d, isi('lain', 1, { halaqahId: 'x' }), 110).daftar
    d = a.tambahEntri(d, isi('orang', 1, { pengguna: 'umar' }), 120).daftar
    d = a.tambahEntri(
      d,
      {
        pengguna: 'raka',
        perubahan: { jenis: 'udzur', hari: HARI, aktif: true },
        muatan: { aksi: 'udzur', halaqahId: 'x', hari: HARI, aktif: true },
      },
      130,
    ).daftar
    const c = a.lapisiCatatan(kosong, d, milik)
    expect(c.isian.map((i) => i.amalanId)).toEqual(['dhuha'])
    expect(c.udzur).toEqual([HARI])
  })

  it('memakai isian terkirim hanya untuk halaman dari simpanan', () => {
    const s = a.tambahEntri([], isi('dhuha', 1), 100)
    const d = a.tandaiTerkirim(s.daftar, s.entri)
    const lapisi = (sejak: number | null) =>
      a.lapisiCatatan(kosong, d, { ...milik, sejak }).isian.length
    expect(lapisi(null)).toBe(0)
    expect(lapisi(50)).toBe(1)
    expect(lapisi(150)).toBe(0)
  })
})

describe('membaca antrean dari perangkat', () => {
  it('mengabaikan data yang rusak', () => {
    const { daftar } = a.tambahEntri([], isi('dhuha', 1), 100)
    expect(a.bacaAntrean(JSON.stringify(daftar))).toEqual(daftar)
    expect(
      a.bacaAntrean(JSON.stringify([...daftar, null, { kunci: 1 }])),
    ).toEqual(daftar)
    expect(a.bacaAntrean('{')).toEqual([])
    expect(a.bacaAntrean('{}')).toEqual([])
    expect(a.bacaAntrean(null)).toEqual([])
  })
})
