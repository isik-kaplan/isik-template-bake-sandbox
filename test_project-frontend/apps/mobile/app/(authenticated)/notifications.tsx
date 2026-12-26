import { useEffect, useState } from 'react'

import { Button, Heading, ListRow, Screen, Text, WaitingNote } from '@/components'

import { getApi } from '@/lib/api'
import { useTranslation } from '@/lib/i18n'
import { hadNoAnswer } from '@/lib/offline'
import { useOnDevice } from '@/lib/useOnDevice'

import type { components } from '@test-project/api'

import { useIsMounted } from '@isikk/core/hooks'
import { Pressable } from 'react-native'

type Item = components['schemas']['InboxItem']

// The screen draws every row it has at once, and a copy may hold years of them.
const NEWEST = { index: ['created_at'], reverse: true, limit: 100 }
const readNow = () => ({ read_at: new Date().toISOString() })

export default function Notifications() {
  const { t } = useTranslation()
  const [items, setItems] = useState<Item[]>([])
  const [loaded, setLoaded] = useState(false)
  const isMounted = useIsMounted()
  const { leads, lead, data, waiting, change } = useOnDevice('inbox', (copy) => copy.query('inbox', NEWEST))

  useEffect(() => {
    getApi()
      .notifications()
      .then(({ data, response }) => {
        if (!isMounted()) return
        if (hadNoAnswer(response)) lead(true)
        setItems(data?.results ?? [])
        setLoaded(true)
      })
  }, [isMounted, lead])

  async function read(id: string) {
    if (leads) {
      await change(id, readNow())
      return
    }
    const { data: marked, response } = await getApi().markNotificationRead(id)
    if (marked) setItems((current) => current.map((item) => (item.id === id ? marked : item)))
    else if (hadNoAnswer(response)) await change(id, readNow())
  }

  async function readAll() {
    if (leads || hadNoAnswer((await getApi().markAllNotificationsRead()).response)) {
      for (const { id } of unread) await change(id, readNow())
      return
    }
    const { data: relisted } = await getApi().notifications()
    if (relisted) setItems(relisted.results)
  }
  // Undefined while the first answer, or the first read of the copy, is awaited.
  const answered = loaded ? items : undefined
  const shown = leads ? data : answered
  const unread = (shown ?? []).filter((item) => !item.read_at)

  return (
    <Screen testID="notifications" back>
      <Heading testID="notifications-heading">{t('notificationsHeading')}</Heading>
      {shown?.length === 0 && (
        <Text testID="notifications-empty" muted>
          {t('notificationsEmpty')}
        </Text>
      )}
      {shown?.map((item) => (
        <ListRow key={item.id} testID={`notification-${item.id}`}>
          <Pressable testID={`notification-read-${item.id}`} disabled={!!item.read_at} onPress={() => read(item.id)}>
            <Text testID={`notification-message-${item.id}`}>{item.message ?? item.kind}</Text>
          </Pressable>
          {!item.read_at && (
            <Text testID={`notification-unread-${item.id}`} muted>
              {t('notificationsUnread')}
            </Text>
          )}
          <WaitingNote
            testID={`notification-waiting-${item.id}`}
            entries={waiting.filter(({ id }) => id === item.id)}
          />
        </ListRow>
      ))}
      {unread.length > 0 && (
        <Button
          testID="notifications-read-all"
          labelTestID="notifications-read-all-label"
          onPress={readAll}
          label={t('notificationsMarkAllRead')}
        />
      )}
    </Screen>
  )
}
