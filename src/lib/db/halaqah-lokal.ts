import { randomBytes, randomUUID } from 'node:crypto'
import { bacaProfilLokal, bacaSesiLokal } from '@/lib/auth/lokal'
import {
  sesuaiHalaqah,
  type DetailHalaqah,
  type RingkasHalaqah,
  type Untuk,
} from '@/lib/domain/halaqah'
import type { JenisAkun } from '@/lib/domain/profil'
import type { DaftarContoh } from '@/lib/domain/types'
import { seedHalaqah } from './seed-halaqah'

type Anggota = {
  id: string
  peran: 'anggota' | 'host'
  ikutMengisi: boolean
  sebutan: string | null
  aktif: boolean
}

type HalaqahLokal = {
  id: string
  nama: string
  lokasi: string
  deskripsi: string
  tampil: RingkasHalaqah['tampil']
  palet: string
  jadwal: string
  tempat: string
  untuk: Untuk
  lat: number
  lng: number
  zonaWaktu: string
  anggota: Anggota[]
  daftar: DaftarContoh[]
}

type Data = {
  orang: Map<string, { nama: string; jenis: JenisAkun }>
  halaqah: HalaqahLokal[]
  permintaan: {
    id: string
    hid: string
    pid: string
    pesan: string
    status: 'menunggu' | 'diterima' | 'ditolak' | 'dibatalkan'
  }[]
  undangan: {
    id: string
    hid: string
    token: string
    peran: 'anggota' | 'host'
    pembuat: string
    aktif: boolean
  }[]
}

const globalData = globalThis as typeof globalThis & {
  serambiHalaqahLokal?: Data
}

function ambilData(): Data {
  if (globalData.serambiHalaqahLokal) return globalData.serambiHalaqahLokal
  const data: Data = {
    orang: new Map(),
    halaqah: [],
    permintaan: [],
    undangan: [],
  }
  for (const h of seedHalaqah) {
    for (const a of h.anggota) {
      data.orang.set(a.id, { nama: a.nama, jenis: a.jenis })
    }
    data.halaqah.push({
      id: h.halaqahId,
      nama: h.nama,
      lokasi: h.lokasi,
      deskripsi: h.deskripsi,
      tampil: h.tampil,
      palet: h.palet,
      jadwal: h.jadwal,
      tempat: h.tempat,
      untuk: h.untuk,
      lat: Number(h.lat),
      lng: Number(h.lng),
      zonaWaktu: 'Asia/Jakarta',
      anggota: h.anggota.map((a) => ({
        id: a.id,
        peran: a.peran,
        ikutMengisi: a.ikutMengisi,
        sebutan: a.sebutan,
        aktif: true,
      })),
      daftar: structuredClone(h.daftar),
    })
  }
  globalData.serambiHalaqahLokal = data
  return data
}

function tolak(pesan: string): never {
  throw new Error(pesan)
}

