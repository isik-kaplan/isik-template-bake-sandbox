import { notFound } from 'next/navigation'

import { ChangePasswordForm } from '@/components/app-auth/ChangePasswordForm'
import { SettingsPanel } from '@/components/app/SettingsPanel'

import { sUseTranslation } from '@/i18n'
import { passwordsSignIn } from '@/lib/passwords'
import { passwordMinLength } from '@/lib/signupOpen'

export default async function ProfilePasswordPage() {
  if (!passwordsSignIn()) notFound()
  const { t } = await sUseTranslation(['auth'])
  return (
    <SettingsPanel title={t('auth:profilePasswordPanelTitle')} description={t('auth:profilePasswordPanelHint')}>
      <ChangePasswordForm minLength={await passwordMinLength()} />
    </SettingsPanel>
  )
}
