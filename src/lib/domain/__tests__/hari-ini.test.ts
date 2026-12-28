import { describe, expect, it } from 'vitest'
import { segmenBusur } from '../busur'
import * as d from '../hari-ini'
import { hijriah } from '../hijriah'
import { waktuMaghrib } from '../maghrib'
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

const dhuha = amalan('dhuha', {
  tanda: '4 rakaat',
  gugurSaatUdzur: true,
  pilihan: [
    { id: 'dua', nama: '2 rakaat', nilai: 0.5 },
    { id: 'lebih', nama: 'Lebih dari 4 rakaat', nilai: 'plus' },
  ],
})
const tilawah = amalan('tilawah', {
  jenis: 'jumlah',
  target: 5,
  satuan: 'lembar',
})
const masjid = amalan('masjid', {
  jenis: 'grup',
  tanda: 'Di masjid',
  bagian: [
    {
      id: 'subuh',
      nama: 'Subuh',
      bobot: 1,
      pilihan: [{ id: 'rumah', nama: 'Di rumah', nilai: 0.5 }],
    },
    { id: 'dzuhur', nama: 'Dzuhur', bobot: 1, pilihan: [] },
  ],
})
const rawatib = amalan('rawatib', {
  jenis: 'grup',
  satuan: 'rakaat',
  bagian: [
    { id: 'a', nama: 'A', bobot: 2, pilihan: [] },
    { id: 'b', nama: 'B', bobot: 4, pilihan: [] },
  ],
})
const pekanan = amalan('pekanan', { jenis: 'pekanan', target: 3 })
const bulanan = amalan('bulanan', { jenis: 'bulanan', target: 2 })
const mingguan = amalan('mingguan', { targetSepekan: 3 })
const lama = amalan('lama', { aktif: false })

const lokasi = {
  id: 'h',
  nama: 'Haizum',
  lat: -6.9175,
  lng: 107.6191,
  zonaWaktu: 'Asia/Jakarta',
  geserBulan: {},
  bolehMundur: 2,
  pengingat: '21:00',
}

const hari = '2026-12-23'

function data(ubah: Partial<d.DataHariIni> = {}): d.DataHariIni {
  return {
    halaqah: lokasi,
    pilihanHalaqah: [],
    daftar: [
      {
        id: 'harian',
        nama: 'Harian',
        bulanHijriah: null,
        urutan: 0,
        amalan: [dhuha, tilawah, masjid, pekanan, bulanan, mingguan, lama],
      },
      {
        id: 'ramadhan',
        nama: 'Ramadhan',
        bulanHijriah: 9,
        urutan: 1,
        amalan: [tilawah],
      },
    ],
    isian: [],
    periode: [],
    udzur: [],
    host: [],
    sayaHost: false,
    sebutanSaya: null,
    ...ubah,
  }
}

