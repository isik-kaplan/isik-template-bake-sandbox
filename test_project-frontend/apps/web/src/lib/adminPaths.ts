/** Every section the admin serves at admin.<domain>'s root, whoever may see it: the proxy routes these to /admin and
 *  the navigation lists them, so the two can't drift apart. */
export const ADMIN_PATHS = [
  '/people',
  '/groups',
  '/labels',
  '/app-approvals',
  '/settings',
  '/scheduled-tasks',
  '/task-runs',
  '/tasks',
  '/email-domains',
  '/documents',
  '/features',
  '/notifications',
  '/announcements',
  '/tokens',
  '/invitations',
  '/join-links',
  '/support-sessions',
  '/webhooks',
  '/store-events',
  '/attachments',
  '/libraries',
] as const

export type AdminPath = (typeof ADMIN_PATHS)[number]

/** Whether a path is the admin's root or inside one of its sections. */
export function isAdminPath(pathname: string): boolean {
  return pathname === '/' || ADMIN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}
