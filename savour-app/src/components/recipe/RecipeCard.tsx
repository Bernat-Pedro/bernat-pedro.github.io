import { Link } from 'react-router-dom'
import { Clock, Heart, Star } from 'lucide-react'
import { DIFFICULTY_LABELS } from '@/lib/constants'
import { cn, formatCount, formatMinutes } from '@/lib/utils'
import type { RecipeSummary } from '@/types/recipe'
import { Avatar } from '@/components/ui/Avatar'
import { Badge, Skeleton } from '@/components/ui/Feedback'
import { RecipeCover } from './RecipeCover'
import { SaveButton } from './SaveButton'

export function RecipeCard({
  recipe,
  className,
  showAuthor = true,
}: {
  recipe: RecipeSummary
  className?: string
  showAuthor?: boolean
}) {
  const isDraft = recipe.status === 'draft'
  return (
    <article className={cn('group relative flex flex-col', className)}>
      <Link
        to={`/recipes/${recipe.slug}`}
        className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-cream-200"
        aria-label={recipe.title}
      >
        <RecipeCover
          src={recipe.cover_image_url}
          title={recipe.title}
          categorySlug={recipe.category?.slug}
          className="transition duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            {isDraft && <Badge tone="terracotta">Draft</Badge>}
            {recipe.category && <Badge tone="white">{recipe.category.name}</Badge>}
          </div>
        </div>
      </Link>

      {!isDraft && (
        <div className="absolute right-3 top-3">
          <SaveButton recipeId={recipe.id} />
        </div>
      )}

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center gap-3 text-xs font-medium text-stone-warm">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {formatMinutes(recipe.total_minutes)}
          </span>
          <span aria-hidden>·</span>
          <span>{DIFFICULTY_LABELS[recipe.difficulty]}</span>
          {recipe.review_count > 0 && (
            <>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1 text-charcoal-soft">
                <Star className="h-3.5 w-3.5 text-terracotta-400" fill="currentColor" strokeWidth={0} aria-hidden />
                {Number(recipe.rating_avg).toFixed(1)}
                <span className="text-stone-warm">({recipe.review_count})</span>
              </span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-xl leading-snug text-charcoal">
          <Link to={`/recipes/${recipe.slug}`} className="decoration-terracotta-300 decoration-2 underline-offset-4 hover:underline">
            {recipe.title}
          </Link>
        </h3>

        {showAuthor && recipe.author && (
          <div className="mt-auto flex items-center justify-between pt-3">
            <Link
              to={`/cooks/${recipe.author.username}`}
              className="flex min-w-0 items-center gap-2 text-sm text-charcoal-soft hover:text-forest-700"
            >
              <Avatar src={recipe.author.avatar_url} name={recipe.author.display_name} size="xs" className="ring-0" />
              <span className="truncate">{recipe.author.display_name}</span>
            </Link>
            {recipe.like_count > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-stone-warm">
                <Heart className="h-3.5 w-3.5" aria-hidden />
                {formatCount(recipe.like_count)}
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export function RecipeCardSkeleton() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-[4/3] rounded-2xl" />
      <Skeleton className="mt-4 h-3 w-1/3" />
      <Skeleton className="mt-3 h-5 w-4/5" />
      <Skeleton className="mt-4 h-4 w-1/2" />
    </div>
  )
}

export function RecipeGrid({
  recipes,
  loading,
  skeletonCount = 6,
  showAuthor,
  className,
}: {
  recipes?: RecipeSummary[]
  loading?: boolean
  skeletonCount?: number
  showAuthor?: boolean
  className?: string
}) {
  return (
    <div className={cn('grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {loading
        ? Array.from({ length: skeletonCount }, (_, i) => <RecipeCardSkeleton key={i} />)
        : recipes?.map((r, i) => (
            <div key={r.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <RecipeCard recipe={r} showAuthor={showAuthor} />
            </div>
          ))}
    </div>
  )
}