export async function rpcHalaqahLokal(
  nama: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const data = ambilData()
  const sesi = await bacaSesiLokal(Date.now())
  const profil = sesi ? await bacaProfilLokal(sesi.email) : null
  const uid = sesi?.email ?? ''
  if (sesi && profil) {
    data.orang.set(uid, { nama: profil.nama, jenis: profil.jenis })
  }

  const aktif = (h: HalaqahLokal, pid = uid) =>
    h.anggota.find((a) => a.id === pid && a.aktif)
  const host = (h: HalaqahLokal) => aktif(h)?.peran === 'host'
  const cari = (id: unknown) =>
    data.halaqah.find((h) => h.id === id) ?? tolak('Halaqah tidak ditemukan')
  const menunggu = (h: HalaqahLokal) =>
    data.permintaan.find(
      (p) => p.hid === h.id && p.pid === uid && p.status === 'menunggu',
    )
  const ringkas = (h: HalaqahLokal): RingkasHalaqah => ({
    id: h.id,
    nama: h.nama,
    lokasi: h.lokasi,
    tampil: h.tampil,
    palet: h.palet,
    jadwal: h.jadwal,
  })

  if (nama === 'lihat_undangan') {
    const u = data.undangan.find((x) => x.token === args.kode && x.aktif)
    if (!u) return null
    const h = cari(u.hid)
    return {
      halaqahId: h.id,
      nama: h.nama,
      lokasi: h.lokasi,
      tampil: h.tampil,
      palet: h.palet,
      jadwal: h.jadwal,
      peran: u.peran,
      pengundang: data.orang.get(u.pembuat)?.nama ?? 'Host',
      sudahAnggota: Boolean(aktif(h)),
    }
  }

  if (!sesi || !profil) return tolak('Masuk dulu untuk melanjutkan')
  const jenis = profil.jenis

  switch (nama) {
    case 'daftar_halaqah_saya':
      return data.halaqah.flatMap((h) => {
        const a = aktif(h)
        if (!a) return []
        return [
          {
            ...ringkas(h),
            peran: a.peran,
            sebutan: a.sebutan,
            ikutMengisi: a.ikutMengisi,
            jumlahAnggota: h.anggota.filter((x) => x.aktif && x.ikutMengisi)
              .length,
          },
        ]
      })

    case 'cari_halaqah': {
      const kata = String(args.kata ?? '')
        .trim()
        .toLowerCase()
      return data.halaqah
        .filter(
          (h) =>
            h.tampil !== 'tersembunyi' &&
            sesuaiHalaqah(jenis, h.untuk) &&
            !aktif(h) &&
            (!kata ||
              h.nama.toLowerCase().includes(kata) ||
              h.lokasi.toLowerCase().includes(kata)),
        )
        .sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
        .map((h) => ({ ...ringkas(h), menunggu: Boolean(menunggu(h)) }))
    }

    case 'permintaan_saya':
      return data.permintaan
        .filter((p) => p.pid === uid && p.status === 'menunggu')
        .flatMap((p) => {
          const h = cari(p.hid)
          return h.tampil === 'tersembunyi'
            ? []
            : [{ ...ringkas(h), permintaanId: p.id }]
        })

    case 'detail_halaqah': {
      const h = data.halaqah.find((x) => x.id === args.hid)
      if (!h) return null
      const a = aktif(h)
      if (
        !a &&
        (h.tampil === 'tersembunyi' || !sesuaiHalaqah(jenis, h.untuk))
      ) {
        return null
      }
      const hasil: DetailHalaqah = {
        ...ringkas(h),
        jenisRuang: 'komunitas',
        deskripsi: h.deskripsi,
        anggotaSaya: Boolean(a),
        hostSaya: host(h),
        permintaanId: menunggu(h)?.id,
      }
      if (!a) return hasil
      hasil.tempat = h.tempat
      hasil.acuan = 'pemerintah_ri'
      hasil.geserHari = 0
      hasil.lat = h.lat
      hasil.lng = h.lng
      hasil.zonaWaktu = h.zonaWaktu
      hasil.jumlahAnggota = h.anggota.filter(
        (x) => x.aktif && x.ikutMengisi,
      ).length
      hasil.sudahIsi = jumlahIsianLokal(h.id, String(args.hari_ini ?? ''))
      hasil.orang = h.anggota
        .filter((x) => x.aktif)
        .map((x) => ({
          id: x.id,
          nama: data.orang.get(x.id)?.nama ?? 'Anggota',
          peran: x.peran,
          sebutan: x.sebutan,
          ikutMengisi: x.ikutMengisi,
          saya: x.id === uid,
        }))
      if (host(h)) {
        hasil.untuk = h.untuk
        hasil.permintaan = data.permintaan
          .filter((p) => p.hid === h.id && p.status === 'menunggu')
          .map((p) => ({
            id: p.id,
            nama: data.orang.get(p.pid)?.nama ?? 'Anggota',
            pesan: p.pesan,
          }))
        hasil.undangan = data.undangan
          .filter((u) => u.hid === h.id && u.aktif)
          .map((u) => ({
            id: u.id,
            token: u.token,
            peran: u.peran,
            sebutan: null,
          }))
      }
      return hasil
    }

    case 'buat_halaqah': {
      const p = args.p as Record<string, unknown>
      const untuk = p.untuk as Untuk
      if (!sesuaiHalaqah(jenis, untuk)) {
        return tolak('Jenis akun kamu tidak sesuai dengan halaqah ini')
      }
      const awal = String(p.awal)
      let daftar: DaftarContoh[] = [
        { nama: 'Harian', bulanHijriah: null, amalan: [] },
      ]
      if (awal === 'contoh') {
        daftar = structuredClone(p.daftar as DaftarContoh[])
      } else if (awal.startsWith('salin:')) {
        const sumber = cari(awal.slice(6))
        if (!host(sumber)) {
          return tolak('Kamu hanya bisa menyalin halaqah yang kamu pegang')
        }
        daftar = structuredClone(sumber.daftar)
      }
      const id = randomUUID()
      data.halaqah.push({
        id,
        nama: String(p.nama),
        lokasi: String(p.lokasi ?? ''),
        deskripsi: '',
        tampil: p.tampil as HalaqahLokal['tampil'],
        palet:
          untuk === 'akhwat'
            ? 'azzahra'
            : untuk === 'campur'
              ? 'navy'
              : 'haizum',
        jadwal: String(p.jadwal ?? ''),
        tempat: String(p.tempat ?? ''),
        untuk,
        lat: Number(p.lat),
        lng: Number(p.lng),
        zonaWaktu: String(p.zonaWaktu),
        anggota: [
          {
            id: uid,
            peran: 'host',
            ikutMengisi: Boolean(p.ikutMengisi),
            sebutan: String(p.sebutan || '') || null,
            aktif: true,
          },
        ],
        daftar,
      })
      return id
    }

    case 'minta_gabung': {
      const h = cari(args.hid)
      if (h.tampil === 'tersembunyi') return tolak('Halaqah tidak ditemukan')
      if (!sesuaiHalaqah(jenis, h.untuk)) {
        return tolak('Jenis akun kamu tidak sesuai dengan halaqah ini')
      }
      if (aktif(h)) return tolak('Kamu sudah tergabung di halaqah ini')
      if (menunggu(h)) {
        return tolak('Permintaan kamu masih menunggu persetujuan')
      }
      const id = randomUUID()
      data.permintaan.push({
        id,
        hid: h.id,
        pid: uid,
        pesan: String(args.pesan ?? ''),
        status: 'menunggu',
      })
      return id
    }

    case 'batalkan_permintaan': {
      const p = data.permintaan.find(
        (x) => x.id === args.gid && x.pid === uid && x.status === 'menunggu',
      )
      if (!p) return tolak('Permintaan ini sudah tidak menunggu')
      p.status = 'dibatalkan'
      return null
    }

    case 'putuskan_permintaan': {
      const p = data.permintaan.find((x) => x.id === args.gid)
      if (!p || !host(cari(p.hid))) {
        return tolak('Hanya host yang bisa memutuskan permintaan')
      }
      if (p.status !== 'menunggu') {
        return tolak('Permintaan ini sudah tidak menunggu')
      }
      const h = cari(p.hid)
      if (args.terima) {
        const orang = data.orang.get(p.pid)
        if (!orang || !sesuaiHalaqah(orang.jenis, h.untuk)) {
          return tolak('Jenis akun tidak sesuai halaqah ini')
        }
        if (!aktif(h, p.pid)) {
          h.anggota = h.anggota.filter((a) => a.id !== p.pid)
          h.anggota.push({
            id: p.pid,
            peran: 'anggota',
            ikutMengisi: true,
            sebutan: null,
            aktif: true,
          })
        }
      }
      p.status = args.terima ? 'diterima' : 'ditolak'
      return null
    }

    case 'buat_undangan': {
      const h = cari(args.hid)
      if (!host(h)) return tolak('Hanya host yang bisa membuat undangan')
      const token = randomBytes(24).toString('hex')
      data.undangan.unshift({
        id: randomUUID(),
        hid: h.id,
        token,
        peran: args.peran_baru === 'host' ? 'host' : 'anggota',
        pembuat: uid,
        aktif: true,
      })
      return token
    }

    case 'matikan_undangan': {
      const u = data.undangan.find((x) => x.id === args.uid_undangan)
      if (!u || !host(cari(u.hid))) {
        return tolak('Hanya host yang bisa mematikan undangan')
      }
      u.aktif = false
      return null
    }

    case 'gabung_undangan': {
      const u = data.undangan.find((x) => x.token === args.kode && x.aktif)
      if (!u) return tolak('Undangan ini sudah tidak berlaku')
      const h = cari(u.hid)
      if (!sesuaiHalaqah(jenis, h.untuk)) {
        return tolak('Jenis akun kamu tidak sesuai dengan halaqah ini')
      }
      const a = aktif(h)
      if (!a) {
        h.anggota = h.anggota.filter((x) => x.id !== uid)
        h.anggota.push({
          id: uid,
          peran: u.peran,
          ikutMengisi: u.peran === 'anggota',
          sebutan: null,
          aktif: true,
        })
      } else if (u.peran === 'host') {
        a.peran = 'host'
      }
      for (const p of data.permintaan) {
        if (p.hid === h.id && p.pid === uid && p.status === 'menunggu') {
          p.status = 'diterima'
        }
      }
      return h.id
    }

    case 'keluar_halaqah': {
      const h = cari(args.hid)
      const a = aktif(h)
      if (!a) return tolak('Kamu tidak tergabung di halaqah ini')
      if (
        a.peran === 'host' &&
        !h.anggota.some((x) => x.id !== uid && x.aktif && x.peran === 'host')
      ) {
        return tolak(
          'Halaqah masih membutuhkan host. Ajak host lain sebelum keluar',
        )
      }
      a.aktif = false
      return null
    }

    default:
      return tolak('Permintaan tidak dikenal')
  }
}

