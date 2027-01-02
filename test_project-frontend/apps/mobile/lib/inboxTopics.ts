import type { ApiQuery } from '@test-project/api'

import type { TFunction } from 'i18next'

export type InboxQuery = NonNullable<ApiQuery<'/v0/notifications/inbox/'>>
export type Topic = NonNullable<InboxQuery['topic']>[number]

/** What a notification may be about, in the order the inbox offers them. Written out: an assembled key is a plain string. */
export function inboxTopics(t: TFunction): Record<Topic, string> {
  return {
    security: t('inboxTopicSecurity'),
    applications: t('inboxTopicApplications'),
    billing: t('inboxTopicBilling'),
    downloads: t('inboxTopicDownloads'),
    announcements: t('inboxTopicAnnouncements'),
    other: t('inboxTopicOther'),
  }
}
