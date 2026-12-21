import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../features/auth/context'
import { supabase } from '../lib/supabase'

export default function ConnectPage() {
  const { session, space, refresh } = useAuth()
  const { state } = useLocation()
  const [recipient, setRecipient] = useState('')
  const [link, setLink] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch {
      setMessage('처리하지 못했어요. 로그인 계정과 초대 링크의 유효 기간, 공간 연결 상태를 확인해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  async function issue() {
    setLink('')
    const email = recipient.trim().toLowerCase()
    if (!email || email === session?.user.email?.toLowerCase()) {
      setMessage('본인과 다른 상대방의 로그인 이메일을 입력해 주세요.')
      return
    }
    const { data, error } = await supabase.rpc('issue_invite', { target_email: email })
    if (error || !data) throw error
    setLink(location.origin + '/connect#invite=' + data)
  }

  return (
    <>
      <h1>부부 공간 연결</h1>
      {state?.user === session?.user.id && state?.accepted === Boolean(space) && (
        <p role="status">{space ? "부부 공간에 연결됐어요." : "초대를 거절했어요. 공간에는 참여하지 않았어요."}</p>
      )}
      <div className="account-form">
        {space ? <>
          <p>내 공간 ID <code>{space.id}</code></p>
          <Link to="/events">우리 일정 보기</Link>
          <p>혼자 있는 공간에서만 초대할 수 있어요. 링크는 만든 뒤 24시간 동안 한 번만 사용할 수 있어요.</p>
          <form className="account-form" onSubmit={e => { e.preventDefault(); void run(issue) }}>
            <p>이메일은 초대받을 계정을 확인하는 데만 사용해요. 이메일은 발송하지 않아요.</p>
            <label>상대방의 로그인 이메일
              <input className="text-field" type="email" required maxLength={254} disabled={busy}
                autoCapitalize="none" autoComplete="off" spellCheck={false}
                value={recipient} onChange={e => { setRecipient(e.target.value); setLink(''); setMessage('') }} />
            </label>
            <button disabled={busy} className="button-primary">한 번만 쓸 수 있는 초대 링크 만들기</button>
          </form>
          {link && <InviteLink key={link} link={link} />}
          <p>서로 다른 공간을 만들었다면 새 공간을 만들지 마세요. 두 분이 일정을 확인하고 관리자에게 빈 공간의 소속 조정을 요청해 주세요. 일정은 자동으로 합쳐지지 않아요.</p>
        </> : <>
          <p>한 사람만 공간을 만들어 주세요. 초대받는 분은 새 공간을 만들지 말고 로그인 이메일을 상대방에게 알려 준 뒤 초대 링크를 열어 주세요. 카카오톡에서 초대 안내가 보이지 않으면 원본 링크 전체를 복사해 브라우저에서 열어 주세요.</p>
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

function InviteLink({ link }: { link: string }) {
  const field = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setNotice('초대 링크를 복사했어요.')
    } catch {
      field.current?.focus()
      field.current?.select()
      setNotice('자동 복사가 되지 않았어요. 선택한 링크를 직접 복사해 주세요.')
    }
  }

  async function share() {
    setNotice('')
    try {
      await navigator.share({ url: link })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setNotice('공유 메뉴를 열 수 없어요. 링크를 복사해 전달해 주세요.')
    }
  }

  return (
    <div className="account-form">
      <label>초대 링크
        <input ref={field} className="text-field" readOnly value={link}
          onFocus={e => e.target.select()} />
      </label>
      <p>초대한 상대방에게만 전달해 주세요. 해당 이메일로 로그인한 분만 수락할 수 있어요.</p>
      <button type="button" className="button-primary" onClick={copy}>링크 복사</button>
      {typeof navigator.share === 'function'
        ? <button type="button" className="text-field" onClick={share}>링크 공유</button>
        : <p>링크를 복사해 카카오톡이나 문자메시지에 붙여 넣어 주세요.</p>}
      <p role="status">{notice}</p>
    </div>
  )
}
