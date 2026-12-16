import { Link, useParams } from 'react-router'

export default function EventDetailPage() {
  const { id } = useParams()

  return (
    <>
      <h1>일정 상세</h1>
      <p>시제품 예시 화면입니다. 실제 일정을 조회하지 않습니다.</p>
      <p>URL의 일정 ID <code>{id}</code></p>
      <Link to="edit">수정 화면 보기</Link>
    </>
  )
}
