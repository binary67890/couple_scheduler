import { createClient } from '@supabase/supabase-js'

// 복구 전용 클라이언트다. 메일을 새 탭에서 열 때 필요한 PKCE 검증값만
// 브라우저에 남기고 복구 세션은 이 페이지의 메모리 안에서만 사용한다.
const storageKey = 'couple-password-recovery'
const verifierKey = storageKey + '-code-verifier'
const memory = new Map<string, string>()

const { auth } = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storageKey, flowType: 'pkce', detectSessionInUrl: false, autoRefreshToken: false,
      storage: {
        getItem(key) {
          return key === verifierKey ? localStorage.getItem(key) : memory.get(key) ?? null
        },
        setItem(key, value) {
          if (key === verifierKey) localStorage.setItem(key, value)
          else memory.set(key, value)
        },
        removeItem(key) {
          if (key === verifierKey) localStorage.removeItem(key)
          else memory.delete(key)
        },
      },
    },
  },
)

// 기존 Site URL이 홈이므로 별도의 외부 리디렉션 주소를 받지 않는다.
export function takeRecoveryLink() {
  const url = new URL(location.href)
  if (url.pathname !== '/' && url.pathname !== '/recover') return
  const codes = url.searchParams.getAll('code')
  const hash = new URLSearchParams(url.hash.slice(1))
  if (!codes.length && !url.searchParams.has('error') && !hash.has('error') && !hash.has('access_token')) return
  history.replaceState(null, '', '/recover')
  return codes.length === 1 && !url.hash && !url.searchParams.has('error') ? codes[0] : ''
}

export async function requestRecovery(email: string) {
  if (!window.isSecureContext || !crypto.subtle) throw new Error()
  const { error } = await auth.resetPasswordForEmail(email)
  if (error && error.status !== 400 && error.status !== 422) throw error
}

export async function resetPassword(code: string, password: string) {
  let recovery = false
  const { data: { subscription } } = auth.onAuthStateChange(event => {
    if (event === 'PASSWORD_RECOVERY') recovery = true
  })
  try {
    const { data, error } = await auth.exchangeCodeForSession(code)
    if (error || !recovery || !data.session) return 'invalid'
    const result = await auth.updateUser({ password })
    if (result.error) return 'failed'
    const logout = await auth.signOut({ scope: 'global' })
    return logout.error ? 'checkSessions' : 'done'
  } finally {
    subscription.unsubscribe()
    memory.clear()
  }
}
