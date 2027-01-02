import AdminLayout from '@/app/admin/layout'

import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const requireSession = vi.fn()
vi.mock('@/lib/getSession', () => ({ requireSession: () => requireSession(), getLanguage: async () => 'en' }))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ host: 'admin.example.test' }),
  cookies: async () => ({ get: () => undefined }),
}))
vi.mock('@/config/public', () => ({
  CONFIG: {
    ATTACHMENTS: { ENABLED: true },
    LEGAL_DOCUMENTS: { ENABLED: true },
    DOMAIN: 'example.test',
    PERSONAL_ACCESS_TOKENS: { ENABLED: true },
    INVITATIONS: { ENABLED: true },
    IMPERSONATION: { ENABLED: true },
    WEBHOOKS: { ENABLED: true },
    BILLING: { ENABLED: true },
  },
}))
vi.mock('@/lib/sessionChannel', () => ({ LOGIN_PATH: '/auth/login', onSessionCleared: () => () => {} }))
vi.mock('@/lib/photoUrl', () => ({
  photoUrl: async (photo?: string) => photo && `http://api.example.test${photo}`,
}))
const me = vi.fn()
vi.mock('@/lib/serverApi', () => ({ serverApi: async () => ({ me }) }))
const DashboardShell = vi.fn(({ children }: { children: React.ReactNode }) => <main>{children}</main>)
vi.mock('@/components/app/DashboardShell', () => ({ DashboardShell: (props: never) => DashboardShell(props) }))

const shell = () => DashboardShell.mock.calls[0][0] as unknown as Record<string, unknown>
const nav = (items: { href: string; label: string; icon: React.ReactElement; group: string }[]) =>
  items.map(({ href, label, icon, group }) => [href, label, (icon.type as { displayName?: string }).displayName, group])

describe('AdminLayout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requires a session, then lists the parts of the admin and the way back to the app', async () => {
    me.mockResolvedValue({
      data: {
        is_staff: true,
        is_superuser: true,
        permissions: [],
        username: 'jane',
        applications_on: true,
        photo: '/photo?v=1',
      },
    })

    render(await AdminLayout({ children: <p>content</p> }))

    expect(requireSession).toHaveBeenCalledOnce()
    const props = shell()
    expect(nav(props.navItems as never)).toEqual([
      ['/people', 'People', 'Users', 'People'],
      ['/groups', 'Groups', 'UsersRound', 'People'],
      ['/labels', 'Labels', 'Tag', 'People'],
      ['/invitations', 'Invitations', 'MailPlus', 'People'],
      ['/join-links', 'Join links', 'Link', 'People'],
      ['/support-sessions', 'Support sessions', 'Headset', 'People'],
      ['/features', 'Features', 'Sparkles', 'Access'],
      ['/app-approvals', 'App approvals', 'AppWindow', 'Access'],
      ['/tokens', 'Tokens', 'KeyRound', 'Access'],
      ['/documents', 'Legal documents', 'FileText', 'Content'],
      ['/attachments', 'Attachments', 'Images', 'Content'],
      ['/libraries', 'Libraries', 'Library', 'Content'],
      ['/notifications', 'Notifications', 'Bell', 'Content'],
      ['/announcements', 'Announcements', 'Megaphone', 'Content'],
      ['/scheduled-tasks', 'Scheduled tasks', 'CalendarClock', 'System'],
      ['/task-runs', 'Task runs', 'History', 'System'],
      ['/tasks', 'Tasks', 'ListChecks', 'System'],
      ['/webhooks', 'Webhooks', 'Webhook', 'System'],
      ['/store-events', 'Store events', 'Receipt', 'System'],
      ['/email-domains', 'Email domains', 'AtSign', 'System'],
    ])
    // Settings sit apart, in the sidebar's footer.
    expect(nav([props.settings as never])).toEqual([['/settings', 'Site settings', 'Settings', 'System']])
    expect(props.app).toEqual({ href: 'http://example.test', label: 'Back to the app' })
    expect(props.profileHref).toBe('http://example.test/profile')
    expect(props).toMatchObject({
      brandName: 'Test Project',
      segment: 'Admin',
      userName: 'jane',
      photo: 'http://api.example.test/photo?v=1',
      labels: { navigation: 'Admin', toggleSidebar: 'Toggle the sidebar', account: 'Your account' },
      sidebarOpen: true,
      sidebarFolded: [],
    })
    expect(screen.getByText('content')).toBeTruthy()
  })

  it.each([
    ['nobody asking', undefined],
    ['somebody with no part of it to see', { is_staff: false, is_superuser: false, permissions: [] }],
  ])('is not found for %s', async (_case, data) => {
    me.mockResolvedValue({ data })

    await expect(AdminLayout({ children: null })).rejects.toThrow('NEXT_NOT_FOUND')
  })
})
