import { listPage } from '@/components/app-admin/pages/listPage'
import { STANDINGS, kindsOf, standingOf } from '@/components/app-webhooks/standing'

import { webhooks } from './resource'

/** Every webhook endpoint, for staff: whose it is, where it points, what it is sent and how it stands. */
export default listPage(webhooks, {
  filters: (by, { t }) => [
    by.search(),
    by.one({
      name: 'standing',
      label: t('auth:staffWebhooksStandingFilter'),
      anyLabel: t('auth:staffWebhooksAnyStanding'),
      options: STANDINGS.map((standing) => ({ value: standing, label: standingOf(standing, t).label })),
    }),
    by.person('owner', t('auth:staffWebhooksOwnerFilter')),
  ],
  sort: ['url', 'last_delivery_at'],
  fields: (show, { t }) => [
    show.person(({ owner: id, owner_email: name }) => ({ id, name }), t('auth:staffWebhooksColumnOwner')),
    { ...show.own('url', t('auth:staffWebhooksColumnUrl')), className: 'max-w-80 truncate' },
    show.note(
      (endpoint) => kindsOf(endpoint).join(' · ') || t('auth:staffWebhooksNoKinds'),
      t('auth:staffWebhooksColumnKinds'),
      { wrap: true }
    ),
    show.badge(({ standing }) => standingOf(standing, t), t('auth:staffWebhooksColumnStanding')),
    show.moment('last_delivery_at', t('auth:staffWebhooksColumnLastDelivery'), t('auth:staffWebhooksNever')),
  ],
})