describe('tanggal Hari ini', () => {
  it('memeriksa tanggal dan memilih hari yang sah', () => {
    expect(d.tanggalSah('2026-12-23')).toBe(true)
    expect(d.tanggalSah('2026-02-30')).toBe(false)
    expect(d.tanggalSah('kemarin')).toBe(false)
    expect(d.tanggalSah(undefined)).toBe(false)
    expect(d.pilihHari('2026-12-21', hari)).toBe('2026-12-21')
    expect(d.pilihHari('2026-12-24', hari)).toBe(hari)
    expect(d.pilihHari('2020-01-01', hari)).toBe(hari)
    expect(d.pilihHari(['2026-12-21'], hari)).toBe(hari)
  })

  it('mengunci hari yang melewati batas isi mundur', () => {
    expect(d.bisaDiisi(hari, hari, 2)).toBe(true)
    expect(d.bisaDiisi('2026-12-21', hari, 2)).toBe(true)
    expect(d.bisaDiisi('2026-12-20', hari, 2)).toBe(false)
    expect(d.bisaDiisi('2026-12-24', hari, 2)).toBe(false)
    expect(d.bisaDiisi('2026-12-22', hari, 0)).toBe(false)
  })

  it('menulis tanggal dan jam dalam bahasa Indonesia', () => {
    expect(d.indeksHari(hari)).toBe(3)
    expect(d.tanggalPendek(hari)).toBe('23 Desember')
    expect(d.tanggalMasehi(hari)).toBe('Rabu, 23 Desember')
    expect(d.jamDiZona(new Date('2026-12-23T11:02:00Z'), 'Asia/Jakarta')).toBe(
      '18.02',
    )
    expect(d.labelPendekHijriah(hari, {})).toBe('14 Rajab')
    expect(d.labelPendekHijriah(hari, { '1448-07': 1 })).toBe('13 Rajab')
    expect(d.tautanHariIni('h')).toBe('/hari-ini?halaqah=h')
    expect(d.tautanHariIni('h', hari, hari)).toBe('/hari-ini?halaqah=h')
    expect(d.tautanHariIni('h', '2026-12-22', hari)).toBe(
      '/hari-ini?halaqah=h&hari=2026-12-22',
    )
  })

  it('menentukan suasana langit mengikuti waktu di lokasi halaqah', () => {
    const maghrib = waktuMaghrib(lokasi, hari).getTime()
    const w = (ms: number, ram = false, udzur = false) =>
      d.infoWaktu(new Date(ms), lokasi, ram, udzur)
    const lokal = (jam: string) => Date.parse(`${hari}T${jam}:00+07:00`)
    expect(w(lokal('02:00')).langit).toBe('malam')
    expect(w(lokal('05:00')).langit).toBe('subuh')
    expect(w(lokal('12:00')).langit).toBe('siang')
    expect(w(maghrib - 30 * 60_000).langit).toBe('maghrib')
    expect(w(maghrib - 30 * 60_000).sisaMenit).toBe(30)
    expect(w(maghrib).langit).toBe('malam')
    expect(w(maghrib).malam).toBe(true)
    expect(w(lokal('12:00'), true).langit).toBe('ramadhan-siang')
    expect(w(maghrib, true).langit).toBe('ramadhan-malam')
    expect(w(lokal('12:00'), true, true).langit).toBe('udzur')
    expect(d.labelSisa(34)).toBe('34 menit lagi')
    expect(d.labelSisa(60)).toBe('1 jam lagi')
    expect(d.labelSisa(95)).toBe('1 jam 35 menit lagi')
  })

  it('menghitung batas bulan Hijriah dan rentang data', () => {
    expect(d.hariBulan(hari, {})).toEqual({
      awal: '2026-12-10',
      akhir: expect.stringMatching(/^2027-01-0[78]$/),
    })
    for (const geser of [-2, -1, 0, 1, 2]) {
      const geserBulan = { '1448-09': geser }
      const b = d.hariBulan('2027-02-19', geserBulan)
      expect(hijriah(b.awal, { geserBulan })).toMatchObject({
        bulan: 9,
        tanggal: 1,
      })
      expect(hijriah(b.akhir, { geserBulan }).bulan).toBe(9)
    }
    expect(d.rentangData(hari, hari, {})).toEqual({
      dari: '2026-12-10',
      sampai: hari,
    })
    expect(d.rentangData('2026-12-10', '2026-12-11', {}).dari).toBe(
      '2026-12-05',
    )
    expect(d.kunciPeriode(pekanan, hari, {})).toBe('2026-12-21')
    expect(d.kunciPeriode(bulanan, hari, {})).toBe('1448-07')
  })
})

