import { describe, expect, it } from 'vitest'
import type { Isian } from '../hari-ini'
import * as r from '../raport'
import type { Amalan } from '../types'

function amalan(id: string, ubah: Partial<Amalan> = {}): Amalan {
  return {
    id,
    nama: id,
    jenis: 'satu',
    gugurSaatUdzur: false,
    pilihan: [],
    bagian: [],
    aktif: true,
    ...ubah,
  }
}

const dhuha = amalan('dhuha', { gugurSaatUdzur: true })
const tilawah = amalan('tilawah', {
  jenis: 'jumlah',
  target: 5,
  satuan: 'lembar',
})
const puasa = amalan('puasa', { targetSepekan: 2 })

function isi(
  amalanId: string,
  hari: string,
  nilai: number,
  ubah: Partial<Isian> = {},
): Isian {
  return {
    amalanId,
    hari,
    nilai,
    status: nilai === 1 ? 'penuh' : nilai > 0 ? 'sebagian' : 'tidak',
    plus: false,
    ...ubah,
  } as Isian
}

function data(ubah: Partial<r.DataRaport> = {}): r.DataRaport {
  return {
    halaqah: {
      id: 'h',
      nama: 'Haizum',
      lat: -6.9175,
      lng: 107.6191,
      zonaWaktu: 'Asia/Jakarta',
      geserBulan: {},
      bolehMundur: 2,
      pengingat: '21:00',
    },
    daftar: [
      {
        id: 'harian',
        nama: 'Harian',
        bulanHijriah: null,
        urutan: 0,
        amalan: [dhuha, tilawah, puasa],
      },
    ],
    isian: [],
    periode: [],
    udzur: [],
    bergabungPada: '2026-12-22T03:00:00Z',
    hariIni: '2026-12-25',
    ...ubah,
  } as r.DataRaport
}

const pekan = r.rentangHari('2026-12-21', '2026-12-27')
const contoh = data({
  isian: [
    isi('dhuha', '2026-12-22', 1),
    isi('tilawah', '2026-12-22', 1, { jumlah: 7, plus: true }),
    isi('puasa', '2026-12-22', 1),
    isi('tilawah', '2026-12-23', 0.5, { jumlah: 2.5 }),
    isi('tilawah', '2026-12-24', 0, { jumlah: 0 }),
  ],
  udzur: ['2026-12-23'],
})

describe('hari dan rata-rata raport', () => {
  const hari = r.hariRaport(contoh, pekan)

  it('melewati hari sebelum bergabung dan hari mendatang', () => {
    expect(hari.map((h) => h.skor)).toEqual([null, 1, 0.5, 0, 0, null, null])
    expect(hari[0]!.belumIkut).toBe(true)
    expect(hari[5]!.mendatang).toBe(true)
    expect(r.ringkasPeriode(hari)).toEqual({
      rata: 0.375,
      hariTerisi: 3,
      hariDihitung: 4,
    })
  })

  it('tetap menghitung hari terisi sebelum tanggal bergabung', () => {
    const d = data({ isian: [isi('dhuha', '2026-12-21', 1)] })
    expect(r.hariRaport(d, ['2026-12-21'])[0]).toMatchObject({
      skor: 0.5,
      belumIkut: false,
      terpenuhi: 1,
      dihitung: 2,
    })
  })

  it('tidak mengubah rata-rata saat semua amalan gugur karena udzur', () => {
    const d = data({ udzur: ['2026-12-24'], bergabungPada: null })
    d.daftar[0]!.amalan = [dhuha]
    const h = r.hariRaport(d, ['2026-12-24'])
    expect(h[0]!.skor).toBeNull()
    expect(r.ringkasPeriode(h)).toEqual({
      rata: null,
      hariTerisi: 0,
      hariDihitung: 0,
    })
    expect(r.rekapAmalan(h)).toEqual([])
  })

  it('menandai setiap keadaan di tabel', () => {
    const baris = r.tabelRaport(hari)
    expect(baris.map((b) => b.id)).toEqual(['dhuha', 'tilawah', 'puasa'])
    expect(baris[0]!.sel.map((s) => s.keadaan)).toEqual([
      'tiada',
      'penuh',
      'tidak-dihitung',
      'kosong',
      'kosong',
      'tiada',
      'tiada',
    ])
  })
})

