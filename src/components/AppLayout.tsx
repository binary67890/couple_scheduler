import { Outlet } from 'react-router'
import Navigation from './Navigation'

export default function AppLayout() {
  return (
    <div className="layout">
      <a className="skip-link" href="#main">본문 바로가기</a>
      <header>
        <strong>우리약속</strong>
        <span>시제품 · 임시 스타일</span>
        <Navigation />
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
