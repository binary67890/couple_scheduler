import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { saveArguments } from '../features/events/eventForm'
import type { EventInput, ScheduleEvent } from '../features/events/types'

type Change =
  | { kind: 'save', input: EventInput, original?: ScheduleEvent }
  | { kind: 'confirm', event: ScheduleEvent, confirmed: boolean }
  | { kind: 'restore' | 'trash' | 'copy' | 'request' | 'approve' | 'reject' | 'withdraw', event: ScheduleEvent, reason?: string }

function send(change: Change) {
  if (change.kind === 'save') return supabase.rpc('save_event', saveArguments(change.input, change.original))
  const target = { p_id: change.event.id, expected: change.event.version }
  if (change.kind === 'confirm') return supabase.rpc('set_confirmation', { ...target, confirmed: change.confirmed })
  if (change.kind === 'restore') return supabase.rpc('restore_event', target)
  return supabase.rpc('event_action', {
    ...target, p_action: change.kind, p_request: change.event.request?.id ?? null,
    p_reason: change.reason?.trim() || null,
  })
}

export function useEventMutation() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  async function submit(change: Change) {
    if (pending.current) return
    if (!navigator.onLine) {
      setError('오프라인에서는 저장할 수 없어요. 연결 후 다시 시도해 주세요.')
      return
    }
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    try {
      const { data, error } = await send(change).abortSignal(controller.signal)
      if (controller.signal.aborted) return
      if (error?.code === 'P0001') {
        setError('일정이 변경되었거나 지금은 접근할 수 없어요. 최신 일정을 확인해 주세요.')
        return
      }
      if (error) throw error
      if (change.kind === 'confirm' || change.kind === 'restore') return change.event.id
      if (typeof data !== 'string' || !data) throw new Error()
      return data
    } catch {
      setError('저장 결과를 확인할 수 없어요. 연결과 일정 목록을 확인한 뒤 다시 시도해 주세요.')
    } finally {
      pending.current = null
      setBusy(false)
    }
  }

  return { busy, error, submit }
}
