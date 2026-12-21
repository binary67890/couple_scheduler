import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../features/auth/context'
import { supabase } from '../lib/supabase'
import { LoginForm } from './LoginPage'

const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i

export default function InvitePage({ token }: { token: string }) {
  const { session, space, failed, refresh } = useAuth()
  const { state, hash } = useLocation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState('')
  const pending = useRef(false)
  const valid = uuid.test(token)
  const auto = valid && session && state?.acceptFor === session.user.id

  function stillHere() {
    return location.hash === hash && /^\/connect\/?$/i.test(location.pathname)
  }

  async function respond(accept: boolean | null) {
    if (pending.current || !session || space !== null || failed) return
    pending.current = true
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = await supabase.rpc('respond_invite', { token, accept })
      if (!stillHere()) return
      if (error || !data) {
        setMessage(error?.message === 'unavailable'
          ? '초대받은 계정인지 확인해 주세요. 이미 사용했거나 24시간이 지난 링크, 정원이 찬 공간에는 참여할 수 없어요.'
          : '초대를 처리하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.')
      } else if (accept === null) {
        setPreview(data)
      } else {
        navigate('/connect', { replace: true, state: { accepted: accept, user: session.user.id } })
        if (accept) refresh()
      }
    } catch {
      setMessage('연결을 확인한 뒤 다시 시도해 주세요.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  // 로그인으로 인증 트리가 다시 만들어져도 이번에 인증한 계정의 동의만 한 번 사용한다.
  const acceptAfterLogin = useEffectEvent(() => {
    navigate({ hash }, { replace: true })
    if (!space) void respond(true)
  })

  useEffect(() => {
    if (!auto || space === undefined || failed) return
    const timer = window.setTimeout(() => acceptAfterLogin(), 0)
    return () => window.clearTimeout(timer)
  }, [auto, space, failed])

  if (!valid) return <p role="alert">초대 링크가 올바르지 않아요. 원본 링크 전체를 다시 열어 주세요.</p>
  if (session === undefined || (session && space === undefined)) return <p role="status">연결을 확인하고 있어요.</p>
  if (failed) return <button onClick={refresh}>공간 확인 다시 시도</button>

  return (
    <div className="account-form">
      <h1>부부 공간에 초대받았어요</h1>
      {space ? <>
        <p>이미 공간에 속해 있어 초대를 수락할 수 없어요. 기존 일정은 그대로 유지돼요.</p>
        <Link to="/events">우리 일정 보기</Link>
        <Link to="/connect">내 공간 확인</Link>
      </> : <>
        <p>수락하면 두 사람이 같은 공간에서 일정을 함께 보고 관리해요. 아는 분이 보낸 초대인지 확인해 주세요.</p>
        {!session ? <>
          <p>초대받은 이메일로 로그인하면 바로 연결돼요. 링크는 발급 후 24시간 동안 한 번만 사용할 수 있어요.</p>
          <LoginForm onSuccess={id => {
            if (stillHere()) navigate({ hash }, { replace: true, state: { acceptFor: id } })
          }} />
        </> : <>
          <p>다른 계정이라면 로그아웃한 뒤 원본 링크를 다시 열어 주세요.</p>
          <button className="button-primary" disabled={busy || !!auto} onClick={() => respond(true)}>초대 수락</button>
          {preview ? <p>초대받은 공간 ID <code>{preview}</code></p>
            : <button disabled={busy || !!auto} onClick={() => respond(null)}>초대 공간 확인</button>}
          <button disabled={busy || !!auto} onClick={() => respond(false)}>초대 거절</button>
          {busy && <p role="status">초대를 처리하고 있어요.</p>}
          {message && <p role="alert">{message}</p>}
        </>}
      </>}
    </div>
  )
}
