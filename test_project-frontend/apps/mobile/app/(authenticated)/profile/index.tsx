import { Button, Heading, ListRow, Screen, Text, TextButton } from '@/components'

import { billingIsOn } from '@/lib/billing'
import { useTranslation } from '@/lib/i18n'
import { useDeviceCopy } from '@/lib/offline'
import { personalAccessTokensAreOn } from '@/lib/personalAccessTokens'
import { useTotpSupported } from '@/lib/secondFactor'
import { useServerSwitches } from '@/lib/serverSwitches'
import { passwordsSignIn, socialLoginIsOn } from '@/lib/socialProviders'
import { useDataExportOffered } from '@/lib/useDataExport'
import { APPEARANCES, spacing, useAppearance } from '@/theme'

import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'

const LINKS = [
  { testID: 'profile-details-link', labelKey: 'profileDetailsLinkLabel', href: '/profile/details' as const },
  { testID: 'profile-emails-link', labelKey: 'profileEmailsLinkLabel', href: '/profile/emails' as const },
  { testID: 'profile-phone-link', labelKey: 'profilePhoneLinkLabel', href: '/profile/phone' as const },
  { testID: 'profile-password-link', labelKey: 'profilePasswordLinkLabel', href: '/profile/password' as const },
  {
    testID: 'profile-connections-link',
    labelKey: 'profileConnectionsLinkLabel',
    href: '/profile/connections' as const,
  },
  { testID: 'profile-two-factor-link', labelKey: 'profileTwoFactorLinkLabel', href: '/profile/two-factor' as const },
  { testID: 'profile-sessions-link', labelKey: 'profileSessionsLinkLabel', href: '/profile/sessions' as const },
  {
    testID: 'profile-notification-settings-link',
    labelKey: 'profileNotificationSettingsLinkLabel',
    href: '/profile/notification-settings' as const,
  },
  { testID: 'profile-settings-link', labelKey: 'profileSettingsLinkLabel', href: '/profile/settings' as const },
  { testID: 'profile-tokens-link', labelKey: 'profileTokensLinkLabel', href: '/profile/tokens' as const },
  {
    testID: 'profile-applications-link',
    labelKey: 'profileAuthorizedApplicationsLinkLabel',
    href: '/profile/applications' as const,
  },
  {
    testID: 'profile-registered-link',
    labelKey: 'profileRegisteredApplicationsLinkLabel',
    href: '/profile/registered' as const,
  },
  { testID: 'profile-device-link', labelKey: 'profileDeviceLinkLabel', href: '/profile/device' as const },
  { testID: 'profile-whats-new-link', labelKey: 'whatsNewTitle', href: '/profile/whats-new' as const },
  { testID: 'profile-data-export-link', labelKey: 'profileDataExportLinkLabel', href: '/profile/data-export' as const },
  { testID: 'profile-delete-link', labelKey: 'profileDeleteLinkLabel', href: '/profile/delete' as const },
] as const

// Shown while the server lets applications in.
const OF_APPLICATIONS: string[] = ['/profile/applications', '/profile/registered', '/profile/device']

const APPEARANCE_LABELS = {
  system: 'appearanceSystem',
  light: 'appearanceLight',
  dark: 'appearanceDark',
} as const

export default function Profile() {
  const { t } = useTranslation()
  const { appearance, choose } = useAppearance()
  const totp = useTotpSupported()
  const copy = useDeviceCopy()
  const { selfDeletion, applicationsOn } = useServerSwitches()
  const dataExportOffered = useDataExportOffered()

  return (
    <Screen testID="profile-menu" back>
      <Heading testID="profile-heading">{t('profileMenuHeading')}</Heading>
      {LINKS.filter(
        (link) =>
          (link.href !== '/profile/password' || passwordsSignIn()) &&
          (link.href !== '/profile/connections' || socialLoginIsOn()) &&
          (link.href !== '/profile/two-factor' || totp) &&
          (link.href !== '/profile/delete' || selfDeletion) &&
          (link.href !== '/profile/data-export' || dataExportOffered) &&
          (link.href !== '/profile/tokens' || personalAccessTokensAreOn()) &&
          (applicationsOn || !OF_APPLICATIONS.includes(link.href))
      ).map((link) => (
        <Button key={link.href} testID={link.testID} label={t(link.labelKey)} onPress={() => router.push(link.href)} />
      ))}
      {billingIsOn() && (
        <Button
          testID="profile-membership-link"
          label={t('profileMembershipLinkLabel')}
          onPress={() => router.push('/profile/membership')}
        />
      )}
      {copy !== null && (
        <Button
          testID="profile-offline-link"
          label={t('profileOfflineLinkLabel')}
          onPress={() => router.push('/profile/offline')}
        />
      )}
      <ListRow testID="appearance-row">
        <Text>{t('appearanceLabel')}</Text>
        <View testID="appearance-choices" style={styles.choices}>
          {APPEARANCES.map((each) => (
            <TextButton
              key={each}
              testID={`appearance-${each}`}
              label={t(APPEARANCE_LABELS[each])}
              selected={appearance === each}
              onPress={() => choose(each)}
            />
          ))}
        </View>
      </ListRow>
    </Screen>
  )
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', gap: spacing.md },
})
