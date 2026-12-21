import { useEffect, useState, type FormEvent } from 'react'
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
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    function hidePassword() {
      setVisible(false)
    }
    document.addEventListener('visibilitychange', hidePassword)
    window.addEventListener('pagehide', hidePassword)
    return () => {
      document.removeEventListener('visibilitychange', hidePassword)
      window.removeEventListener('pagehide', hidePassword)
    }
  }, [])

  async function login(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setVisible(false)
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
      <label>이메일
        <input type="email" name="email" className="text-field" required autoComplete="username"
          inputMode="email" enterKeyHint="next" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          value={email} onChange={e => setEmail(e.target.value)} />
      </label>
      <div className="login-password">
        <label htmlFor="login-password">비밀번호</label>
        <input id="login-password" name="password" type={visible ? 'text' : 'password'}
          className="text-field" required autoComplete="current-password" enterKeyHint="go"
          autoCapitalize="none" autoCorrect="off" spellCheck={false}
          value={password} onChange={e => setPassword(e.target.value)} />
        <button type="button" className="text-field" disabled={busy} aria-controls="login-password"
          aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}
          onClick={() => setVisible(value => !value)}>
          {visible ? '숨기기' : '표시'}
        </button>
      </div>
      {failed && <p role="alert">로그인하지 못했어요. 계정 정보와 연결을 확인해 주세요.</p>}
      <button type="submit" className="button-primary" disabled={busy}>{busy ? '로그인 중…' : onSuccess ? '로그인하고 초대 수락하기' : '로그인'}</button>
      <a href="/recover">비밀번호를 잊으셨나요?</a>
    </form>
  )
}
