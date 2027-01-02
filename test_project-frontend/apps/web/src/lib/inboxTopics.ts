import type { Translate } from '@/i18n/config'

import type { ApiQuery } from '@test-project/api'

export type InboxQuery = NonNullable<ApiQuery<'/v0/notifications/inbox/'>>
export type Topic = NonNullable<InboxQuery['topic']>[number]

/** What a notification may be about, in the order the inbox offers them. Written out: an assembled key is a plain string. */
export function inboxTopics(t: Translate): Record<Topic, string> {
  return {
    security: t('auth:inboxTopicSecurity'),
    applications: t('auth:inboxTopicApplications'),
    billing: t('auth:inboxTopicBilling'),
    downloads: t('auth:inboxTopicDownloads'),
    announcements: t('auth:inboxTopicAnnouncements'),
    other: t('auth:inboxTopicOther'),
  }
}
