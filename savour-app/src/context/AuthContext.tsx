import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { fetchProfileById } from '@/services/profiles'
import type { Profile } from '@/types/recipe'

export interface AuthContextValue {
  session: Session | null
  user: User | null
  profile: Profile | null
  /** True until the initial session check has finished. */
  initializing: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [initializing, setInitializing] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data.session)
      setInitializing(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next)
      if (event === 'SIGNED_OUT') queryClient.clear()
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [queryClient])

  const user = session?.user ?? null

  const profileQuery = useQuery({
    queryKey: ['my-profile', user?.id],
    queryFn: () => fetchProfileById(user!.id),
    enabled: Boolean(user),
    staleTime: 5 * 60_000,
  })

  const refreshProfile = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['my-profile'] })
  }, [queryClient])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile: profileQuery.data ?? null,
      initializing: initializing || (Boolean(user) && profileQuery.isLoading),
      refreshProfile,
      signOut,
    }),
    [session, user, profileQuery.data, profileQuery.isLoading, initializing, refreshProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
