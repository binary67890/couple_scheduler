import EventLoadState from '../components/EventLoadState'
import { useMemo } from 'react'
import { Link } from 'react-router'
import EventList from '../components/EventList'
import { useCalendarData } from '../features/events/useCalendarData'

export default function RecordsPage() {
  const { data, refresh, loading } = useCalendarData()
  const records = useMemo(() => data?.items.filter(({ event, completion }) =>
    event.status === 'active' && completion.status === 'complete',
  ), [data])

  return (
    <>
      <h1>함께한 약속</h1>
      <p>두 사람이 함께 마친 약속을 일정 날짜순으로 돌아봐요.</p>
      {!data && <EventLoadState loading={loading} onRetry={refresh} />}
      {data && records && <EventList items={records} memberNames={data.memberNames} detailSearch="?from=records"
        emptyMessage="두 사람이 모두 확인한 약속이 여기에 담겨요." />}
      {data && <>
        <h2>취소된 약속</h2>
        <p>취소한 약속은 완료 기록에 포함되지 않아요. 상세에서 새 일정으로 복사할 수 있어요.</p>
        <EventList items={data.cancelled} memberNames={data.memberNames} detailSearch="?from=records"
          emptyMessage="취소된 약속이 없어요." />
      </>}
      <Link to="/events">우리 일정으로 이동</Link>
    </>
  )
}
