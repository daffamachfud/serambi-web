import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/hari-ini',
    name: 'Serambi',
    short_name: 'Serambi',
    description: 'Halaqah yaumiyyah dengan kalender Hijriah',
    lang: 'id',
    start_url: '/hari-ini',
    scope: '/',
    display: 'standalone',
    background_color: '#F5F1E8',
    theme_color: '#BCD4E4',
    icons: [
      { src: '/icons/ikon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/ikon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/ikon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
