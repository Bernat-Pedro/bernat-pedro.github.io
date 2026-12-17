import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/queryClient'
import { errorMessage } from '@/lib/utils'
import {
  deleteRecipe,
  fetchCategories,
  fetchFollowingFeed,
  fetchRecipeBySlug,
  fetchRecipesByAuthor,
  searchRecipes,
  setRecipeStatus,
} from '@/services/recipes'
import type { RecipeFilters, RecipeStatus } from '@/types/recipe'

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: fetchCategories, staleTime: Infinity })
}

export function useRecipeSearch(filters: RecipeFilters) {
  return useInfiniteQuery({
    queryKey: queryKeys.recipes.list(filters),
    queryFn: ({ pageParam }) => searchRecipes(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (last) => last.nextPage,
    placeholderData: (prev) => prev,
  })
}

/** A fixed-size list, e.g. for homepage rails. */
export function useRecipeList(filters: RecipeFilters, size: number) {
  return useQuery({
    queryKey: [...queryKeys.recipes.list(filters), size],
    queryFn: async () => (await searchRecipes(filters, 0, size)).recipes,
  })
}

export function useRecipe(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.recipes.detail(slug ?? ''),
    queryFn: () => fetchRecipeBySlug(slug!),
    enabled: Boolean(slug),
  })
}

export function useAuthorRecipes(authorId: string | undefined, includeDrafts: boolean) {
  return useQuery({
    queryKey: queryKeys.recipes.byAuthor(authorId ?? '', includeDrafts),
    queryFn: () => fetchRecipesByAuthor(authorId!, includeDrafts),
    enabled: Boolean(authorId),
  })
}

export function useFollowingFeed(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.recipes.feed(userId ?? ''),
    queryFn: () => fetchFollowingFeed(userId!),
    enabled: Boolean(userId),
  })
}

export function useDeleteRecipe() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteRecipe(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.recipes.all })
      toast.success('Recipe deleted.')
    },
    onError: (e) => toast.error(errorMessage(e, "We couldn't delete that recipe.")),
  })
}

export function useSetRecipeStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: RecipeStatus }) => setRecipeStatus(id, status),
    onSuccess: (_d, { status }) => {
      qc.invalidateQueries({ queryKey: queryKeys.recipes.all })
      toast.success(status === 'published' ? 'Your recipe is now part of Savour.' : 'Moved back to your drafts.')
    },
    onError: (e) => toast.error(errorMessage(e)),
  })
}
