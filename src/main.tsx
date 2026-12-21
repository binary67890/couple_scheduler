import AuthProvider from './features/auth/AuthProvider'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import RecoveryPage from './pages/RecoveryPage'
import { takeRecoveryLink } from './features/auth/recovery'

// 복구 페이지는 일반 로그인 및 공간 조회와 완전히 분리한다.
const code = takeRecoveryLink()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.pathname === '/recover' ? (
      <div className="layout">
        <main className="card"><RecoveryPage code={code} /></main>
      </div>
    ) : (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    )}
  </StrictMode>,
)
