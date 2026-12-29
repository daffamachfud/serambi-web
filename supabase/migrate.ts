import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

async function main() {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error(
      'DATABASE_URL belum ada. Tempel berkas migrasi di SQL editor Supabase.',
    )
  }

  const folder = path.join(process.cwd(), 'supabase/migrations')
  const berkas = (await readdir(folder))
    .filter((nama) => nama.endsWith('.sql'))
    .sort()

  const { default: postgres } = await import('postgres')
  const db = postgres(url, { max: 1 })
  await db`
    create table if not exists public.migrasi_serambi (
      nama text primary key,
      dijalankan_pada timestamptz not null default now()
    )
  `

  for (const nama of berkas) {
    const sudah =
      await db`select 1 from public.migrasi_serambi where nama = ${nama}`
    if (sudah.length) continue
    const sql = await readFile(path.join(folder, nama), 'utf8')
    await db.unsafe(sql)
    await db`insert into public.migrasi_serambi (nama) values (${nama})`
    process.stdout.write(`Migrasi ${nama} selesai.\n`)
  }

  await db.end()
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
