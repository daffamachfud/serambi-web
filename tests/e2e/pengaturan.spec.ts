import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { hijriah, labelHijriah } from '../../src/lib/domain/hijriah'
import { hariAmalan } from '../../src/lib/domain/maghrib'
import { awalBulan, tanggalLengkap } from '../../src/lib/domain/pengaturan'
import { tambahHari } from '../../src/lib/domain/waktu'
import { buat, masuk } from './bantu'

const hari = hariAmalan(new Date(), {
  lat: -6.9175,
  lng: 107.6191,
  zonaWaktu: 'Asia/Jakarta',
})
const label = (geserHari: number) => labelHijriah(hijriah(hari, { geserHari }))

test('host mengatur kalender, isi mundur, dan peran', async ({ page }) => {
  test.setTimeout(120_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Atur', true)
  await page.getByRole('link', { name: /Pengaturan halaqah/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Pengaturan', level: 1 }),
  ).toBeVisible({ timeout: 15_000 })
  // Halaman sebelumnya masih ada di DOM dalam keadaan tersembunyi.
  const teks = (isi: string) =>
    page.getByText(isi, { exact: true }).filter({ visible: true })
  await expect(teks(label(0))).toBeVisible()

  // Geser tanggal, batal lalu jadi.
  const mundur = page.getByRole('tab', { name: 'Mundur 1 hari' })
  const tanya = page.getByRole('alertdialog', { name: 'Ubah tanggal halaqah?' })
  await mundur.click()
  await expect(tanya.getByText(new RegExp(label(-1)))).toBeVisible()
  await tanya.getByRole('button', { name: 'Batal' }).click()
  await expect(mundur).toHaveAttribute('aria-selected', 'false')
  await mundur.click()
  await tanya.getByRole('button', { name: 'Ubah' }).click()
  await expect(page.getByText('Pengaturan disimpan')).toBeVisible()
  await expect(mundur).toHaveAttribute('aria-selected', 'true')
  await expect(teks(label(-1))).toBeVisible()
  await expect(teks(tanggalLengkap(awalBulan(9, hari, -1)))).toBeVisible()

  await page.getByRole('button', { name: /^Acuan/ }).click()
  await page.getByRole('radio', { name: /^Muhammadiyah/ }).click()
  await expect(page.getByRole('button', { name: /^Acuan/ })).toContainText(
    'Muhammadiyah',
  )

  // Isi mundur
  await page.getByRole('tab', { name: 'Tidak', exact: true }).click()
  await expect(
    page.getByText('Anggota hanya bisa mengisi hari yang sedang berjalan.'),
  ).toBeVisible()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.reload()
  await expect(
    page.getByRole('tab', { name: 'Tidak', exact: true }),
  ).toHaveAttribute('aria-selected', 'true')
  await expect(mundur).toHaveAttribute('aria-selected', 'true')

  await page.goto(`/hari-ini?halaqah=${id}&hari=${tambahHari(hari, -1)}`)
  await expect(page.getByText('Hari ini sudah terkunci')).toBeVisible()
  await page.goto(`/halaqah/${id}`)
  await expect(teks(label(-1))).toBeVisible()
  await expect(page.getByText('Muhammadiyah, -1 hari')).toBeVisible()

  // Peran
  await page.goto(`/halaqah/${id}/pengaturan`)
  await page.getByRole('button', { name: /^Sebutanmu/ }).click()
  await page.getByRole('radio', { name: /^Koordinator/ }).click()
  await expect(page.getByRole('button', { name: /^Sebutanmu/ })).toContainText(
    'Koordinator',
  )
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  const ikut = page.getByRole('switch', { name: 'Ikut mengisi yaumiyyah' })
  await ikut.click()
  await expect(ikut).toHaveAttribute('aria-checked', 'false')
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.goto(`/halaqah/${id}`)
  await expect(page.getByText('Koordinator', { exact: true })).toBeVisible()
  await expect(page.getByText('0 anggota')).toBeVisible()
})

test('host mengubah nama, lokasi, dan tampil', async ({ page, browser }) => {
  test.setTimeout(120_000)
  const kode = randomUUID().slice(0, 6)
  await masuk(page)
  const id = await buat(page, `Lama ${kode}`, true)
  await page.goto(`/halaqah/${id}/pengaturan`)
  await page.getByRole('button', { name: /^Nama dan pertemuan/ }).click()
  const profil = page.getByRole('dialog', { name: 'Nama dan pertemuan' })
  await profil.getByLabel('Nama', { exact: true }).fill('A')
  await profil.getByRole('button', { name: 'Simpan' }).click()
  await expect(profil.getByRole('alert')).toContainText('2 sampai 80')
  await profil.getByLabel('Nama', { exact: true }).fill(`Baru ${kode}`)
  await profil.getByLabel('Kota').selectOption('makassar')
  await profil.getByLabel('Daerah').fill('Panakkukang')
  await profil.getByLabel('Jadwal').fill('Sabtu 20.00')
  await profil.getByRole('button', { name: 'Simpan' }).click()
  await expect(profil).toHaveCount(0)
  await expect(
    page.getByText(`Baru ${kode}, Panakkukang, Makassar, Sabtu 20.00`),
  ).toBeVisible()

  const lain = await browser.newContext({ baseURL: 'http://localhost:3000' })
  const tamu = await lain.newPage()
  await masuk(tamu)
  const cari = async (ada: number) => {
    await tamu.goto(`/halaqah/cari?q=${kode}`)
    await expect(
      tamu.getByRole('heading', { name: 'Cari halaqah' }),
    ).toBeVisible()
    await tamu.getByRole('searchbox').fill(kode)
    await expect(tamu.getByText(`Baru ${kode}`)).toHaveCount(ada)
  }
  await cari(1)

  await page.getByRole('radio', { name: /^Tersembunyi/ }).click()
  await expect(
    page.getByRole('radio', { name: /^Tersembunyi/ }),
  ).toHaveAttribute('aria-checked', 'true')
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await cari(0)

  await page.getByRole('tab', { name: 'Campur' }).click()
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('tab', { name: 'Campur' })).toHaveAttribute(
    'aria-selected',
    'true',
  )

  // Bukan host tidak bisa membuka pengaturan.
  await tamu.goto(`/halaqah/${id}/pengaturan`)
  await expect(tamu.getByRole('heading', { name: 'Khusus host' })).toBeVisible()
  await lain.close()
})
