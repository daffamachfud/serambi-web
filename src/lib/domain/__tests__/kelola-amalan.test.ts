import { describe, expect, it } from 'vitest'
import { pustakaUntuk } from '@/data/contoh-untuk'
import { amalanBerlaku, berlakuPada, daftarAktif } from '../daftar'
import { amalanPadaHari, daftarUntukHari } from '../hari-ini'
import * as k from '../kelola-amalan'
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

const draf = (ubah: Partial<k.DrafAmalan>): k.DrafAmalan => ({
  ...k.drafKosong(),
  nama: 'Dhuha',
  ...ubah,
})

describe('masa berlaku', () => {
  it('memakai mulai sebagai hari pertama dan selesai sebagai hari berhenti', () => {
    const x = { mulai: '2027-01-10', selesai: '2027-01-12' }
    expect(berlakuPada(x, '2027-01-09')).toBe(false)
    expect(berlakuPada(x, '2027-01-10')).toBe(true)
    expect(berlakuPada(x, '2027-01-11')).toBe(true)
    expect(berlakuPada(x, '2027-01-12')).toBe(false)
    expect(berlakuPada({}, '2020-01-01')).toBe(true)
    expect(amalanBerlaku(amalan('mati', { aktif: false }), '2027-01-10')).toBe(
      false,
    )
  })

  it('perubahan hari ini tidak mengubah daftar kemarin', () => {
    const daftar = [
      {
        id: 'harian',
        nama: 'Harian',
        bulanHijriah: null,
        urutan: 0,
        amalan: [
          amalan('tetap'),
          amalan('baru', { mulai: '2027-01-12' }),
          amalan('dihapus', { aktif: false, selesai: '2027-01-12' }),
        ],
      },
    ]
    const ids = (hari: string) =>
      amalanPadaHari(daftar, [], hari, {}).map((a) => a.id)
    expect(ids('2027-01-11')).toEqual(['tetap', 'dihapus'])
    expect(ids('2027-01-12')).toEqual(['tetap', 'baru'])
  })

  it('daftar musiman baru berlaku sejak dibuat dan berhenti saat dihapus', () => {
    // 9 Januari 2027 sudah masuk Syakban 1448.
    const daftar = [
      { id: 'h', nama: 'Harian', bulanHijriah: null, urutan: 0, amalan: [] },
      {
        id: 'lama',
        nama: 'Pemanasan Ramadhan',
        bulanHijriah: 8,
        urutan: 8,
        mulai: '2027-01-12',
        selesai: '2027-01-15',
        amalan: [],
      },
      {
        id: 'baru',
        nama: 'Pemanasan Ramadhan',
        bulanHijriah: 8,
        urutan: 8,
        mulai: '2027-01-18',
        amalan: [],
      },
    ]
    const id = (hari: string) => daftarUntukHari(daftar, hari, {}).id
    expect(id('2027-01-11')).toBe('h')
    expect(id('2027-01-12')).toBe('lama')
    expect(id('2027-01-15')).toBe('h')
    expect(id('2027-01-18')).toBe('baru')
    expect(daftarAktif(daftar, 8).id).toBe('baru')
  })
})

