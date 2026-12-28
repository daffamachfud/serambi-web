'use client'

import { useState, useSyncExternalStore, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Clock, LinkSimple, UserPlus } from '@phosphor-icons/react'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Sheet } from '@/components/ui/Sheet'
import type { DetailHalaqah } from '@/lib/domain/halaqah'
import {
  batalkanPermintaan,
  buatUndangan,
  gabungUndangan,
  keluarHalaqah,
  matikanUndangan,
  mintaGabung,
  putuskanPermintaan,
  type HasilHalaqah,
} from '@/server/actions/halaqah'

function useAksi() {
  const router = useRouter()
  const [pending, mulai] = useTransition()
  const [pesan, setPesan] = useState('')

  function jalankan(
    aksi: () => Promise<HasilHalaqah>,
    selesai?: (hasil: { ok: true; id?: string }) => void,
  ) {
    if (pending) return
    setPesan('')
    mulai(async () => {
      try {
        const hasil = await aksi()
        if (!hasil.ok) {
          setPesan(hasil.pesan)
          return
        }
        selesai?.(hasil)
        router.refresh()
      } catch {
        setPesan('Perubahan belum tersimpan. Coba lagi.')
      }
    })
  }

  return { pending, pesan, setPesan, jalankan, router }
}

function PesanGalat({ pesan }: { pesan: string }) {
  return pesan ? (
    <p role="alert" className="sh text-merah">
      {pesan}
    </p>
  ) : null
}

