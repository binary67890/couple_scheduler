import { useRef, useState, type FormEvent } from 'react'
import { requestRecovery, resetPassword } from '../features/auth/recovery'

const messages = {
  sent: '등록된 주소라면 복구 메일을 확인해 주세요. 스팸함도 확인하고 요청한 기기의 같은 브라우저에서 최신 링크를 열어 주세요.',
  invalid: '링크가 만료되었거나 이미 사용됐거나 요청한 브라우저와 달라요. 새 메일을 요청해 주세요.',
  failed: '비밀번호 변경을 확인하지 못했어요. 로그인 상태를 확인하고 필요하면 새 메일로 다른 비밀번호를 시도해 주세요.',
  done: '비밀번호를 변경했어요. 새 비밀번호로 로그인해 주세요.',
  checkSessions: '비밀번호는 변경됐지만 전체 로그아웃을 확인하지 못했어요. 다른 기기 세션을 확인해 주세요.',
}

export default function RecoveryPage({ code }: { code?: string }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [result, setResult] = useState<keyof typeof messages | undefined>(code === '' ? 'invalid' : undefined)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending.current || result) return
    if (code && ([...password].length < 16 || password !== repeat)) {
      setError('새 비밀번호를 16자 이상으로 정하고 두 칸에 똑같이 입력해 주세요.')
      return
    }
    pending.current = true
    setBusy(true)
    setError('')
    try {
      if (code) {
        setResult(await resetPassword(code, password))
      } else {
        await requestRecovery(email.trim())
        setResult('sent')
      }
    } catch {
      if (code) setResult('failed')
      else setError('메일 요청을 확인할 수 없어요. 연결을 확인한 뒤 잠시 후 다시 시도해 주세요.')
    } finally {
      setPassword('')
      setRepeat('')
      setBusy(false)
      pending.current = false
    }
  }

  return (
    <div className="account-form">
      <h1>비밀번호 재설정</h1>
      {result ? <>
        <p role="status">{messages[result]}</p>
        {result !== 'done' && result !== 'checkSessions' && <a href="/recover">새 메일 요청하기</a>}
      </> : <form className="account-form" onSubmit={submit} aria-busy={busy}>
        {code ? <>
          <p>직접 요청한 메일일 때만 진행해 주세요. 암호 관리자로 새로운 16자 이상 비밀번호를 만들어 주세요.</p>
          <label>새 비밀번호<input className="text-field" type="password" autoComplete="new-password"
            required disabled={busy} value={password} onChange={e => setPassword(e.target.value)} /></label>
          <label>새 비밀번호 확인<input className="text-field" type="password" autoComplete="new-password"
            required disabled={busy} value={repeat} onChange={e => setRepeat(e.target.value)} /></label>
        </> : <>
          <p>가입할 때 사용한 이메일을 입력해 주세요. 요청한 기기의 같은 브라우저에서 메일 링크를 열어 주세요.</p>
          <label>이메일<input className="text-field" type="email" inputMode="email" autoComplete="username"
            autoCapitalize="none" autoCorrect="off" spellCheck={false} required disabled={busy}
            value={email} onChange={e => setEmail(e.target.value)} /></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <button className="button-primary" disabled={busy}>{busy ? '처리 중…' : code ? '비밀번호 변경' : '복구 메일 요청'}</button>
      </form>}
      <a href="/login">로그인으로 돌아가기</a>
    </div>
  )
}
