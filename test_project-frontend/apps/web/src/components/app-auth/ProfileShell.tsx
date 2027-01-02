import type React from 'react'

import {
  AppWindow,
  Bell,
  BellRing,
  Blocks,
  History,
  KeyRound,
  Link2,
  Mail,
  MonitorSmartphone,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Terminal,
  User,
  Webhook,
} from 'lucide-react'

import { ProfileHeading } from '@/components/app-auth/ProfileHeading'
import { DashboardShell } from '@/components/app/DashboardShell'

import { sUseTranslation } from '@/i18n'
import { requireSession } from '@/lib/getSession'
import { personLabel } from '@/lib/names'
import { photoUrl } from '@/lib/photoUrl'
import { type ProfileSection, profileSections } from '@/lib/profileSections'
import { serverApi } from '@/lib/serverApi'
import { sidebarFoldedHere, sidebarOpenHere } from '@/lib/sidebarState'

import brand from '@test-project/brand/brand.json'

const ICONS: Record<ProfileSection['href'], React.ReactNode> = {
  '/profile/details': <User />,
  '/profile/emails': <Mail />,
  '/profile/phone': <Smartphone />,
  '/profile/password': <KeyRound />,
  '/profile/two-factor': <ShieldCheck />,
  '/profile/sessions': <MonitorSmartphone />,
  '/profile/connections': <Link2 />,
  '/profile/notifications': <Bell />,
  '/profile/activity': <History />,
  '/profile/notification-settings': <BellRing />,
  '/profile/settings': <SlidersHorizontal />,
  '/profile/tokens': <Terminal />,
  '/profile/applications': <Blocks />,
  '/applications': <AppWindow />,
  '/webhooks': <Webhook />,
}

// Their headings have something to do at their end.
const TITLED_THEMSELVES = new Set<string>(['/profile/notifications', '/profile/activity'])

/** The profile and what hangs off it - its tokens, apps and webhooks - under the admin's top bar, laid out as
 *  settings: the sections by group beside the page, each page under its own heading. Signed out, it sends the visitor to sign in before asking anything else. */
export async function ProfileShell({ children }: { children: React.ReactNode }) {
  // The session names the person; the API's view of them only adds what depends on their rights, so a profile
  // still opens while that call fails.
  const session = await requireSession()
  const { data: me } = await (await serverApi()).me()
  const { t } = await sUseTranslation(['auth'])
  // Spelled out: i18next-parser only finds a literal key.
  const labels: Record<ProfileSection['href'], string> = {
    '/profile/details': t('auth:profileDetailsTab'),
    '/profile/emails': t('auth:profileEmailsTab'),
    '/profile/phone': t('auth:profilePhoneTab'),
    '/profile/password': t('auth:profilePasswordTab'),
    '/profile/two-factor': t('auth:profileTwoFactorTab'),
    '/profile/sessions': t('auth:profileSessionsTab'),
    '/profile/connections': t('auth:profileConnectionsTab'),
    '/profile/notifications': t('auth:profileNotificationsTab'),
    '/profile/activity': t('auth:profileActivityTab'),
    '/profile/notification-settings': t('auth:profileNotificationSettingsTab'),
    '/profile/settings': t('auth:profileSettingsTab'),
    '/profile/tokens': t('auth:profileTokensTab'),
    '/profile/applications': t('auth:profileApplicationsTab'),
    '/applications': t('auth:homeApplicationsLink'),
    '/webhooks': t('auth:homeWebhooksLink'),
  }
  // What each section is for, under its heading. Spelled out for the same reason as the labels.
  const descriptions: Partial<Record<ProfileSection['href'], string>> = {
    '/profile/details': t('auth:profileDetailsSectionHint'),
    '/profile/emails': t('auth:profileEmailsSectionHint'),
    '/profile/phone': t('auth:profilePhoneSectionHint'),
    '/profile/password': t('auth:profilePasswordSectionHint'),
    '/profile/two-factor': t('auth:profileTwoFactorSectionHint'),
    '/profile/sessions': t('auth:profileSessionsSectionHint'),
    '/profile/connections': t('auth:profileConnectionsSectionHint'),
    '/profile/notification-settings': t('auth:profileNotificationSettingsSectionHint'),
    '/profile/settings': t('auth:profileSettingsSectionHint'),
    '/profile/tokens': t('auth:profileTokensSectionHint'),
    '/profile/applications': t('auth:profileApplicationsSectionHint'),
  }
  const groups: Record<ProfileSection['group'], string> = {
    activity: t('auth:profileGroupActivity'),
    account: t('auth:profileGroupAccount'),
    preferences: t('auth:profileGroupPreferences'),
    developer: t('auth:profileGroupDeveloper'),
  }
  const items = profileSections(me).map(({ href, group }) => ({
    href,
    label: labels[href],
    icon: ICONS[href],
    group: groups[group],
  }))

  const home = { href: '/', label: t('auth:profileBackToHomeLink') }
  const shellLabels = {
    navigation: t('auth:profileNavLabel'),
    toggleSidebar: t('auth:adminToggleSidebar'),
    account: t('auth:adminAccount'),
  }

  return (
    <DashboardShell
      brandName={brand.name}
      segment={t('auth:profileNavLabel')}
      navItems={items}
      app={home}
      profileHref="/profile"
      userName={me ? personLabel(me) : session.user.display}
      photo={await photoUrl(me?.photo)}
      labels={shellLabels}
      sidebarOpen={await sidebarOpenHere()}
      sidebarFolded={await sidebarFoldedHere()}
      hangs={items
        .map(({ href }) => href)
        .filter((href) => href.startsWith('/profile/') && !TITLED_THEMSELVES.has(href))}
    >
      {/* Centred in the space beside the sidebar, however wide the window. */}
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <ProfileHeading
          sections={items
            .filter(({ href }) => !TITLED_THEMSELVES.has(href))
            .map(({ href, label }) => ({ href, label, description: descriptions[href] }))}
        />
        {children}
      </div>
    </DashboardShell>
  )
}
