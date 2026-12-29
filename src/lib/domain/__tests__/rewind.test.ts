import { describe, expect, it } from 'vitest'
import type { Isian } from '../hari-ini'
import {
  bulanRaport,
  hariRaport,
  rentangHari,
  type DataRaport,
} from '../raport'
import * as w from '../rewind'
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

const tilawah = amalan('Tilawah', {
  jenis: 'jumlah',
  target: 5,
  satuan: 'lembar',
})
const dhuha = amalan('Dhuha')
const witir = amalan('Witir')
const rawatib = amalan('Rawatib', {
  jenis: 'grup',
  satuan: 'rakaat',
  bagian: [{ id: 'a', nama: 'A', bobot: 12, pilihan: [] }],
})

const [kini, lalu] = bulanRaport('2026-12-25', '2026-11-20', {})

function hari(daftar: Amalan[], isian: Isian[], b = kini!) {
  const data = {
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
        id: 'd',
        nama: 'Harian',
        bulanHijriah: null,
        urutan: 0,
        amalan: daftar,
      },
    ],
    isian,
    periode: [],
    udzur: [],
    bergabungPada: null,
    hariIni: '2027-02-20',
  } as DataRaport
  return hariRaport(data, rentangHari(b.awal, b.akhir))
}

function penuh(
  a: Amalan,
  nilai: number,
  b = kini!,
  ubah: Partial<Isian> = {},
): Isian[] {
  return rentangHari(b.awal, b.akhir).map(
    (h) =>
      ({
        amalanId: a.id,
        hari: h,
        nilai,
        status: nilai === 1 ? 'penuh' : 'sebagian',
        plus: false,
        ...ubah,
      }) as Isian,
  )
}

const teks = (blok: w.Blok[]) =>
  blok.flatMap((b) => ('isi' in b ? [b.isi] : []))

describe('halaman rewind', () => {
  const semua = [tilawah, dhuha, witir, rawatib]
  const isian = [
    ...penuh(tilawah, 1, kini!, { jumlah: 5, plus: true }),
    ...penuh(dhuha, 0.5),
    ...penuh(witir, 1),
    ...penuh(rawatib, 0.5, kini!, { jumlah: 6 }),
  ]
  const n = rentangHari(kini!.awal, kini!.akhir).length

  it('merangkum satu bulan dalam empat halaman', () => {
    const h = w.halamanRewind({
      halaqah: 'Haizum',
      bulan: kini!,
      hari: hari(semua, isian),
      lalu: lalu!,
      hariLalu: hari([dhuha], penuh(dhuha, 0.5, lalu!), lalu!),
    })!
    expect(h).toHaveLength(4)
    expect(teks(h[0]!)).toEqual([
      'Haizum',
      'Rewind Rajab 1448',
      '75%',
      `rata-rata ${n} hari`,
      'Naik 25% dari Jumadil Akhir',
    ])
    expect(teks(h[1]!)).toEqual([
      'Paling konsisten',
      'Tilawah',
      `Penuh ${n} dari ${n} hari`,
      'Bisa ditingkatkan',
      'Rawatib',
      `Penuh 0, sebagian ${n} hari`,
    ])
    expect(teks(h[2]!)).toEqual([
      'Dalam angka',
      String(n * 5),
      `lembar, sekitar ${String((n * 5) / 20).replace('.', ',')} juz`,
      'Tilawah',
      `${n} hari`,
      'Witir, penuh',
      '6 rakaat',
      'Rawatib, rata-rata sehari',
    ])
    expect(teks(h[3]!)[1]).toBe(String(n))
    expect(h[3]!.filter((b) => b.jenis === 'batang')).toHaveLength(4)
  })

  it('tidak memaksakan perbandingan yang tidak ada', () => {
    const h = w.halamanRewind({
      halaqah: 'Haizum',
      bulan: { ...kini!, bulan: 9 },
      hari: hari([dhuha], penuh(dhuha, 0.5)),
      hariLalu: [],
    })!
    expect(teks(h[0]!)).toEqual([
      'Haizum',
      'Ramadhanmu',
      '50%',
      `rata-rata ${n} hari`,
    ])
    expect(teks(h[1]!)).not.toContain('Bisa ditingkatkan')
    expect(teks(h[2]!)).toEqual(['Dalam angka', String(n), 'hari terisi'])
    expect(teks(h[3]!)).toContain('Belum ada catatan plus bulan ini.')
  })

  it('menulis turun dan sama dengan bulan lalu', () => {
    const buat = (nilaiLalu: number) =>
      teks(
        w.halamanRewind({
          halaqah: 'Haizum',
          bulan: kini!,
          hari: hari([dhuha], penuh(dhuha, 0.5)),
          lalu: lalu!,
          hariLalu: hari([dhuha], penuh(dhuha, nilaiLalu, lalu!), lalu!),
        })![0]!,
      ).at(-1)
    expect(buat(1)).toBe('Turun 50% dari Jumadil Akhir')
    expect(buat(0.5)).toBe('Sama dengan Jumadil Akhir')
  })

  it('tidak terbit untuk bulan tanpa isian', () => {
    expect(
      w.halamanRewind({
        halaqah: 'Haizum',
        bulan: kini!,
        hari: hari([dhuha], []),
        hariLalu: [],
      }),
    ).toBeNull()
  })
})

describe('grup di halaman angka', () => {
  const masjid = amalan('Masjid', {
    jenis: 'grup',
    satuan: 'waktu',
    bagian: [{ id: 's', nama: 'Subuh', bobot: 1, pilihan: [] }],
  })
  const halamanAngka = (daftar: Amalan[]) =>
    teks(
      w.halamanRewind({
        halaqah: 'Haizum',
        bulan: kini!,
        hari: hari(
          daftar,
          daftar.flatMap((a) => penuh(a, 1, kini!, { jumlah: 1 })),
        ),
        hariLalu: [],
      })![2]!,
    )

  it('mendahulukan grup yang bagiannya berbobot', () => {
    expect(halamanAngka([masjid, rawatib])).toContain('1 rakaat')
    expect(halamanAngka([masjid])).toContain('1 waktu')
  })
})

describe('jadwal dan warna rewind', () => {
  it('menampilkan kartu pada tanggal 1 sampai 3 bulan berikutnya', () => {
    const tampil = rentangHari(kini!.awal, kini!.akhir).map(
      (h) => w.bulanBaruSelesai(h, {})?.kunci ?? null,
    )
    expect(tampil.slice(0, 4)).toEqual(['1448-06', '1448-06', '1448-06', null])
    expect(tampil.at(-1)).toBeNull()
    expect(w.bulanBaruSelesai(kini!.awal, {})).toEqual(lalu)
  })

  it('memakai warna malam untuk Ramadhan', () => {
    expect(w.warnaRewind(9).latar).toBe('#0B1222')
    expect(w.warnaRewind(6).latar).toBe('#2C3F63')
    expect(w.warnaRewind(7).latar).toBe('#7A3E22')
    expect(w.warnaRewind(8).latar).toBe('#3B5244')
  })

  it('menyusun tautan', () => {
    expect(w.tautanRewind('h', '1448-07')).toBe(
      '/raport/rewind/1448-07?halaqah=h',
    )
    expect(w.tautanRewind('h', '1448-07', 'hari-ini')).toBe(
      '/raport/rewind/1448-07?halaqah=h&asal=hari-ini',
    )
  })
})
