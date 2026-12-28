import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { bacaSesiLokal } from '@/lib/auth/lokal'
import type {
  DataHariIni,
  HalaqahIsi,
  Isian,
  IsianPeriode,
} from '@/lib/domain/hari-ini'
import type { GeserBulan } from '@/lib/domain/hijriah'
import type {
  Amalan,
  Bagian,
  JenisAmalan,
  KodeIsian,
  Pilihan,
  StatusIsian,
} from '@/lib/domain/types'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export class GalatIsian extends Error {}

export type KonteksIsian = Omit<
  DataHariIni,
  'pilihanHalaqah' | 'isian' | 'periode' | 'udzur'
> & {
  pengguna: string
  bergabungPada: string | null
}

type PenyimpanLokal = {
  isian: (Isian & { pengguna: string; halaqahId: string })[]
  periode: (IsianPeriode & { pengguna: string })[]
  udzur: { pengguna: string; hari: string }[]
}

const g = globalThis as typeof globalThis & {
  serambiIsianLokal?: PenyimpanLokal
}

function lokal(): PenyimpanLokal {
  if (!g.serambiIsianLokal) {
    g.serambiIsianLokal = { isian: [], periode: [], udzur: [] }
  }
  return g.serambiIsianLokal
}

function gagal(): never {
  throw new GalatIsian('Isian belum bisa dimuat atau disimpan. Coba lagi.')
}

async function klien() {
  await io()
  const supabase = await buatKlienServer()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    throw new GalatIsian('Masuk dulu untuk melanjutkan')
  }
  return { supabase, pengguna: data.user.id }
}

async function penggunaLokal() {
  await io()
  if (!pakaiAuthLokal()) throw new GalatIsian('Masuk dulu untuk melanjutkan')
  const sesi = await bacaSesiLokal(Date.now())
  if (!sesi) throw new GalatIsian('Masuk dulu untuk melanjutkan')
  return sesi.email
}

export async function bacaKonteksIsian(
  hid: string,
): Promise<KonteksIsian | null> {
  if (!supabaseSiap()) {
    await penggunaLokal()
    const { halaqahLokalUntukIsian } = await import('./halaqah-lokal')
    const h = await halaqahLokalUntukIsian(hid)
    if (!h || !h.ikutMengisi) return null
    return {
      pengguna: h.pengguna,
      bergabungPada: h.bergabungPada,
      halaqah: {
        id: h.id,
        nama: h.nama,
        lat: h.lat,
        lng: h.lng,
        zonaWaktu: h.zonaWaktu,
        geserBulan: h.geserBulan,
        bolehMundur: h.bolehMundur,
        pengingat: '21:00',
      },
      daftar: h.daftar,
      host: h.host,
      sayaHost: h.peran === 'host',
      sebutanSaya: h.sebutan,
    }
  }

  const { supabase, pengguna } = await klien()
  const anggota = await supabase
    .from('keanggotaan')
    .select('profile_id, peran, ikut_mengisi, sebutan, bergabung_pada')
    .eq('halaqah_id', hid)
    .eq('status', 'aktif')
  if (anggota.error) gagal()
  const saya = anggota.data?.find((a) => a.profile_id === pengguna)
  if (!saya || !saya.ikut_mengisi) return null

  const [h, daftar] = await Promise.all([
    supabase
      .from('halaqah')
      .select(
        'id, ruang_id, lat, lng, zona_waktu, geser_bulan, boleh_mundur, pengingat',
      )
      .eq('id', hid)
      .maybeSingle(),
    supabase
      .from('daftar_amalan')
      .select('id, nama, bulan_hijriah, urutan, mulai, selesai')
      .eq('halaqah_id', hid)
      .order('urutan'),
  ])
  if (h.error || daftar.error) gagal()
  if (!h.data) return null

  const ids = (daftar.data ?? []).map((d) => d.id as string)
  const [ruang, amalan] = await Promise.all([
    supabase
      .from('ruang')
      .select('nama')
      .eq('id', h.data.ruang_id)
      .maybeSingle(),
    ids.length
      ? supabase
          .from('amalan')
          .select(
            'id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur, target_sepekan, target, satuan, pilihan, bagian, aktif, mulai, selesai',
          )
          .in('daftar_id', ids)
          .order('urutan')
      : Promise.resolve({ data: [], error: null }),
  ])
  if (ruang.error || amalan.error) gagal()

  const halaqah: HalaqahIsi = {
    id: h.data.id,
    nama: ruang.data?.nama ?? 'Halaqah',
    lat: Number(h.data.lat),
    lng: Number(h.data.lng),
    zonaWaktu: h.data.zona_waktu,
    geserBulan: h.data.geser_bulan as GeserBulan,
    bolehMundur: Number(h.data.boleh_mundur),
    pengingat: String(h.data.pengingat ?? '21:00').slice(0, 5),
  }

  return {
    pengguna,
    bergabungPada: saya.bergabung_pada as string | null,
    halaqah,
    daftar: (daftar.data ?? []).map((d) => ({
      id: d.id as string,
      nama: d.nama as string,
      bulanHijriah: d.bulan_hijriah == null ? null : Number(d.bulan_hijriah),
      urutan: Number(d.urutan),
      mulai: d.mulai as string | null,
      selesai: d.selesai as string | null,
      amalan: (amalan.data ?? [])
        .filter((a) => a.daftar_id === d.id)
        .map((a): Amalan => ({
          id: a.id,
          nama: a.nama,
          jenis: a.jenis as JenisAmalan,
          tanda: a.tanda,
          keterangan: a.keterangan ?? '',
          gugurSaatUdzur: Boolean(a.gugur_saat_udzur),
          targetSepekan:
            a.target_sepekan == null ? null : Number(a.target_sepekan),
          target: a.target == null ? null : Number(a.target),
          satuan: a.satuan,
          pilihan: (a.pilihan ?? []) as Pilihan[],
          bagian: (a.bagian ?? []) as Bagian[],
          aktif: Boolean(a.aktif),
          mulai: a.mulai as string | null,
          selesai: a.selesai as string | null,
        })),
    })),
    host: (anggota.data ?? [])
      .filter((a) => a.peran === 'host')
      .map((a) => ({
        sebutan: a.sebutan as string | null,
        saya: a.profile_id === pengguna,
      })),
    sayaHost: saya.peran === 'host',
    sebutanSaya: saya.sebutan as string | null,
  }
}

