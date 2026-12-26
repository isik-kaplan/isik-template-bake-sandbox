'use client'

import { useState } from 'react'

import { EditAction, EditModeProvider, WhileEditing, WhileReading } from '@/components/app/EditMode'
import { SettingsPanel, SettingsPanelBody } from '@/components/app/SettingsPanel'

import { useClientTranslation } from '@/i18n/client'
import { editableNames, offeredNames } from '@/lib/names'

import { ProfileNameForm } from './ProfileNameForm'
import type { ProfileUser } from './ProfileNameForm'
import { ProfilePhoto } from './ProfilePhoto'

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex justify-between gap-4 px-5 py-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="truncate">{value}</dd>
    </div>
  )
}

type ProfileDetailsProps = {
  user: ProfileUser
  // Whether people may have a photo here, and where theirs is.
  photosOn?: boolean
  photo?: string
}

function ProfileDetailsContent({ user: initialUser, photosOn, photo }: ProfileDetailsProps) {
  const { t } = useClientTranslation(['auth'])
  // Held here, not refreshed: the save answers with the saved user.
  const [user, setUser] = useState(initialUser)
  const unset = t('auth:profileDetailsUnset')
  const asksFullName = offeredNames().includes('first_name')
  const editable = editableNames(user).length > 0

  return (
    <SettingsPanel
      title={t('auth:profileDetailsPanelTitle')}
      description={t('auth:profileDetailsPanelHint')}
      actions={editable && <EditAction />}
    >
      {photosOn && user.etag && <ProfilePhoto user={user} etag={user.etag} photo={photo} onSaved={setUser} />}
      <WhileReading>
        <dl className="divide-y divide-border text-sm">
          {user.username && <Row label={t('auth:profileDetailsUsernameLabel')} value={user.username} />}
          <Row label={t('auth:profileDetailsEmailLabel')} value={user.email} />
          {asksFullName && (
            <>
              <Row label={t('auth:profileDetailsFirstNameLabel')} value={user.first_name || unset} />
              <Row label={t('auth:profileDetailsLastNameLabel')} value={user.last_name || unset} />
            </>
          )}
        </dl>
      </WhileReading>
      <WhileEditing>
        <SettingsPanelBody>
          <ProfileNameForm user={user} onSaved={setUser} />
        </SettingsPanelBody>
      </WhileEditing>
    </SettingsPanel>
  )
}

/** The account's details; only the names, and a handle not yet chosen, are editable here. */
export function ProfileDetails(props: ProfileDetailsProps) {
  return (
    <EditModeProvider>
      <ProfileDetailsContent {...props} />
    </EditModeProvider>
  )
}
