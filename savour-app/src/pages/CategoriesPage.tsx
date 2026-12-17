import { Link } from 'react-router-dom'
import { ArrowUpRight, ChefHat } from 'lucide-react'
import { useCategories } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { CATEGORY_ICONS, CATEGORY_TINTS, DEFAULT_TINT } from '@/lib/constants'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'

export function CategoriesPage() {
  useDocumentTitle('Categories')
  const { data: categories, isLoading, isError, refetch } = useCategories()

  return (
    <div className="container-page pt-10">
      <p className="eyebrow">Browse</p>
      <h1 className="mt-2 font-display text-5xl text-charcoal sm:text-6xl">Every kind of delicious.</h1>
      <p className="mt-3 max-w-2xl text-lg text-stone-warm">From slow breakfasts to something sweet to finish — pick a corner of the kitchen.</p>

      {isError && <div className="mt-10"><ErrorState onRetry={() => refetch()} /></div>}

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading
          ? Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-44 rounded-3xl" />)
          : categories?.map((c, i) => {
              const Icon = CATEGORY_ICONS[c.slug] ?? ChefHat
              const tint = CATEGORY_TINTS[c.slug] ?? DEFAULT_TINT
              return (
                <Link
                  key={c.id}
                  to={`/explore?category=${c.slug}`}
                  className="group relative flex h-44 flex-col justify-between overflow-hidden rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-lift animate-fade-up"
                  style={{ backgroundColor: tint.bg, color: tint.fg, animationDelay: `${i * 35}ms` }}
                >
                  <Icon className="absolute -bottom-6 -right-6 h-40 w-40 opacity-[0.12] transition duration-500 group-hover:rotate-6 group-hover:scale-110" strokeWidth={1} aria-hidden />
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-2xl text-charcoal">
                      {c.name}
                      <ArrowUpRight className="h-5 w-5 opacity-0 transition group-hover:opacity-100" aria-hidden />
                    </h2>
                    {c.description && <p className="mt-1 text-sm text-charcoal-soft/80">{c.description}</p>}
                  </div>
                </Link>
              )
            })}
      </div>
    </div>
  )
}