describe('draf amalan', () => {
  it('membuang isian yang tidak dipakai cara mengisi', () => {
    const penuh = draf({
      nama: '  Dhuha ',
      tanda: ' 4 rakaat ',
      target: 5,
      satuan: 'lembar',
      targetSepekan: 3,
      pilihan: [
        { id: 'a', nama: ' 2 rakaat ', nilai: 0.5 },
        { id: 'b', nama: '  ', nilai: 'plus' },
      ],
      bagian: [{ id: 'x', nama: 'Subuh', bobot: 2, pilihan: [] }],
    })
    expect(k.rapikanDraf(penuh)).toMatchObject({
      nama: 'Dhuha',
      tanda: '4 rakaat',
      target: null,
      satuan: null,
      targetSepekan: 3,
      pilihan: [{ id: 'a', nama: '2 rakaat', nilai: 0.5 }],
      bagian: [],
    })
    expect(k.rapikanDraf({ ...penuh, jenis: 'jumlah' })).toMatchObject({
      tanda: null,
      target: 5,
      satuan: 'lembar',
      targetSepekan: null,
      pilihan: [],
    })
    expect(k.rapikanDraf({ ...penuh, jenis: 'grup' })).toMatchObject({
      tanda: '4 rakaat',
      satuan: 'lembar',
      target: null,
      pilihan: [],
      bagian: [{ id: 'x', nama: 'Subuh', bobot: 2 }],
    })
  })

  it('menolak draf yang belum lengkap', () => {
    const bagian = (nama: string) => ({ id: nama, nama, bobot: 1, pilihan: [] })
    expect(k.galatDraf(draf({}))).toBeNull()
    expect(k.galatDraf(draf({ nama: 'a' }))).toMatch(/2 sampai 80/)
    expect(k.galatDraf(draf({ jenis: 'grup' }))).toMatch(/satu bagian/)
    expect(k.galatDraf(draf({ jenis: 'grup', bagian: [bagian('')] }))).toMatch(
      /nama semua bagian/,
    )
    expect(
      k.galatDraf(
        draf({ jenis: 'grup', bagian: [bagian('Subuh'), bagian('subuh')] }),
      ),
    ).toMatch(/bagian tidak boleh sama/)
    expect(
      k.galatDraf(
        draf({
          pilihan: [
            { id: 'a', nama: '2 rakaat', nilai: 0.5 },
            { id: 'b', nama: '2 Rakaat', nilai: 0.25 },
          ],
        }),
      ),
    ).toMatch(/pilihan tidak boleh sama/)
    expect(k.galatDraf(draf({ jenis: 'jumlah' }))).toMatch(/target/)
    expect(k.galatDraf(draf({ jenis: 'pekanan', target: 2 }))).toMatch(/satuan/)
    expect(
      k.galatDraf(draf({ jenis: 'bulanan', target: 1, satuan: 'kali' })),
    ).toBeNull()
  })

  it('membaca angka dengan koma dan menolak teks lain', () => {
    expect(k.bacaAngka('5')).toBe(5)
    expect(k.bacaAngka(' 1,5 ')).toBe(1.5)
    for (const salah of ['', 'lima', '-1', '1,234', '1e3']) {
      expect(k.bacaAngka(salah)).toBeNull()
    }
  })

  it('menyalin amalan tanpa berbagi pilihan dengan asalnya', () => {
    const asal = amalan('dhuha', {
      pilihan: [{ id: 'a', nama: '2 rakaat', nilai: 0.5 }],
    })
    const salinan = k.drafDari(asal)
    salinan.pilihan[0]!.nama = 'Diubah'
    expect(asal.pilihan[0]!.nama).toBe('2 rakaat')
  })
})

describe('tampilan kelola', () => {
  it('menjelaskan cara mengisi', () => {
    expect(k.teksCara(draf({}))).toBe('Sudah atau tidak')
    expect(
      k.teksCara(
        draf({
          tanda: '4 rakaat',
          gugurSaatUdzur: true,
          targetSepekan: 3,
          pilihan: [{ id: 'a', nama: '2 rakaat', nilai: 0.5 }],
        }),
      ),
    ).toBe('Sudah, 4 rakaat, 1 pilihan lain, 3 kali sepekan, gugur saat udzur')
    expect(
      k.teksCara(draf({ jenis: 'jumlah', target: 1.5, satuan: 'juz' })),
    ).toBe('Target 1,5 juz per hari')
    expect(k.teksCara(draf({ jenis: 'grup' }))).toBe('Grup 0 bagian')
  })

  it('memberi nama daftar musiman', () => {
    expect(k.namaDaftarMusiman(8)).toBe('Pemanasan Ramadhan')
    expect(k.namaDaftarMusiman(12)).toBe('Zulhijah')
    expect(k.labelDaftar({ nama: 'Pemanasan Ramadhan', bulanHijriah: 8 })).toBe(
      'Pemanasan',
    )
    expect(k.labelDaftar({ nama: 'Ramadhan', bulanHijriah: 9 })).toBe(
      'Ramadhan',
    )
    expect(k.labelDaftar({ nama: 'Harian', bulanHijriah: null })).toBe('Harian')
  })

  it('contoh mengikuti jenis halaqah tanpa nama ganda', () => {
    for (const untuk of ['ikhwan', 'akhwat', 'campur'] as const) {
      const pustaka = pustakaUntuk(untuk)
      expect(pustaka.map((p) => p.nama)).toEqual([
        'Harian',
        'Pemanasan Ramadhan',
        'Ramadhan',
        'Tambahan',
      ])
      const nama = pustaka.flatMap((p) => p.amalan.map((a) => a.nama))
      expect(new Set(nama).size).toBe(nama.length)
      for (const a of pustaka.flatMap((p) => p.amalan)) {
        expect(k.galatDraf(k.rapikanDraf(k.drafDari(a)))).toBeNull()
      }
      expect(k.sudahAda([{ nama: 'dzikir pagi' }], 'Dzikir pagi')).toBe(true)
      expect(nama.includes('5 waktu di masjid')).toBe(untuk === 'ikhwan')
    }
  })

  it('memindahkan urutan', () => {
    expect(k.pindah(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
    expect(k.pindah(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
  })
})
