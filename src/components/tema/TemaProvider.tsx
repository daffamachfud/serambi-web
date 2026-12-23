'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react'

export type Tema = 'terang' | 'gelap' | 'sistem'

type TemaContextValue = {
  tema: Tema
  setTema: (tema: Tema) => void
}

const TemaContext = createContext<TemaContextValue | null>(null)
const KUNCI = 'serambi-tema'

function bacaTema(): Tema {
  const simpan = window.localStorage.getItem(KUNCI)
  if (simpan === 'gelap' || simpan === 'terang' || simpan === 'sistem') {
    return simpan
  }
  return 'sistem'
}

function terapkan(tema: Tema) {
  const gelap =
    tema === 'gelap' ||
    (tema === 'sistem' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.setAttribute('data-tema', gelap ? 'gelap' : 'terang')
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  window.addEventListener('serambi-tema', onStoreChange)
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', onStoreChange)
  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener('serambi-tema', onStoreChange)
    media.removeEventListener('change', onStoreChange)
  }
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const tema = useSyncExternalStore(subscribe, bacaTema, () => 'sistem' as Tema)

  const setTema = useCallback((berikut: Tema) => {
    window.localStorage.setItem(KUNCI, berikut)
    terapkan(berikut)
    window.dispatchEvent(new Event('serambi-tema'))
  }, [])

  const value = useMemo(() => ({ tema, setTema }), [tema, setTema])

  return <TemaContext.Provider value={value}>{children}</TemaContext.Provider>
}

export function useTema() {
  const ctx = useContext(TemaContext)
  if (!ctx) throw new Error('useTema harus dipakai di dalam TemaProvider')
  return ctx
}
