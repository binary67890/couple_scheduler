import { Link } from 'react-router'

export default function LoginPage() {
  return (
    <>
      <h1>로그인 안내</h1>
      <p>로그인 기능이 없는 시제품입니다. 계정 없이 예시 화면을 둘러보세요.</p>
      <Link to="/events">우리 일정 보기</Link>
    </>
  )
}
