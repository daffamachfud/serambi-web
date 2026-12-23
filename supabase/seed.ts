import { writeFile } from 'node:fs/promises'
import { buatSqlSeed } from '../src/lib/db/seed-sql'

async function main() {
  const sql = buatSqlSeed()
  await writeFile(new URL('./seed.sql', import.meta.url), sql)
  process.stdout.write('Berkas supabase/seed.sql sudah ditulis.\n')

  const url = process.env.DATABASE_URL
  if (!url) {
    process.stdout.write(
      'DATABASE_URL belum ada. Tempel seed.sql di SQL editor Supabase setelah migrasi.\n',
    )
    return
  }

  const { default: postgres } = await import('postgres')
  const db = postgres(url, { max: 1 })
  await db.unsafe(sql)
  await db.end()
  process.stdout.write('Seed sudah diterapkan.\n')
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
