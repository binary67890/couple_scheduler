import Loading from './Loading'
import ErrorState from './ErrorState'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useEventMutation } from '../hooks/useEventMutation'
import type { EventCardProps } from './EventCard'

interface Props extends Pick<EventCardProps, 'event' | 'completion'> {
  viewer: string
  search: string
  refresh: () => void
}

export default function EventActions({ event, completion, viewer, search, refresh }: Props) {
  const { busy, error, submit } = useEventMutation()
  const [reason, setReason] = useState('')
  const navigate = useNavigate()
  const mine = completion.members.find(member => member.userId === viewer)

  async function run(change: Parameters<typeof submit>[0]) {
    const id = await submit(change)
    if (!id) return
    if (change.kind === 'copy') navigate('/events/' + id)
    refresh()
  }

  return (
    <div className="event-actions" aria-busy={busy}>
      {/* 활성 일정에서는 내 확인만 바꾼다. 공동 완료 여부로 이동과 취소 요청을 구분한다. */}
      {event.status === 'active' && mine && <>
        <div className="home-actions">
          <button className="button-primary" disabled={busy}
            onClick={() => run({ kind: 'confirm', event, confirmed: !mine.confirmed })}>
            {mine.confirmed ? '내 완료 확인 취소' : '나는 함께 마쳤어요'}
          </button>
          {!busy && <Link to={'edit' + search}>일정 수정하기</Link>}
        </div>
        {completion.status === 'complete' ?
          <button className="text-field" type="button" disabled={busy} onClick={() => {
            if (window.confirm('휴지통으로 이동하며 데이터는 보관됩니다. 이동할까요?')) {
              void run({ kind: 'trash', event })
            }
          }}>휴지통으로 이동</button> :
          <>
            <p>휴지통으로 이동하려면 두 사람의 확인이 필요해요.</p>
            <details>
              <summary>약속 취소 요청</summary>
              <form className="account-form" onSubmit={e => {
                e.preventDefault()
                void run({ kind: 'request', event, reason })
              }}>
                <p>상대방이 동의하면 취소돼요. 요청 중에는 수정과 완료 확인을 변경할 수 없어요.</p>
                <label>취소 이유 (선택)
                  <textarea className="text-field" disabled={busy} value={reason} onChange={e => setReason(e.target.value)} />
                </label>
                <button disabled={busy} className="button-primary">취소 요청 보내기</button>
              </form>
            </details>
          </>}
      </>}
      {/* 요청자는 철회하고 상대방은 동의하거나 거절한다. */}
      {event.status === 'cancellation_requested' && event.request && <>
        <p>취소 요청 중에는 일정 수정과 완료 확인을 잠시 쉬어요.</p>
        <div className="home-actions">
          {event.request.requestedBy === viewer ?
            <button disabled={busy} className="button-primary" onClick={() => run({ kind: 'withdraw', event })}>요청 철회</button> :
            <>
              <button disabled={busy} className="button-primary" onClick={() => run({ kind: 'approve', event })}>취소에 동의</button>
              <button disabled={busy} className="text-field" onClick={() => run({ kind: 'reject', event })}>취소 거절</button>
            </>}
        </div>
      </>}
      {/* 취소 기록은 새 일정으로 복사하고 휴지통 일정은 기존 확인을 유지해 복원한다. */}
      {event.status === 'cancelled' && <>
        <p>기존 취소 기록은 남고 새 일정은 완료 확인 없이 시작해요.</p>
        <button disabled={busy} className="button-primary" onClick={() => run({ kind: 'copy', event })}>새 일정으로 복사</button>
      </>}
      {event.status === 'trashed' &&
        <button disabled={busy} className="button-primary" onClick={() => run({ kind: 'restore', event })}>복원하기</button>}
      {busy && <Loading message="저장 중…" />}
      {error && <ErrorState message={error} onRetry={refresh} retryLabel="최신 일정 다시 보기" />}
    </div>
  )
}
