import { randomBytes, randomUUID } from 'node:crypto'
import { bacaProfilLokal, bacaSesiLokal } from '@/lib/auth/lokal'
import {
  sesuaiHalaqah,
  type DetailHalaqah,
  type RingkasHalaqah,
  type Untuk,
} from '@/lib/domain/halaqah'
import { amalanBerlaku } from '@/lib/domain/daftar'
import type { JenisAkun } from '@/lib/domain/profil'
import type { GeserBulan } from '@/lib/domain/hijriah'
import type { DrafAmalan } from '@/lib/domain/kelola-amalan'
import type { Acuan, UbahHalaqah, UbahPeran } from '@/lib/domain/pengaturan'
import type { DataRekap, RincianAnggota } from '@/lib/domain/rekap'
import type {
  Amalan,
  DaftarAmalan,
  DaftarContoh,
  StatusIsian,
} from '@/lib/domain/types'
import { seedHalaqah } from './seed-halaqah'

type Anggota = {
  id: string
  peran: 'anggota' | 'host'
  ikutMengisi: boolean
  sebutan: string | null
  aktif: boolean
  bergabungPada?: string
}

type AmalanLokal = Amalan & { urutan: number }

type DaftarLokal = DaftarAmalan & { amalan: AmalanLokal[] }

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
  acuan: Acuan
  geserBulan: GeserBulan
  bolehMundur: number
  anggota: Anggota[]
  daftar: DaftarLokal[]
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
  catatan: {
    id: string
    hid: string
    tentang: string
    penulis: string
    isi: string
    dibuatPada: string
  }[]
}

const globalData = globalThis as typeof globalThis & {
  serambiHalaqahLokal?: Data
}

function daftarDariContoh(daftar: DaftarContoh[]): DaftarLokal[] {
  return structuredClone(daftar).map((d, di) => ({
    id: randomUUID(),
    nama: d.nama,
    bulanHijriah: d.bulanHijriah,
    urutan: di,
    amalan: d.amalan.map((a, ai) => ({
      ...a,
      id: randomUUID(),
      urutan: ai,
      pilihan: a.pilihan ?? [],
      bagian: a.bagian ?? [],
      aktif: true,
    })),
  }))
}

const urut = (a: AmalanLokal, b: AmalanLokal) => a.urutan - b.urutan

const amalanDipakai = (d: DaftarLokal) =>
  d.amalan.filter((a) => a.aktif).sort(urut)

function salinAmalan(d: DaftarLokal, mulai: string | null): AmalanLokal[] {
  return structuredClone(amalanDipakai(d)).map((a) => ({
    ...a,
    id: randomUUID(),
    mulai,
    selesai: null,
  }))
}

