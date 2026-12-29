'use client'

import { useSyncExternalStore } from 'react'

type PeristiwaPasang = Event & { prompt: () => Promise<unknown> }

export type CaraPasang = 'langsung' | 'iphone' | 'android'

const KUNCI = 'serambi-petunjuk-pasang'
const PERISTIWA = 'serambi-pasang'
let tawaran: PeristiwaPasang | null = null

const kabari = () => window.dispatchEvent(new Event(PERISTIWA))

export function dengarkanTawaran() {
  const simpan = (e: Event) => {
    e.preventDefault()
    tawaran = e as PeristiwaPasang
    kabari()
  }
  const terpasang = () => {
    tawaran = null
    tandaiPetunjuk()
  }
  window.addEventListener('beforeinstallprompt', simpan)
  window.addEventListener('appinstalled', terpasang)
  return () => {
    window.removeEventListener('beforeinstallprompt', simpan)
    window.removeEventListener('appinstalled', terpasang)
  }
}

function bacaCara(): CaraPasang | null {
  const nav = navigator as Navigator & { standalone?: boolean }
  if (
    nav.standalone ||
    window.matchMedia('(display-mode: standalone)').matches
  ) {
    return null
  }
  if (tawaran) return 'langsung'
  if (/iphone|ipad|ipod/i.test(nav.userAgent)) return 'iphone'
  if (/android/i.test(nav.userAgent)) return 'android'
  return null
}

function langganan(ubah: () => void) {
  window.addEventListener(PERISTIWA, ubah)
  return () => window.removeEventListener(PERISTIWA, ubah)
}

// Null berarti sudah terpasang atau perangkatnya tidak perlu petunjuk.
export function useCaraPasang(): CaraPasang | null {
  return useSyncExternalStore(langganan, bacaCara, () => null)
}

function petunjukSelesai(): boolean {
  try {
    return window.localStorage.getItem(KUNCI) === '1'
  } catch {
    return true
  }
}

export function usePetunjukSelesai(): boolean {
  return useSyncExternalStore(langganan, petunjukSelesai, () => true)
}

export function tandaiPetunjuk() {
  try {
    window.localStorage.setItem(KUNCI, '1')
  } catch {
    // Tanpa penyimpanan, petunjuk memang tidak ditampilkan.
  }
  kabari()
}

export async function tawarkanPasang() {
  const t = tawaran
  if (!t) return
  tawaran = null
  await t.prompt()
  kabari()
}
