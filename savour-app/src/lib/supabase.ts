import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

declare global {
  interface Window {
    /** Set in /savour-config.js (site root) so keys can be changed without rebuilding. */
    SAVOUR_CONFIG?: { supabaseUrl?: string; supabaseAnonKey?: string }
  }
}

const runtime = typeof window !== 'undefined' ? window.SAVOUR_CONFIG : undefined
const url = (runtime?.supabaseUrl || import.meta.env.VITE_SUPABASE_URL) as string | undefined
const anonKey = (runtime?.supabaseAnonKey || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined

/** True once real Supabase credentials are in .env. */
export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes('your-project-ref') && !anonKey.includes('your-anon') && !anonKey.includes('PASTE'),
)

export const supabase = createClient<Database>(
  url ?? 'http://localhost:54321',
  anonKey ?? 'missing-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'savour-auth',
    },
  },
)