function ambilData(): Data {
  if (globalData.serambiHalaqahLokal) return globalData.serambiHalaqahLokal
  const data: Data = {
    orang: new Map(),
    halaqah: [],
    permintaan: [],
    undangan: [],
    catatan: [],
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
      acuan: 'pemerintah_ri',
      geserBulan: {},
      bolehMundur: h.bolehMundur,
      anggota: h.anggota.map((a) => ({
        id: a.id,
        peran: a.peran,
        ikutMengisi: a.ikutMengisi,
        sebutan: a.sebutan,
        aktif: true,
      })),
      daftar: daftarDariContoh(h.daftar),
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

  const daftarHost = (id: unknown) => {
    for (const h of data.halaqah) {
      const daftar = h.daftar.find((d) => d.id === id && !d.selesai)
      if (daftar && host(h)) return { h, daftar }
    }
    return tolak('Hanya host yang bisa mengatur amalan')
  }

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
            jumlahPermintaan:
              a.peran === 'host'
                ? data.permintaan.filter(
                    (p) => p.hid === h.id && p.status === 'menunggu',
                  ).length
                : 0,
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
      hasil.acuan = h.acuan
      hasil.geserBulan = h.geserBulan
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
      let daftar = daftarDariContoh([
        { nama: 'Harian', bulanHijriah: null, amalan: [] },
      ])
      if (awal === 'contoh') {
        daftar = daftarDariContoh(p.daftar as DaftarContoh[])
      } else if (awal.startsWith('salin:')) {
        const sumber = cari(awal.slice(6))
        if (!host(sumber)) {
          return tolak('Kamu hanya bisa menyalin halaqah yang kamu pegang')
        }
        daftar = sumber.daftar
          .filter((d) => !d.selesai)
          .map((d) => ({
            ...d,
            id: randomUUID(),
            mulai: null,
            amalan: salinAmalan(d, null),
          }))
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
        acuan: 'pemerintah_ri',
        geserBulan: {},
        bolehMundur: 2,
        anggota: [
          {
            id: uid,
            peran: 'host',
            ikutMengisi: Boolean(p.ikutMengisi),
            sebutan: String(p.sebutan || '') || null,
            aktif: true,
            bergabungPada: new Date().toISOString(),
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
            bergabungPada: new Date().toISOString(),
          })
        }
      }
      p.status = args.terima ? 'diterima' : 'ditolak'
      return null
    }

    case 'kabar_diterima': {
      const p = data.permintaan.find((x) => x.id === args.gid)
      if (!p || !host(cari(p.hid))) {
        return tolak('Hanya host yang bisa melihat kabar permintaan')
      }
      if (p.status !== 'diterima') {
        return tolak('Permintaan ini belum diterima')
      }
      const h = cari(p.hid)
      return {
        email: p.pid.includes('@') ? p.pid : '',
        nama: data.orang.get(p.pid)?.nama ?? 'Anggota',
        halaqahId: h.id,
        halaqah: h.nama,
      }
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
          bergabungPada: new Date().toISOString(),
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

    case 'kelola_amalan': {
      const h = data.halaqah.find((x) => x.id === args.hid)
      if (!h || !host(h)) return null
      return structuredClone({
        id: h.id,
        nama: h.nama,
        untuk: h.untuk,
        lat: h.lat,
        lng: h.lng,
        zonaWaktu: h.zonaWaktu,
        geserBulan: h.geserBulan,
        daftar: h.daftar
          .filter((d) => !d.selesai)
          .sort((a, b) => (a.bulanHijriah ?? 0) - (b.bulanHijriah ?? 0))
          .map((d) => ({ ...d, amalan: amalanDipakai(d) })),
      })
    }

    case 'simpan_amalan': {
      const { daftar } = daftarHost(args.p_daftar)
      const hari = String(args.p_hari)
      const isi = structuredClone(args.p as DrafAmalan)
      let urutan = Math.max(-1, ...amalanDipakai(daftar).map((a) => a.urutan))
      urutan += 1
      if (args.p_id) {
        const lama = daftar.amalan.find((a) => a.id === args.p_id && a.aktif)
        if (!lama) {
          return tolak('Amalan ini sudah dihapus. Muat ulang halaman')
        }
        if (lama.jenis === isi.jenis) {
          Object.assign(lama, isi)
          return lama.id
        }
        lama.aktif = false
        lama.selesai = hari
        urutan = lama.urutan
      }
      const id = randomUUID()
      daftar.amalan.push({ ...isi, id, urutan, aktif: true, mulai: hari })
      return id
    }

    case 'hapus_amalan': {
      const a = data.halaqah
        .filter(host)
        .flatMap((h) => h.daftar.flatMap((d) => d.amalan))
        .find((x) => x.id === args.p_id && x.aktif)
      if (!a) return tolak('Amalan ini sudah dihapus. Muat ulang halaman')
      a.aktif = false
      a.selesai = String(args.p_hari)
      return null
    }

    case 'urutkan_amalan': {
      const { daftar } = daftarHost(args.p_daftar)
      const ids = args.p_ids as string[]
      const dipakai = amalanDipakai(daftar)
      if (
        ids.length !== dipakai.length ||
        !dipakai.every((a) => ids.includes(a.id))
      ) {
        return tolak('Daftar amalan sudah berubah. Muat ulang halaman')
      }
      for (const a of dipakai) a.urutan = ids.indexOf(a.id)
      return null
    }

    case 'buat_daftar_musiman': {
      const h = cari(args.p_halaqah)
      if (!host(h)) return tolak('Hanya host yang bisa mengatur amalan')
      const bulan = Number(args.p_bulan)
      const hari = String(args.p_hari)
      if (h.daftar.some((d) => d.bulanHijriah === bulan && !d.selesai)) {
        return tolak('Bulan ini sudah punya daftar')
      }
      const harian = h.daftar.find((d) => d.bulanHijriah === null)!
      const id = randomUUID()
      h.daftar.push({
        id,
        nama: String(args.p_nama),
        bulanHijriah: bulan,
        urutan: bulan,
        mulai: hari,
        amalan: salinAmalan(harian, hari),
      })
      return id
    }

    case 'hapus_daftar_musiman': {
      const { daftar } = daftarHost(args.p_daftar)
      if (daftar.bulanHijriah === null) {
        return tolak('Daftar harian tidak boleh dihapus')
      }
      daftar.selesai = String(args.p_hari)
      return null
    }

    case 'pengaturan_halaqah': {
      const h = data.halaqah.find((x) => x.id === args.hid)
      const a = h && aktif(h)
      if (!h || a?.peran !== 'host') return null
      return {
        id: h.id,
        nama: h.nama,
        lokasi: h.lokasi,
        tampil: h.tampil,
        untuk: h.untuk,
        jadwal: h.jadwal,
        tempat: h.tempat,
        acuan: h.acuan,
        geserBulan: h.geserBulan,
        bolehMundur: h.bolehMundur,
        lat: h.lat,
        lng: h.lng,
        zonaWaktu: h.zonaWaktu,
        sebutan: a.sebutan,
        ikutMengisi: a.ikutMengisi,
      }
    }

    case 'atur_halaqah': {
      const h = cari(args.hid)
      if (!host(h)) return tolak('Hanya host yang bisa mengatur halaqah')
      const p = args.p as UbahHalaqah
      const untuk = p.untuk
      if (
        untuk &&
        h.anggota.some((a) => {
          const orang = data.orang.get(a.id)
          return a.aktif && orang && !sesuaiHalaqah(orang.jenis, untuk)
        })
      ) {
        return tolak(
          'Untuk tidak bisa diubah selama ada anggota yang tidak sesuai',
        )
      }
      const { awalBulan, ...lain } = p
      Object.assign(h, lain)
      if (awalBulan) {
        const geser = { ...h.geserBulan }
        if (awalBulan.geser) geser[awalBulan.kunci] = awalBulan.geser
        else delete geser[awalBulan.kunci]
        h.geserBulan = geser
      }
      return null
    }

    case 'atur_peran_saya': {
      const h = cari(args.hid)
      const a = aktif(h)
      if (a?.peran !== 'host') {
        return tolak('Hanya host yang bisa mengatur halaqah')
      }
      Object.assign(a, args.p as UbahPeran)
      return null
    }

    case 'rekap_halaqah': {
      const h = data.halaqah.find((x) => x.id === args.hid)
      if (!h || !host(h)) return null
      const dari = String(args.dari)
      const sampai = String(args.sampai)
      const catatan = catatanLokal()
      const daftarDari = new Map(
        h.daftar.flatMap((d) => d.amalan.map((a) => [a.id, { d, a }] as const)),
      )
      const hasil: DataRekap = {
        id: h.id,
        nama: h.nama,
        palet: h.palet,
        tampil: h.tampil,
        jadwal: h.jadwal,
        lat: h.lat,
        lng: h.lng,
        zonaWaktu: h.zonaWaktu,
        geserBulan: h.geserBulan,
        sebutan: aktif(h)?.sebutan ?? null,
        permintaan: data.permintaan.filter(
          (p) => p.hid === h.id && p.status === 'menunggu',
        ).length,
        daftar: structuredClone(h.daftar).map((d) => ({
          ...d,
          amalan: d.amalan.sort(urut),
        })),
        orang: h.anggota
          .filter((a) => a.aktif && a.ikutMengisi)
          .map((o) => {
            const udzur = new Set(
              catatan.udzur
                .filter(
                  (u) =>
                    u.pengguna === o.id && u.hari >= dari && u.hari <= sampai,
                )
                .map((u) => u.hari),
            )
            const isian = catatan.isian.filter(
              (i) =>
                i.pengguna === o.id &&
                i.halaqahId === h.id &&
                i.hari >= dari &&
                i.hari <= sampai,
            )
            const hari = new Set([...udzur, ...isian.map((i) => i.hari)])
            return {
              id: o.id,
              nama: data.orang.get(o.id)?.nama ?? 'Anggota',
              saya: o.id === uid,
              bergabungPada: o.bergabungPada ?? null,
              catatan: [...hari].sort().map((t) => {
                const milik = isian.filter((i) => i.hari === t)
                const nilai: Record<string, number> = {}
                if (!udzur.has(t)) {
                  for (const i of milik) {
                    const x = daftarDari.get(i.amalanId)
                    if (!x || x.a.targetSepekan || !amalanBerlaku(x.a, t)) {
                      continue
                    }
                    nilai[x.d.id] = (nilai[x.d.id] ?? 0) + i.nilai
                  }
                }
                return {
                  hari: t,
                  terisi: milik.length > 0,
                  tidakDihitung: udzur.has(t),
                  nilai,
                }
              }),
            }
          }),
      }
      return hasil
    }

    case 'rekap_anggota': {
      const h = data.halaqah.find((x) => x.id === args.hid)
      if (!h || !host(h)) return null
      const pid = String(args.pid)
      if (!aktif(h, pid)?.ikutMengisi) return null
      const catatan = catatanLokal()
      const hasil: RincianAnggota = {
        isian: catatan.isian.filter(
          (i) =>
            i.pengguna === pid &&
            i.halaqahId === h.id &&
            i.hari >= String(args.dari) &&
            i.hari <= String(args.sampai) &&
            !catatan.udzur.some((u) => u.pengguna === pid && u.hari === i.hari),
        ),
        catatan:
          pid === uid
            ? null
            : data.catatan
                .filter((c) => c.hid === h.id && c.tentang === pid)
                .map((c) => ({
                  id: c.id,
                  isi: c.isi,
                  penulis: data.orang.get(c.penulis)?.nama ?? 'Host',
                  saya: c.penulis === uid,
                  dibuatPada: c.dibuatPada,
                })),
      }
      return hasil
    }

    case 'tambah_catatan': {
      const h = cari(args.hid)
      const tentang = String(args.p_tentang)
      if (!host(h)) return tolak('Catatan hanya bisa ditulis host')
      if (tentang === uid) {
        return tolak('Catatan tidak bisa ditulis untuk diri sendiri')
      }
      if (!aktif(h, tentang)) {
        return tolak('Anggota ini sudah tidak ada di halaqah')
      }
      data.catatan.unshift({
        id: randomUUID(),
        hid: h.id,
        tentang,
        penulis: uid,
        isi: String(args.p_isi),
        dibuatPada: new Date().toISOString(),
      })
      return null
    }

    default:
      return tolak('Permintaan tidak dikenal')
  }
}

