import { Link } from 'react-router'
import EmptyState from '../components/EmptyState'
import EventList from '../components/EventList'
import { getMockEventList } from '../mocks/eventData'

export default function EventsPage() {
  const data = getMockEventList()

  return (
    <>
      <h1>우리 일정</h1>
      {data.status === 'connected' ? (
        <>
          <p>{data.viewer}의 예시 일정입니다. 실제 일정은 저장되지 않습니다.</p>
          <Link to="new">일정 등록 화면 보기</Link>
          <h2>전체 일정 ({data.items.length}개)</h2>
          <EventList
            items={data.items}
            memberNames={data.memberNames}
            emptyMessage="다음 약속을 함께 만들어 볼까요?"
          />
        </>
      ) : (
        <EmptyState message={data.status === 'unconnected'
          ? '아직 연결된 부부 공간이 없어요.'
          : '일정 정보를 불러올 수 없어요.'} />
      )}
    </>
  )
}