export function AksiGabung({
  id,
  permintaanId,
}: {
  id: string
  permintaanId?: string | null
}) {
  const { pending, pesan, jalankan } = useAksi()
  const [terbuka, setTerbuka] = useState(false)
  const [kenalan, setKenalan] = useState('')

  if (permintaanId) {
    return (
      <div className="flex flex-col gap-2">
        <Group>
          <Row
            judul="Menunggu persetujuan"
            subjudul="Host akan memeriksa permintaan kamu."
            kiri={<Clock size={24} className="text-tint" aria-hidden />}
          />
          <Row
            judul="Batalkan permintaan"
            bahaya
            onClick={() => jalankan(() => batalkanPermintaan(permintaanId))}
          />
        </Group>
        <PesanGalat pesan={pesan} />
      </div>
    )
  }

  return (
    <>
      <Button onClick={() => setTerbuka(true)}>Minta bergabung</Button>
      <Sheet
        terbuka={terbuka}
        judul="Minta bergabung"
        onTutup={() => {
          if (!pending) setTerbuka(false)
        }}
      >
        <form
          className="flex flex-col gap-4 pt-2"
          onSubmit={(e) => {
            e.preventDefault()
            jalankan(
              () => mintaGabung(id, kenalan),
              () => setTerbuka(false),
            )
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="fn px-4 text-sek">Pesan kenalan untuk host</span>
            <textarea
              value={kenalan}
              onChange={(e) => setKenalan(e.target.value)}
              maxLength={300}
              rows={4}
              placeholder="Boleh dikosongkan"
              className="w-full resize-none rounded-[var(--radius-kartu)] bg-kartu p-4 bd text-teks outline-none placeholder:text-ter"
            />
          </label>
          <PesanGalat pesan={pesan} />
          <Button type="submit" disabled={pending}>
            {pending ? 'Mengirim permintaan' : 'Kirim permintaan'}
          </Button>
        </form>
      </Sheet>
    </>
  )
}

function tautan(token: string) {
  return `${window.location.origin}/u/${token}`
}

export function KelolaHalaqah({ h }: { h: DetailHalaqah }) {
  const { pending, pesan, setPesan, jalankan } = useAksi()
  const [info, setInfo] = useState('')
  const [matikan, setMatikan] = useState<string | null>(null)
  const permintaan = h.permintaan ?? []
  const undangan = h.undangan ?? []

  async function salin(token: string) {
    setInfo('')
    setPesan('')
    try {
      await navigator.clipboard.writeText(tautan(token))
      setInfo('Tautan undangan tersalin')
    } catch {
      setPesan('Tautan belum tersalin. Salin tautan dari kolom undangan.')
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {permintaan.length > 0 ? (
        <Group judul={`Permintaan bergabung (${permintaan.length})`}>
          {permintaan.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-3 border-b border-garis p-4 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                <Avatar nama={p.nama} ukuran={40} />
                <div className="min-w-0 flex-1">
                  <p className="hl">{p.nama}</p>
                  {p.pesan ? (
                    <p className="sh break-words whitespace-pre-wrap text-sek">
                      {p.pesan}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  varian="sekunder"
                  disabled={pending}
                  aria-label={`Tolak ${p.nama}`}
                  onClick={() =>
                    jalankan(() => putuskanPermintaan(p.id, false))
                  }
                >
                  Tolak
                </Button>
                <Button
                  disabled={pending}
                  aria-label={`Terima ${p.nama}`}
                  onClick={() => jalankan(() => putuskanPermintaan(p.id, true))}
                >
                  Terima
                </Button>
              </div>
            </div>
          ))}
        </Group>
      ) : null}

      <Group
        judul="Undangan"
        catatan="Siapa pun yang punya tautan aktif bisa langsung bergabung, selama jenis akunnya sesuai."
      >
        <Row
          judul="Undang lewat tautan"
          subjudul="Buat tautan untuk anggota baru"
          sorot
          kiri={<LinkSimple size={24} className="text-tint" aria-hidden />}
          onClick={() => {
            setInfo('')
            jalankan(() => buatUndangan(h.id, 'anggota'))
          }}
        />
        <Row
          judul="Ajak host lain"
          subjudul="Host bisa memantau dan mengatur halaqah ini"
          sorot
          kiri={<UserPlus size={24} className="text-tint" aria-hidden />}
          onClick={() => {
            setInfo('')
            jalankan(() => buatUndangan(h.id, 'host'))
          }}
        />
        {undangan.map((u) => (
          <div
            key={u.id}
            className="flex flex-col gap-2 border-b border-garis p-4 last:border-b-0"
          >
            <p className="hl">
              {u.peran === 'host' ? 'Undangan host' : 'Undangan anggota'}
            </p>
            <TautanUndangan token={u.token} />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                type="button"
                className="min-h-[var(--sentuh)] hl text-tint"
                onClick={() => salin(u.token)}
              >
                Salin tautan
              </button>
              <BagikanWhatsApp nama={h.nama} token={u.token} />
              <button
                type="button"
                disabled={pending}
                className="min-h-[var(--sentuh)] bd text-merah"
                onClick={() => setMatikan(u.id)}
              >
                Matikan tautan
              </button>
            </div>
          </div>
        ))}
      </Group>
      {info ? (
        <p role="status" className="sh px-4 text-ok">
          {info}
        </p>
      ) : null}
      <PesanGalat pesan={pesan} />

      <AlertDialog
        terbuka={matikan !== null}
        judul="Matikan tautan undangan?"
        pesan="Tautan ini tidak bisa dipakai lagi untuk bergabung. Anggota yang sudah masuk tetap di halaqah."
        aksi="Matikan"
        bahaya
        onBatal={() => setMatikan(null)}
        onAksi={() => {
          const id = matikan
          setMatikan(null)
          setInfo('')
          if (id) jalankan(() => matikanUndangan(id))
        }}
      />
    </div>
  )
}

function TautanUndangan({ token }: { token: string }) {
  const asal = useAsal()
  return (
    <input
      readOnly
      aria-label="Tautan undangan"
      value={`${asal}/u/${token}`}
      onFocus={(e) => e.currentTarget.select()}
      className="min-h-[40px] w-full rounded-[10px] bg-isi px-3 fn text-teks"
    />
  )
}

const tanpaLangganan = () => () => {}

function useAsal() {
  return useSyncExternalStore(
    tanpaLangganan,
    () => window.location.origin,
    () => '',
  )
}

function BagikanWhatsApp({ nama, token }: { nama: string; token: string }) {
  const asal = useAsal()
  const teks = `Assalamualaikum, kamu diundang ke ${nama}. Buka tautan ini untuk bergabung: ${asal}/u/${token}`
  return (
    <a
      href={`https://wa.me/?text=${encodeURIComponent(teks)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[var(--sentuh)] items-center hl text-tint"
    >
      Kirim ke WhatsApp
    </a>
  )
}

export function KeluarHalaqah({ id, nama }: { id: string; nama: string }) {
  const { pending, pesan, jalankan, router } = useAksi()
  const [terbuka, setTerbuka] = useState(false)

  return (
    <div className="flex flex-col gap-2">
      <Group>
        <Row
          judul="Keluar dari halaqah"
          bahaya
          onClick={() => {
            if (!pending) setTerbuka(true)
          }}
        />
      </Group>
      <PesanGalat pesan={pesan} />
      <AlertDialog
        terbuka={terbuka}
        judul={`Keluar dari ${nama}?`}
        pesan="Catatan yaumiyyah kamu tetap tersimpan."
        aksi="Keluar"
        bahaya
        onBatal={() => setTerbuka(false)}
        onAksi={() => {
          setTerbuka(false)
          jalankan(
            () => keluarHalaqah(id),
            () => router.push('/halaqah'),
          )
        }}
      />
    </div>
  )
}

export function TerimaUndangan({
  token,
  sudahAnggota,
  halaqahId,
  peran,
}: {
  token: string
  sudahAnggota: boolean
  halaqahId: string
  peran: 'anggota' | 'host'
}) {
  const { pending, pesan, jalankan, router } = useAksi()
  return (
    <div className="flex flex-col gap-3">
      <PesanGalat pesan={pesan} />
      {sudahAnggota && peran === 'anggota' ? (
        <Link
          href={`/halaqah/${halaqahId}`}
          className="inline-flex min-h-[var(--tinggi-tombol)] w-full items-center justify-center rounded-[var(--radius-tombol)] bg-amber px-4 hl text-amber-teks"
        >
          Buka halaqah
        </Link>
      ) : (
        <Button
          disabled={pending}
          onClick={() =>
            jalankan(
              () => gabungUndangan(token),
              (hasil) => router.push(`/halaqah/${hasil.id ?? halaqahId}`),
            )
          }
        >
          {pending
            ? 'Masuk halaqah'
            : sudahAnggota && peran === 'host'
              ? 'Terima undangan host'
              : 'Masuk halaqah'}
        </Button>
      )}
      <Link
        href="/halaqah"
        className="inline-flex min-h-[var(--tinggi-tombol)] w-full items-center justify-center rounded-[var(--radius-tombol)] px-4 hl text-tint"
      >
        Nanti saja
      </Link>
    </div>
  )
}
