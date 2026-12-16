import { Link } from 'react-router'

export default function RecordsPage() {
  return (
    <>
      <h1>함께한 약속</h1>
      <p>두 사람이 모두 확인한 일정을 모아 볼 화면입니다.</p>
      <Link to="/events">우리 일정으로 이동</Link>
    </>
  )
}
