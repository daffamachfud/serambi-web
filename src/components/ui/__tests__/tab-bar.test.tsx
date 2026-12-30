import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TabBar } from '../TabBar'

vi.mock('next/navigation', () => ({
  usePathname: () => '/halaqah',
}))

describe('tab bar', () => {
  it('menampilkan lencana merah untuk permintaan menunggu', () => {
    render(
      <TabBar
        tab={[
          { href: '/pantau', label: 'Pantau', ikon: 'pantau', lencana: 2 },
          { href: '/halaqah', label: 'Halaqah', ikon: 'halaqah', lencana: 2 },
        ]}
      />,
    )
    expect(
      screen.getByRole('link', {
        name: 'Halaqah, 2 permintaan menunggu',
      }),
    ).toBeVisible()
    expect(screen.getAllByText('2')).toHaveLength(2)
  })
})
