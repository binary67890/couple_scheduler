import { Link } from 'react-router'

export default function EventsPage() {
  return (
    <>
      <h1>우리 일정</h1>
      <Link to="new">일정 등록 화면 보기</Link>
      <h2>예시 일정</h2>
      <p>시제품의 화면 이동을 위한 가상 일정입니다.</p>
      <Link to="1">공원 산책 상세 보기</Link>
    </>
  )
}
