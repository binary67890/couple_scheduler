import { useEffect, useState } from 'react'
import { useAuth } from '../auth/context'
import { supabase } from '../../lib/supabase'
import { getCompletionSummary } from './completion'
import { sortEventsByStart } from './eventQueries'
import type { SpaceMember } from '../spaces/types'
import type { EventConfirmation, ScheduleEvent } from './types'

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

  return { data, refresh, loading: data === undefined, empty: data?.items.length === 0 }
}
