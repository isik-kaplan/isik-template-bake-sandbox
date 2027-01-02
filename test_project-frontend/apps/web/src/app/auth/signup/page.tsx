import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { AuthCard, AuthCardFooterLink } from '@/components/app-auth/AuthCard'
import { SignupForm } from '@/components/app-auth/SignupForm'
import { SocialLoginSection } from '@/components/app-auth/SocialLoginSection'
import { InvitedAsNotice } from '@/components/app-invitations/InvitedAsNotice'
import { LegalConsentNotice } from '@/components/app-legal/LegalConsentNotice'

import { sUseTranslation } from '@/i18n'
import { redirectIfAuthenticated } from '@/lib/getSession'
import { siblingOrigin } from '@/lib/hosts'
import { invitedAs } from '@/lib/invited'
import { legalDocuments } from '@/lib/legalDocumentList'
import { passwordsSignIn } from '@/lib/passwords'
import { requestOrigin } from '@/lib/requestOrigin'
import { minimumAge, passwordMinLength, signupOpen } from '@/lib/signupOpen'

import { PROVIDER_REDIRECT_PATH } from '@test-project/auth-api'

export default async function SignupPage() {
  await redirectIfAuthenticated()
  if (!(await signupOpen())) notFound()
  const { t } = await sUseTranslation(['auth'])
  const invited = await invitedAs()
  const origin = requestOrigin(await headers())
  const passwords = passwordsSignIn()

  return (
    <AuthCard
      title={t('auth:signupTitle')}
      footer={
        <p className="text-muted-foreground text-center text-sm">
          {t('auth:hasAccountLink')}
          <AuthCardFooterLink href="/auth/login">{t('auth:loginLink')}</AuthCardFooterLink>
        </p>
      }
    >
      {invited && <InvitedAsNotice invited={invited} />}
      <SocialLoginSection
        action={`${siblingOrigin(origin, 'auth')}${PROVIDER_REDIRECT_PATH}`}
        callbackUrl={`${origin}/auth/callback-complete?next=${encodeURIComponent('/')}`}
        dividerText={passwords ? t('auth:orDivider') : undefined}
      />
      {passwords && (
        <SignupForm minLength={await passwordMinLength()} minimumAge={await minimumAge()} fixedEmail={invited?.email} />
      )}
      {/* Below both provider buttons and form, covering every way an account starts. */}
      <LegalConsentNotice documents={await legalDocuments()} />
    </AuthCard>
  )
}
