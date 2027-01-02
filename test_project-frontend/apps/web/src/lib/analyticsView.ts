// Every page of the app, as analytics may name it. A list, not a rule that spots secrets: a path missing here is sent
// as OTHER_PAGE, so a new page with a key in its address leaks nothing before somebody thinks of it. The age question
// and its refusal are missing on purpose: they say who is a child.
export const COUNTED_PAGES: readonly string[] = [
  '/',
  '/applications',
  '/applications/new',
  '/applications/:id',
  '/auth/callback-complete',
  '/auth/complete-signup',
  '/auth/deletion-scheduled',
  '/auth/forgot-password',
  '/auth/invitation/:token',
  '/auth/login',
  '/auth/oauth/authorize',
  '/auth/oauth/error',
  '/auth/password-reset-email-sent',
  '/auth/password-reset/:key',
  '/auth/prove',
  '/auth/provider-error',
  '/auth/signup',
  '/auth/signup-email-sent',
  '/auth/two-factor',
  '/auth/verify-email-declined',
  '/auth/verify-email-required',
  '/auth/verify-email/:key',
  '/auth/verify-phone',
  '/device',
  '/docs/legal',
  '/docs/legal/:doc',
  '/docs/legal/:doc/:version',
  '/docs/storage',
  '/offline',
  '/profile',
  '/profile/activity',
  '/profile/applications',
  '/profile/connections',
  '/profile/details',
  '/profile/emails',
  '/profile/notification-settings',
  '/profile/notifications',
  '/profile/password',
  '/profile/phone',
  '/profile/sessions',
  '/profile/settings',
  '/profile/tokens',
  '/profile/two-factor',
  '/too-many-requests',
  '/webhooks',
  '/whats-new',
]

export const OTHER_PAGE = '/other'

/** The page a path is, with whatever fills its variable parts left out: /auth/invitation/:token, never the token. */
export function countedPage(pathname: string): string {
  const parts = pathname.split('/')
  const same = (page: string) => {
    const names = page.split('/')
    return names.length === parts.length && names.every((name, at) => name.startsWith(':') || name === parts[at])
  }
  return COUNTED_PAGES.find(same) ?? OTHER_PAGE
}

export type View = { origin: string; page: string; referrer: string }

/** The whole of what any tool is told about a page view. The site that linked here is named by its origin alone: its
 *  own address, or a page of ours the browser came from, may carry a key too. */
export function viewOf(pathname: string): View {
  const referrer = /^https?:\/\/[^/?#]+/.exec(document.referrer)
  return { origin: window.location.origin, page: countedPage(pathname), referrer: referrer ? `${referrer[0]}/` : '' }
}
