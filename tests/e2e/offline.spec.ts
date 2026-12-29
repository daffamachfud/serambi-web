import { expect, test, type Page } from '@playwright/test'
import { buat, masuk } from './bantu'

const produksi = Boolean(process.env.CI || process.env.UJI_PRODUKSI)

function amalanPertama(page: Page) {
  return page.getByRole('article').first().getByRole('checkbox').first()
}

test('aplikasi bisa dipasang di layar utama', async ({ page, request }) => {
  const r = await request.get('/manifest.webmanifest')
  expect(r.ok()).toBe(true)
  const manifest = await r.json()
  expect(manifest).toMatchObject({
    name: 'Serambi',
    start_url: '/hari-ini',
    display: 'standalone',
  })
  for (const ikon of manifest.icons) {
    expect((await request.get(ikon.src)).ok()).toBe(true)
  }
  await page.goto('/offline')
  await expect(
    page.getByRole('heading', { name: 'Kamu sedang offline' }),
  ).toBeVisible()
})

test('isian saat offline tersimpan lalu terkirim saat online', async ({
  page,
  context,
}) => {
  test.setTimeout(90_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Offline', true)
  await page.goto(`/hari-ini?halaqah=${id}`)
  const cek = amalanPertama(page)
  await expect(cek).toHaveAttribute('aria-checked', 'false')

  await context.setOffline(true)
  await expect(page.getByText('Kamu sedang offline')).toBeVisible()
  await cek.click()
  await expect(cek).toHaveAttribute('aria-checked', 'true')
  await expect(
    page.getByText('Tersimpan di perangkat, dikirim saat online'),
  ).toBeVisible()
  await expect(page.getByText(/^1 isian tersimpan di perangkat/)).toBeVisible()

  await context.setOffline(false)
  await expect(
    page.getByText('Isian dari perangkat sudah terkirim'),
  ).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/isian tersimpan di perangkat/)).toHaveCount(0)

  await page.evaluate(() => localStorage.removeItem('serambi-antrean'))
  await page.reload()
  await expect(amalanPertama(page)).toHaveAttribute('aria-checked', 'true')
})

test('service worker menyimpan Hari ini dan dihapus setelah keluar', async ({
  page,
}) => {
  test.skip(!produksi, 'Service worker hanya aktif di build produksi')
  test.setTimeout(90_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Simpanan', true)
  await page.goto(`/hari-ini?halaqah=${id}`)
  const simpanan = () =>
    page.evaluate(async () => {
      const nama = (await caches.keys()).filter((n) =>
        n.startsWith('serambi-halaman'),
      )
      const kunci = await Promise.all(
        nama.map(async (n) => (await caches.open(n)).keys()),
      )
      return kunci.flat().map((k) => new URL(k.url).pathname)
    })
  await expect
    .poll(simpanan, { timeout: 20_000 })
    .toEqual(['/hari-ini', '/hari-ini'])

  await page.goto('/profil')
  await page.getByRole('button', { name: 'Keluar', exact: true }).click()
  await expect(page).toHaveURL(/\/(masuk)?$/)
  await expect.poll(simpanan).toEqual([])
})
