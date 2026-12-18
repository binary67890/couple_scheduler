import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../features/auth/context'
import { supabase } from '../lib/supabase'

const uuid = '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}'

export default function ConnectPage() {
  const { session, space, refresh } = useAuth()
  const { hash } = useLocation()
  const token = new URLSearchParams(hash.slice(1)).get('invite')
  const [recipient, setRecipient] = useState('')
  const [expires, setExpires] = useState('')
  const [link, setLink] = useState('')
  const [preview, setPreview] = useState<{ token: string, id: string }>()
  const [declined, setDeclined] = useState<string>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch {
      setMessage('처리하지 못했어요. 계정과 초대 정보, 만료 시각 또는 연결 상태를 확인해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  async function issue() {
    setLink('')
    const expiry = new Date(expires)
    if (expiry.getTime() <= Date.now() || recipient.toLowerCase() === session?.user.id) {
      setMessage('상대방의 계정 ID와 미래의 만료 시각을 입력해 주세요.')
      return
    }
    const { data, error } = await supabase.rpc('issue_invite', { target: recipient, expiry: expiry.toISOString() })
    if (error || !data) throw error
    setLink(location.origin + '/connect#invite=' + data)
  }

  async function respond(accept: boolean | null) {
    if (!token) return
    const { data, error } = await supabase.rpc('respond_invite', { token, accept })
    if (error || !data) throw error
    if (accept === null) setPreview({ token, id: data })
    else if (accept) refresh()
    else {
      setDeclined(token)
      setPreview(undefined)
      setMessage('초대를 거절했어요. 공간에는 참여하지 않았어요.')
    }
  }

  return (
    <>
      <h1>부부 공간 연결</h1>
      <div className="account-form">
        {space ? <>
          <p>내 공간 ID <code>{space.id}</code></p>
          <Link to="/events">우리 일정 보기</Link>
          <p>두 사람이 연결된 공간에는 더 초대할 수 없어요.</p>
          <form className="account-form" onSubmit={e => { e.preventDefault(); void run(issue) }}>
            <label>상대방의 테스트 계정 ID<input className="text-field" required pattern={uuid}
              value={recipient} onChange={e => { setRecipient(e.target.value); setLink('') }} /></label>
            <label>초대 만료 시각 (기기 시간대)<input className="text-field" required type="datetime-local"
              value={expires} onChange={e => { setExpires(e.target.value); setLink('') }} /></label>
            <button disabled={busy} className="button-primary">한 번만 쓸 수 있는 초대 링크 만들기</button>
          </form>
          {link && <label>상대방에게만 전달해 주세요<input className="text-field" readOnly value={link}
            onFocus={e => e.target.select()} /></label>}
        </> : token ? <>
          <p>상대방과 공간 ID를 확인한 후 참여 여부를 선택해 주세요.</p>
          {declined !== token && (preview?.token === token ? <>
            <p>초대받은 공간 ID <code>{preview.id}</code></p>
            <button disabled={busy} className="button-primary" onClick={() => run(() => respond(true))}>초대 수락</button>
            <button disabled={busy} className="text-field" onClick={() => run(() => respond(false))}>초대 거절</button>
          </> : <button disabled={busy} className="button-primary" onClick={() => run(() => respond(null))}>초대 공간 확인</button>)}
          <Link to="/connect">연결 화면으로 돌아가기</Link>
        </> : <>
          <p>한 사람만 공간을 만들어 주세요. 초대를 받을 분은 아래 ID를 상대방에게 전달하고 초대 링크를 열어 주세요.</p>
          <label>내 테스트 계정 ID<input className="text-field" readOnly value={session?.user.id}
            onFocus={e => e.target.select()} /></label>
          <button disabled={busy} className="button-primary" onClick={() => run(async () => {
            const { error } = await supabase.rpc('create_space')
            if (error) throw error
            refresh()
          })}>새 부부 공간 만들기</button>
        </>}
        {message && <p role="status">{message}</p>}
      </div>
    </>
  )
}
