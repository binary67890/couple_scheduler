import { Link, useParams, useSearchParams } from 'react-router'
import { calendarSearch, readCalendarSearch } from '../features/calendar/calendarSearch'
import EmptyState from '../components/EmptyState'
import EventConfirmations from '../components/EventConfirmations'
import EventDateTime from '../components/EventDateTime'
import { getMockEventDetail } from '../mocks/eventData'

export default function EventDetailPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const calendar = readCalendarSearch(params)
  const data = getMockEventDetail(id)

  return (
    <>
      <h1>일정 상세</h1>
      {data ? (
        <>
          <p>{data.viewer}의 예시 일정입니다. 실제 일정은 저장되지 않습니다.</p>
          <article>
            <h2>{data.event.title}</h2>
            <EventDateTime time={data.event.time} />
            <h3>메모</h3>
            <p className="event-memo">{data.event.memo?.trim() ? data.event.memo : '등록된 메모가 없어요.'}</p>
            <h3>두 사람의 확인</h3>
            <EventConfirmations completion={data.completion} memberNames={data.memberNames} />
          </article>
          <p><Link to="edit">수정 화면 보기</Link></p>
        </>
      ) : (
        <EmptyState message="일정을 찾을 수 없어요." />
      )}
      <Link to={'/events' + (calendar ? calendarSearch(calendar) : '')}>일정 목록으로 돌아가기</Link>
    </>
  )
}
