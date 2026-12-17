import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/queryClient'
import { errorMessage } from '@/lib/utils'
import { fetchInteractions, fetchSavedIds, setLiked, setSaved, type RecipeInteractions } from '@/services/interactions'
import { useAuth } from './useAuth'

/** Sends signed-out visitors to sign in, then brings them back. */
export function useRequireAuth() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  return (message = 'Sign in to continue.') => {
    if (user) return user
    toast(message)
    navigate('/login', { state: { from: location.pathname + location.search } })
    return null
  }
}

export function useSavedIds() {
  const { user } = useAuth()
  return useQuery({
    queryKey: queryKeys.savedIds(user?.id ?? ''),
    queryFn: () => fetchSavedIds(user!.id),
    enabled: Boolean(user),
  })
}

export function useRecipeInteractions(recipeId: string | undefined) {
  const { user } = useAuth()
  return useQuery({
    queryKey: queryKeys.interactions(user?.id ?? '', recipeId ?? ''),
    queryFn: () => fetchInteractions(user!.id, recipeId!),
    enabled: Boolean(user && recipeId),
  })
}

/** Optimistic save/unsave that keeps every card, the recipe page and the cookbook in sync. */
export function useToggleSave() {
  const qc = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: ({ recipeId, saved }: { recipeId: string; saved: boolean }) => setSaved(user!.id, recipeId, saved),
    onMutate: async ({ recipeId, saved }) => {
      const idsKey = queryKeys.savedIds(user!.id)
      const interKey = queryKeys.interactions(user!.id, recipeId)
      await qc.cancelQueries({ queryKey: idsKey })
      const prevIds = qc.getQueryData<Set<string>>(idsKey)
      const prevInter = qc.getQueryData<RecipeInteractions>(interKey)
      const next = new Set(prevIds ?? [])
      if (saved) next.add(recipeId)
      else next.delete(recipeId)
      qc.setQueryData(idsKey, next)
      if (prevInter) qc.setQueryData(interKey, { ...prevInter, saved })
      return { prevIds, prevInter, idsKey, interKey }
    },
    onError: (e, _v, ctx) => {
      if (ctx) {
        qc.setQueryData(ctx.idsKey, ctx.prevIds)
        qc.setQueryData(ctx.interKey, ctx.prevInter)
      }
      toast.error(errorMessage(e, "We couldn't update your cookbook."))
    },
    onSuccess: (_d, { saved }) => {
      toast.success(saved ? 'Saved to your cookbook.' : 'Removed from your cookbook.')
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.recipes.saved(user!.id) })
      qc.invalidateQueries({ queryKey: ['recipes', 'detail'] })
    },
  })
}

export function useToggleLike() {
  const qc = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: ({ recipeId, liked }: { recipeId: string; liked: boolean }) => setLiked(user!.id, recipeId, liked),
    onMutate: async ({ recipeId, liked }) => {
      const key = queryKeys.interactions(user!.id, recipeId)
      const prev = qc.getQueryData<RecipeInteractions>(key)
      if (prev) qc.setQueryData(key, { ...prev, liked })
      return { prev, key }
    },
    onError: (e, _v, ctx) => {
      if (ctx) qc.setQueryData(ctx.key, ctx.prev)
      toast.error(errorMessage(e))
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['recipes', 'detail'] }),
  })
}
