import { describe, expect, it } from 'vitest'
import { buatSqlSeed } from '../seed-sql'

describe('SQL seed', () => {
  it('memuat tiga halaqah dan daftar contoh', () => {
    const sql = buatSqlSeed()
    expect(sql).toContain("'Haizum'")
    expect(sql).toContain("'Ar-Rahmah'")
    expect(sql).toContain("'Az-Zahra'")
    expect(sql).toContain("'ikhwan'")
    expect(sql).toContain("'akhwat'")
    expect(sql).toContain('insert into public.daftar_amalan')
    expect(sql).toContain('insert into public.amalan')
  })
})
