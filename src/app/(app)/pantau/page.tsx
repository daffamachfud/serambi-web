import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import {
  EmblemHalaqah,
  GalatLayar,
  KepalaHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { FaseBulan } from '@/components/halaqah/FaseBulan'
import { TigaAngka } from '@/components/halaqah/TigaAngka'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { KeadaanLayar } from '@/components/ui/KeadaanLayar'
import { Row } from '@/components/ui/Row'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaHalaqahSaya, bacaRekap, GalatHalaqah } from '@/lib/db/halaqah'
import { hijriah, labelHijriah } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { persen, rekapHalaqah, teksKosong } from '@/lib/domain/rekap'

async function IsiPantau() {
  await wajibProfil()
  await io()
  const sekarang = new Date()

  async function muat() {
    const pegang = (await bacaHalaqahSaya()).filter((h) => h.peran === 'host')
    const data = await Promise.all(pegang.map((h) => bacaRekap(h.id, sekarang)))
    return data
      .filter((d) => d !== null)
      .map((d) => {
        const hari = hariAmalan(sekarang, d)
        return { d, hari, r: rekapHalaqah(d, hari, 'pekan') }
      })
  }

  let semua: Awaited<ReturnType<typeof muat>>
  try {
    semua = await muat()
  } catch (error) {
    if (!(error instanceof GalatHalaqah)) throw error
    return (
      <GalatLayar pesan={error.message}>
        <CobaLagi />
      </GalatLayar>
    )
  }

  const pertama = semua[0]
  if (!pertama) {
    return (
      <>
        <EmptyState
          judul="Belum memegang halaqah"
          kalimat="Buka halaqah baru, lalu bagikan tautannya ke grup WA."
        />
        <div className="mx-auto w-full max-w-xs px-6">
          <Link
            href="/halaqah?baru=1"
            className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-amber px-4 text-amber-teks"
          >
            Buka halaqah
          </Link>
        </div>
      </>
    )
  }

  const jumlah = (f: (x: (typeof semua)[number]) => number) =>
    semua.reduce((s, x) => s + f(x), 0)
  const kini = hijriah(pertama.hari, pertama.d)
  const permintaan = jumlah((x) => x.d.permintaan)
  const sapa = semua
    .flatMap(({ d, r }) =>
      r.orang.filter((o) => o.perluDisapa).map((o) => ({ ...o, d })),
    )
    .sort((a, b) => b.kosong - a.kosong || a.nama.localeCompare(b.nama, 'id'))

  return (
    <div className="flex flex-col gap-5 px-4 pt-3 pb-6">
      <p className="sh flex items-center gap-2 px-4 text-sek">
        <svg aria-hidden width="18" height="18" viewBox="-9 -9 18 18">
          <FaseBulan tanggal={kini.tanggal} r={8} />
        </svg>
        {labelHijriah(kini)}
      </p>

      <TigaAngka
        angka={[
          {
            nilai: `${jumlah((x) => x.r.sudahIsi)}/${jumlah((x) => x.r.orang.length)}`,
            label: 'isi hari ini',
          },
          { nilai: String(semua.length), label: 'halaqah' },
          { nilai: String(sapa.length), label: 'perlu disapa' },
        ]}
      />

      <Group
        judul="Halaqah yang kamu pegang"
        catatan={
          permintaan > 0
            ? `${permintaan} permintaan bergabung menunggu.`
            : undefined
        }
      >
        {semua.map(({ d, r }) => (
          <Row
            key={d.id}
            href={`/pantau/${d.id}`}
            judul={d.nama}
            subjudul={
              r.orang.length > 0
                ? `${d.sebutan || 'Host'}, ${r.sudahIsi} dari ${r.orang.length} isi hari ini, ${
                    r.rata === null
                      ? 'pekan ini belum dihitung'
                      : `pekan ini ${persen(r.rata)}`
                  }`
                : `${d.sebutan || 'Host'}, belum ada anggota`
            }
            kiri={<EmblemHalaqah nama={d.nama} palet={d.palet} />}
            kanan={
              d.permintaan > 0 ? (
                <span className="c1 shrink-0 rounded-full bg-amber px-2 py-0.5 font-semibold text-amber-teks">
                  {d.permintaan} baru
                </span>
              ) : null
            }
            chevron
          />
        ))}
      </Group>

      {sapa.length > 0 ? (
        <Group judul="Perlu disapa">
          {sapa.map((o) => (
            <Row
              key={`${o.d.id}:${o.id}`}
              href={`/pantau/${o.d.id}/${encodeURIComponent(o.id)}`}
              judul={o.nama}
              subjudul={`${teksKosong(o.kosong)}, ${o.d.nama}`}
              peringatan
              kiri={<Avatar nama={o.nama} ukuran={40} />}
              chevron
            />
          ))}
        </Group>
      ) : null}
    </div>
  )
}

export default function PantauPage() {
  return (
    <>
      <KepalaHalaqah judul="Pantau" />
      <Suspense fallback={<KeadaanLayar keadaan="memuat" />}>
        <IsiPantau />
      </Suspense>
    </>
  )
}
