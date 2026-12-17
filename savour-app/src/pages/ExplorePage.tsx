import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useCategories, useRecipeSearch } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { CATEGORY_ICONS, DIETARY_OPTIONS, DIFFICULTY_LABELS, SORT_OPTIONS, TIME_OPTIONS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { RecipeDifficulty, RecipeFilters, SortOption } from '@/types/recipe'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { Select } from '@/components/ui/Field'
import { RecipeGrid } from '@/components/recipe/RecipeCard'

/** Filters live in the URL so searches can be shared and the back button works. */
function useFiltersFromUrl() {
  const [params, setParams] = useSearchParams()
  const filters: RecipeFilters = {
    q: params.get('q') ?? undefined,
    category: params.get('category') ?? undefined,
    difficulty: (params.get('difficulty') as RecipeDifficulty | null) ?? undefined,
    maxMinutes: params.get('maxMinutes') ? Number(params.get('maxMinutes')) : undefined,
    dietary: params.getAll('diet'),
    sort: (params.get('sort') as SortOption | null) ?? undefined,
  }

  const update = (patch: Partial<RecipeFilters>) => {
    const next = { ...filters, ...patch }
    const p = new URLSearchParams()
    if (next.q) p.set('q', next.q)
    if (next.category) p.set('category', next.category)
    if (next.difficulty) p.set('difficulty', next.difficulty)
    if (next.maxMinutes) p.set('maxMinutes', String(next.maxMinutes))
    next.dietary?.forEach((d) => p.append('diet', d))
    if (next.sort) p.set('sort', next.sort)
    setParams(p, { replace: true })
  }

  return { filters, update, clear: () => setParams(new URLSearchParams(), { replace: true }) }
}

export function ExplorePage() {
  const { filters, update, clear } = useFiltersFromUrl()
  const { data: categories } = useCategories()
  const [showFilters, setShowFilters] = useState(false)
  // The search box updates the URL after a short pause in typing.
  const [q, setQ] = useState(filters.q ?? '')
  const [urlQ, setUrlQ] = useState(filters.q)
  if (urlQ !== filters.q) {
    // URL changed elsewhere (navbar search, back button) — mirror it in the box.
    setUrlQ(filters.q)
    setQ(filters.q ?? '')
  }
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const onType = (value: string) => {
    setQ(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => update({ q: value.trim() || undefined }), 350)
  }
  const clearAll = () => {
    window.clearTimeout(timer.current)
    setQ('')
    clear()
  }

  const search = useRecipeSearch(filters)
  const recipes = search.data?.pages.flatMap((p) => p.recipes) ?? []

  const activeCategory = categories?.find((c) => c.slug === filters.category)
  useDocumentTitle(filters.q ? `“${filters.q}”` : activeCategory ? activeCategory.name : 'Explore recipes')

  const activeCount =
    (filters.difficulty ? 1 : 0) + (filters.maxMinutes ? 1 : 0) + (filters.dietary?.length ?? 0)
  const anyFilter = Boolean(filters.q || filters.category || activeCount)

  const toggleDiet = (value: string) => {
    const set = new Set(filters.dietary)
    if (set.has(value)) set.delete(value)
    else set.add(value)
    update({ dietary: [...set] })
  }

  return (
    <div className="container-page pt-10">
      <header className="max-w-3xl">
        <p className="eyebrow">{activeCategory ? 'Category' : 'Discover'}</p>
        <h1 className="mt-2 font-display text-5xl text-charcoal sm:text-6xl">
          {filters.q ? <>Results for “{filters.q}”</> : activeCategory ? activeCategory.name : 'Explore recipes.'}
        </h1>
        <p className="mt-3 text-lg text-stone-warm">
          {activeCategory?.description ?? 'Search by dish or ingredient, then narrow it down to exactly what you fancy.'}
        </p>
      </header>

      {/* search + sort row */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search recipes</span>
          <input
            value={q}
            onChange={(e) => onType(e.target.value)}
            placeholder="Search “lemon chicken”, “chickpeas”, “cookies”…"
            className="input-base h-12 rounded-full pl-5 pr-12"
          />
          {q && (
            <button onClick={() => onType('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-stone-warm hover:bg-cream-100" aria-label="Clear search">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            icon={<SlidersHorizontal className="h-4 w-4" />}
            className="h-12 flex-1 sm:flex-none"
          >
            Filters
            {activeCount > 0 && (
              <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest-700 px-1.5 text-xs text-cream-50">{activeCount}</span>
            )}
          </Button>
          <label className="flex-1 sm:w-48 sm:flex-none">
            <span className="sr-only">Sort by</span>
            <Select
              value={filters.sort ?? (filters.q ? 'relevance' : 'newest')}
              onChange={(e) => update({ sort: e.target.value as SortOption })}
              className="h-12 rounded-full"
            >
              {filters.q && <option value="relevance">Best match</option>}
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </label>
        </div>
      </div>

      {/* categories */}
      <div className="scrollbar-none -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Chip active={!filters.category} onClick={() => update({ category: undefined })}>
          All
        </Chip>
        {categories?.map((c) => {
          const Icon = CATEGORY_ICONS[c.slug]
          return (
            <Chip
              key={c.id}
              active={filters.category === c.slug}
              onClick={() => update({ category: filters.category === c.slug ? undefined : c.slug })}
              icon={Icon ? <Icon className="h-4 w-4" aria-hidden /> : undefined}
            >
              {c.name}
            </Chip>
          )
        })}
      </div>

      {/* filter panel */}
      {showFilters && (
        <div className="card mt-5 grid gap-6 p-6 animate-fade-up md:grid-cols-3">
          <FilterGroup label="Time">
            {TIME_OPTIONS.map((t) => (
              <Chip key={t.value} active={filters.maxMinutes === t.value} onClick={() => update({ maxMinutes: filters.maxMinutes === t.value ? undefined : t.value })}>
                {t.label}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Difficulty">
            {(Object.keys(DIFFICULTY_LABELS) as RecipeDifficulty[]).map((d) => (
              <Chip key={d} active={filters.difficulty === d} onClick={() => update({ difficulty: filters.difficulty === d ? undefined : d })}>
                {DIFFICULTY_LABELS[d]}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Dietary">
            {DIETARY_OPTIONS.map((d) => (
              <Chip key={d.value} active={filters.dietary?.includes(d.value)} onClick={() => toggleDiet(d.value)}>
                {d.label}
              </Chip>
            ))}
          </FilterGroup>
        </div>
      )}

      {anyFilter && (
        <div className="mt-5 flex items-center gap-3 text-sm text-stone-warm">
          <span>{search.isLoading ? 'Searching…' : `${recipes.length}${search.hasNextPage ? '+' : ''} ${recipes.length === 1 ? 'recipe' : 'recipes'}`}</span>
          <button onClick={clearAll} className="font-semibold text-forest-700 hover:underline">
            Clear all
          </button>
        </div>
      )}

      {/* results */}
      <div className={cn('mt-10 transition-opacity', search.isFetching && !search.isFetchingNextPage && !search.isLoading && 'opacity-60')}>
        {search.isError ? (
          <ErrorState onRetry={() => search.refetch()} />
        ) : !search.isLoading && recipes.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="Nothing on the menu for that — yet."
            description="Try a different ingredient, remove a filter, or share the recipe you were hoping to find."
            action={
              <Button variant="outline" onClick={clearAll}>
                Clear search & filters
              </Button>
            }
          />
        ) : (
          <RecipeGrid recipes={recipes} loading={search.isLoading} skeletonCount={9} />
        )}
      </div>

      {search.hasNextPage && (
        <div className="mt-14 flex justify-center">
          <Button variant="outline" size="lg" onClick={() => search.fetchNextPage()} loading={search.isFetchingNextPage}>
            Show more recipes
          </Button>
        </div>
      )}
    </div>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold text-charcoal">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}
