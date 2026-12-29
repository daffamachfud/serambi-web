import { cache } from 'react'
import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import type {
  DetailHalaqah,
  InfoUndangan,
  RingkasHalaqah,
} from '@/lib/domain/halaqah'
import type {
  DataPengaturan,
  UbahHalaqah,
  UbahPeran,
} from '@/lib/domain/pengaturan'
import {
  HARI_DIBACA,
  type DataRekap,
  type RincianAnggota,
} from '@/lib/domain/rekap'
import { tambahHari, tanggalDiZona, ZONA_JAKARTA } from '@/lib/domain/waktu'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export class GalatHalaqah extends Error {}

export async function rpcHalaqah<T>(
  nama: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  await io()
  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { data, error } = await supabase.rpc(nama, args)
    if (error) {
      if (error.code === 'PGRST202' || error.code === '42883') {
        throw new GalatHalaqah(
          'Fitur halaqah belum tersambung ke database. Coba lagi setelah database diperbarui.',
        )
      }
      if (error.code === 'P0001') throw new GalatHalaqah(error.message)
      throw new GalatHalaqah('Halaqah belum bisa dimuat. Coba lagi.')
    }
    return data as T
  }
  if (pakaiAuthLokal()) {
    const { rpcHalaqahLokal } = await import('./halaqah-lokal')
    try {
      return (await rpcHalaqahLokal(nama, args)) as T
    } catch (error) {
      if (error instanceof Error) throw new GalatHalaqah(error.message)
      throw error
    }
  }
  throw new GalatHalaqah('Masuk dulu untuk melanjutkan')
}

export const bacaHalaqahSaya = cache(() =>
  rpcHalaqah<RingkasHalaqah[]>('daftar_halaqah_saya'),
)

export function bacaPermintaanSaya() {
  return rpcHalaqah<RingkasHalaqah[]>('permintaan_saya')
}

export function cariHalaqah(kata = '') {
  return rpcHalaqah<RingkasHalaqah[]>('cari_halaqah', { kata })
}

export function bacaDetailHalaqah(id: string, hari: string) {
  return rpcHalaqah<DetailHalaqah | null>('detail_halaqah', {
    hid: id,
    hari_ini: hari,
  })
}

export function bacaUndangan(token: string) {
  return rpcHalaqah<InfoUndangan | null>('lihat_undangan', { kode: token })
}

// Null kalau halaqah tidak ada atau pengguna bukan host di sana.
export function bacaPengaturan(id: string) {
  return rpcHalaqah<DataPengaturan | null>('pengaturan_halaqah', { hid: id })
}

export function tulisPengaturan(id: string, ubah: UbahHalaqah) {
  return rpcHalaqah<null>('atur_halaqah', { hid: id, p: ubah })
}

export function tulisPeranSaya(id: string, ubah: UbahPeran) {
  return rpcHalaqah<null>('atur_peran_saya', { hid: id, p: ubah })
}

// Null kalau halaqah tidak ada atau pengguna bukan host di sana. Rentangnya
// dilebihkan sehari karena hari amalan dan zona halaqah bisa lebih dulu.
export function bacaRekap(id: string, sekarang: Date) {
  const hari = tanggalDiZona(sekarang, ZONA_JAKARTA)
  return rpcHalaqah<DataRekap | null>('rekap_halaqah', {
    hid: id,
    dari: tambahHari(hari, -HARI_DIBACA),
    sampai: tambahHari(hari, 1),
  })
}

export function bacaRincianAnggota(
  id: string,
  orang: string,
  dari: string,
  sampai: string,
) {
  return rpcHalaqah<RincianAnggota | null>('rekap_anggota', {
    hid: id,
    pid: orang,
    dari,
    sampai,
  })
}

export function tulisCatatan(id: string, tentang: string, isi: string) {
  return rpcHalaqah<null>('tambah_catatan', {
    hid: id,
    p_tentang: tentang,
    p_isi: isi,
  })
}
