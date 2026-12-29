import {
  kunciCatatan,
  terapkanCatatan,
  type CatatanHari,
  type PerubahanCatatan,
} from './hari-ini'
import type { KodeIsian } from './types'

export type MuatanIsian =
  | {
      aksi: 'isian'
      halaqahId: string
      amalanId: string
      hari: string
      kode: KodeIsian | null
    }
  | {
      aksi: 'periode'
      halaqahId: string
      amalanId: string
      hari: string
      angka: number
    }
  | { aksi: 'udzur'; halaqahId: string; hari: string; aktif: boolean }

export type EntriAntrean = {
  kunci: string
  pengguna: string
  waktu: number
  terkirim: boolean
  perubahan: PerubahanCatatan
  muatan: MuatanIsian
}

const LAMA_TERKIRIM = 7 * 24 * 60 * 60 * 1000

function sama(a: EntriAntrean, b: EntriAntrean): boolean {
  return a.kunci === b.kunci && a.pengguna === b.pengguna
}

// Satu amalan di satu hari hanya punya satu entri, yaitu yang terbaru.
export function tambahEntri(
  daftar: EntriAntrean[],
  baru: Pick<EntriAntrean, 'pengguna' | 'perubahan' | 'muatan'>,
  kini: number,
): { daftar: EntriAntrean[]; entri: EntriAntrean } {
  const entri: EntriAntrean = {
    ...baru,
    kunci: kunciCatatan(baru.perubahan),
    waktu: kini,
    terkirim: false,
  }
  const lama = daftar.find((e) => sama(e, entri))
  if (lama && lama.waktu >= kini) entri.waktu = lama.waktu + 1
  return {
    entri,
    daftar: [
      ...daftar.filter(
        (e) =>
          !sama(e, entri) && !(e.terkirim && e.waktu < kini - LAMA_TERKIRIM),
      ),
      entri,
    ],
  }
}

export function masihBerlaku(
  daftar: EntriAntrean[],
  entri: EntriAntrean,
): boolean {
  return daftar.some(
    (e) => sama(e, entri) && e.waktu === entri.waktu && !e.terkirim,
  )
}

// Entri yang sudah diganti isian lebih baru tidak ikut ditandai.
export function tandaiTerkirim(
  daftar: EntriAntrean[],
  entri: EntriAntrean,
): EntriAntrean[] {
  return daftar.map((e) =>
    sama(e, entri) && e.waktu === entri.waktu ? { ...e, terkirim: true } : e,
  )
}

export function buangEntri(
  daftar: EntriAntrean[],
  entri: EntriAntrean,
): EntriAntrean[] {
  return daftar.filter((e) => !(sama(e, entri) && e.waktu === entri.waktu))
}

export function entriTertunda(
  daftar: EntriAntrean[],
  pengguna: string,
): EntriAntrean[] {
  return daftar
    .filter((e) => e.pengguna === pengguna && !e.terkirim)
    .sort((a, b) => a.waktu - b.waktu)
}

// `sejak` diisi waktu muat halaman kalau halamannya dibuka dari simpanan.
// Isian yang terkirim setelah itu belum ada di halaman tersebut.
export function lapisiCatatan(
  catatan: CatatanHari,
  daftar: EntriAntrean[],
  {
    pengguna,
    halaqahId,
    sejak,
  }: { pengguna: string; halaqahId: string; sejak: number | null },
): CatatanHari {
  return daftar
    .filter(
      (e) =>
        e.pengguna === pengguna &&
        (e.muatan.aksi === 'udzur' || e.muatan.halaqahId === halaqahId) &&
        (!e.terkirim || (sejak !== null && e.waktu > sejak)),
    )
    .sort((a, b) => a.waktu - b.waktu)
    .reduce((c, e) => terapkanCatatan(c, e.perubahan), catatan)
}

export function bacaAntrean(teks: string | null): EntriAntrean[] {
  if (!teks) return []
  try {
    const isi: unknown = JSON.parse(teks)
    if (!Array.isArray(isi)) return []
    return isi.filter(
      (e): e is EntriAntrean =>
        Boolean(e) &&
        typeof e.kunci === 'string' &&
        typeof e.pengguna === 'string' &&
        typeof e.waktu === 'number' &&
        typeof e.terkirim === 'boolean' &&
        Boolean(e.perubahan) &&
        Boolean(e.muatan),
    )
  } catch {
    return []
  }
}
