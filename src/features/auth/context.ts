import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { CoupleSpace } from '../spaces/types'

interface AuthState {
  session: Session | null | undefined
  space: CoupleSpace | null | undefined
  failed: boolean
  refresh: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('로그인 상태를 확인할 수 없어요.')
  return auth
}
