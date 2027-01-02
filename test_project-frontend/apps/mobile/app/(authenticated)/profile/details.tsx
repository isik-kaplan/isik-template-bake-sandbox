import {
  Button,
  ErrorText,
  Heading,
  ListRow,
  NameFields,
  ProfilePhoto,
  Screen,
  Text,
  TextButton,
  WaitingNote,
} from '@/components'

import { SUPPORTED_LANGUAGES, offeredLanguages, useTranslation } from '@/lib/i18n'
import { editableNames, offeredNames } from '@/lib/names'
import { namesOf, useProfileDetails } from '@/lib/useProfileDetails'

import { Link } from 'expo-router'
import { StyleSheet, View } from 'react-native'

/** The account's details: the names, and a handle not yet chosen, are changed here, and the language it speaks. */
export default function ProfileDetails() {
  const { t } = useTranslation()
  const details = useProfileDetails()
  const { me, etag, person, names, setNames, error, saving, saveNames, chooseLanguage } = details
  const { leads, waiting } = details

  const unset = t('profileDetailsUnset')
  const asksFullName = offeredNames().includes('first_name')
  const editable = person ? editableNames(person) : []

  return (
    <Screen testID="profile-details" back>
      <Heading testID="profile-details-heading">{t('profileDetailsHeading')}</Heading>
      {person && names ? (
        <>
          <NameFields
            shown={editable}
            values={names}
            onChange={(name, value) => setNames({ ...names, [name]: value })}
          />
          {error && <ErrorText testID="profile-details-error">{error}</ErrorText>}
          <Button
            testID="profile-details-save"
            labelTestID="profile-details-save-label"
            disabled={saving}
            onPress={() => saveNames(person, names)}
            label={saving ? t('profileDetailsSaving') : t('profileDetailsSave')}
          />
          <TextButton
            testID="profile-details-cancel"
            label={t('profileDetailsCancel')}
            onPress={() => setNames(undefined)}
          />
        </>
      ) : (
        <>
          {!leads && me?.photos_on && etag ? <ProfilePhoto me={me} etag={etag} onSaved={details.photoSaved} /> : null}
          {person?.username ? (
            <ListRow testID="profile-details-username-row">
              <Text>{t('profileDetailsUsernameLabel')}</Text>
              <Text testID="profile-details-username">{person.username}</Text>
            </ListRow>
          ) : null}
          <ListRow testID="profile-details-email-row">
            <Text>{t('profileDetailsEmailLabel')}</Text>
            <Text testID="profile-details-email">{person?.email}</Text>
          </ListRow>
          {person && asksFullName && (
            <>
              <ListRow testID="profile-details-first-name-row">
                <Text>{t('profileDetailsFirstNameLabel')}</Text>
                <Text testID="profile-details-first-name">{person.first_name || unset}</Text>
              </ListRow>
              <ListRow testID="profile-details-last-name-row">
                <Text>{t('profileDetailsLastNameLabel')}</Text>
                <Text testID="profile-details-last-name">{person.last_name || unset}</Text>
              </ListRow>
            </>
          )}
          <WaitingNote testID="profile-details-waiting" entries={waiting} />
          {person && (leads || etag) && editable.length > 0 && (
            <TextButton
              testID="profile-details-edit"
              label={t('profileDetailsEdit')}
              onPress={() => setNames(namesOf(person))}
            />
          )}
          {/* Nothing to choose between with one language. */}
          {!leads && me && offeredLanguages().length > 1 && (
            <ListRow testID="profile-details-language-row">
              <Text>{t('profileDetailsLanguageLabel')}</Text>
              <View testID="profile-details-languages" style={styles.choices}>
                {offeredLanguages().map((language) => (
                  <TextButton
                    key={language}
                    testID={`language-${language}`}
                    label={language.toUpperCase()}
                    selected={(me.language || SUPPORTED_LANGUAGES[0]) === language}
                    disabled={saving}
                    onPress={() => chooseLanguage(language)}
                  />
                ))}
              </View>
            </ListRow>
          )}
          {error && <ErrorText testID="profile-details-error">{error}</ErrorText>}
          <Link href="/profile/history" testID="profile-history-link">
            <Text>{t('profileHistoryLinkLabel')}</Text>
          </Link>
        </>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
