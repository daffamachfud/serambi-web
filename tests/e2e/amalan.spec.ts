import { expect, test, type Page } from '@playwright/test'
import { hijriah } from '../../src/lib/domain/hijriah'
import { hariAmalan } from '../../src/lib/domain/maghrib'
import { tambahHari } from '../../src/lib/domain/waktu'
import { buat, masuk } from './bantu'

const hari = hariAmalan(new Date(), {
  lat: -6.9175,
  lng: 107.6191,
  zonaWaktu: 'Asia/Jakarta',
})
const kemarin = tambahHari(hari, -1)
const bulan = hijriah(hari, { geserBulan: {} }).bulan

async function buka(page: Page, id: string) {
  await page.goto(`/halaqah/${id}`)
  await page.getByRole('link', { name: /Kelola amalan/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Amalan', level: 1 }),
  ).toBeVisible()
}

const lembar = (page: Page, nama: string) =>
  page.getByRole('dialog', { name: nama })

async function tutupToast(page: Page, teks: string) {
  await expect(page.getByText(teks, { exact: true })).toBeVisible()
}

test('host menyusun daftar dari nol dan anggota langsung melihatnya', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Nol', true, 'Mulai kosong')

  await page.goto(`/hari-ini?halaqah=${id}`)
  await page.getByRole('link', { name: 'Susun daftar amalan' }).click()
  await expect(page.getByText('Dipakai sekarang')).toBeVisible()

  // Sudah, dengan dua pilihan.
  await page.getByRole('button', { name: 'Tambah amalan' }).click()
  const baru = lembar(page, 'Amalan baru')
  await baru.getByRole('button', { name: 'Tambah', exact: true }).click()
  await expect(baru.getByRole('alert')).toContainText('2 sampai 80 karakter')
  await baru.getByLabel('Nama', { exact: true }).fill('Dhuha')
  await baru.getByLabel('Tanda sudah').fill('4 rakaat')
  await baru.getByRole('button', { name: 'Tambah pilihan' }).click()
  await baru.getByLabel('Nama pilihan 1').fill('2 rakaat')
  await baru.getByRole('button', { name: 'Tambah pilihan' }).click()
  await baru.getByLabel('Nama pilihan 2').fill('Lebih dari 4 rakaat')
  await baru.getByLabel('Nilai pilihan 2').selectOption('plus')
  await baru.getByRole('button', { name: 'Tambah', exact: true }).click()
  await tutupToast(page, 'Dhuha ditambahkan')
  await expect(page.getByText('Sudah, 4 rakaat, 2 pilihan lain')).toBeVisible()

  // Grup, dengan bagian yang punya bobot dan pilihan sendiri.
  await page.getByRole('button', { name: 'Tambah amalan' }).click()
  await baru.getByLabel('Nama', { exact: true }).fill('Rawatib')
  await baru.getByRole('tab', { name: 'Grup' }).click()
  await baru.getByLabel('Satuan bobot').fill('rakaat')
  const bagian = lembar(page, 'Bagian grup')
  await baru.getByRole('button', { name: 'Tambah bagian' }).click()
  await bagian.getByLabel('Nama', { exact: true }).fill('Qobliyah Subuh')
  await bagian.getByRole('button', { name: 'Tambah Bobot' }).click()
  await bagian.getByRole('button', { name: 'Grup' }).click()
  await baru.getByRole('button', { name: 'Tambah bagian' }).click()
  await bagian.getByLabel('Nama', { exact: true }).fill('Qobliyah Dzuhur')
  for (let i = 0; i < 3; i++) {
    await bagian.getByRole('button', { name: 'Tambah Bobot' }).click()
  }
  await bagian.getByRole('button', { name: 'Tambah pilihan' }).click()
  await bagian.getByLabel('Nama pilihan 1').fill('Hanya 2 rakaat')
  await bagian.getByRole('button', { name: 'Grup' }).click()
  await expect(baru.getByText('Bobot 4 rakaat, Hanya 2 rakaat')).toBeVisible()
  await baru.getByRole('button', { name: 'Tambah', exact: true }).click()
  await expect(page.getByText('Grup 2 bagian')).toBeVisible()

  // Jumlah wajib punya target.
  await page.getByRole('button', { name: 'Tambah amalan' }).click()
  await baru.getByLabel('Nama', { exact: true }).fill('Tilawah')
  await baru.getByRole('tab', { name: 'Jumlah' }).click()
  await baru.getByRole('button', { name: 'Tambah', exact: true }).click()
  await expect(baru.getByRole('alert')).toContainText('Isi target')
  await baru.getByLabel('Target', { exact: true }).fill('1,5')
  await baru.getByLabel('Satuan', { exact: true }).fill('juz')
  await baru.getByRole('button', { name: 'Tambah', exact: true }).click()
  await expect(page.getByText('Target 1,5 juz per hari')).toBeVisible()

  // Urutan
  await page.getByRole('button', { name: 'Ubah urutan' }).click()
  const urut = lembar(page, 'Ubah urutan')
  await urut.getByRole('button', { name: 'Naikkan Tilawah' }).click()
  await urut.getByRole('button', { name: 'Naikkan Tilawah' }).click()
  await urut.getByRole('button', { name: 'Simpan' }).click()
  await tutupToast(page, 'Urutan disimpan')

  // Contoh Serambi
  await page.getByRole('button', { name: 'Ambil dari contoh' }).click()
  const contoh = lembar(page, 'Contoh amalan')
  await contoh.getByRole('button', { name: /^Dzikir pagi/ }).click()
  await tutupToast(page, 'Dzikir pagi ditambahkan')
  await expect(
    contoh.getByRole('button', { name: /^Dzikir pagi/ }),
  ).toHaveCount(0)
  await contoh.getByRole('button', { name: 'Selesai' }).click()

  await page.goto(`/hari-ini?halaqah=${id}`)
  await expect(page.getByRole('article')).toHaveCount(4)
  const nama = await page
    .getByRole('article')
    .evaluateAll((x) => x.map((a) => a.getAttribute('aria-label')))
  expect(nama).toEqual(['Tilawah', 'Dhuha', 'Rawatib', 'Dzikir pagi'])
  const rawatib = page.getByRole('article', { name: 'Rawatib' })
  await rawatib
    .getByRole('checkbox', { name: 'Rawatib, Qobliyah Dzuhur' })
    .click()
  await expect(rawatib.getByText('4 dari 6 rakaat')).toBeVisible()
  const dhuha = page.getByRole('article', { name: 'Dhuha' })
  await dhuha.getByRole('button', { name: 'Pilihan lain' }).click()
  await dhuha.getByRole('button', { name: 'Lebih dari 4 rakaat, plus' }).click()
  await expect(dhuha.getByText('Plus', { exact: true })).toBeVisible()
  await expect(page.getByText('Menyimpan isian')).toHaveCount(0)

  // Kemarin daftar ini masih kosong.
  await page.goto(`/hari-ini?halaqah=${id}&hari=${kemarin}`)
  await expect(
    page.getByRole('heading', { name: 'Belum ada amalan' }),
  ).toBeVisible()
})

