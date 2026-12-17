import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { queryKeys } from '@/lib/queryClient'
import { fetchSavedRecipes } from '@/services/interactions'
import { ButtonLink } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { RecipeGrid } from '@/components/recipe/RecipeCard'

export function SavedPage() {
  useDocumentTitle('Your cookbook')
  const { user } = useAuth()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.recipes.saved(user!.id),
    queryFn: () => fetchSavedRecipes(user!.id),
  })
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<string | null>(null)

  const categories = useMemo(() => {
    const map = new Map<string, string>()
    data?.forEach((r) => r.category && map.set(r.category.slug, r.category.name))
    return [...map.entries()]
  }, [data])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (data ?? []).filter(
      (r) =>
        (!category || r.category?.slug === category) &&
        (!term || r.title.toLowerCase().includes(term) || r.cuisine?.toLowerCase().includes(term)),
    )
  }, [data, q, category])

  return (
    <div className="container-page pt-10">
      <p className="eyebrow">Your cookbook</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl text-charcoal sm:text-6xl">Saved recipes.</h1>
        {data && data.length > 0 && <p className="pb-2 text-stone-warm">{data.length} {data.length === 1 ? 'recipe' : 'recipes'} saved</p>}
      </div>

      {data && data.length > 0 && (
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative lg:w-80">
            <span className="sr-only">Search your cookbook</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-warm" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your cookbook" className="input-base rounded-full pl-10" />
          </label>
          {categories.length > 1 && (
            <div className="scrollbar-none flex gap-2 overflow-x-auto">
              <Chip active={!category} onClick={() => setCategory(null)}>
                All
              </Chip>
              {categories.map(([slug, name]) => (
                <Chip key={slug} active={category === slug} onClick={() => setCategory(category === slug ? null : slug)}>
                  {name}
                </Chip>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-10">
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !isLoading && !data?.length ? (
          <EmptyState
            icon={<BookOpen className="h-6 w-6" />}
            title="Your cookbook is waiting to be filled."
            description="Tap the bookmark on any recipe and it will live here, ready for whenever you need it."
            action={<ButtonLink to="/explore">Find something to save</ButtonLink>}
          />
        ) : !isLoading && filtered.length === 0 ? (
          <p className="text-stone-warm">Nothing in your cookbook matches that.</p>
        ) : (
          <RecipeGrid recipes={filtered} loading={isLoading} />
        )}
      </div>
    </div>
  )
}
