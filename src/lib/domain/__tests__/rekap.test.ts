import { describe, expect, it } from 'vitest'
import {
  BATAS_KOSONG,
  hariKosong,
  hariRentang,
  persen,
  rataRata,
  rekapHalaqah,
  skorRekap,
  tabelHari,
  teksKosong,
  teksOrang,
  teksRekapGrup,
  type AmalanRekap,
  type DataRekap,
  type HariRekap,
  type OrangRekap,
} from '../rekap'

const amalan = (id: string, x: Partial<AmalanRekap> = {}): AmalanRekap => ({
  id,
  nama: id,
  jenis: 'satu',
  targetSepekan: null,
  aktif: true,
  mulai: null,
  selesai: null,
  ...x,
})

const catat = (
  hari: string,
  nilai: number,
  x: Partial<HariRekap> = {},
): HariRekap => ({
  hari,
  terisi: true,
  tidakDihitung: false,
  nilai: { harian: nilai },
  ...x,
})

const orang = (nama: string, x: Partial<OrangRekap> = {}): OrangRekap => ({
  id: nama,
  nama,
  saya: false,
  bergabungPada: null,
  catatan: [],
  ...x,
})

const data = (x: Partial<DataRekap> = {}): DataRekap => ({
  id: 'h',
  nama: 'Haizum',
  palet: 'haizum',
  tampil: 'tertutup',
  jadwal: '',
  lat: -6.9175,
  lng: 107.6191,
  zonaWaktu: 'Asia/Jakarta',
  geserBulan: {},
  sebutan: 'Murabbi',
  permintaan: 0,
  daftar: [
    {
      id: 'harian',
      nama: 'Harian',
      bulanHijriah: null,
      urutan: 0,
      amalan: [
        amalan('subuh'),
        amalan('tilawah', { jenis: 'jumlah' }),
        amalan('puasa', { targetSepekan: 2 }),
        amalan('infak', { jenis: 'pekanan' }),
      ],
    },
  ],
  orang: [],
  ...x,
})

// Rabu, 23 Des 2026 = 14 Rajab 1448.
const hari = '2026-12-23'

describe('hariRentang', () => {
  it('mencakup hari ini, pekan sejak Senin, dan bulan Hijriah sejak tanggal 1', () => {
    expect(hariRentang('hari', hari, {})).toEqual([hari])
    expect(hariRentang('pekan', hari, {})).toEqual([
      '2026-12-21',
      '2026-12-22',
      hari,
    ])
    const bulan = hariRentang('bulan', hari, {})
    expect(bulan[0]).toBe('2026-12-10')
    expect(bulan).toHaveLength(14)
    expect(hariRentang('bulan', hari, { '1448-07': 1 })[0]).toBe('2026-12-11')
  })
})

describe('skorRekap', () => {
  it('membagi dengan semua amalan yang dinilai, termasuk yang belum diisi', () => {
    expect(skorRekap(data(), catat(hari, 1), hari, null)).toBe(0.5)
    expect(skorRekap(data(), undefined, hari, null)).toBe(0)
  })

  it('melewati hari yang tidak dihitung dan hari sebelum bergabung', () => {
    const lewat = catat(hari, 0, { tidakDihitung: true, nilai: {} })
    expect(skorRekap(data(), lewat, hari, null)).toBeNull()
    expect(skorRekap(data(), undefined, hari, '2026-12-24')).toBeNull()
    expect(skorRekap(data(), catat(hari, 2), hari, '2026-12-24')).toBe(1)
  })

  it('memakai daftar musiman di bulannya dan amalan yang berlaku hari itu', () => {
    const d = data()
    d.daftar.push({
      id: 'rajab',
      nama: 'Rajab',
      bulanHijriah: 7,
      urutan: 7,
      amalan: [
        amalan('a'),
        amalan('b', { mulai: '2026-12-23' }),
        amalan('c', { aktif: false, selesai: '2026-12-23' }),
      ],
    })
    const c = catat(hari, 2, { nilai: { harian: 2, rajab: 1 } })
    expect(skorRekap(d, c, hari, null)).toBe(0.5)
    expect(skorRekap(d, undefined, '2027-01-10', null)).toBe(0)
  })

  it('tidak menilai hari tanpa amalan harian', () => {
    const d = data()
    d.daftar[0]!.amalan = [amalan('infak', { jenis: 'pekanan' })]
    expect(skorRekap(d, undefined, hari, null)).toBeNull()
  })
})

describe('hariKosong', () => {
  it('dihitung mundur dari hari ini dan diputus isian atau udzur', () => {
    expect(hariKosong([catat('2026-12-20', 1)], hari, null)).toBe(3)
    expect(hariKosong([catat(hari, 1)], hari, null)).toBe(0)
    const lewat = catat('2026-12-22', 0, { terisi: false, tidakDihitung: true })
    expect(hariKosong([lewat], hari, null)).toBe(1)
  })

  it('berhenti di hari bergabung dan di batas', () => {
    expect(hariKosong([], hari, hari)).toBe(1)
    expect(hariKosong([], hari, null)).toBe(BATAS_KOSONG)
  })
})

