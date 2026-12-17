import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookmarkCheck, Camera, ChefHat, ListChecks, Refrigerator, Search, Sparkles } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useCategories, useFollowingFeed, useRecipeList } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { CATEGORY_ICONS, CATEGORY_TINTS, DEFAULT_TINT } from '@/lib/constants'
import { formatMinutes } from '@/lib/utils'
import type { RecipeSummary } from '@/types/recipe'
import { ButtonLink } from '@/components/ui/Button'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { RecipeGrid } from '@/components/recipe/RecipeCard'
import { RecipeCover } from '@/components/recipe/RecipeCover'
import { LogoMark } from '@/components/brand/Logo'

export function HomePage() {
  useDocumentTitle(null)
  const { user, profile } = useAuth()
  const latest = useRecipeList({ sort: 'newest' }, 6)
  const loved = useRecipeList({ sort: 'popular' }, 4)
  const quick = useRecipeList({ sort: 'quickest', maxMinutes: 30 }, 3)
  const feed = useFollowingFeed(user?.id)

  const featured = loved.data?.[0] ?? latest.data?.[0]

  return (
    <>
      <Hero featured={featured} loading={loved.isLoading && latest.isLoading} />

      <div className="container-page space-y-24 pt-20">
        <CategoryRail />

        <FridgeCallout />

        {user && feed.data && feed.data.length > 0 && (
          <Section eyebrow="Your people" title="Fresh from cooks you follow" link={{ to: '/explore', label: 'Explore more' }}>
            <RecipeGrid recipes={feed.data.slice(0, 3)} />
          </Section>
        )}

        <Section eyebrow="Just in" title="New on Savour" link={{ to: '/explore?sort=newest', label: 'See all new recipes' }}>
          {latest.isError ? (
            <ErrorState onRetry={() => latest.refetch()} />
          ) : latest.data && latest.data.length === 0 ? (
            <FirstRecipePrompt />
          ) : (
            <RecipeGrid recipes={latest.data} loading={latest.isLoading} />
          )}
        </Section>

        {quick.data && quick.data.length > 0 && (
          <section className="overflow-hidden rounded-[2rem] bg-forest-800 px-6 py-12 text-cream-50 sm:px-12 sm:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-terracotta-300">On the table in 30</p>
                <h2 className="mt-2 font-display text-4xl text-cream-50">Short on time, not on flavour.</h2>
              </div>
              <Link to="/explore?maxMinutes=30&sort=quickest" className="inline-flex items-center gap-1.5 font-semibold text-cream-100 hover:text-white">
                More quick recipes <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {quick.data.map((r) => (
                <QuickCard key={r.id} recipe={r} />
              ))}
            </div>
          </section>
        )}

        {loved.data && loved.data.length > 1 && (
          <Section eyebrow="Community favourites" title="Most loved right now" link={{ to: '/explore?sort=popular', label: 'See all favourites' }}>
            <RecipeGrid recipes={loved.data.slice(0, 3)} />
          </Section>
        )}

        <HowItWorks signedIn={Boolean(profile)} />
      </div>
    </>
  )
}

