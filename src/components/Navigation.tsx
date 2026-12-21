import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../features/auth/context'
import { NavLink, useLocation, useNavigate } from 'react-router'

export default function Navigation() {
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()
  const inviting = /^\/connect\/?$/i.test(pathname) && new URLSearchParams(hash.slice(1)).has('invite')
  const { session } = useAuth()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  async function logout() {
    setBusy(true)
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (!error) navigate('/login', { replace: true })
      setFailed(Boolean(error))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  return (
    <nav aria-label="주요 메뉴">
      <NavLink to="/" end>홈</NavLink>
      <NavLink to="/events">우리 일정</NavLink>
      <NavLink to="/records">함께한 약속</NavLink>
      <NavLink to="/trash">휴지통</NavLink>
      {session ? <>
        <NavLink to="/connect">부부 연결</NavLink>
        <button className="button-primary" disabled={busy} onClick={logout}>로그아웃</button>
        {failed && <span role="alert">로그아웃에 실패했어요. 다시 시도해 주세요.</span>}
      </> : !inviting && <NavLink to="/login">로그인</NavLink>}
    </nav>
  )
}
