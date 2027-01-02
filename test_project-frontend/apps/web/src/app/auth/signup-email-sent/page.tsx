import { AuthCard } from '@/components/app-auth/AuthCard'
import { AddressCodeCard } from '@/components/app-invitations/AddressCodeCard'

import { sUseTranslation } from '@/i18n'
import { awaitedCode } from '@/lib/invited'

export default async function SignupEmailSentPage() {
  const awaited = await awaitedCode()
  if (awaited) return <AddressCodeCard awaited={awaited} />
  const { t } = await sUseTranslation(['auth'])

  return (
    <AuthCard title={t('auth:signupEmailSentTitle')}>
      <p className="text-muted-foreground text-sm">{t('auth:signupEmailSentBody')}</p>
    </AuthCard>
  )
}
