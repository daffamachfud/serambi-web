import type { PenyimpanPengingat } from '@/lib/db/pengingat'
import {
  buatEmailPengingat,
  hariPengingat,
  type EmailPengingat,
} from '@/lib/domain/pengingat'

export async function jalankanPengingat(opsi: {
  sekarang: Date
  alamat: string
  simpan: PenyimpanPengingat
  kirim: (
    kepada: string,
    email: EmailPengingat,
    kunciUnik: string,
  ) => Promise<void>
  jeda?: () => Promise<void>
  maksimum?: number
}) {
  const hasil = { terkirim: 0, gagal: 0, dilewati: 0 }
  const kandidat = await opsi.simpan.kandidat()
  const maksimum = opsi.maksimum ?? 40
  let diproses = 0

  for (const k of kandidat) {
    if (diproses >= maksimum) break
    let hari: string | null
    try {
      hari = hariPengingat(opsi.sekarang, k)
    } catch {
      hasil.dilewati += 1
      continue
    }
    if (!hari) {
      hasil.dilewati += 1
      continue
    }
    if (!(await opsi.simpan.klaim(k, hari))) {
      hasil.dilewati += 1
      continue
    }
    if (diproses > 0 && opsi.jeda) await opsi.jeda()
    diproses += 1

    let berhasil = false
    try {
      await opsi.kirim(
        k.email,
        buatEmailPengingat(k.nama, { ...k, hari }, opsi.alamat),
        `pengingat/${k.profileId}/${k.halaqahId}/${hari}`,
      )
      berhasil = true
    } catch {
      berhasil = false
    }
    await opsi.simpan.selesai(k, hari, berhasil)
    if (berhasil) hasil.terkirim += 1
    else hasil.gagal += 1
  }
  return hasil
}
