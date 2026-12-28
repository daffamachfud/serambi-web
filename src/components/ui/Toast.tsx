'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

type ToastContextValue = {
  tampilkan: (pesan: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [pesan, setPesan] = useState<string | null>(null)

  const tampilkan = useCallback((teks: string) => {
    setPesan(teks)
    window.setTimeout(() => setPesan(null), 2500)
  }, [])

  const value = useMemo(() => ({ tampilkan }), [tampilkan])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {pesan ? (
        <div
          role="status"
          className="fixed top-4 left-1/2 z-50 w-max max-w-[calc(100%-32px)] -translate-x-1/2 rounded-3xl bg-teks px-4 py-2 text-center sh text-bg"
        >
          {pesan}
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast harus dipakai di dalam ToastProvider')
  }
  return ctx
}