export async function bacaCatatanIsian(
  k: KonteksIsian,
  dari: string,
  sampai: string,
  kunci: string[],
): Promise<Pick<DataHariIni, 'isian' | 'periode' | 'udzur'>> {
  const ids = k.daftar.flatMap((d) => d.amalan.map((a) => a.id))

  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const s = lokal()
    return {
      isian: s.isian
        .filter(
          (i) =>
            i.pengguna === pengguna &&
            i.halaqahId === k.halaqah.id &&
            i.hari >= dari &&
            i.hari <= sampai,
        )
        .map(({ amalanId, hari, kode, nilai, status, plus, jumlah }) => ({
          amalanId,
          hari,
          kode,
          nilai,
          status,
          plus,
          jumlah,
        })),
      periode: s.periode
        .filter(
          (p) =>
            p.pengguna === pengguna &&
            ids.includes(p.amalanId) &&
            kunci.includes(p.kunci),
        )
        .map(({ amalanId, kunci: ku, angka }) => ({
          amalanId,
          kunci: ku,
          angka,
        })),
      udzur: s.udzur
        .filter(
          (u) => u.pengguna === pengguna && u.hari >= dari && u.hari <= sampai,
        )
        .map((u) => u.hari),
    }
  }

  const { supabase, pengguna } = await klien()
  const isian: Isian[] = []
  const ukuran = 1000
  for (let awal = 0; ; awal += ukuran) {
    const hasil = await supabase
      .from('isian')
      .select('amalan_id, hari, kode, nilai, status, plus, jumlah')
      .eq('profile_id', pengguna)
      .eq('halaqah_id', k.halaqah.id)
      .gte('hari', dari)
      .lte('hari', sampai)
      .order('hari')
      .order('id')
      .range(awal, awal + ukuran - 1)
    if (hasil.error) gagal()
    for (const i of hasil.data ?? []) {
      isian.push({
        amalanId: i.amalan_id,
        hari: i.hari,
        kode: i.kode as KodeIsian,
        nilai: Number(i.nilai),
        status: i.status as StatusIsian,
        plus: Boolean(i.plus),
        jumlah: i.jumlah == null ? null : Number(i.jumlah),
      })
    }
    if ((hasil.data ?? []).length < ukuran) break
  }

  const idsPeriode = k.daftar.flatMap((d) =>
    d.amalan
      .filter((a) => a.jenis === 'pekanan' || a.jenis === 'bulanan')
      .map((a) => a.id),
  )
  const [periode, udzur] = await Promise.all([
    idsPeriode.length && kunci.length
      ? supabase
          .from('isian_periode')
          .select('amalan_id, kunci, angka')
          .eq('profile_id', pengguna)
          .in('amalan_id', idsPeriode)
          .in('kunci', kunci)
      : Promise.resolve({ data: [], error: null }),
    supabase
      .from('udzur')
      .select('hari')
      .eq('profile_id', pengguna)
      .gte('hari', dari)
      .lte('hari', sampai),
  ])
  if (periode.error || udzur.error) gagal()

  return {
    isian,
    periode: (periode.data ?? []).map((p) => ({
      amalanId: p.amalan_id as string,
      kunci: p.kunci as string,
      angka: Number(p.angka),
    })),
    udzur: (udzur.data ?? []).map((u) => u.hari as string),
  }
}

