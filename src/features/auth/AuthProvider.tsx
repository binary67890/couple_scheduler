import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import { AuthContext } from './context'
import type { CoupleSpace } from '../spaces/types'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>()
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return <SpaceProvider key={session?.user.id ?? 'guest'} session={session}>{children}</SpaceProvider>
}

function SpaceProvider({ session, children }: { session: Session | null | undefined, children: ReactNode }) {
  const [space, setSpace] = useState<CoupleSpace | null>()
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  const userId = session?.user.id

  useEffect(() => {
    if (!userId) return
    const controller = new AbortController()
    let latest = 0
    const id = userId
    let loaded = false
    async function load() {
      const request = ++latest
      const { data, error, status } = await supabase.from('space_members')
        .select('space_id').eq('user_id', id).eq('is_active', true)
        .abortSignal(controller.signal).maybeSingle()
      if (controller.signal.aborted || request !== latest) return
      // 네트워크 단절로 포커스 재조회가 실패해도 작성 중인 폼은 유지한다.
      if (loaded && error && status === 0) return
      loaded = !error
      setFailed(Boolean(error))
      setSpace(data ? { id: data.space_id, timeZone: 'Asia/Seoul' } : null)
    }
    void load()
    window.addEventListener('focus', load)
    return () => {
      controller.abort()
      window.removeEventListener('focus', load)
    }
  }, [userId, revision])

  function refresh() {
    setFailed(false)
    setSpace(undefined)
    setRevision(n => n + 1)
  }

  return (
    <AuthContext.Provider value={{ session, space, failed, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