function Hero({ featured, loading }: { featured?: RecipeSummary; loading: boolean }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const suggestions = ['pasta', 'chicken', 'vegan', 'banana bread', 'soup']

  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid items-center gap-12 pb-8 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div className="animate-fade-up">
          <p className="eyebrow">A community of home cooks</p>
          <h1 className="mt-4 text-balance font-display text-5xl leading-[1.02] text-charcoal sm:text-6xl lg:text-7xl">
            Discover something <em className="text-forest-700">delicious.</em>
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-stone-warm">
            Find your next favourite recipe, share your creations, and bring people together through food.
          </p>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : '/explore')
            }}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-cream-300 bg-white p-1.5 pl-5 shadow-card focus-within:border-forest-500 focus-within:ring-4 focus-within:ring-forest-500/10"
          >
            <Search className="h-5 w-5 shrink-0 text-stone-warm" aria-hidden />
            <label className="sr-only" htmlFor="hero-search">
              Search recipes
            </label>
            <input
              id="hero-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="What are you in the mood for?"
              className="min-w-0 flex-1 bg-transparent py-2 text-base placeholder:text-stone-light focus:outline-none"
            />
            <button type="submit" className="rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-cream-50 transition hover:bg-forest-800">
              Search
            </button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-stone-warm">
            <span>Try</span>
            {suggestions.map((s) => (
              <Link key={s} to={`/explore?q=${encodeURIComponent(s)}`} className="rounded-full bg-cream-200 px-3 py-1 text-charcoal-soft transition hover:bg-sage-100 hover:text-forest-800">
                {s}
              </Link>
            ))}
          </div>
        </div>

        {/* featured recipe */}
        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="absolute -right-10 -top-10 hidden h-72 w-72 rounded-full bg-sage-200/60 blur-3xl lg:block" aria-hidden />
          {loading ? (
            <Skeleton className="aspect-[4/5] w-full rounded-[2rem]" />
          ) : featured ? (
            <Link to={`/recipes/${featured.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift sm:aspect-[5/5] lg:aspect-[4/5]">
              <RecipeCover src={featured.cover_image_url} title={featured.title} categorySlug={featured.category?.slug} size="hero" className="transition duration-700 group-hover:scale-[1.03]" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-5 backdrop-blur">
                <p className="eyebrow">Featured recipe</p>
                <p className="mt-1.5 font-display text-2xl leading-tight text-charcoal">{featured.title}</p>
                <p className="mt-1 text-sm text-stone-warm">
                  {formatMinutes(featured.total_minutes)} · by {featured.author?.display_name ?? 'a Savour cook'}
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex aspect-[4/5] flex-col items-center justify-center rounded-[2rem] bg-forest-800 p-10 text-center text-cream-50">
              <LogoMark tone="light" className="h-14 w-14" />
              <p className="mt-6 font-display text-3xl">The kitchen is open.</p>
              <p className="mt-2 text-cream-200/80">Be the first to share a recipe.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function CategoryRail() {
  const { data: categories, isLoading } = useCategories()
  return (
    <section aria-labelledby="cat-heading">
      <div className="flex items-end justify-between gap-4">
        <h2 id="cat-heading" className="font-display text-3xl text-charcoal sm:text-4xl">
          What are we cooking?
        </h2>
        <Link to="/categories" className="hidden items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline sm:inline-flex">
          All categories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="scrollbar-none -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-6 xl:grid-cols-11">
        {isLoading
          ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-28 w-28 shrink-0 sm:w-auto" />)
          : categories?.map((c) => {
              const Icon = CATEGORY_ICONS[c.slug] ?? ChefHat
              const tint = CATEGORY_TINTS[c.slug] ?? DEFAULT_TINT
              return (
                <Link
                  key={c.id}
                  to={`/explore?category=${c.slug}`}
                  className="group flex w-28 shrink-0 flex-col items-center gap-3 rounded-2xl border border-transparent bg-white px-2 py-5 text-center shadow-card transition hover:-translate-y-0.5 hover:border-sage-200 sm:w-auto"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full transition group-hover:scale-110" style={{ backgroundColor: tint.bg, color: tint.fg }}>
                    <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <span className="text-sm font-semibold leading-tight text-charcoal">{c.name}</span>
                </Link>
              )
            })}
      </div>
    </section>
  )
}

function FridgeCallout() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-sage-200 bg-gradient-to-br from-sage-100 via-cream-50 to-terracotta-50 px-6 py-10 sm:px-12">
      <Refrigerator className="absolute -bottom-10 -right-6 h-56 w-56 text-sage-300/40" strokeWidth={1} aria-hidden />
      <div className="relative max-w-xl">
        <p className="eyebrow">New · Fridge mode</p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-charcoal sm:text-4xl">Not sure what to cook? Show us your fridge.</h2>
        <p className="mt-3 text-stone-warm">
          Snap a photo of what you've got and we'll find the recipes you can make right now, plus the ones you're one or two ingredients away from.
        </p>
        <ButtonLink to="/fridge" className="mt-6" icon={<Camera className="h-4 w-4" />}>
          Scan my fridge
        </ButtonLink>
      </div>
    </section>
  )
}

function QuickCard({ recipe }: { recipe: RecipeSummary }) {
  return (
    <Link to={`/recipes/${recipe.slug}`} className="group flex items-center gap-4 rounded-2xl bg-forest-700/60 p-3 transition hover:bg-forest-700">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl">
        <RecipeCover src={recipe.cover_image_url} title={recipe.title} categorySlug={recipe.category?.slug} />
      </div>
      <div className="min-w-0">
        <p className="font-display text-lg leading-snug text-cream-50 group-hover:underline">{recipe.title}</p>
        <p className="mt-1 text-sm text-cream-200/75">{formatMinutes(recipe.total_minutes)} from start to finish</p>
      </div>
    </Link>
  )
}

function Section({
  eyebrow,
  title,
  link,
  children,
}: {
  eyebrow: string
  title: string
  link?: { to: string; label: string }
  children: React.ReactNode
}) {
  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 font-display text-3xl text-charcoal sm:text-4xl">{title}</h2>
        </div>
        {link && (
          <Link to={link.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline">
            {link.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

function FirstRecipePrompt() {
  return (
    <div className="rounded-3xl border border-dashed border-sage-300 bg-white/60 px-6 py-14 text-center">
      <p className="font-display text-2xl">The first page of a great cookbook.</p>
      <p className="mt-2 text-stone-warm">No recipes yet. Share the dish you're proudest of and get things started.</p>
      <ButtonLink to="/create" className="mt-6">
        Share something delicious
      </ButtonLink>
    </div>
  )
}

function HowItWorks({ signedIn }: { signedIn: boolean }) {
  const items = [
    { icon: Search, title: 'Discover', body: 'Search by dish, ingredient or how much time you have. Filter for the way you eat.' },
    { icon: ListChecks, title: 'Cook with confidence', body: 'Scale servings, tick off ingredients as you go, and follow each step with built-in timers.' },
    { icon: BookmarkCheck, title: 'Keep your favourites', body: 'Save recipes to your cookbook so the good ones are always a tap away.' },
    { icon: Sparkles, title: 'Share your own', body: "Publish the recipes you've perfected and see how other cooks get on with them." },
  ]
  return (
    <section className="rounded-[2rem] bg-white px-6 py-14 shadow-card sm:px-12">
      <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="eyebrow">How Savour works</p>
          <h2 className="mt-2 font-display text-4xl leading-tight text-charcoal">Made for real kitchens.</h2>
          <p className="mt-4 text-stone-warm">Messy counters, hungry people and all.</p>
          <ButtonLink to={signedIn ? '/create' : '/signup'} className="mt-8">
            {signedIn ? 'Share something delicious' : 'Join Savour — it’s free'}
          </ButtonLink>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          {items.map(({ icon: Icon, title, body }) => (
            <div key={title}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-forest-700">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-display text-xl">{title}</h3>
              <p className="mt-1.5 leading-relaxed text-stone-warm">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
