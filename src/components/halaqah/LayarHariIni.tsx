'use client'

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Bell,
  CaretRight,
  CloudSlash,
  EyeSlash,
  LockSimple,
  MoonStars,
  SunHorizon,
} from '@phosphor-icons/react/dist/ssr'
import {
  antre,
  catatEntri,
  kirimEntri,
  useAntrean,
  useTersambung,
} from '@/components/offline/antrean'
import { KartuPasang } from '@/components/offline/PasangAplikasi'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Stepper } from '@/components/ui/Stepper'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/components/ui/Toast'
import {
  entriTertunda,
  lapisiCatatan,
  type MuatanIsian,
} from '@/lib/domain/antrean'
import { amalanBerlaku } from '@/lib/domain/daftar'
import {
  ambilCatatan,
  ambilNilaiCatatan,
  awalKapital,
  bisaDiisi,
  buatIsian,
  daftarUntukHari,
  pilihHari,
  formatAngka,
  hariBulan,
  hitungPekan,
  infoWaktu,
  kunciCatatan,
  kunciPeriode,
  labelPendekHijriah,
  labelSisa,
  ringkasHari,
  sebutanHost,
  tanggalPendek,
  tautanHariIni,
  terapkanCatatan,
  totalBulan,
  type CatatanHari,
  type DataHariIni,
  type PerubahanCatatan,
} from '@/lib/domain/hari-ini'
import { hijriah, labelHijriah, namaBulan } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { kunciPekan } from '@/lib/domain/periode'
import type { Amalan, KodeIsian } from '@/lib/domain/types'
import { tambahHari } from '@/lib/domain/waktu'
import { KartuAmalan } from './KartuAmalan'
import { LangitHeader } from './LangitHeader'
import { StripHari } from './StripHari'

