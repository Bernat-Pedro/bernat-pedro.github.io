import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

/** Central query keys so cache invalidation stays consistent. */
export const queryKeys = {
  categories: ['categories'] as const,
  recipes: {
    all: ['recipes'] as const,
    list: (filters: object) => ['recipes', 'list', filters] as const,
    detail: (slug: string) => ['recipes', 'detail', slug] as const,
    byAuthor: (authorId: string, includeDrafts: boolean) =>
      ['recipes', 'author', authorId, includeDrafts] as const,
    feed: (userId: string) => ['recipes', 'feed', userId] as const,
    saved: (userId: string) => ['recipes', 'saved', userId] as const,
  },
  interactions: (userId: string, recipeId: string) => ['interactions', userId, recipeId] as const,
  savedIds: (userId: string) => ['saved-ids', userId] as const,
  reviews: (recipeId: string) => ['reviews', recipeId] as const,
  profile: (username: string) => ['profile', username] as const,
  profileStats: (id: string) => ['profile-stats', id] as const,
  isFollowing: (me: string, them: string) => ['is-following', me, them] as const,
}
