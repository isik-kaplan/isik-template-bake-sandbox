import { headers } from 'next/headers'

import { SessionsList } from '@/components/app-auth/SessionsList'
import { SupportSessionsList } from '@/components/app-auth/SupportSessionsList'

import { siblingOrigin } from '@/lib/hosts'
import { fetchOrigin } from '@/lib/requestOrigin'
import { serverApi } from '@/lib/serverApi'
import { visitorFetch } from '@/lib/visitor'

import { AuthApi } from '@test-project/auth-api'

export default async function ProfileSessionsPage() {
  // Gating already happened one level up, in profile/layout.tsx.
  const requestHeaders = await headers()
  const authOrigin = siblingOrigin(fetchOrigin(requestHeaders), 'auth')
  const authApi = new AuthApi(authOrigin, {
    cookieHeader: requestHeaders.get('cookie') ?? undefined,
    baseFetch: visitorFetch(requestHeaders),
  })
  const [{ data }, { data: support }] = await Promise.all([authApi.sessions(), (await serverApi()).supportSessions()])
  const supportSessions = support ?? []
  // The sessions support is signed in as them in, marked in the list with who.
  const supportBy = Object.fromEntries(
    supportSessions.flatMap((session) =>
      session.session === null ? [] : [[session.session, session.impersonator_label]]
    )
  )

  return (
    <>
      <SessionsList initialSessions={data?.data ?? []} supportBy={supportBy} />
      {supportSessions.length > 0 && <SupportSessionsList sessions={supportSessions} />}
    </>
  )
}