describe('daftar dan skor Hari ini', () => {
  it('memakai daftar musiman dan menyimpan amalan lama yang pernah diisi', () => {
    const x = data()
    expect(d.daftarUntukHari(x.daftar, hari, {}).nama).toBe('Harian')
    expect(d.daftarUntukHari(x.daftar, '2027-02-08', {}).nama).toBe('Ramadhan')
    expect(
      d.daftarUntukHari(x.daftar, '2027-02-08', { '1448-09': 1 }).nama,
    ).toBe('Harian')
    const isian = [d.buatIsian(lama, hari, 'ok')]
    expect(
      d.amalanPadaHari(x.daftar, isian, hari, {}).map((a) => a.id),
    ).toContain('lama')
    expect(
      d.amalanPadaHari(x.daftar, [], hari, {}).map((a) => a.id),
    ).not.toContain('lama')
  })

  it('menghitung skor tanpa amalan target sepekan dan amalan gugur saat udzur', () => {
    const isian = [
      d.buatIsian(dhuha, hari, 'ok'),
      d.buatIsian(tilawah, hari, 5),
      d.buatIsian(masjid, hari, { subuh: 'ok' }),
    ]
    const r = d.ringkasHari(data({ isian }), hari)
    expect(r.items).toHaveLength(3)
    expect(r.terpenuhi).toBe(2)
    expect(r.skor).toBeCloseTo(2.5 / 3)

    const u = d.ringkasHari(data({ isian, udzur: [hari] }), hari)
    expect(u.items.map((i) => i.amalan.id)).toEqual(['tilawah', 'masjid'])
    expect(u.skor).toBe(0.75)
    expect(d.skorHari([])).toBeNull()
    expect(d.ringkasHari(data(), hari).skor).toBe(0)
  })

  it('menghitung target sepekan dan total bulanan', () => {
    const isian = [
      d.buatIsian(mingguan, '2026-12-20', 'ok'),
      d.buatIsian(mingguan, '2026-12-21', 'ok'),
      d.buatIsian(mingguan, '2026-12-22', 'x'),
      d.buatIsian(mingguan, hari, 'ok'),
      d.buatIsian(tilawah, '2026-12-09', 10),
      d.buatIsian(tilawah, '2026-12-22', 3),
      d.buatIsian(tilawah, hari, 6),
      d.buatIsian(dhuha, hari, 'ok'),
    ]
    expect(d.hitungPekan(isian, 'mingguan', hari, hari)).toBe(2)
    expect(d.totalBulan(data({ isian }), tilawah, hari, hari)).toBe(9)
    expect(
      d.totalBulan(
        data({ isian, udzur: [hari] }),
        { ...tilawah, gugurSaatUdzur: true },
        hari,
        hari,
      ),
    ).toBe(3)
  })
})

