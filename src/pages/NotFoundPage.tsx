import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <>
      <h1>404 · 페이지를 찾을 수 없습니다</h1>
      <p>입력한 주소를 확인해 주세요.</p>
      <Link to="/">홈으로 이동</Link>
    </>
  )
}
