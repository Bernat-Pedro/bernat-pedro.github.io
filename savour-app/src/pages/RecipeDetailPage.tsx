import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChefHat, Clock, Flame, Gauge, Heart, Lightbulb, Pencil, Printer, RotateCcw, Share2, Trash2, Users, UtensilsCrossed } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { useCookingProgress } from '@/hooks/useCookingProgress'
import { useRecipeInteractions, useRequireAuth, useToggleLike } from '@/hooks/useInteractions'
import { useDeleteRecipe, useRecipe, useSetRecipeStatus } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { DIETARY_LABELS, DIFFICULTY_LABELS } from '@/lib/constants'
import { cn, formatCount, formatDate, formatMinutes } from '@/lib/utils'
import type { RecipeDetail } from '@/types/recipe'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { CookingMode } from '@/components/recipe/CookingMode'
import { IngredientList, ServingsControl } from '@/components/recipe/IngredientList'
import { InstructionList } from '@/components/recipe/InstructionList'
import { StarRow } from '@/components/recipe/Rating'
import { RecipeCover } from '@/components/recipe/RecipeCover'
import { Reviews } from '@/components/recipe/Reviews'
import { SaveButton } from '@/components/recipe/SaveButton'

export function RecipeDetailPage() {
  const { slug } = useParams()
  const { data: recipe, isLoading, isError, refetch } = useRecipe(slug)
  useDocumentTitle(recipe?.title ?? (isLoading ? null : 'Recipe not found'))

  if (isLoading) return <RecipeSkeleton />
  if (isError) return <div className="container-page pt-16"><ErrorState onRetry={() => refetch()} /></div>
  if (!recipe) {
    return (
      <div className="container-page pt-16">
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="We couldn't find that recipe."
          description="It may have been moved back to its author's drafts, or the link isn't quite right."
          action={<ButtonLink to="/explore">Explore recipes</ButtonLink>}
        />
      </div>
    )
  }
  return <RecipeView key={recipe.id} recipe={recipe} />
}

