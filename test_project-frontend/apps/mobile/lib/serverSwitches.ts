import { useEffect, useState } from 'react'

import { getApi } from '@/lib/api'

import { useIsMounted } from '@isikk/core/hooks'

/** What the server says is on for this person, from users/me: staff may switch these in the site settings. */
export type ServerSwitches = {
  selfDeletion: boolean
  applicationsOn: boolean
}

// Until users/me answers, nothing it gates is offered.
const UNKNOWN: ServerSwitches = { selfDeletion: false, applicationsOn: false }

export function useServerSwitches(): ServerSwitches {
  const [switches, setSwitches] = useState(UNKNOWN)
  const isMounted = useIsMounted()

  useEffect(() => {
    getApi()
      .me()
      .then(({ data }) => {
        if (data && isMounted()) {
          setSwitches({ selfDeletion: data.self_deletion, applicationsOn: data.applications_on })
        }
      })
      .catch(() => undefined)
  }, [isMounted])

  return switches
}
