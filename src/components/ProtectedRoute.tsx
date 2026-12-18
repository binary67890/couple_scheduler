import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../features/auth/context'

export default function ProtectedRoute() {
  const { session, space, failed, refresh } = useAuth()
  const { pathname, search, hash } = useLocation()
  if (session === null) return <Navigate replace to="/login" state={{ pathname, search, hash }} />
  if (failed) return (
    <div role="alert">
      <p>공간을 불러올 수 없어요. 데이터베이스 연결과 설정을 확인해 주세요.</p>
      <button className="button-primary" onClick={refresh}>다시 시도</button>
    </div>
  )
  if (!session || space === undefined) return <p role="status">연결을 확인하고 있어요.</p>
  if (!space && !/^\/connect\/?$/.test(pathname)) return <Navigate replace to="/connect" />
  return (
    <Suspense fallback={<p role="status">화면을 준비하고 있어요.</p>}>
      <Outlet key={space?.id} />
    </Suspense>
  )
}
