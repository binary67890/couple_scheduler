import { useEffect, useState } from 'react'
import { useAuth } from '../features/auth/context'
import { supabase } from '../lib/supabase'
import { getCompletionSummary } from '../features/events/completion'
import { sortEventsByStart } from '../features/events/eventQueries'
import type { SpaceMember } from '../features/spaces/types'
import type { EventConfirmation, ScheduleEvent } from '../features/events/types'

interface Snapshot {
  viewer: string
  spaceId: string
  members: SpaceMember[]
  events: ScheduleEvent[]
  archive: ScheduleEvent[]
  confirmations: EventConfirmation[]
}

function prepare(snapshot: Snapshot) {
  const { viewer, members, events, confirmations } = snapshot
  const memberNames = new Map(members.map(m => [m.userId, m.userId === viewer ? '나' : '상대방']))
  const prepareItems = (rows: ScheduleEvent[]) => sortEventsByStart(rows).map(event => ({
    event, completion: getCompletionSummary(event, members, confirmations),
  }))
  const archive = prepareItems(snapshot.archive ?? [])
  return {
    viewer, memberNames, items: prepareItems(events),
    pending: archive.filter(item => item.event.status === 'cancellation_requested'),
    cancelled: archive.filter(item => item.event.status === 'cancelled'),
    trash: archive.filter(item => item.event.status === 'trashed'),
  }
}

export function useCalendarData({ refreshOnFocus = true } = {}) {
  const { session, space } = useAuth()
  const viewer = session?.user.id
  const spaceId = space?.id
  const [data, setData] = useState<ReturnType<typeof prepare> | null>()
  const [revision, setRevision] = useState(0)

  function refresh() {
    setData(undefined)
    setRevision(n => n + 1)
  }

  useEffect(() => {
    const controller = new AbortController()
    let latest = 0
    async function load() {
      const request = ++latest
      const { data, error } = await supabase.rpc('calendar_data')
        .abortSignal(controller.signal).overrideTypes<Snapshot, { merge: false }>()
      if (controller.signal.aborted || request !== latest) return
      if (error || !data || !('viewer' in data) || data.viewer !== viewer || data.spaceId !== spaceId) {
        setData(null)
        return
      }
      setData(prepare(data))
    }
    void load()
    if (refreshOnFocus) window.addEventListener('focus', load)
    return () => {
      controller.abort()
      window.removeEventListener('focus', load)
    }
  }, [viewer, spaceId, refreshOnFocus, revision])

  // 빈 목록도 정상 응답이다. 휴지통과 기록은 각 목록의 길이를 따로 확인한다.
  if (data === undefined) return { data, refresh, status: 'loading' } as const
  if (data === null) return { data, refresh, status: 'error' } as const
  const status = data.items.length === 0 ? 'empty' : 'success'
  return { data, refresh, status } as const
}
