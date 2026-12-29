'use client'

import { Moon } from '@phosphor-icons/react'
import { Row } from '@/components/ui/Row'
import { Switch } from '@/components/ui/Switch'
import { useTema } from '@/components/tema/TemaProvider'

export function ModeGelap() {
  const { tema, setTema } = useTema()
  const gelap = tema === 'gelap'

  return (
    <Row
      judul="Mode gelap"
      kiri={<Moon size={24} className="text-sek" aria-hidden />}
      kanan={
        <Switch
          label="Mode gelap"
          aktif={gelap}
          onChange={(aktif) => setTema(aktif ? 'gelap' : 'terang')}
        />
      }
    />
  )
}
