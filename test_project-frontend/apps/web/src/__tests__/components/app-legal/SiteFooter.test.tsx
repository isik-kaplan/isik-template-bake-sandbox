import { SiteFooter } from '@/components/app-legal/SiteFooter'

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const DOCUMENTS = [{ slug: 'terms-of-service' }, { slug: 'privacy-policy', disclosesStorage: true }] as const

const pathname = vi.hoisted(() => ({ current: '/' }))
vi.mock('next/navigation', () => ({ usePathname: () => pathname.current }))

describe('SiteFooter', () => {
  it('links every legal document from a labelled navigation list', () => {
    render(<SiteFooter documents={DOCUMENTS} />)

    const nav = screen.getByRole('navigation', { name: 'Legal' })
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Terms of Service', '/docs/legal/terms-of-service'],
      ['Privacy Policy', '/docs/legal/privacy-policy'],
    ])
  })

  it('discloses the cookies in one line, linking to the section that lists them', () => {
    render(<SiteFooter documents={DOCUMENTS} />)

    expect(screen.getByRole('contentinfo').textContent).toContain(
      'This site uses only the cookies and storage it needs to sign you in and remember your choices. Cookies'
    )
    const link = screen.getByRole('link', { name: 'Cookies and storage' })
    expect(link.getAttribute('href')).toBe('/docs/legal/privacy-policy#cookies')
  })

  it.each(['/profile', '/profile/tokens', '/applications/new', '/webhooks'])(
    "is left out under the profile's shell, at %s",
    (path) => {
      pathname.current = path
      const { container } = render(<SiteFooter documents={DOCUMENTS} />)

      expect(container.innerHTML).toBe('')
      pathname.current = '/'
    }
  )

  it('stays on a page that only shares a prefix with one in the shell', () => {
    pathname.current = '/profiles'
    render(<SiteFooter documents={DOCUMENTS} />)

    expect(screen.getByRole('contentinfo')).toBeTruthy()
    pathname.current = '/'
  })

  it('keeps only the cookie line, pointing at its own page, with no documents, none chosen or switched off', () => {
    render(<SiteFooter documents={[]} />)

    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.getByRole('link', { name: 'Cookies and storage' }).getAttribute('href')).toBe('/docs/storage')
  })

  it('points the cookie line at its own page when no document carries the disclosure', () => {
    render(<SiteFooter documents={[{ slug: 'terms-of-service' }]} />)

    expect(screen.getByText(/This site uses only the cookies/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Cookies and storage' }).getAttribute('href')).toBe('/docs/storage')
    expect(screen.getAllByRole('link')).toHaveLength(2)
  })
})
