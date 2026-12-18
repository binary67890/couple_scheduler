import { Link } from 'react-router'
import EventCard from '../components/EventCard'
import EmptyState from '../components/EmptyState'
import EventLoadState from '../components/EventLoadState'
import { useCalendarData } from '../features/events/useCalendarData'
import { useEventMutation } from '../features/events/useEventMutation'

export default function TrashPage() {
  const { data, refresh, loading } = useCalendarData()
  const { busy, error, submit } = useEventMutation()
  return (
    <>
      <h1>휴지통</h1>
      <p>두 사람 모두 복원할 수 있어요. 기존 완료 확인이 유지되며 자동으로 삭제되지 않아요.</p>
      {!data && <EventLoadState loading={loading} onRetry={refresh} />}
      {error && <p role="alert">{error}</p>}
      {data && (data.trash.length === 0 ? <EmptyState message="휴지통이 비어 있어요." /> :
        <ul className="event-list">
          {data.trash.map(({ event, completion }) => (
            <li key={event.id}>
              <EventCard event={event} completion={completion} memberNames={data.memberNames} detailSearch="?from=trash" />
              <button className="button-primary" disabled={busy} aria-label={event.title + ' 복원하기'}
                onClick={async () => {
                  if (await submit({ kind: 'restore', event })) refresh()
                }}>복원하기</button>
            </li>
          ))}
        </ul>
      )}
      <Link to="/events">우리 일정으로 이동</Link>
    </>
  )
}