export async function halaqahLokalUntukIsian(hid: string) {
  const data = ambilData()
  const sesi = await bacaSesiLokal(Date.now())
  if (!sesi) return null
  const h = data.halaqah.find((x) => x.id === hid)
  if (!h) return null
  const saya = h.anggota.find((a) => a.id === sesi.email && a.aktif)
  if (!saya) return null
  return {
    pengguna: sesi.email,
    id: h.id,
    nama: h.nama,
    lat: h.lat,
    lng: h.lng,
    zonaWaktu: h.zonaWaktu,
    ikutMengisi: saya.ikutMengisi,
    peran: saya.peran,
    sebutan: saya.sebutan,
    host: h.anggota
      .filter((a) => a.aktif && a.peran === 'host')
      .map((a) => ({ sebutan: a.sebutan, saya: a.id === sesi.email })),
    daftar: h.daftar.map((d, di) => ({
      id: `${h.id}-daftar-${di}`,
      nama: d.nama,
      bulanHijriah: d.bulanHijriah,
      urutan: di,
      amalan: d.amalan.map((a, ai) => ({
        ...a,
        id: `${h.id}-daftar-${di}-amalan-${ai}`,
        pilihan: a.pilihan ?? [],
        bagian: a.bagian ?? [],
        aktif: true,
      })),
    })),
  }
}

export function jumlahIsianLokal(hid: string, hari: string): number {
  const g = globalThis as typeof globalThis & {
    serambiIsianLokal?: {
      isian: { pengguna: string; halaqahId: string; hari: string }[]
    }
  }
  const h = ambilData().halaqah.find((x) => x.id === hid)
  if (!h) return 0
  return new Set(
    (g.serambiIsianLokal?.isian ?? [])
      .filter(
        (i) =>
          i.halaqahId === hid &&
          i.hari === hari &&
          h.anggota.some(
            (a) => a.id === i.pengguna && a.aktif && a.ikutMengisi,
          ),
      )
      .map((i) => i.pengguna),
  ).size
}
