export type KunciTab = 'hari' | 'raport' | 'pantau' | 'halaqah'

export type PeranTab = {
  mengisi: boolean
  host: boolean
}

export function kunciTab(peran: PeranTab): KunciTab[] {
  if (peran.host && !peran.mengisi) return ['pantau', 'halaqah']
  if (peran.host) return ['hari', 'raport', 'pantau', 'halaqah']
  return ['hari', 'raport', 'halaqah']
}

export const tabAplikasi: Record<
  KunciTab,
  { href: string; label: string; ikon: KunciTab }
> = {
  hari: { href: '/hari-ini', label: 'Hari ini', ikon: 'hari' },
  raport: { href: '/raport', label: 'Raport', ikon: 'raport' },
  pantau: { href: '/pantau', label: 'Pantau', ikon: 'pantau' },
  halaqah: { href: '/halaqah', label: 'Halaqah', ikon: 'halaqah' },
}
