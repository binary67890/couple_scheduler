import EventLoadState from '../components/EventLoadState'
import { Link, useParams, useSearchParams } from 'react-router'
import { calendarSearch, readCalendarSearch } from '../features/calendar/calendarSearch'
import EmptyState from '../components/EmptyState'
import EventConfirmations from '../components/EventConfirmations'
import EventDateTime from '../components/EventDateTime'
import EventActions from '../components/EventActions'
import EventState from '../components/EventState'
import { useCalendarData } from '../features/events/useCalendarData'

export default function EventDetailPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const calendar = readCalendarSearch(params)
  const fromRecords = params.get('from') === 'records'
  const search = fromRecords ? '?from=records' : calendar ? calendarSearch(calendar) : ''
  const fromTrash = params.get('from') === 'trash'
  const { data: calendarData, refresh, loading } = useCalendarData()
  if (!calendarData) return <EventLoadState loading={loading} onRetry={refresh} />

  const data = [calendarData.items, calendarData.pending, calendarData.cancelled, calendarData.trash]
    .flat().find(item => item.event.id === id)

  return (
    <>
      <h1>일정 상세</h1>
      {data ? (
        <>
          <article>
            <h2>{data.event.title}</h2>
            <EventDateTime time={data.event.time} />
            <h3>메모</h3>
            <p className="event-memo">{data.event.memo?.trim() ? data.event.memo : '등록된 메모가 없어요.'}</p>
            <EventState event={data.event} memberNames={calendarData.memberNames} />
            {data.event.status !== 'cancelled' && <>
              <h3>두 사람의 확인</h3>
              <div aria-live="polite">
                <EventConfirmations completion={data.completion} memberNames={calendarData.memberNames} />
              </div>
            </>}
            <EventActions key={data.event.request?.id ?? data.event.id + data.event.status} event={data.event} completion={data.completion}
              viewer={calendarData.viewer} search={search} refresh={refresh} />
          </article>
        </>
      ) : (
        <EmptyState message="일정을 찾을 수 없어요." />
      )}
      {fromTrash ? <Link to="/trash">휴지통으로 돌아가기</Link> : fromRecords ? <Link to="/records">함께한 약속으로 돌아가기</Link> :
        <Link to={'/events' + search}>일정 목록으로 돌아가기</Link>}
    </>
  )
}