type CatatanLokal = {
  isian: {
    pengguna: string
    halaqahId: string
    amalanId: string
    hari: string
    nilai: number
    status: StatusIsian
    plus: boolean
  }[]
  udzur: { pengguna: string; hari: string }[]
}

function catatanLokal(): CatatanLokal {
  const g = globalThis as typeof globalThis & {
    serambiIsianLokal?: CatatanLokal
  }
  return g.serambiIsianLokal ?? { isian: [], udzur: [] }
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
    bergabungPada: saya.bergabungPada ?? null,
    id: h.id,
    nama: h.nama,
    lat: h.lat,
    lng: h.lng,
    zonaWaktu: h.zonaWaktu,
    geserBulan: h.geserBulan,
    bolehMundur: h.bolehMundur,
    ikutMengisi: saya.ikutMengisi,
    peran: saya.peran,
    sebutan: saya.sebutan,
    host: h.anggota
      .filter((a) => a.aktif && a.peran === 'host')
      .map((a) => ({ sebutan: a.sebutan, saya: a.id === sesi.email })),
    daftar: structuredClone(h.daftar).map((d) => ({
      ...d,
      amalan: d.amalan.sort(urut),
    })),
  }
}

export function jumlahIsianLokal(hid: string, hari: string): number {
  const h = ambilData().halaqah.find((x) => x.id === hid)
  if (!h) return 0
  return new Set(
    catatanLokal()
      .isian.filter(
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
