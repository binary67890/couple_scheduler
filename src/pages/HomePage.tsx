import { Link } from 'react-router'

export default function HomePage() {
  return (
    <>
      <h1>우리약속</h1>
      <p className="slogan">함께 약속하고, 함께 실천하고, 함께 기억하는 우리</p>
      <p>두 사람이 함께 일정을 만들고 각자 완료를 확인하는 공동 일정 서비스입니다.</p>
      <div className="home-actions">
        <Link className="button-primary" to="/events">우리 일정 보기</Link>
        <Link to="/login">로그인 안내</Link>
      </div>
    </>
  )
}