// Hari amalan pertama yang pernah diisi pengguna di halaqah ini.
export async function bacaIsianPertama(hid: string): Promise<string | null> {
  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const hari = lokal()
      .isian.filter((i) => i.pengguna === pengguna && i.halaqahId === hid)
      .map((i) => i.hari)
      .sort()
    return hari[0] ?? null
  }
  const { supabase, pengguna } = await klien()
  const { data, error } = await supabase
    .from('isian')
    .select('hari')
    .eq('profile_id', pengguna)
    .eq('halaqah_id', hid)
    .order('hari')
    .limit(1)
    .maybeSingle()
  if (error) gagal()
  return (data?.hari as string | undefined) ?? null
}

// Menandai rentang mana saja yang punya isian.
export async function bacaRentangTerisi(
  hid: string,
  rentang: { awal: string; akhir: string }[],
): Promise<boolean[]> {
  if (rentang.length === 0) return []
  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const isian = lokal().isian.filter(
      (i) => i.pengguna === pengguna && i.halaqahId === hid,
    )
    return rentang.map((r) =>
      isian.some((i) => i.hari >= r.awal && i.hari <= r.akhir),
    )
  }
  const { supabase, pengguna } = await klien()
  return Promise.all(
    rentang.map(async (r) => {
      const { data, error } = await supabase
        .from('isian')
        .select('hari')
        .eq('profile_id', pengguna)
        .eq('halaqah_id', hid)
        .gte('hari', r.awal)
        .lte('hari', r.akhir)
        .limit(1)
      if (error) gagal()
      return (data ?? []).length > 0
    }),
  )
}

function periksaTulis(error: { code?: string; message: string } | null) {
  if (!error) return
  if (error.code === 'P0001') throw new GalatIsian(error.message)
  throw new GalatIsian('Isian belum tersimpan. Coba lagi.')
}

export async function tulisIsian(
  k: KonteksIsian,
  amalanId: string,
  hari: string,
  isian: Isian | null,
) {
  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const s = lokal()
    s.isian = s.isian.filter(
      (i) =>
        !(
          i.pengguna === pengguna &&
          i.amalanId === amalanId &&
          i.hari === hari
        ),
    )
    if (isian) {
      s.isian.push({ ...isian, pengguna, halaqahId: k.halaqah.id })
    }
    return
  }

  const { supabase, pengguna } = await klien()
  if (!isian) {
    const { error } = await supabase
      .from('isian')
      .delete()
      .eq('profile_id', pengguna)
      .eq('halaqah_id', k.halaqah.id)
      .eq('amalan_id', amalanId)
      .eq('hari', hari)
    periksaTulis(error)
    return
  }
  const { error } = await supabase.from('isian').upsert(
    {
      halaqah_id: k.halaqah.id,
      profile_id: pengguna,
      amalan_id: amalanId,
      hari,
      kode: isian.kode,
      nilai: isian.nilai,
      status: isian.status,
      plus: isian.plus,
      jumlah: isian.jumlah,
      diubah_pada: new Date().toISOString(),
    },
    { onConflict: 'profile_id,amalan_id,hari' },
  )
  periksaTulis(error)
}

export async function tulisPeriode(
  amalanId: string,
  kunci: string,
  angka: number,
) {
  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const s = lokal()
    s.periode = s.periode.filter(
      (p) =>
        !(
          p.pengguna === pengguna &&
          p.amalanId === amalanId &&
          p.kunci === kunci
        ),
    )
    s.periode.push({ pengguna, amalanId, kunci, angka })
    return
  }
  const { supabase, pengguna } = await klien()
  const { error } = await supabase.from('isian_periode').upsert(
    {
      profile_id: pengguna,
      amalan_id: amalanId,
      kunci,
      angka,
      diubah_pada: new Date().toISOString(),
    },
    { onConflict: 'profile_id,amalan_id,kunci' },
  )
  periksaTulis(error)
}

export async function tulisUdzur(hari: string, aktif: boolean) {
  if (!supabaseSiap()) {
    const pengguna = await penggunaLokal()
    const s = lokal()
    s.udzur = s.udzur.filter(
      (u) => !(u.pengguna === pengguna && u.hari === hari),
    )
    if (aktif) s.udzur.push({ pengguna, hari })
    return
  }
  const { supabase, pengguna } = await klien()
  const { error } = aktif
    ? await supabase
        .from('udzur')
        .upsert(
          { profile_id: pengguna, hari },
          { onConflict: 'profile_id,hari', ignoreDuplicates: true },
        )
    : await supabase
        .from('udzur')
        .delete()
        .eq('profile_id', pengguna)
        .eq('hari', hari)
  periksaTulis(error)
}
