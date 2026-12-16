import { Link } from 'react-router'

export default function EventCreatePage() {
  return (
    <>
      <h1>일정 등록</h1>
      <p>등록 화면의 시제품입니다. 아직 일정을 입력하거나 저장할 수 없습니다.</p>
      <Link to="/events">우리 일정으로 이동</Link>
    </>
  )
}