export function LayarHariIni({
  dataAwal,
  hari,
  hariIni,
  waktuAwal,
  namaProfil,
  rewind,
  pengguna,
  sejakSimpanan,
}: {
  dataAwal: DataHariIni
  hari: string
  hariIni: string
  waktuAwal: number
  namaProfil: string
  rewind: { judul: string; href: string } | null
  pengguna: string
  // Waktu muat halaman kalau dibuka dari simpanan perangkat, selain itu null.
  sejakSimpanan: number | null
}) {
  const router = useRouter()
  const { tampilkan } = useToast()
  const [catatan, setCatatan] = useState<CatatanHari>(() =>
    ambilCatatan(dataAwal),
  )
  const [sumber, setSumber] = useState(dataAwal)
  const [menyimpan, setMenyimpan] = useState(false)
  const [waktu, setWaktu] = useState(waktuAwal)
  const [hariTampil, setHariTampil] = useState(hari)
  const [asalHari, setAsalHari] = useState(hari)
  const hariUrl = useRef(hari)
  const tampil = useRef(catatan)
  const tersimpan = useRef(catatan)
  const menunggu = useRef(new Map<string, number>())
  const jumlahMenunggu = useRef(0)

  if (sumber !== dataAwal) {
    setSumber(dataAwal)
    if (!menyimpan) setCatatan(ambilCatatan(dataAwal))
  }
  if (hari !== asalHari) {
    setAsalHari(hari)
    setHariTampil(hari)
  }

  useEffect(() => {
    hariUrl.current = hariTampil
    const tujuan = tautanHariIni(dataAwal.halaqah.id, hariTampil, hariIni)
    if (`${window.location.pathname}${window.location.search}` !== tujuan) {
      window.history.replaceState(null, '', tujuan)
    }
  }, [hariTampil, dataAwal.halaqah.id, hariIni])

  useEffect(() => {
    if (jumlahMenunggu.current === 0) {
      tampil.current = ambilCatatan(dataAwal)
      tersimpan.current = ambilCatatan(dataAwal)
    }
  }, [dataAwal])

  const h = dataAwal.halaqah
  const { lat, lng, zonaWaktu } = h

  useEffect(() => {
    const pulihkan = () => {
      const diminta = new URLSearchParams(window.location.search).get('hari')
      const berikut = pilihHari(diminta, hariIni)
      hariUrl.current = berikut
      flushSync(() => setHariTampil(berikut))
    }
    window.addEventListener('popstate', pulihkan)
    return () => window.removeEventListener('popstate', pulihkan)
  }, [hariIni])

  function samakanUrl(hariDipilih: string) {
    const tujuan = tautanHariIni(h.id, hariDipilih, hariIni)
    if (`${window.location.pathname}${window.location.search}` !== tujuan) {
      window.history.replaceState(null, '', tujuan)
    }
  }

  function jagaUrl(hariDipilih: string) {
    samakanUrl(hariDipilih)
    let sisa = 90
    const tick = () => {
      if (hariUrl.current !== hariDipilih) return
      samakanUrl(hariDipilih)
      sisa -= 1
      if (sisa > 0) window.requestAnimationFrame(tick)
    }
    window.requestAnimationFrame(tick)
  }

  function pindahHari(berikut: string) {
    if (berikut === hariTampil) return
    hariUrl.current = berikut
    flushSync(() => setHariTampil(berikut))
    window.history.pushState(null, '', tautanHariIni(h.id, berikut, hariIni))
  }

  useEffect(() => {
    const selisih = waktuAwal - Date.now()
    let dimuat = false
    const perbarui = () => {
      const t = Date.now() + selisih
      setWaktu(t)
      const baru = hariAmalan(new Date(t), { lat, lng, zonaWaktu })
      if (baru !== hariIni && !dimuat && jumlahMenunggu.current === 0) {
        dimuat = true
        router.refresh()
      }
    }
    const timer = window.setInterval(perbarui, 30_000)
    const terlihat = () => {
      if (document.visibilityState === 'visible') perbarui()
    }
    document.addEventListener('visibilitychange', terlihat)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', terlihat)
    }
  }, [waktuAwal, lat, lng, zonaWaktu, hariIni, router])

  const antrean = useAntrean()
  const tersambung = useTersambung()

  function simpan(
    perubahan: PerubahanCatatan,
    muatan: MuatanIsian,
    pesan?: string,
  ) {
    const kunci = kunciCatatan(perubahan)
    // Dicatat di perangkat dulu supaya tidak hilang kalau aplikasi ditutup.
    const entri = catatEntri({ pengguna, perubahan, muatan })
    tampil.current = terapkanCatatan(tampil.current, perubahan)
    setCatatan(tampil.current)
    menunggu.current.set(kunci, (menunggu.current.get(kunci) ?? 0) + 1)
    jumlahMenunggu.current += 1
    setMenyimpan(true)
    try {
      navigator.vibrate?.(10)
    } catch {
      // Getaran hanya tambahan.
    }

    void antre(async () => {
      const hasil = await kirimEntri(entri)
      const sisa = (menunggu.current.get(kunci) ?? 1) - 1
      if (sisa > 0) menunggu.current.set(kunci, sisa)
      else menunggu.current.delete(kunci)

      if (hasil.jenis === 'tertunda') {
        tampilkan('Tersimpan di perangkat, dikirim saat online')
      } else if (hasil.jenis === 'terkirim') {
        tersimpan.current = terapkanCatatan(tersimpan.current, perubahan)
        if (pesan) tampilkan(pesan)
      } else {
        if (sisa === 0) {
          const lama = ambilNilaiCatatan(tersimpan.current, perubahan)
          tampil.current = terapkanCatatan(tampil.current, lama)
          setCatatan(tampil.current)
        }
        tampilkan(hasil.pesan)
      }
      jumlahMenunggu.current -= 1
      if (jumlahMenunggu.current === 0) setMenyimpan(false)
      // Aksi server bisa mengembalikan URL ke hari awal. Kembalikan hari yang sedang dilihat.
      jagaUrl(hariUrl.current)
    })
  }

  const data: DataHariIni = {
    ...dataAwal,
    ...lapisiCatatan(catatan, antrean, {
      pengguna,
      halaqahId: h.id,
      sejak: sejakSimpanan,
    }),
  }
  const tertunda = menyimpan ? 0 : entriTertunda(antrean, pengguna).length
  const terbuka = bisaDiisi(hariTampil, hariIni, h.bolehMundur)
  const r = ringkasHari(data, hariTampil)
  const hij = hijriah(hariTampil, h)
  const ramadhan = hij.bulan === 9
  const w = infoWaktu(new Date(waktu), h, ramadhan, r.udzur)
  const malam = hariTampil === hariIni && w.malam
  const kemarin = tambahHari(hariIni, -1)
  const hijKemarin = hijriah(kemarin, h)
  const daftar = daftarUntukHari(data.daftar, hariTampil, h.geserBulan)
  const host = sebutanHost(data.host)
  const adaHostLain = data.host.some((x) => !x.saya)
  const gugur = r.semua.filter((a) => r.udzur && a.gugurSaatUdzur)
  const kartu = r.harian.filter((a) => !(r.udzur && a.gugurSaatUdzur))
  const pekanan = r.semua.filter(
    (a) => a.jenis === 'pekanan' && !(r.udzur && a.gugurSaatUdzur),
  )
  const bulanan = r.semua.filter(
    (a) => a.jenis === 'bulanan' && !(r.udzur && a.gugurSaatUdzur),
  )
  const jumlah = r.harian.filter((a) => a.jenis === 'jumlah')
  const awalPekan = kunciPekan(hariTampil)
  const bulan = hariBulan(hariTampil, h.geserBulan)

  function ubahAmalan(a: Amalan, kode: KodeIsian | null) {
    if (!terbuka || !amalanBerlaku(a, hariTampil)) return
    simpan(
      {
        jenis: 'isian',
        amalanId: a.id,
        hari: hariTampil,
        nilai: kode === null ? null : buatIsian(a, hariTampil, kode),
      },
      {
        aksi: 'isian',
        halaqahId: h.id,
        amalanId: a.id,
        hari: hariTampil,
        kode,
      },
    )
  }

  function barisPeriode(a: Amalan) {
    const kunci = kunciPeriode(a, hariTampil, h.geserBulan)
    const angka =
      data.periode.find((p) => p.amalanId === a.id && p.kunci === kunci)
        ?.angka ?? 0
    const bisa = terbuka && amalanBerlaku(a, hariTampil)
    return (
      <div
        key={a.id}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-garis px-4 py-3 last:border-b-0"
      >
        <div className="min-w-0 flex-1 basis-32">
          <p className="bd font-semibold break-words">{a.nama}</p>
          <p className="fn text-sek tabular-nums">
            {formatAngka(angka)} dari {formatAngka(a.target ?? 0)}{' '}
            {a.satuan ?? ''}
            {a.jenis === 'bulanan' ? ' bulan ini' : ''}
          </p>
          {a.keterangan ? (
            <p className="fn mt-0.5 text-sek">{a.keterangan}</p>
          ) : null}
        </div>
        {bisa ? (
          <Stepper
            nilai={angka}
            min={0}
            max={100_000}
            label={a.nama}
            onChange={(n) =>
              simpan(
                { jenis: 'periode', amalanId: a.id, kunci, angka: n },
                {
                  aksi: 'periode',
                  halaqahId: h.id,
                  amalanId: a.id,
                  hari: hariTampil,
                  angka: n,
                },
              )
            }
          />
        ) : null}
      </div>
    )
  }

  return (
    <div
      className="layar-hari-ini min-h-full bg-bg pb-6 text-teks"
      data-ramadhan={ramadhan}
      data-simpan-offline={h.id}
      data-udzur={r.udzur}
      onClickCapture={(e) => {
        if (
          jumlahMenunggu.current > 0 &&
          (e.target as HTMLElement).closest('a')
        ) {
          e.preventDefault()
          e.stopPropagation()
          tampilkan('Tunggu sebentar, isian kamu sedang disimpan')
        }
      }}
    >
      <LangitHeader
        data={data}
        hari={hariTampil}
        namaProfil={namaProfil}
        langit={w.langit}
        malam={malam}
        maghrib={w.maghrib}
        nilai={r.items.map((i) => i.isian?.nilai ?? 0)}
        terpenuhi={r.terpenuhi}
      />

      {ramadhan && hariTampil === hariIni && !w.malam ? (
        <div className="flex items-center justify-between gap-3 bg-amber px-4 py-3 text-[#14213d]">
          <span>
            <span className="fn block">Menuju maghrib</span>
            <b className="hl tabular-nums">{w.maghrib}</b>
          </span>
          <b className="t2 text-right tabular-nums">{labelSisa(w.sisaMenit)}</b>
        </div>
      ) : null}

      {!tersambung || tertunda > 0 ? (
        <div
          role="status"
          className="squircle mx-4 mt-4 flex items-start gap-3 bg-kartu px-4 py-3"
        >
          <CloudSlash
            size={24}
            className="mt-0.5 shrink-0 text-sek"
            aria-hidden
          />
          <div>
            <p className="bd font-semibold">
              {tersambung
                ? `${tertunda} isian belum terkirim`
                : 'Kamu sedang offline'}
            </p>
            <p className="fn text-sek">
              {tersambung
                ? 'Tersimpan di perangkat dan dikirim lagi otomatis.'
                : tertunda > 0
                  ? `${tertunda} isian tersimpan di perangkat dan dikirim saat online.`
                  : 'Kamu tetap bisa mengisi. Isiannya dikirim saat online.'}
            </p>
          </div>
        </div>
      ) : null}

      {rewind ? (
        <div className="mx-4 mt-4">
          <Group>
            <Row
              href={rewind.href}
              judul={rewind.judul}
              subjudul="Rangkuman amalanmu sudah terbit"
              kiri={<MoonStars size={24} className="text-tint" aria-hidden />}
              chevron
            />
          </Group>
        </div>
      ) : null}

      {malam ? (
        <div className="mx-4 mt-4">
          <Group>
            <div className="flex items-start gap-3 border-b border-garis px-4 py-3">
              <SunHorizon
                size={24}
                className="mt-0.5 shrink-0 text-tint"
                aria-hidden
              />
              <div>
                <p className="bd font-semibold">
                  Hari sudah berganti saat maghrib
                </p>
                <p className="fn text-sek">
                  {ramadhan
                    ? `Tarawih malam ini masuk ke ${hij.tanggal} Ramadhan. Ifthor dan amalan siang tadi dicatat di ${labelPendekHijriah(kemarin, h.geserBulan)}.`
                    : `Amalan malam ini masuk ke ${labelPendekHijriah(hariTampil, h.geserBulan)}. Amalan siang tadi ada di hari sebelumnya.`}
                </p>
              </div>
            </div>
            <Link
              href={tautanHariIni(h.id, kemarin, hariIni)}
              scroll={false}
              onClick={(event) => {
                event.preventDefault()
                pindahHari(kemarin)
              }}
              className="bd flex min-h-[var(--sentuh)] items-center justify-between px-4 py-2 text-tint"
            >
              {bisaDiisi(kemarin, hariIni, h.bolehMundur)
                ? 'Lengkapi'
                : 'Lihat'}{' '}
              {labelHijriah(hijKemarin)}
              <CaretRight size={18} aria-hidden />
            </Link>
          </Group>
        </div>
      ) : null}

      <StripHari
        data={data}
        hari={hariTampil}
        hariIni={hariIni}
        onPilih={pindahHari}
      />

      {hariTampil !== hariIni ? (
        <div className="mx-4 mt-2 flex items-center justify-between gap-3 px-1">
          <p className="fn text-sek">Kamu sedang melihat {labelHijriah(hij)}</p>
          <Link
            href={tautanHariIni(h.id)}
            scroll={false}
            onClick={(event) => {
              event.preventDefault()
              pindahHari(hariIni)
            }}
            className="fn inline-flex min-h-[var(--sentuh)] shrink-0 items-center font-semibold text-tint"
          >
            Kembali ke hari ini
          </Link>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-6 px-4">
        {data.isian.length > 0 ? <KartuPasang /> : null}
        {!terbuka ? (
          <Group>
            <div className="flex items-center gap-3 px-4 py-3">
              <LockSimple size={22} className="shrink-0 text-sek" aria-hidden />
              <div>
                <p className="bd">Hari ini sudah terkunci</p>
                <p className="fn text-sek">
                  {awalKapital(host)}{' '}
                  {h.bolehMundur > 0
                    ? `mengizinkan isi mundur ${h.bolehMundur} hari.`
                    : 'hanya mengizinkan pengisian pada hari yang sedang berjalan.'}
                </p>
              </div>
            </div>
          </Group>
        ) : null}

        <Group
          catatan={`${awalKapital(host)} hanya melihat hari ini sebagai tidak dihitung, tanpa keterangan udzur. Amalan bertanda tidak dihitung dan tidak dianggap bolong.`}
        >
          <div className="flex min-h-[var(--sentuh)] items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="bd">Sedang udzur</p>
              <p className="fn text-sek">
                Misalnya sakit, safar, atau berhalangan
              </p>
            </div>
            <Switch
              aktif={r.udzur}
              label="Sedang udzur"
              disabled={!terbuka}
              onChange={(aktif) =>
                simpan(
                  { jenis: 'udzur', hari: hariTampil, aktif },
                  { aksi: 'udzur', halaqahId: h.id, hari: hariTampil, aktif },
                  aktif
                    ? 'Ditandai udzur. Amalan bertanda tidak dihitung'
                    : undefined,
                )
              }
            />
          </div>
        </Group>

        <section className="flex flex-col gap-2.5">
          <h2 className="t3">{daftar.nama}</h2>
          {kartu.map((a) => (
            <KartuAmalan
              key={a.id}
              amalan={a}
              isian={data.isian.find(
                (i) => i.amalanId === a.id && i.hari === hariTampil,
              )}
              terkunci={!terbuka || !amalanBerlaku(a, hariTampil)}
              pekanan={
                a.targetSepekan
                  ? hitungPekan(data.isian, a.id, hariTampil, hariIni)
                  : undefined
              }
              onUbah={(kode) => ubahAmalan(a, kode)}
            />
          ))}
          {r.semua.length === 0 ? (
            <div className="rounded-[var(--radius-kartu)] bg-kartu px-4 py-6 text-center">
              <h3 className="hl">Belum ada amalan</h3>
              <p className="fn mt-1 text-sek">
                {data.sayaHost
                  ? 'Daftar amalan halaqah ini masih kosong.'
                  : `${awalKapital(host)} belum menyusun daftar amalan.`}
              </p>
              {data.sayaHost ? (
                <Link
                  href={`/halaqah/${h.id}/amalan`}
                  className="hl mt-1 inline-flex min-h-[var(--sentuh)] items-center text-tint"
                >
                  Susun daftar amalan
                </Link>
              ) : null}
            </div>
          ) : null}
          {daftar.bulanHijriah ? (
            <p className="fn px-4 text-sek">
              Daftar musiman, aktif selama {namaBulan(daftar.bulanHijriah)}{' '}
              menurut kalender halaqah.
            </p>
          ) : null}
        </section>

        {gugur.length > 0 ? (
          <section className="rounded-[var(--radius-kartu)] bg-isi px-4 py-3.5">
            <h2 className="hl mb-3">Tidak dihitung saat udzur</h2>
            <ul className="flex flex-wrap gap-2">
              {gugur.map((a) => (
                <li
                  key={a.id}
                  className="fn rounded-full bg-kartu px-3 py-1.5 text-sek"
                >
                  {a.nama}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {pekanan.length > 0 ? (
          <Group
            judul="Pekan ini"
            catatan={`Senin ${tanggalPendek(awalPekan)} sampai Ahad ${tanggalPendek(tambahHari(awalPekan, 6))}.`}
          >
            {pekanan.map(barisPeriode)}
          </Group>
        ) : null}

        {bulanan.length > 0 || jumlah.length > 0 ? (
          <Group
            judul={`Bulan ${namaBulan(hij.bulan)}`}
            catatan={`${tanggalPendek(bulan.awal)} sampai ${tanggalPendek(bulan.akhir)}.`}
          >
            {bulanan.map(barisPeriode)}
            {jumlah.map((a) => {
              const total = totalBulan(data, a, hariTampil, hariIni)
              return (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 border-b border-garis px-4 py-3 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="bd break-words">{a.nama}</p>
                    <p className="fn text-sek">
                      Total {namaBulan(hij.bulan)} sampai hari ini
                    </p>
                  </div>
                  <div className="sh shrink-0 text-right font-semibold tabular-nums">
                    {formatAngka(total)} {a.satuan ?? ''}
                    {a.satuan === 'lembar' ? (
                      <span className="fn block font-normal text-sek">
                        sekitar {formatAngka(total / 20)} juz
                      </span>
                    ) : null}
                  </div>
                </div>
              )
            })}
          </Group>
        ) : null}

        <Group
          catatan={
            data.sayaHost
              ? `Kamu ${data.sebutanSaya || 'host'} di ${h.nama}. Isianmu masuk rekap seperti anggota lain.`
              : 'Teman halaqah hanya melihat berapa orang yang sudah mengisi.'
          }
        >
          <div className="flex items-center gap-3 border-b border-garis px-4 py-3">
            <Bell size={22} className="shrink-0 text-sek" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="bd">Pengingat</p>
              <p className="fn text-sek">
                {data.sayaHost ? 'Diatur sesama host' : `Diatur ${host}`}
              </p>
            </div>
            <span className="sh text-sek tabular-nums">
              {h.pengingat.replace(':', '.')}
            </span>
            <Link
              href="/profil"
              aria-label="Atur pengingat email"
              className="fn inline-flex min-h-[var(--sentuh)] shrink-0 items-center font-semibold text-tint"
            >
              Atur
            </Link>
          </div>
          <div className="flex items-center gap-3 px-4 py-3">
            <EyeSlash size={22} className="shrink-0 text-sek" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="bd">Yang bisa melihat</p>
              <p className="fn text-sek">
                {adaHostLain ? `Kamu dan ${host}` : 'Hanya kamu'}
              </p>
            </div>
          </div>
        </Group>

        <p role="status" className="fn -mt-3 min-h-[18px] text-center text-sek">
          {menyimpan ? 'Menyimpan isian' : ''}
        </p>
      </div>
    </div>
  )
}
