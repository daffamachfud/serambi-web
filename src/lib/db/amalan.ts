import type { DataKelola, DrafAmalan } from '@/lib/domain/kelola-amalan'
import { rpcHalaqah } from './halaqah'

// Null kalau halaqah tidak ada atau pengguna bukan host di sana.
export function bacaKelolaAmalan(id: string) {
  return rpcHalaqah<DataKelola | null>('kelola_amalan', { hid: id })
}

export function tulisAmalan(
  daftarId: string,
  amalanId: string | null,
  hari: string,
  draf: DrafAmalan,
) {
  return rpcHalaqah<string>('simpan_amalan', {
    p_daftar: daftarId,
    p_id: amalanId,
    p_hari: hari,
    p: draf,
  })
}

export function akhiriAmalan(amalanId: string, hari: string) {
  return rpcHalaqah<null>('hapus_amalan', { p_id: amalanId, p_hari: hari })
}

export function tulisUrutanAmalan(daftarId: string, ids: string[]) {
  return rpcHalaqah<null>('urutkan_amalan', { p_daftar: daftarId, p_ids: ids })
}

export function tulisDaftarMusiman(
  halaqahId: string,
  bulan: number,
  nama: string,
  hari: string,
) {
  return rpcHalaqah<string>('buat_daftar_musiman', {
    p_halaqah: halaqahId,
    p_bulan: bulan,
    p_nama: nama,
    p_hari: hari,
  })
}

export function akhiriDaftarMusiman(daftarId: string, hari: string) {
  return rpcHalaqah<null>('hapus_daftar_musiman', {
    p_daftar: daftarId,
    p_hari: hari,
  })
}
