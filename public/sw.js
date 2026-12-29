/* Service worker Serambi. Lihat docs/spesifikasi-teknis.md bagian PWA. */
const STATIS = 'serambi-statis-v1'
const HALAMAN = 'serambi-halaman-v1'
const OFFLINE = '/offline'
const TUNGGU_JARINGAN = 6000
const UMUR_HALAMAN = 6 * 60 * 60 * 1000
const BATAS_ASET = 300

function asetDari(html) {
  return [...new Set(html.match(/\/_next\/static\/[^"'\\\s<>)]+/g) ?? [])]
}

async function simpanAset(daftar) {
  const cache = await caches.open(STATIS)
  await Promise.allSettled(
    daftar.map(async (url) => {
      if (await cache.match(url)) return
      const r = await fetch(url)
      if (r.ok) await cache.put(url, r)
    }),
  )
  const kunci = await cache.keys()
  const aset = kunci.filter((k) => k.url.includes('/_next/static/'))
  await Promise.all(
    aset
      .slice(0, Math.max(0, aset.length - BATAS_ASET))
      .map((k) => cache.delete(k)),
  )
}

function tanggapanHtml(html) {
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Disimpan': String(Date.now()),
    },
  })
}

const kunciHalaqah = (id) => `/hari-ini?halaqah=${encodeURIComponent(id)}`

// Hanya halaman Hari ini yang berisi daftar amalan yang disimpan. Halaman
// galat dan pengalihan ke layar masuk tidak punya penanda ini.
async function simpanHalaman(respons) {
  if (!respons.ok || respons.redirected || respons.type !== 'basic') return
  const html = await respons.text()
  const id = html.match(/data-simpan-offline="([^"]+)"/)?.[1]
  if (!id) return
  await simpanAset(asetDari(html))
  const cache = await caches.open(HALAMAN)
  await cache.put('/hari-ini', tanggapanHtml(html))
  await cache.put(kunciHalaqah(id), tanggapanHtml(html))
}

async function halamanTersimpan(url) {
  const cache = await caches.open(HALAMAN)
  const id = url.searchParams.get('halaqah')
  const r = await cache.match(id ? kunciHalaqah(id) : '/hari-ini')
  if (!r) return null
  const html = (await r.text()).replace('<html', '<html data-offline="1"')
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

async function pasang() {
  const r = await fetch(OFFLINE, { cache: 'no-store' })
  if (!r.ok) throw new Error('Halaman offline belum bisa disimpan')
  const html = await r.text()
  const cache = await caches.open(STATIS)
  await cache.put(OFFLINE, tanggapanHtml(html))
  await simpanAset(asetDari(html))
  await self.skipWaiting()
}

async function aktif() {
  const nama = await caches.keys()
  await Promise.all(
    nama
      .filter((n) => n.startsWith('serambi-') && n !== STATIS && n !== HALAMAN)
      .map((n) => caches.delete(n)),
  )
  await self.clients.claim()
}

async function ambilAset(request) {
  const cache = await caches.open(STATIS)
  const ada = await cache.match(request)
  if (ada) return ada
  const r = await fetch(request)
  if (r.ok) await cache.put(request, r.clone())
  return r
}

function bukaHalaman(event) {
  const url = new URL(event.request.url)
  const hariIni = url.pathname === '/hari-ini'
  const jaringan = fetch(event.request)

  if (hariIni && !url.searchParams.has('hari')) {
    event.waitUntil(
      jaringan.then((r) => simpanHalaman(r.clone())).catch(() => undefined),
    )
  }

  return (async () => {
    const tersimpan = hariIni ? await halamanTersimpan(url) : null
    try {
      if (!tersimpan) return await jaringan
      return await Promise.race([
        jaringan,
        new Promise((_, gagal) => setTimeout(gagal, TUNGGU_JARINGAN)),
      ])
    } catch {
      return (
        tersimpan ??
        (await caches.match(OFFLINE, { cacheName: STATIS })) ??
        Response.error()
      )
    }
  })()
}

async function simpanAtasPermintaan({ url, aset }) {
  const tujuan = new URL(url, self.location.origin)
  if (tujuan.origin !== self.location.origin) return
  if (tujuan.pathname !== '/hari-ini') return
  await simpanAset(
    aset.filter((a) => a.startsWith(`${self.location.origin}/_next/static/`)),
  )
  const cache = await caches.open(HALAMAN)
  const lama = await cache.match(
    kunciHalaqah(tujuan.searchParams.get('halaqah') ?? ''),
  )
  const umur = Date.now() - Number(lama?.headers.get('X-Disimpan') ?? 0)
  if (umur < UMUR_HALAMAN) return
  await simpanHalaman(await fetch(tujuan))
}

self.addEventListener('install', (event) => event.waitUntil(pasang()))
self.addEventListener('activate', (event) => event.waitUntil(aktif()))

self.addEventListener('message', (event) => {
  if (event.data?.jenis !== 'simpan-halaman') return
  event.waitUntil(simpanAtasPermintaan(event.data).catch(() => undefined))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(ambilAset(request))
  } else if (request.mode === 'navigate') {
    event.respondWith(bukaHalaman(event))
  }
})
