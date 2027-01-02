import { Button, ErrorText, Heading, Screen, Text, TextField } from '@/components'

import { useTranslation } from '@/lib/i18n'
import { passwordsSignIn } from '@/lib/socialProviders'
import { useResetPassword } from '@/lib/useResetPassword'

import { Link, Redirect, useLocalSearchParams } from 'expo-router'

// The emailed reset link, at the website's own path: the app opens it in place of the website when installed.
export default function PasswordReset() {
  return passwordsSignIn() ? <ResetPasswordForm /> : <Redirect href="/login" />
}

function ResetPasswordForm() {
  const { t } = useTranslation()
  const { key } = useLocalSearchParams<{ key: string }>()
  const { password, setPassword, passwordAgain, setPasswordAgain, error, submitting, submit } = useResetPassword(key)

  return (
    <Screen testID="password-reset-form">
      <Heading testID="password-reset-heading">{t('resetPasswordHeading')}</Heading>
      <TextField
        testID="password-input"
        placeholder={t('resetPasswordPlaceholder')}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextField
        testID="password-again-input"
        placeholder={t('resetPasswordAgainPlaceholder')}
        secureTextEntry
        value={passwordAgain}
        onChangeText={setPasswordAgain}
      />
      {error && <ErrorText testID="password-reset-error">{error}</ErrorText>}
      <Button
        testID="password-reset-submit"
        labelTestID="password-reset-submit-label"
        disabled={submitting}
        onPress={submit}
        label={submitting ? t('resetPasswordSubmitting') : t('resetPasswordSubmit')}
      />
      <Link href="/login" testID="login-link">
        <Text>{t('backToLoginLink')}</Text>
      </Link>
    </Screen>
  )
}
