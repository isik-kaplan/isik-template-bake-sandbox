import { useEffect, useState } from 'react'

import { getApi } from '@/lib/api'
import { getAuthApi } from '@/lib/session'

import type { ApiType } from '@test-project/api'

import { useIsMounted } from '@isikk/core/hooks'

type Session = { id: number; ip: string; is_current: boolean; user_agent: string; created_at: number }

/** Where this person is signed in, signing out of some of it, and every time support signed in as them. */
export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [support, setSupport] = useState<ApiType<'SupportSession'>[]>([])
  const [pending, setPending] = useState<number[] | null>(null)
  const isMounted = useIsMounted()

  useEffect(() => {
    getAuthApi()
      .sessions()
      .then(({ data }) => {
        if (isMounted()) setSessions(data?.data ?? [])
      })
    getApi()
      .supportSessions()
      .then(({ data }) => {
        if (isMounted()) setSupport(data ?? [])
      })
  }, [isMounted])

  const others = sessions.filter((session) => !session.is_current)

  async function revoke(ids: number[]) {
    setPending(ids)
    const { data } = await getAuthApi().endSessions(ids)
    setPending(null)
    if (data) setSessions(data.data)
  }

  return {
    sessions,
    others,
    pending,
    revoke,
    support,
  }
}
