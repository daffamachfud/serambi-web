import type { Untuk } from '@/lib/domain/halaqah'
import { kelompokContoh, type KelompokContoh } from '@/lib/domain/kelola-amalan'
import type { DaftarContoh } from '@/lib/domain/types'
import {
  contohAkhwat,
  contohCampur,
  contohIkhwan,
  pustakaTambahan,
} from './contoh-amalan'

export const contohUntuk: Record<Untuk, DaftarContoh[]> = {
  ikhwan: contohIkhwan,
  akhwat: contohAkhwat,
  campur: contohCampur,
}

export function pustakaUntuk(untuk: Untuk): KelompokContoh[] {
  return kelompokContoh(contohUntuk[untuk], pustakaTambahan)
}
