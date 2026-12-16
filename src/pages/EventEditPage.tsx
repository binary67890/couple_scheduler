import { Link, useParams } from 'react-router'

export default function EventEditPage() {
  const { id } = useParams()

  return (
    <>
      <h1>일정 수정</h1>
      <p>시제품 예시 화면입니다. 변경 사항은 저장할 수 없습니다.</p>
      <p>URL의 일정 ID <code>{id}</code></p>
      <Link to=".." relative="path">상세로 돌아가기</Link>
    </>
  )
}
