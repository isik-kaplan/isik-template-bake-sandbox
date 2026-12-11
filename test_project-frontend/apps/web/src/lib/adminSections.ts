import type { ApiType } from '@test-project/api'

import {
  isStaff,
  mayReviewApplications,
  maySeeAttachments,
  maySeeDocuments,
  maySeeEveryToken,
  maySeeEveryWebhook,
  maySeeFeatures,
  maySeePeople,
  maySeeScheduledTasks,
  maySeeSiteSettings,
  maySeeSupportSessions,
} from './access'
import { type AdminPath } from './adminPaths'
import { legalDocuments } from './legalDocuments'

type Me = ApiType<'User'>

export type AdminSection = {
  href: AdminPath
  labelKey:
    | 'auth:adminPeople'
    | 'auth:adminGroups'
    | 'auth:adminApplications'
    | 'auth:adminSettings'
    | 'auth:adminScheduledTasks'
    | 'auth:adminDocuments'
    | 'auth:adminFeatures'
    | 'auth:adminNotifications'
    | 'auth:adminTokens'
    | 'auth:adminSupportSessions'
    | 'auth:adminAttachments'
    | 'auth:adminLibraries'
    | 'auth:adminWebhooks'
  // The titled run the navigation lists it under; settings sit apart, in the sidebar's footer.
  group: 'people' | 'access' | 'content' | 'system'
}

/** The parts of the admin `me` may see, in the order its navigation lists them, grouped. Paths are admin.<domain>'s. */
export function adminSections(me: Me): AdminSection[] {
  const sections: (AdminSection | false)[] = [
    maySeePeople(me) && { href: '/people', labelKey: 'auth:adminPeople', group: 'people' },
    maySeePeople(me) && { href: '/groups', labelKey: 'auth:adminGroups', group: 'people' },
    maySeeSupportSessions(me) && { href: '/support-sessions', labelKey: 'auth:adminSupportSessions', group: 'people' },
    maySeeFeatures(me) && { href: '/features', labelKey: 'auth:adminFeatures', group: 'access' },
    mayReviewApplications(me) && { href: '/app-approvals', labelKey: 'auth:adminApplications', group: 'access' },
    maySeeEveryToken(me) && { href: '/tokens', labelKey: 'auth:adminTokens', group: 'access' },
    // Legal documents only where the bake chose some and they're on: with none there is nothing to write.
    maySeeDocuments(me) &&
      legalDocuments().length > 0 && { href: '/documents', labelKey: 'auth:adminDocuments', group: 'content' },
    maySeeAttachments(me) && { href: '/attachments', labelKey: 'auth:adminAttachments', group: 'content' },
    maySeeAttachments(me) && { href: '/libraries', labelKey: 'auth:adminLibraries', group: 'content' },
    isStaff(me) && { href: '/notifications', labelKey: 'auth:adminNotifications', group: 'content' },
    maySeeScheduledTasks(me) && { href: '/scheduled-tasks', labelKey: 'auth:adminScheduledTasks', group: 'system' },
    maySeeEveryWebhook(me) && { href: '/webhooks', labelKey: 'auth:adminWebhooks', group: 'system' },
    maySeeSiteSettings(me) && { href: '/settings', labelKey: 'auth:adminSettings', group: 'system' },
  ]
  return sections.filter((section) => section !== false)
}
