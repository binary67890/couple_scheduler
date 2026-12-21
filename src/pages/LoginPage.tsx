import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../features/auth/context'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const { session } = useAuth()
  const { state } = useLocation()
  if (session === undefined) return <p role="status">로그인 상태를 확인하고 있어요.</p>
  if (session) {
    const back = /^\/(connect|events|records|trash)(\/|$)/.test(state?.pathname)
    return <Navigate replace to={back ? { pathname: state.pathname, search: state.search, hash: state.hash } : '/events'} />
  }

  return (
    <>
      <h1>로그인</h1>
      <p>미리 등록한 가상 테스트 계정만 사용해 주세요.</p>
      <LoginForm />
    </>
  )
}

export function LoginForm({ onSuccess }: { onSuccess?: (id: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function login(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (data.user) onSuccess?.(data.user.id)
      setFailed(Boolean(error))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="account-form" onSubmit={login}>
      <label>이메일<input type="email" className="text-field" required autoComplete="username"
        value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>비밀번호<input type="password" className="text-field" required autoComplete="current-password"
        value={password} onChange={e => setPassword(e.target.value)} /></label>
      {failed && <p role="alert">로그인하지 못했어요. 계정 정보와 연결을 확인해 주세요.</p>}
      <button className="button-primary" disabled={busy}>{busy ? '로그인 중…' : onSuccess ? '로그인하고 초대 수락하기' : '로그인'}</button>
    </form>
  )
}