test('mengubah dan menghapus amalan tidak mengubah hari kemarin', async ({
  page,
}) => {
  test.skip(bulan === 8 || bulan === 9, 'Contoh memakai daftar musiman')
  test.setTimeout(120_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Riwayat', true)
  const dhuha = page.getByRole('article', { name: 'Dhuha 4 rakaat' })
  await page.goto(`/hari-ini?halaqah=${id}&hari=${kemarin}`)
  await dhuha.getByRole('checkbox').click()
  await expect(dhuha.getByText('Sudah, 4 rakaat')).toBeVisible()
  await expect(page.getByText('Menyimpan isian')).toHaveCount(0)

  await buka(page, id)
  const ubah = lembar(page, 'Ubah amalan')

  // Batal setelah mengubah meminta kepastian.
  await page.getByRole('button', { name: /^Dhuha 4 rakaat/ }).click()
  await ubah.getByLabel('Nama', { exact: true }).fill('Dhuha 6 rakaat')
  await ubah.getByRole('button', { name: 'Batal' }).click()
  const buang = page.getByRole('alertdialog', { name: 'Buang perubahan?' })
  await buang.getByRole('button', { name: 'Buang' }).click()
  await expect(ubah).toHaveCount(0)

  await page.getByRole('button', { name: /^Dhuha 4 rakaat/ }).click()
  await ubah.getByRole('button', { name: 'Hapus amalan' }).click()
  await page
    .getByRole('alertdialog', { name: 'Hapus Dhuha 4 rakaat?' })
    .getByRole('button', { name: 'Hapus' })
    .click()
  await tutupToast(page, 'Amalan dihapus')
  await expect(
    page.getByRole('button', { name: /^Dhuha 4 rakaat/ }),
  ).toHaveCount(0)

  // Ganti cara mengisi.
  await page.getByRole('button', { name: /^Dzikir pagi/ }).click()
  await ubah.getByRole('tab', { name: 'Jumlah' }).click()
  await expect(ubah.getByText(/berlaku mulai hari ini/)).toBeVisible()
  await ubah.getByLabel('Target', { exact: true }).fill('3')
  await ubah.getByLabel('Satuan', { exact: true }).fill('kali')
  await ubah.getByRole('button', { name: 'Simpan' }).click()
  await tutupToast(page, 'Amalan diubah')

  const dzikir = page.getByRole('article', { name: 'Dzikir pagi' })
  await page.goto(`/hari-ini?halaqah=${id}`)
  await expect(dzikir.getByText('Target 3 kali')).toBeVisible()
  await expect(dhuha).toHaveCount(0)

  await page.goto(`/hari-ini?halaqah=${id}&hari=${kemarin}`)
  await expect(dhuha.getByText('Sudah, 4 rakaat')).toBeVisible()
  await expect(dzikir).toHaveCount(1)
  await expect(dzikir.getByText('Target 3 kali')).toHaveCount(0)
})

test('daftar musiman bisa dibuat untuk bulan ini lalu dihapus', async ({
  page,
}) => {
  test.skip(bulan === 8 || bulan === 9, 'Contoh memakai daftar musiman')
  test.setTimeout(120_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Musim', true)
  await buka(page, id)

  await page.getByRole('tab', { name: 'Pemanasan' }).click()
  await expect(page.getByText(/selama Syakban/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: /^Sedekah Subuh/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Tambah daftar musiman' }).click()
  const musiman = lembar(page, 'Daftar musiman')
  await expect(musiman.getByText('Sudah punya daftar')).toHaveCount(2)
  await musiman.getByRole('button', { name: /Bulan ini/ }).click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Buat' })
    .click()
  await expect(page.getByText('Dipakai sekarang')).toBeVisible()
  await expect(page.getByText(/Aktif otomatis selama/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: /^Dhuha 4 rakaat/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: /^Hapus daftar/ }).click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: 'Hapus' })
    .click()
  await expect(page.getByRole('heading', { name: 'Harian' })).toBeVisible()
  await expect(page.getByText('Dipakai sekarang')).toBeVisible()
})

test('anggota biasa tidak bisa membuka kelola amalan', async ({ page }) => {
  await masuk(page)
  // Haizum dari data contoh, pengguna baru bukan host di sana.
  await page.goto('/halaqah/00000000-0000-4000-8000-000000000002/amalan')
  await expect(page.getByRole('heading', { name: 'Khusus host' })).toBeVisible()
})
