import Link from 'next/link'

import { LastExport } from '@/components/app-admin/LastExport'
import { PeopleBulkActions } from '@/components/app-admin/PeopleBulkActions'
import { PeopleExport } from '@/components/app-admin/PeopleExport'
import { listPage } from '@/components/app-admin/pages/listPage'
import { PersonPhoto } from '@/components/app/PersonPhoto'
import { Badge } from '@/components/base/badge'
import { Button } from '@/components/base/button'

import { phoneRequirement } from '@/config/phone'
import { mayDeletePeople, mayExportPeople, mayInvite, mayManagePeople, maySendOneOffNotices } from '@/lib/access'
import { personLabel } from '@/lib/names'
import { TASK, chosenIn } from '@/lib/peopleExport'
import { audienceFrom, audienceQuery, peopleFilters } from '@/lib/peopleFilters'
import { photoUrls } from '@/lib/photoUrl'
import { runFiles } from '@/lib/runFiles'

import type { Api, ApiType } from '@test-project/api'

import { people } from './resource'

/** What the export button offers and what they exported last; nothing of it while exporting is switched off, when the
 *  task says it can't be started. */
async function exporting(api: Api, me: ApiType<'User'>) {
  if (!mayExportPeople(me)) return {}
  const [columns, task, runs, file] = await Promise.all([
    api.peopleColumns(),
    api.task(TASK),
    api.taskRuns({ task: TASK, person: me.id, page_size: 1 }),
    runFiles(),
  ])
  const run = runs.data?.results?.[0]
  return {
    groups: columns.data?.groups,
    keep: task.data?.keep_files_for,
    last: run && { run, file: file(run.id) },
  }
}

/** Everybody's account, for whoever reads them all - staff, and holders of `users:manage:user`. */
export default listPage(people, {
  load: async ({ api, me }) => ({
    // The dialog says whether deleting erases or anonymizes, which only the backend knows.
    deletion:
      mayManagePeople(me) && mayDeletePeople(me) ? (await api.accountDeletion()).data?.deletion_mode : undefined,
    photoOf: await photoUrls(),
    exported: await exporting(api, me),
  }),
  actions: ({ me, t, specs, asked, more: { exported } }) => {
    const found = audienceQuery(audienceFrom(specs, asked)).toString()
    const { groups, keep, last } = exported
    return (
      <>
        {groups && keep && (
          <PeopleExport
            key={found}
            groups={groups}
            filters={found}
            keep={keep}
            last={last ? chosenIn(last.run.input, groups) : null}
          />
        )}
        {maySendOneOffNotices(me) && (
          <Button variant="outline" render={<Link href={`/announcements/new?${found}`} />}>
            {t('auth:announceToThese')}
          </Button>
        )}
        {mayInvite(me) && <Button render={<Link href="/invitations/new" />}>{t('auth:invitationNew')}</Button>}
      </>
    )
  },
  above: ({ t, more: { exported } }) => exported.last && <LastExport {...exported.last} t={t} />,
  filters: (_by, { api, t }) => peopleFilters(api, t),
  sort: ['username', 'email', 'created_at', 'last_login'],
  fields: (show, { t, more: { photoOf } }) => {
    const name = show.own(people.named, t('auth:adminColumnName'))
    return [
      {
        ...name,
        name: 'username',
        cell: (person) => (
          <span className="flex items-center gap-2">
            <PersonPhoto name={personLabel(person)} photo={photoOf(person.photo)} size="sm" />
            {name.cell(person)}
          </span>
        ),
      },
      show.text('email', t('auth:adminColumnEmail')),
      phoneRequirement() !== 'none' && show.text('phone', t('auth:peoplePhone')),
      {
        label: t('auth:adminColumnStatus'),
        cell: (person) => (
          <div className="flex flex-wrap gap-1">
            {person.is_superuser && <Badge>{t('auth:peopleSuperuser')}</Badge>}
            {person.is_staff && <Badge variant="secondary">{t('auth:peopleStaff')}</Badge>}
            {!person.is_active && <Badge variant="outline">{t('auth:peopleInactive')}</Badge>}
            {person.email_refused_at && <Badge variant="destructive">{t('auth:peopleEmailRefusedBadge')}</Badge>}
            {person.labellings.map((each) => (
              <Badge key={each.label} variant="outline">
                {each.name}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        ...show.day('last_login', t('auth:adminColumnLastLogin'), t('auth:peopleNeverSignedIn')),
        className: 'text-muted-foreground',
      },
    ]
  },
  bulk: { may: mayManagePeople, acts: ({ more }) => <PeopleBulkActions deletion={more.deletion} /> },
})
