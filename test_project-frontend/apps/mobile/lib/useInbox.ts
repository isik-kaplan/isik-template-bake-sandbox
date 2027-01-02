import { useEffect, useState } from 'react'

import { deviceTimeZone } from '@/lib/age'
import { getApi } from '@/lib/api'
import { ANY_DAY, type Days, daysAsked, onThese } from '@/lib/days'
import type { Topic } from '@/lib/inboxTopics'
import { hadNoAnswer } from '@/lib/offline'
import { useOnDevice } from '@/lib/useOnDevice'

import type { ApiType } from '@test-project/api'

type Item = ApiType<'InboxItem'>

// The screen draws every row it has at once, and a copy may hold years of them.
const PAGE = 100
const newest = (pages: number) => ({ index: ['created_at'], reverse: true, limit: PAGE * pages })
const readNow = () => ({ read_at: new Date().toISOString() })

const FIRST = { page: 1, types: [] as Topic[], days: ANY_DAY, again: false }
// The page it reaches to, and whether the server has older ones.
const NOTHING = { items: [] as Item[], page: 0, older: false, found: undefined as number | undefined }

/** This person's notifications, newest first, a page at a time, of the topics and days chosen or of all of them, and
 *  marking them read. */
export function useInbox() {
  const [listed, setListed] = useState(NOTHING)
  const [loaded, setLoaded] = useState(false)
  const [counts, setCounts] = useState<Record<string, number>>()
  const [asked, setAsked] = useState(FIRST)
  const { types, days } = asked
  const narrowed = types.length > 0 || (days.from || days.until) !== ''
  const [copyPages, setCopyPages] = useState(1)
  const { leads, lead, data, waiting, change } = useOnDevice(
    'inbox',
    (copy) => copy.query('inbox', newest(copyPages)),
    [copyPages]
  )

  useEffect(() => {
    let stale = false
    getApi()
      .notificationCounts(daysAsked(days))
      .then(({ data }) => {
        if (!stale) setCounts(data?.counts)
      })
    return () => {
      stale = true
    }
  }, [days])

  useEffect(() => {
    // Of the screen gone, or of what was asked before something else was chosen.
    let stale = false
    const { page, types, days, again } = asked
    getApi()
      .notifications({ page, topic: types, ...daysAsked(days) })
      .then(({ data, response }) => {
        if (stale) return
        if (hadNoAnswer(response)) lead(true)
        // Only the first page of something else asked for clears what is shown when it can't be read.
        if (data || (page === 1 && !again)) {
          setListed((had) => {
            const kept = page === 1 ? [] : had.items
            // One that arrived since moved the rest down, so a page may begin with what the last one ended with.
            const found = (data?.results ?? []).filter(({ id }) => !kept.some((item) => item.id === id))
            return { items: [...kept, ...found], page, older: !!data && page < data.total_pages, found: data?.count }
          })
        }
        setLoaded(true)
      })
    return () => {
      stale = true
    }
  }, [asked, lead])

  const marked = (read: Item) =>
    setListed((had) => ({ ...had, items: had.items.map((item) => (item.id === read.id ? read : item)) }))

  async function read(id: string) {
    if (leads) {
      await change(id, readNow())
      return
    }
    const { data, response } = await getApi().markNotificationRead(id)
    if (data) marked(data)
    else if (hadNoAnswer(response)) await change(id, readNow())
  }

  async function readAll() {
    if (leads || hadNoAnswer((await getApi().markAllNotificationsRead()).response)) {
      for (const { id } of unread) await change(id, readNow())
      return
    }
    setAsked({ ...asked, page: 1, again: true })
  }

  // Undefined while the first answer, or the first read of the copy, is awaited.
  const answered = loaded ? listed.items : undefined
  // The copy holds all of them.
  const copied = data?.filter(
    ({ topic, created_at }) => (types.length === 0 || types.includes(topic)) && onThese(days, created_at)
  )
  const shown = leads ? copied : answered
  const older = leads ? data?.length === PAGE * copyPages : listed.older
  const found = leads ? copied?.length : listed.found
  const unread = (shown ?? []).filter((item) => !item.read_at)

  return {
    shown,
    unread,
    waiting,
    read,
    readAll,
    older,
    showOlder: () => {
      setCopyPages(copyPages + 1)
      setAsked({ ...asked, page: listed.page + 1 })
    },
    /** How many there are of each topic on the days chosen, once known. */
    counts,
    narrowed,
    found,
    days,
    types,
    choose: (chosen: { days?: Days; types?: Topic[] }) => setAsked({ ...FIRST, days, types, ...chosen }),
    showAll: () => setAsked(FIRST),
    daysWithSome: async (month: string) => (await getApi().notificationDays(month, deviceTimeZone())).data?.days ?? [],
  }
}
