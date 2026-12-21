import { Outlet } from 'react-router'
import Navigation from './Navigation'

export default function AppLayout() {
  return (
    <div className="layout">
      <a className="skip-link" href="#main" onClick={event => {
        event.preventDefault()
        document.getElementById('main')?.focus()
      }}>본문 바로가기</a>
      <header>
        <strong>우리약속</strong>
        <span className="prototype">시제품</span>
        <Navigation />
      </header>
      <main className="card" id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
