import { Link } from 'react-router'

export default function TrashPage() {
  return (
    <>
      <h1>휴지통</h1>
      <p>휴지통으로 이동한 일정을 확인하고 복원할 화면입니다.</p>
      <Link to="/events">우리 일정으로 이동</Link>
    </>
  )
}
