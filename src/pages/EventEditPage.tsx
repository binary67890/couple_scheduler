import EventLoadState from '../components/EventLoadState'
import { Link, useParams } from 'react-router'
import EventForm from '../components/EventForm'
import EmptyState from '../components/EmptyState'
import { useCalendarData } from '../features/events/useCalendarData'

export default function EventEditPage() {
  const { id } = useParams()
  // 편집 중 다른 사람이 저장해도 최초 버전과 입력값을 유지한다.
  const { data, refresh, loading } = useCalendarData({ refreshOnFocus: false })
  if (!data) return <EventLoadState loading={loading} onRetry={refresh} />

  const original = data.items.find(item => item.event.id === id)?.event

  return (
    <>
      <h1>일정 수정하기</h1>
      {original ? <EventForm key={id} original={original} /> : <>
        <EmptyState message="수정할 일정을 찾을 수 없어요." />
        <Link to="/events">우리 일정 보기</Link>
      </>}
    </>
  )
}
