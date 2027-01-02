import { formatUserAgent } from '@/lib/formatUserAgent'
import { changedFields, historyFieldLabels } from '@/lib/history'

import type { ApiQuery, ApiType } from '@test-project/api'

import type { TFunction } from 'i18next'

export type Activity = ApiType<'UserHistory'>
export type ActivityQuery = NonNullable<ApiQuery<'/v0/users/{id}/history/'>>
export type ActivityPart = NonNullable<ActivityQuery['part']>[number]

/** What the log is made of, as its Type filter offers it. Written out: an assembled key is a plain string. */
export function activityParts(t: TFunction): Record<ActivityPart, string> {
  return {
    user: t('activityPartUser'),
    email: t('activityPartEmail'),
    second_factor: t('activityPartSecondFactor'),
    connection: t('activityPartConnection'),
    session: t('activityPartSession'),
    token: t('activityPartToken'),
    application: t('activityPartApplication'),
    support_session: t('activityPartSupportSession'),
  }
}

type Changes = Record<string, [unknown, unknown] | undefined>

function emailChanged(changes: Changes, t: TFunction): string {
  if (changes.primary?.[1]) return t('activityEmailPrimary')
  if (changes.verified?.[1]) return t('activityEmailConfirmed')
  return t('activityEmailUpdate')
}

function applicationChanged(changes: Changes, t: TFunction): string {
  const approval = changes.approval?.[1]
  if (approval === 'approved') return t('activityApplicationApproved')
  if (approval === 'withdrawn') return t('activityApplicationWithdrawn')
  return t('activityApplicationUpdate')
}

/** What happened, in a few words. */
export function activityTitle({ part, action, changes }: Activity, t: TFunction): string {
  const changed = (changes ?? {}) as Changes
  const titles: Record<ActivityPart, Record<string, string>> = {
    user: {
      insert: t('profileHistoryActionInsert'),
      update: t('profileHistoryActionUpdate'),
    },
    email: {
      insert: t('activityEmailInsert'),
      update: emailChanged(changed, t),
      delete: t('activityEmailDelete'),
    },
    second_factor: {
      insert: t('activitySecondFactorInsert'),
      delete: t('activitySecondFactorDelete'),
    },
    connection: {
      insert: t('activityConnectionInsert'),
      delete: t('activityConnectionDelete'),
    },
    session: {
      insert: t('activitySessionInsert'),
      delete: t('activitySessionDelete'),
    },
    token: {
      insert: t('activityTokenInsert'),
      update: t('activityTokenUpdate'),
      delete: t('activityTokenDelete'),
    },
    application: {
      insert: t('activityApplicationInsert'),
      update: applicationChanged(changed, t),
      delete: t('activityApplicationDelete'),
    },
    support_session: {
      insert: t('activitySupportSessionInsert'),
      update: t('activitySupportSessionUpdate'),
    },
  }
  // A part a project adds and hasn't worded yet still shows.
  return titles[part as ActivityPart]?.[action] ?? t('activitySomethingChanged')
}

/** Which one it was, or for the account itself what changed; nothing where there is nothing more to say. */
export function activityDetail({ part, action, about, changes }: Activity, t: TFunction): string | null {
  if (part === 'user') {
    return action === 'update' ? changedFields(changes, historyFieldLabels(t)).join(', ') || null : null
  }
  if (part === 'session') return formatUserAgent(about ?? '').name ?? t('profileSessionsUnknownDevice')
  if (part === 'second_factor') {
    const factors: Record<string, string> = {
      totp: t('activityFactorTotp'),
      webauthn: t('activityFactorWebauthn'),
      recovery_codes: t('activityFactorRecoveryCodes'),
    }
    return (about && factors[about]) || about
  }
  // A provider's id, such as "google": its name is only known while it is still offered.
  if (part === 'connection' && about) return about.charAt(0).toUpperCase() + about.slice(1)
  return about
}
