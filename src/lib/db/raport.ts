import { bacaHalaqahSaya } from './halaqah'
import { bacaIsianPertama, bacaKonteksIsian, GalatIsian } from './isian'
import { hariAmalan } from '@/lib/domain/maghrib'
import { batasRaport, bulanRaport } from '@/lib/domain/raport'
import { mulaiIkut } from '@/lib/domain/rekap'

// Null berarti pengguna belum mengisi di halaqah mana pun.
export async function bacaKonteksRaport(halaqahId: unknown, sekarang: Date) {
  const mengisi = (await bacaHalaqahSaya()).filter((h) => h.ikutMengisi)
  const dipilih = mengisi.find((h) => h.id === halaqahId) ?? mengisi[0]
  if (!dipilih) return null
  const [k, pertama] = await Promise.all([
    bacaKonteksIsian(dipilih.id),
    bacaIsianPertama(dipilih.id),
  ])
  if (!k) throw new GalatIsian('Raport belum bisa dibuka. Coba lagi.')
  const hariIni = hariAmalan(sekarang, k.halaqah)
  const batas = batasRaport(hariIni, pertama, mulaiIkut(k, k.halaqah))
  return {
    mengisi,
    dipilih,
    k,
    pertama,
    hariIni,
    batas,
    bulan: bulanRaport(hariIni, batas, k.halaqah.geserBulan),
  }
}
