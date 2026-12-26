'use client'

import { useMemo } from 'react'
import type React from 'react'

import { ConflictNotice } from '@/components/app/ConflictNotice'
import { SaveActions, useEditMode } from '@/components/app/EditMode'
import { useOffline } from '@/components/app/OfflineProvider'
import { FieldError } from '@/components/base/field-error'

import { useClientTranslation } from '@/i18n/client'
import { useSession } from '@/lib/SessionContext'
import { createApi } from '@/lib/apiClients'
import { apiOrigin } from '@/lib/apiOrigin'
import { editableNames } from '@/lib/names'
import { sendLater } from '@/lib/offline'
import { throwAMistake, useVersionedFormState } from '@/lib/submit'

import type { ApiType } from '@test-project/api'

import { NameFields, changedNames, nameSchema, shownNames } from './NameFields'
import { toast } from 'sonner'
import { z } from 'zod'

// The read's ETag; null for the session's fallback copy, so a save is refused (428).
export type ProfileUser = Pick<ApiType<'User'>, 'email' | 'first_name' | 'last_name'> & {
  username?: string | null
  etag: string | null
}

export function ProfileNameForm({ user, onSaved }: { user: ProfileUser; onSaved: (user: ProfileUser) => void }) {
  const { t } = useClientTranslation(['auth'])
  const { stop } = useEditMode()
  const { copy } = useOffline()
  const session = useSession()
  const shown = editableNames(user)
  const schema = useMemo(() => z.object(nameSchema(t)), [t])
  const { formState, formErrors, handleFormStateEvent, isSubmitting, submit, conflict, takeTheirs, keepMine } =
    useVersionedFormState(
      schema,
      // Optional in the document because a write may leave them out; a read always carries both.
      { first_name: user.first_name ?? '', last_name: user.last_name ?? '', username: user.username ?? '' },
      // So another tab's save is not overwritten.
      { etag: user.etag }
    )
  /** No answer at all: the names wait on the device, where it holds a copy. */
  async function saveLater() {
    const changes = changedNames(schema.parse(formState), user, shown)
    if (session && (await sendLater(copy, (held) => held.update('profile', session.user.id, changes)))) {
      toast.info(t('auth:offlineWaits'))
      onSaved({ ...user, ...changes })
      stop()
      return
    }
    toast.error(t('auth:profileDetailsSaveError'))
  }
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      await submit((names, headers) => createApi(apiOrigin()).updateMe(shownNames(names, shown), headers), {
        failure: t('auth:profileDetailsSaveError'),
        // The save's ETag goes with it.
        onSuccess: ({ data }, { etag }) => {
          onSaved({ ...data, etag })
          stop()
        },
      })
    } catch (error) {
      throwAMistake(error)
      await saveLater()
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="flex flex-col gap-4">
      <NameFields shown={shown} values={formState} errors={formErrors} onChange={handleFormStateEvent} />
      <FieldError>{formErrors?.non_field_errors?.[0]}</FieldError>
      <ConflictNotice conflict={conflict} takeTheirs={takeTheirs} keepMine={keepMine} disabled={isSubmitting} />
      <SaveActions isSubmitting={isSubmitting} />
    </form>
  )
}
