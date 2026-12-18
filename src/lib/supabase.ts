import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey?.startsWith('sb_publishable_')) {
  throw new Error('Supabase 프로젝트 URL과 공개용 Publishable Key 설정을 확인해 주세요.')
}

export const supabase = createClient(url, publishableKey, {
  auth: { detectSessionInUrl: false },
})