function RecipeView({ recipe }: { recipe: RecipeDetail }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAuthor = user?.id === recipe.author_id
  const progress = useCookingProgress(recipe.id)
  const servings = progress.servings ?? recipe.servings
  const [cooking, setCooking] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const del = useDeleteRecipe()
  const setStatus = useSetRecipeStatus()

  const doneIngredients = recipe.ingredients.filter((i) => progress.checkedIngredients.has(i.id)).length
  const doneSteps = recipe.steps.filter((s) => progress.checkedSteps.has(s.id)).length
  const anyProgress = doneIngredients + doneSteps > 0

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: recipe.title, text: `${recipe.title} on Savour`, url })
      else {
        await navigator.clipboard.writeText(url)
        toast.success('Link copied — send it to someone hungry.')
      }
    } catch {
      /* share sheet dismissed */
    }
  }

  return (
    <article className="pb-8">
      {recipe.status === 'draft' && (
        <div className="no-print border-b border-terracotta-100 bg-terracotta-50">
          <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3 text-sm text-terracotta-700">
            <p>
              <strong>This is a draft.</strong> Only you can see it until you publish.
            </p>
            {isAuthor && (
              <Button size="sm" variant="accent" loading={setStatus.isPending} onClick={() => setStatus.mutate({ id: recipe.id, status: 'published' })}>
                Publish now
              </Button>
            )}
          </div>
        </div>
      )}

      {/* header */}
      <header className="container-page grid gap-10 pt-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:pt-12">
        <div className="order-2 animate-fade-up lg:order-1">
          <div className="flex flex-wrap items-center gap-2">
            {recipe.category && (
              <Link to={`/explore?category=${recipe.category.slug}`} className="eyebrow hover:underline">
                {recipe.category.name}
              </Link>
            )}
            {recipe.cuisine && <span className="eyebrow text-stone-warm">· {recipe.cuisine}</span>}
          </div>
          <h1 className="mt-3 text-balance font-display text-4xl leading-[1.05] text-charcoal sm:text-5xl lg:text-6xl">{recipe.title}</h1>

          {recipe.review_count > 0 && (
            <a href="#reviews" className="mt-4 inline-flex items-center gap-2 text-sm text-stone-warm hover:text-charcoal">
              <StarRow value={Number(recipe.rating_avg)} />
              <span className="font-semibold text-charcoal">{Number(recipe.rating_avg).toFixed(1)}</span>
              <span>({recipe.review_count} {recipe.review_count === 1 ? 'review' : 'reviews'})</span>
            </a>
          )}

          {recipe.description && <p className="mt-5 text-pretty text-lg leading-relaxed text-charcoal-soft">{recipe.description}</p>}

          {recipe.author && (
            <Link to={`/cooks/${recipe.author.username}`} className="mt-6 inline-flex items-center gap-3 rounded-full pr-4 transition hover:bg-white">
              <Avatar src={recipe.author.avatar_url} name={recipe.author.display_name} />
              <span className="text-sm">
                <span className="block font-semibold text-charcoal">{recipe.author.display_name}</span>
                <span className="text-stone-warm">{recipe.published_at ? `Shared ${formatDate(recipe.published_at)}` : `@${recipe.author.username}`}</span>
              </span>
            </Link>
          )}

          {/* actions */}
          <div className="no-print mt-7 flex flex-wrap items-center gap-2.5">
            {recipe.steps.length > 0 && (
              <Button size="lg" onClick={() => setCooking(true)} icon={<ChefHat className="h-5 w-5" />}>
                {doneSteps > 0 && doneSteps < recipe.steps.length ? 'Continue cooking' : 'Start cooking'}
              </Button>
            )}
            {recipe.status === 'published' && <SaveButton recipeId={recipe.id} variant="full" />}
            {recipe.status === 'published' && <LikeButton recipe={recipe} />}
            <IconAction label="Share" onClick={share} icon={<Share2 className="h-4 w-4" />} />
            <IconAction label="Print" onClick={() => window.print()} icon={<Printer className="h-4 w-4" />} />
          </div>

          {isAuthor && (
            <div className="no-print mt-4 flex flex-wrap gap-4 text-sm">
              <Link to={`/recipes/${recipe.slug}/edit`} className="inline-flex items-center gap-1.5 font-semibold text-forest-700 hover:underline">
                <Pencil className="h-4 w-4" /> Edit recipe
              </Link>
              {recipe.status === 'published' && (
                <button onClick={() => setStatus.mutate({ id: recipe.id, status: 'draft' })} className="font-semibold text-stone-warm hover:text-charcoal hover:underline">
                  Unpublish
                </button>
              )}
              <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 font-semibold text-terracotta-600 hover:underline">
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          )}
        </div>

        <div className="order-1 aspect-[4/3] overflow-hidden rounded-[2rem] bg-cream-200 shadow-lift animate-fade-in lg:order-2 lg:aspect-[5/4]">
          <RecipeCover src={recipe.cover_image_url} title={recipe.title} categorySlug={recipe.category?.slug} size="hero" />
        </div>
      </header>

      {/* facts */}
      <div className="container-page mt-10">
        <dl className="grid grid-cols-2 divide-cream-200 rounded-2xl border border-cream-200 bg-white sm:grid-cols-4 sm:divide-x">
          <Fact icon={Clock} label="Prep" value={formatMinutes(recipe.prep_minutes)} />
          <Fact icon={Flame} label="Cook" value={recipe.cook_minutes ? formatMinutes(recipe.cook_minutes) : 'No cooking'} />
          <Fact icon={Users} label="Serves" value={String(recipe.servings)} />
          <Fact icon={Gauge} label="Difficulty" value={DIFFICULTY_LABELS[recipe.difficulty]} />
        </dl>
        {recipe.dietary_tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {recipe.dietary_tags.map((t) => (
              <Link key={t} to={`/explore?diet=${t}`}>
                <Badge>{DIETARY_LABELS[t] ?? t}</Badge>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* body */}
      <div className="container-page mt-14 grid gap-14 lg:grid-cols-[minmax(320px,400px)_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl text-charcoal">Ingredients</h2>
            {recipe.ingredients.length > 0 && (
              <span className="pb-1 text-sm text-stone-warm" aria-live="polite">
                {doneIngredients}/{recipe.ingredients.length} ready
              </span>
            )}
          </div>
          <div className="no-print mt-4">
            <ServingsControl value={servings} base={recipe.servings} onChange={(v) => progress.setServings(v === recipe.servings ? null : v)} />
          </div>
          <div className="mt-4">
            {recipe.ingredients.length ? (
              <IngredientList
                ingredients={recipe.ingredients}
                baseServings={recipe.servings}
                servings={servings}
                checked={progress.checkedIngredients}
                onToggle={progress.toggleIngredient}
              />
            ) : (
              <p className="text-stone-warm">No ingredients listed yet.</p>
            )}
          </div>
          {anyProgress && (
            <button onClick={progress.reset} className="no-print mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-warm hover:text-charcoal">
              <RotateCcw className="h-3.5 w-3.5" /> Clear ticks and start fresh
            </button>
          )}
        </aside>

        <div>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl text-charcoal">Method</h2>
            {recipe.steps.length > 0 && (
              <span className="pb-1 text-sm text-stone-warm">
                {doneSteps}/{recipe.steps.length} steps done
              </span>
            )}
          </div>
          <div className="-mx-4 mt-4 sm:-mx-5">
            {recipe.steps.length ? (
              <InstructionList steps={recipe.steps} checked={progress.checkedSteps} onToggle={progress.toggleStep} />
            ) : (
              <p className="px-5 text-stone-warm">No steps added yet.</p>
            )}
          </div>

          {recipe.tips && (
            <aside className="mt-10 rounded-2xl border border-terracotta-100 bg-terracotta-50/60 p-6">
              <h3 className="flex items-center gap-2 font-display text-xl text-terracotta-700">
                <Lightbulb className="h-5 w-5" aria-hidden /> Cook's notes
              </h3>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-charcoal-soft">{recipe.tips}</p>
            </aside>
          )}

          <div id="reviews" className="mt-16 scroll-mt-24 border-t border-cream-200 pt-12">
            <Reviews recipe={recipe} />
          </div>
        </div>
      </div>

      {cooking && (
        <CookingMode
          recipe={recipe}
          servings={servings}
          checkedSteps={progress.checkedSteps}
          onToggleStep={progress.toggleStep}
          onClose={() => setCooking(false)}
        />
      )}

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this recipe?"
        description={`“${recipe.title}” and its reviews will be removed for good. This can't be undone.`}
        confirmLabel="Delete recipe"
        danger
        loading={del.isPending}
        onConfirm={() =>
          del.mutate(recipe.id, {
            onSuccess: () => navigate('/my-recipes', { replace: true }),
          })
        }
      />
    </article>
  )
}

function LikeButton({ recipe }: { recipe: RecipeDetail }) {
  const requireAuth = useRequireAuth()
  const { data } = useRecipeInteractions(recipe.id)
  const toggle = useToggleLike()
  const liked = data?.liked ?? false
  // Optimistic adjustment until the refreshed count arrives from the server.
  const [{ base, delta }, setLikeState] = useState({ base: recipe.like_count, delta: 0 })
  if (base !== recipe.like_count) setLikeState({ base: recipe.like_count, delta: 0 })
  const count = recipe.like_count + (base === recipe.like_count ? delta : 0)
  const setDelta = (fn: (d: number) => number) => setLikeState((s) => ({ ...s, delta: fn(s.delta) }))

  const onClick = () => {
    if (!requireAuth('Sign in to show some love.')) return
    setDelta((d) => d + (liked ? -1 : 1))
    toggle.mutate({ recipeId: recipe.id, liked: !liked }, { onError: () => setDelta(() => 0) })
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={liked}
      aria-label={liked ? 'Unlike' : 'Like'}
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition active:scale-95',
        liked ? 'border-terracotta-200 bg-terracotta-50 text-terracotta-600' : 'border-cream-300 bg-white text-charcoal hover:border-sage-300',
      )}
    >
      <Heart className={cn('h-4 w-4', liked && 'fill-current')} aria-hidden />
      {formatCount(Math.max(0, count))}
    </button>
  )
}

function IconAction({ label, icon, onClick }: { label: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-cream-300 bg-white text-charcoal-soft transition hover:border-sage-300 hover:text-charcoal"
    >
      {icon}
    </button>
  )
}

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4">
      <Icon className="h-5 w-5 shrink-0 text-forest-600" aria-hidden />
      <div>
        <dt className="text-xs font-semibold uppercase tracking-wider text-stone-warm">{label}</dt>
        <dd className="font-semibold text-charcoal">{value}</dd>
      </div>
    </div>
  )
}

function RecipeSkeleton() {
  return (
    <div className="container-page grid gap-10 pt-12 lg:grid-cols-[1fr_1.1fr]" aria-busy>
      <div className="space-y-5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-11 w-64 rounded-full" />
      </div>
      <Skeleton className="aspect-[5/4] rounded-[2rem]" />
    </div>
  )
}