describe('rekapHalaqah', () => {
  it('merata-ratakan orang tanpa menghitung yang tidak punya nilai', () => {
    const r = rekapHalaqah(
      data({
        orang: [
          orang('Umar', { catatan: [catat(hari, 2)] }),
          orang('Bilal'),
          orang('Ali', {
            catatan: [
              catat(hari, 0, {
                terisi: false,
                tidakDihitung: true,
                nilai: {},
              }),
            ],
          }),
        ],
      }),
      hari,
      'hari',
    )
    expect(r.rata).toBe(0.5)
    expect(r.sudahIsi).toBe(1)
    expect(r.perluDisapa).toBe(1)
    expect(r.orang.map((o) => o.nama)).toEqual(['Bilal', 'Ali', 'Umar'])
    expect(r.orang.map(teksOrang)).toEqual([
      'Belum isi 30 hari lebih',
      'Tidak dihitung hari ini',
      'Sudah isi hari ini',
    ])
  })

  it('tidak menyuruh host menyapa dirinya sendiri', () => {
    const r = rekapHalaqah(
      data({ orang: [orang('Raka', { saya: true })] }),
      hari,
      'pekan',
    )
    expect(r.perluDisapa).toBe(0)
    expect(r.orang[0]?.kosong).toBe(BATAS_KOSONG)
  })

  it('anggota baru dinilai sejak hari bergabung menurut maghrib', () => {
    // 22 Des 2026 pukul 19.00 WIB sudah masuk hari amalan 23 Des.
    const r = rekapHalaqah(
      data({
        orang: [
          orang('Umar', {
            bergabungPada: '2026-12-22T12:00:00Z',
            catatan: [catat(hari, 2)],
          }),
        ],
      }),
      hari,
      'bulan',
    )
    expect(r.orang[0]).toMatchObject({
      rata: 1,
      hariTerisi: 1,
      hariDihitung: 1,
      kosong: 0,
    })
  })
})

describe('tabelHari', () => {
  it('membedakan terisi, kosong, tidak dihitung, dan tidak ada di daftar', () => {
    const d = data()
    d.daftar[0]!.amalan = [
      amalan('baru', { mulai: hari }),
      amalan('subuh'),
      amalan('lama', { aktif: false, selesai: hari }),
    ]
    const o = orang('Umar', {
      catatan: [
        catat('2026-12-21', 0, { tidakDihitung: true, nilai: {} }),
        catat(hari, 0.5),
      ],
    })
    const isian = [
      {
        amalanId: 'subuh',
        hari,
        nilai: 0.5,
        status: 'sebagian' as const,
        plus: false,
      },
    ]
    const tabel = tabelHari(d, o, isian, ['2026-12-21', '2026-12-22', hari])
    expect(tabel.map((b) => [b.id, b.sel.map((s) => s.keadaan)])).toEqual([
      ['baru', ['tiada', 'tiada', 'kosong']],
      ['subuh', ['tidak-dihitung', 'kosong', 'sebagian']],
      ['lama', ['tidak-dihitung', 'kosong', 'tiada']],
    ])
    expect(tabel[1]?.sel[2]?.nilai).toBe(0.5)
  })

  it('mengosongkan hari sebelum bergabung', () => {
    const o = orang('Umar', { bergabungPada: '2026-12-23T03:00:00Z' })
    const [baris] = tabelHari(data(), o, [], ['2026-12-22', hari])
    expect(baris?.sel.map((s) => s.keadaan)).toEqual(['tiada', 'kosong'])
  })
})

describe('teksRekapGrup', () => {
  it('berisi ringkasan halaqah tanpa nama anggota', () => {
    const r = rekapHalaqah(
      data({
        orang: [orang('Umar', { catatan: [catat(hari, 2)] }), orang('Bilal')],
      }),
      hari,
      'hari',
    )
    const teks = teksRekapGrup('Haizum', '14 Rajab 1448', 'hari', r)
    expect(teks).toBe(
      'Rekap yaumiyyah Haizum\n14 Rajab 1448\n\nSudah isi hari ini: 1 dari 2 orang\nRata-rata halaqah hari ini: 50%',
    )
    expect(teks).not.toMatch(/Umar|Bilal/)
    expect(
      teksRekapGrup('Haizum', '14 Rajab 1448', 'hari', { ...r, rata: null }),
    ).not.toContain('Rata-rata')
  })
})

describe('teks', () => {
  it('membulatkan persen dan menandai yang tidak punya nilai', () => {
    expect(persen(0.666)).toBe('67%')
    expect(persen(null)).toBe('-')
    expect(rataRata([null])).toBeNull()
    expect(teksKosong(3)).toBe('Belum isi 3 hari')
    expect(teksOrang({ kosong: 1, hariIni: 'belum' })).toBe(
      'Belum isi hari ini',
    )
  })
})
