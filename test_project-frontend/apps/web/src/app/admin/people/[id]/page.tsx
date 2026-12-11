import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { AdminPage } from '@/components/app-admin/AdminPage'
import { DeleteAccountButton } from '@/components/app-admin/DeleteAccountButton'
import { ImpersonateButton } from '@/components/app-admin/ImpersonateButton'
import { PersonFeatures } from '@/components/app-admin/PersonFeatures'
import { PersonSettings } from '@/components/app-admin/PersonSettings'
import { ResetSecondFactorButton } from '@/components/app-admin/ResetSecondFactorButton'
import { ManageUserForm } from '@/components/app-people/ManageUserForm'
import { DetailPanel, DetailRow } from '@/components/app/DetailPanel'

import { sUseTranslation } from '@/i18n'
import { mayDeletePerson, mayGrantFeatures, mayImpersonate, maySeeFeatures, maySeePeople, mfaIsOn } from '@/lib/access'
import { siblingOrigin } from '@/lib/hosts'
import { isLegalSlug, legalTitles } from '@/lib/legalDocuments'
import { personLabel } from '@/lib/names'
import { requestOrigin } from '@/lib/requestOrigin'
import { formatDay } from '@/lib/secondFactor'
import { serverApi } from '@/lib/serverApi'

import { etagOf } from '@test-project/api'

// Somebody in more groups than this shows the first of them; the picker finds the rest.
const GROUPS_SHOWN = 100

/** One account, and - for whoever manages accounts - what they may do. */
export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const api = await serverApi()
  const [{ data: me }, { data: person, response }, { data: permissions }, { data: factor }] = await Promise.all([
    api.me(),
    api.user(id),
    api.permissions(),
    mfaIsOn() ? api.secondFactorOf(id) : { data: undefined },
  ])
  if (!me || !person || !maySeePeople(me)) notFound()
  // Only the groups they are in, named; the picker searches for the others.
  const memberOf = person.groups?.length
    ? ((await api.groups({ id__in: person.groups, page_size: GROUPS_SHOWN })).data?.results ?? [])
    : []
  const { t, i18n } = await sUseTranslation(['auth', 'legal'])
  const titles = legalTitles(t)
  const etag = etagOf(response)
  const manages = me.permissions.includes('users:manage:user') && person.id !== me.id
  // What they may use and how their settings stand, for whoever reads the features.
  const features = maySeeFeatures(me)
  const [grants, declared, settings] = features
    ? await Promise.all([
        api.featureGrants({ holder: person.id }),
        api.declaredFeatures(),
        api.featureSettings(person.id),
      ])
    : []

  const back = { href: '/people', label: t('auth:peopleBack') }
  let required = t('auth:peopleSecondFactorOptional')
  if (factor?.required && factor.required_from) {
    required = t('auth:peopleSecondFactorRequiredFrom', { date: formatDay(factor.required_from, i18n.language) })
  } else if (factor?.required) {
    required = t('auth:peopleSecondFactorRequired')
  }
  const shown = { id: person.id, name: personLabel(person) }
  // Only with something to reset; the backend asks for a proof before it does.
  const resetSecondFactor = manages && factor?.has && <ResetSecondFactorButton person={shown} />
  // The dialog says whether it erases or anonymizes, which only the backend knows.
  const deletion = mayDeletePerson(me, person) ? (await api.accountDeletion()).data : undefined
  const deleteAccount = deletion && <DeleteAccountButton person={shown} mode={deletion.deletion_mode} />
  // Shown where the backend would let them start; whom they may not sign in as it refuses before asking for proof.
  const impersonate = mayImpersonate(me, person) && (
    <ImpersonateButton person={shown} appHref={siblingOrigin(requestOrigin(await headers()), null)} />
  )
  return (
    <AdminPage
      title={personLabel(person)}
      description={person.email}
      back={back}
      actions={
        <>
          {resetSecondFactor}
          {impersonate}
          {deleteAccount}
        </>
      }
    >
      <DetailPanel>
        <DetailRow label={t('auth:peopleTermsVersion')}>
          {person.acceptances.length === 0 ? (
            t('auth:peopleTermsNone')
          ) : (
            <ul>
              {person.acceptances.map((acceptance) => (
                <li key={`${acceptance.document}-${acceptance.label}`}>
                  {t('auth:peopleTermsAcceptance', {
                    document: isLegalSlug(acceptance.document) ? titles[acceptance.document] : acceptance.document,
                    label: acceptance.label,
                    language: acceptance.language,
                    when: acceptance.accepted_at,
                  })}
                </li>
              ))}
            </ul>
          )}
        </DetailRow>
        {factor && (
          <>
            <DetailRow label={t('auth:peopleSecondFactor')}>
              {factor.has ? t('auth:peopleSecondFactorSet') : t('auth:peopleSecondFactorUnset')}
            </DetailRow>
            <DetailRow label={t('auth:peopleSecondFactorRequirement')}>{required}</DetailRow>
          </>
        )}
      </DetailPanel>
      {features && (
        <>
          <PersonFeatures
            holder={person.id}
            grants={grants?.data?.results ?? []}
            declared={declared?.data ?? []}
            mayGrant={mayGrantFeatures(me)}
          />
          <PersonSettings holder={person.id} settings={settings?.data ?? []} mayForce={mayGrantFeatures(me)} />
        </>
      )}
      {/* The form keyed on the version, so a refresh after somebody else's save shows theirs, not its own. */}
      {manages ? (
        <ManageUserForm
          key={etag}
          user={person}
          etag={etag}
          permissions={permissions ?? []}
          groups={memberOf.map((group) => ({ value: group.id, label: group.name }))}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          {person.id === me.id ? t('auth:peopleYourself') : t('auth:peopleReadOnly')}
        </p>
      )}
    </AdminPage>
  )
}