describe('isian amalan', () => {
  it('menyimpan nilai, status, plus, dan jumlah', () => {
    expect(d.buatIsian(dhuha, hari, 'ok')).toMatchObject({
      nilai: 1,
      status: 'penuh',
      plus: false,
    })
    expect(d.buatIsian(dhuha, hari, { p: 'dua' })).toMatchObject({
      nilai: 0.5,
      status: 'sebagian',
    })
    expect(d.buatIsian(dhuha, hari, { p: 'lebih' })).toMatchObject({
      nilai: 1,
      plus: true,
    })
    expect(d.buatIsian(dhuha, hari, 'x').status).toBe('tidak')
    expect(d.buatIsian(tilawah, hari, 7)).toMatchObject({
      nilai: 1,
      plus: true,
      jumlah: 7,
    })
    expect(d.buatIsian(rawatib, hari, { b: 'ok' }).jumlah).toBe(4)
  })

  it('memeriksa kode sesuai jenis amalan', () => {
    expect(d.kodeSah(dhuha, 'ok')).toBe(true)
    expect(d.kodeSah(dhuha, { p: 'dua' })).toBe(true)
    expect(d.kodeSah(dhuha, { p: 'asing' })).toBe(false)
    expect(d.kodeSah(dhuha, { p: 'dua', lain: 1 })).toBe(false)
    expect(d.kodeSah(dhuha, 3)).toBe(false)
    expect(d.kodeSah(dhuha, [])).toBe(false)
    expect(d.kodeSah(tilawah, 0)).toBe(true)
    expect(d.kodeSah(tilawah, -1)).toBe(false)
    expect(d.kodeSah(tilawah, Infinity)).toBe(false)
    expect(d.kodeSah(tilawah, 100001)).toBe(false)
    expect(d.kodeSah(tilawah, 'ok')).toBe(false)
    expect(d.kodeSah(masjid, { subuh: { p: 'rumah' } })).toBe(true)
    expect(d.kodeSah(masjid, { asing: 'ok' })).toBe(false)
    expect(d.kodeSah(masjid, { dzuhur: { p: 'rumah' } })).toBe(false)
    expect(d.kodeSah(masjid, {})).toBe(false)
    expect(d.kodeSah(masjid, 'ok')).toBe(false)
    expect(d.kodeSah(pekanan, 1)).toBe(false)
  })

  it('menandai sudah dan mengosongkan saat diketuk lagi', () => {
    expect(d.ketukAmalan(dhuha)).toBe('ok')
    expect(d.ketukAmalan(tilawah)).toBe(5)
    expect(d.ketukAmalan(masjid)).toEqual({ subuh: 'ok', dzuhur: 'ok' })
    expect(d.ketukAmalan(dhuha, d.buatIsian(dhuha, hari, 'ok'))).toBeNull()
    expect(d.ketukAmalan(dhuha, d.buatIsian(dhuha, hari, { p: 'dua' }))).toBe(
      'ok',
    )
    expect(d.ketukAmalan(amalan('j', { jenis: 'jumlah' }))).toBe(0)
  })

  it('mengubah bagian grup dan membandingkan kode', () => {
    const satu = d.ubahBagian(masjid, null, 'subuh', 'ok')
    expect(satu).toEqual({ subuh: 'ok' })
    const dua = d.ubahBagian(masjid, satu, 'dzuhur', 'x')
    expect(dua).toEqual({ subuh: 'ok', dzuhur: 'x' })
    expect(d.ubahBagian(masjid, satu, 'subuh', null)).toBeNull()
    expect(d.isiGrup(dhuha, { p: 'dua' })).toEqual({})
    expect(d.samaKode({ p: 'dua' }, { p: 'dua' })).toBe(true)
    expect(d.samaKode({ p: 'dua' }, { p: 'lebih' })).toBe(false)
    expect(d.samaKode(null, undefined)).toBe(true)
    expect(d.samaKode(null, 0)).toBe(false)
    expect(d.samaKode(0, 0)).toBe(true)
    expect(d.samaKode({ subuh: 'ok' }, { subuh: 'ok', dzuhur: 'x' })).toBe(
      false,
    )
    expect(d.samaKode({ subuh: 'ok' }, { dzuhur: 'ok' })).toBe(false)
  })

  it('menampilkan teks status setiap jenis amalan', () => {
    const t = (a: Amalan, k: Parameters<typeof d.buatIsian>[2]) =>
      d.teksIsian(a, d.buatIsian(a, hari, k))
    expect(d.teksIsian(dhuha)).toBe('Target 4 rakaat')
    expect(d.teksIsian(amalan('a', { keterangan: 'Petunjuk' }))).toBe(
      'Petunjuk',
    )
    expect(d.teksIsian(amalan('a'))).toBe('Belum diisi')
    expect(d.teksIsian(tilawah)).toBe('Target 5 lembar')
    expect(t(dhuha, 'ok')).toBe('Sudah, 4 rakaat')
    expect(t(amalan('a'), 'ok')).toBe('Sudah')
    expect(t(dhuha, 'x')).toBe('Tidak melakukan')
    expect(t(dhuha, { p: 'dua' })).toBe('2 rakaat')
    expect(t(tilawah, 0)).toBe('Tidak melakukan')
    expect(t(tilawah, 3)).toBe('3 dari 5 lembar')
    expect(t(tilawah, 5)).toBe('Sudah, 5 lembar')
    expect(t(tilawah, 7)).toBe('7 lembar, lebih 2 dari target')
    expect(d.teksIsian(masjid)).toBe('0 dari 2 di masjid')
    expect(t(masjid, { subuh: 'ok', dzuhur: { p: 'x' } })).toBe(
      '1 dari 2 di masjid',
    )
    expect(d.teksIsian(rawatib)).toBe('0 dari 6 rakaat')
    expect(t(rawatib, { a: 'ok' })).toBe('2 dari 6 rakaat')
    const dihapus = { ...dhuha, pilihan: [] }
    expect(d.teksIsian(dihapus, d.buatIsian(dhuha, hari, { p: 'lebih' }))).toBe(
      'Sudah',
    )
    expect(d.teksIsian(dihapus, d.buatIsian(dhuha, hari, { p: 'dua' }))).toBe(
      'Sebagian',
    )
    expect(
      d.teksIsian(dihapus, {
        ...d.buatIsian(dhuha, hari, 'x'),
        kode: { p: 'dua' },
      }),
    ).toBe('Tidak melakukan')
    expect(d.formatAngka(6.6)).toBe('6,6')
  })

  it('menggabungkan sebutan host', () => {
    expect(d.sebutanHost([])).toBe('host')
    expect(
      d.sebutanHost([
        { sebutan: 'Murabbi', saya: false },
        { sebutan: 'PJ', saya: false },
        { sebutan: 'Murabbi', saya: false },
      ]),
    ).toBe('murabbi dan PJ')
    expect(
      d.sebutanHost([
        { sebutan: null, saya: false },
        { sebutan: 'Murabbi', saya: true },
      ]),
    ).toBe('host')
    expect(
      d.sebutanHost([
        { sebutan: 'Murabbi', saya: false },
        { sebutan: 'PJ', saya: false },
        { sebutan: 'Pembina', saya: false },
      ]),
    ).toBe('murabbi, PJ dan pembina')
    expect(d.awalKapital('murabbi')).toBe('Murabbi')
  })

  it('menerapkan dan mengembalikan perubahan catatan', () => {
    const awal = d.ambilCatatan(data())
    const p: d.PerubahanCatatan = {
      jenis: 'isian',
      amalanId: 'dhuha',
      hari,
      nilai: d.buatIsian(dhuha, hari, 'ok'),
    }
    const q: d.PerubahanCatatan = {
      jenis: 'periode',
      amalanId: 'pekanan',
      kunci: '2026-12-21',
      angka: 2,
    }
    const u: d.PerubahanCatatan = { jenis: 'udzur', hari, aktif: true }
    let c = awal
    for (const x of [p, q, u]) c = d.terapkanCatatan(c, x)
    expect(c.isian).toHaveLength(1)
    expect(c.periode[0]?.angka).toBe(2)
    expect(c.udzur).toEqual([hari])
    expect(d.kunciCatatan(p)).toBe('isian:dhuha:2026-12-23')
    expect(d.kunciCatatan(q)).toBe('periode:pekanan:2026-12-21')
    expect(d.kunciCatatan(u)).toBe('udzur:2026-12-23')
    expect(d.ambilNilaiCatatan(c, p)).toEqual(p)
    expect(d.ambilNilaiCatatan(c, q)).toEqual(q)
    expect(d.ambilNilaiCatatan(c, u)).toEqual(u)
    for (const x of [p, q, u]) {
      c = d.terapkanCatatan(c, d.ambilNilaiCatatan(awal, x))
    }
    expect(c.isian).toEqual([])
    expect(c.periode[0]?.angka).toBe(0)
    expect(c.udzur).toEqual([])
  })
})

describe('busur kelengkapan', () => {
  it('membagi setengah lingkaran dari kiri ke kanan', () => {
    const s = segmenBusur([0, 0.5, 2])
    expect(s).toHaveLength(3)
    expect(s[0]?.d.startsWith('M31.00 160.00')).toBe(true)
    expect(s[2]?.d.endsWith('327.00 160.00')).toBe(true)
    expect(s.map((x) => x.nilai)).toEqual([0, 0.5, 1])
    expect(segmenBusur([])).toHaveLength(1)
    expect(segmenBusur(Array(14).fill(1))).toHaveLength(14)
  })
})