describe('rekap per amalan', () => {
  const rekap = r.rekapAmalan(r.hariRaport(contoh, pekan))

  it('menghitung status, total, dan pembagi per amalan', () => {
    expect(rekap.map((x) => x.amalan.id)).toEqual(['dhuha', 'tilawah'])
    expect(rekap[0]).toMatchObject({ penuh: 1, kosong: 2, hari: 3 })
    expect(rekap[1]).toMatchObject({
      penuh: 1,
      sebagian: 1,
      tidak: 1,
      kosong: 1,
      plus: 1,
      hari: 4,
      rata: 0.375,
      total: 9.5,
    })
    expect(r.teksRekapAmalan(rekap[1]!)).toBe(
      'Penuh 1, sebagian 1, tidak 1, kosong 1',
    )
    expect(r.teksRekapAmalan({ ...rekap[1]!, kosong: 0 })).toBe(
      'Penuh 1, sebagian 1, tidak 1',
    )
  })

  it('menulis angka nyata sesuai jenis amalan', () => {
    const x = rekap[1]!
    expect(r.angkaNyata(rekap[0]!)).toBeNull()
    expect(r.angkaNyata({ ...x, total: 132 })).toBe(
      'Total 132 lembar, sekitar 6,6 juz',
    )
    expect(
      r.angkaNyata({ ...x, amalan: { ...tilawah, satuan: undefined } }),
    ).toBe('Total 9,5')
    const bagian = [2, 10].map((bobot, i) => ({
      id: String(i),
      nama: String(i),
      bobot,
      pilihan: [],
    }))
    const grup = amalan('g', { jenis: 'grup', satuan: 'rakaat', bagian })
    expect(r.angkaNyata({ ...x, amalan: grup, total: 38, hari: 4 })).toBe(
      'Rata-rata 9,5 dari 12 rakaat sehari',
    )
    const masjid = amalan('m', {
      jenis: 'grup',
      tanda: 'Di masjid',
      bagian: bagian.map((b) => ({ ...b, bobot: 1 })),
    })
    expect(r.angkaNyata({ ...x, amalan: masjid, total: 6, hari: 4 })).toBe(
      'Rata-rata 1,5 dari 2 di masjid sehari',
    )
  })
})

describe('periode raport', () => {
  it('membandingkan dua bulan dalam poin persen', () => {
    expect(r.selisihPersen(0.8, 0.7)).toBe('+10%')
    expect(r.selisihPersen(0.7, 0.8)).toBe('-10%')
    expect(r.selisihPersen(0.7, 0.7)).toBe('0%')
    expect(r.selisihPersen(0.7, null)).toBe('-')
    expect(r.selisihPersen(null, 0.7)).toBe('-')
  })

  it('menyusun bulan dari yang berjalan sampai yang pertama', () => {
    const b = r.bulanRaport('2026-12-25', '2026-10-20', {})
    expect(b.map((x) => x.bulan)).toEqual([7, 6, 5])
    expect(b[1]!.akhir < b[0]!.awal).toBe(true)
    expect(b[2]!.awal <= '2026-10-20').toBe(true)
    expect(r.bulanRaport('2026-12-25', '2026-12-25', {})).toHaveLength(1)
  })

  it('memilih hari paling awal sebagai batas', () => {
    expect(r.batasRaport('2026-12-25', null, null)).toBe('2026-12-25')
    expect(r.batasRaport('2026-12-25', '2026-12-20', '2026-12-22')).toBe(
      '2026-12-20',
    )
  })

  it('menerima pekan dan tampilan yang sah saja', () => {
    const p = (x: unknown) => r.pilihPekan(x, '2026-12-25', '2026-12-10')
    expect(p('2026-12-16')).toBe('2026-12-14')
    expect(p('2026-12-07')).toBe('2026-12-07')
    expect(p('2026-11-30')).toBe('2026-12-21')
    expect(p('2026-12-28')).toBe('2026-12-21')
    expect(p('ngawur')).toBe('2026-12-21')
    expect(r.pilihTampilan('pekan')).toBe('pekan')
    expect(r.pilihTampilan('dekade')).toBe('bulan')
    expect(r.tautanRaport('h', 'bulan', '1448-07')).toBe(
      '/raport?halaqah=h&tampil=bulan&periode=1448-07',
    )
    expect(r.tautanRaport('h', 'hari')).toBe('/raport?halaqah=h&tampil=hari')
  })
})
