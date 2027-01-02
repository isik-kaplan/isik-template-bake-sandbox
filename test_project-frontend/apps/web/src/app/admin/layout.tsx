import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import type React from 'react'

import {
  AppWindow,
  AtSign,
  Bell,
  CalendarClock,
  FileText,
  Headset,
  History,
  Images,
  KeyRound,
  Library,
  Link,
  ListChecks,
  MailPlus,
  Megaphone,
  Receipt,
  Settings,
  Sparkles,
  Tag,
  Users,
  UsersRound,
  Webhook,
} from 'lucide-react'

import { DashboardShell } from '@/components/app/DashboardShell'

import { sUseTranslation } from '@/i18n'
import { type AdminSection, adminSections } from '@/lib/adminSections'
import { requireSession } from '@/lib/getSession'
import { siblingOrigin } from '@/lib/hosts'
import { personLabel } from '@/lib/names'
import { photoUrl } from '@/lib/photoUrl'
import { requestOrigin } from '@/lib/requestOrigin'
import { serverApi } from '@/lib/serverApi'
import { sidebarFoldedHere, sidebarOpenHere } from '@/lib/sidebarState'

import brand from '@test-project/brand/brand.json'

const ICONS: Record<AdminSection['href'], React.ReactNode> = {
  '/people': <Users />,
  '/groups': <UsersRound />,
  '/labels': <Tag />,
  '/email-domains': <AtSign />,
  '/app-approvals': <AppWindow />,
  '/settings': <Settings />,
  '/scheduled-tasks': <CalendarClock />,
  '/task-runs': <History />,
  '/tasks': <ListChecks />,
  '/documents': <FileText />,
  '/attachments': <Images />,
  '/libraries': <Library />,
  '/features': <Sparkles />,
  '/notifications': <Bell />,
  '/announcements': <Megaphone />,
  '/invitations': <MailPlus />,
  '/join-links': <Link />,
  '/tokens': <KeyRound />,
  '/support-sessions': <Headset />,
  '/webhooks': <Webhook />,
  '/store-events': <Receipt />,
}

/** admin.<domain>, for whoever has a part of it to see; anybody else finds nothing here. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSession()
  const { data: me } = await (await serverApi()).me()
  if (!me) notFound()
  const sections = adminSections(me)
  if (sections.length === 0) notFound()
  const { t } = await sUseTranslation(['auth'])
  // Settings sit in the sidebar's footer, apart from the sections.
  const groups: Record<AdminSection['group'], string> = {
    people: t('auth:adminGroupPeople'),
    access: t('auth:adminGroupAccess'),
    content: t('auth:adminGroupContent'),
    system: t('auth:adminGroupSystem'),
  }
  const items = sections.map((section) => ({
    href: section.href,
    label: t(section.labelKey),
    icon: ICONS[section.href],
    group: groups[section.group],
  }))
  const settings = items.find((item) => item.href === '/settings')
  const app = { href: siblingOrigin(requestOrigin(await headers()), null), label: t('auth:adminBackToApp') }
  const labels = {
    navigation: t('auth:adminNavLabel'),
    toggleSidebar: t('auth:adminToggleSidebar'),
    account: t('auth:adminAccount'),
  }

  return (
    <DashboardShell
      brandName={brand.name}
      segment={t('auth:adminNavLabel')}
      navItems={items.filter((item) => item !== settings)}
      settings={settings}
      app={app}
      profileHref={`${app.href}/profile`}
      userName={personLabel(me)}
      photo={await photoUrl(me.photo)}
      labels={labels}
      sidebarOpen={await sidebarOpenHere()}
      sidebarFolded={await sidebarFoldedHere()}
    >
      {children}
    </DashboardShell>
  )
}
