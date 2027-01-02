import type { ApiType } from '@test-project/api'

import type { TFunction } from 'i18next'

export type NoticeStep = { href: string; label: string }

/** Where somebody goes on from a notification, for the kinds that have such a place. */
export function noticeStep(
  { kind, variant, subject_id }: Pick<ApiType<'InboxItem'>, 'kind' | 'variant' | 'subject_id'>,
  t: TFunction
): NoticeStep | null {
  const emails = { href: '/profile/emails', label: t('noticeStepEmails') }
  const password = { href: '/profile/password', label: t('noticeStepPassword') }
  const twoFactor = { href: '/profile/two-factor', label: t('noticeStepTwoFactor') }
  const sessions = { href: '/profile/sessions', label: t('noticeStepSessions') }
  const changes: Record<string, NoticeStep | undefined> = {
    password_changed: password,
    password_set: password,
    email_changed: emails,
    email_deleted: emails,
    totp_activated: twoFactor,
    totp_deactivated: twoFactor,
    recovery_codes_generated: twoFactor,
    webauthn_added: twoFactor,
    webauthn_removed: twoFactor,
    account_connected: { href: '/profile/connections', label: t('noticeStepConnections') },
    account_disconnected: { href: '/profile/connections', label: t('noticeStepConnections') },
  }
  const steps: Record<string, NoticeStep | undefined> = {
    account_changed: changes[String(variant)],
    second_factor_reset: twoFactor,
    second_factor_reminder: twoFactor,
    signed_out_by_policy: sessions,
    deletion_cancelled: sessions,
    notification_settings_forced: { href: '/profile/notification-settings', label: t('noticeStepSettings') },
    token_created: { href: '/profile/tokens', label: t('noticeStepTokens') },
    token_revoked: { href: '/profile/tokens', label: t('noticeStepTokens') },
    support_session_started: { href: '/profile/history', label: t('noticeStepSupport') },
    application_reviewed: subject_id
      ? { href: `/profile/registered/${subject_id}`, label: t('noticeStepApplication') }
      : undefined,
    data_export: { href: '/profile/data-export', label: t('noticeStepDataExport') },
  }
  return steps[kind] ?? null
}
