import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageCircle, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { queryKeys } from '@/lib/queryClient'
import { errorMessage, formatRelative, pluralize } from '@/lib/utils'
import { reviewSchema } from '@/schemas/recipe'
import { deleteReview, fetchReviews, upsertReview } from '@/services/reviews'
import type { RecipeDetail } from '@/types/recipe'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Feedback'
import { Textarea } from '@/components/ui/Field'
import { StarInput, StarRow } from './Rating'

export function Reviews({ recipe }: { recipe: RecipeDetail }) {
  const { user } = useAuth()
  const qc = useQueryClient()
  const { data: reviews, isLoading } = useQuery({
    queryKey: queryKeys.reviews(recipe.id),
    queryFn: () => fetchReviews(recipe.id),
  })

  const mine = reviews?.find((r) => r.user_id === user?.id)
  const others = reviews?.filter((r) => r.user_id !== user?.id) ?? []
  const isAuthor = user?.id === recipe.author_id
  const canReview = recipe.status === 'published' && !isAuthor

  const [rating, setRating] = useState(0)
  const [body, setBody] = useState('')
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (mine) {
      setRating(mine.rating)
      setBody(mine.body ?? '')
    }
  }, [mine])

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: queryKeys.reviews(recipe.id) })
    qc.invalidateQueries({ queryKey: queryKeys.recipes.detail(recipe.slug) })
  }

  const save = useMutation({
    mutationFn: () => upsertReview({ recipeId: recipe.id, userId: user!.id, rating, body }),
    onSuccess: () => {
      invalidate()
      setEditing(false)
      toast.success(mine ? 'Review updated.' : 'Thanks for sharing how it went!')
    },
    onError: (e) => toast.error(errorMessage(e, "We couldn't post your review.")),
  })

  const remove = useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: () => {
      invalidate()
      setRating(0)
      setBody('')
      toast.success('Review removed.')
    },
    onError: (e) => toast.error(errorMessage(e)),
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = reviewSchema.safeParse({ rating, body })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your review.')
      return
    }
    setError(null)
    save.mutate()
  }

  const showForm = canReview && user && (!mine || editing)

  return (
    <section aria-labelledby="reviews-heading" className="no-print">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-heading" className="font-display text-3xl text-charcoal">
            Reviews
          </h2>
          {recipe.review_count > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm text-stone-warm">
              <StarRow value={Number(recipe.rating_avg)} size="md" />
              <span className="font-semibold text-charcoal">{Number(recipe.rating_avg).toFixed(1)}</span>
              <span>· {pluralize(recipe.review_count, 'review')}</span>
            </div>
          )}
        </div>
      </div>

      {/* write a review */}
      {canReview && !user && (
        <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl bg-sage-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-charcoal-soft">Cooked this? Tell other cooks how it went.</p>
          <ButtonLink to="/login" state={{ from: `/recipes/${recipe.slug}` }} variant="primary" size="sm">
            Sign in to review
          </ButtonLink>
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="card mt-6 space-y-4 p-5 sm:p-6">
          <p className="font-semibold text-charcoal">{mine ? 'Edit your review' : 'Cooked this? How did it turn out?'}</p>
          <StarInput value={rating} onChange={setRating} />
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Any tweaks you made, or tips for the next cook? (optional)"
            maxLength={1500}
            aria-label="Your review"
          />
          {error && (
            <p role="alert" className="text-sm text-terracotta-600">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            {editing && (
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
            <Button type="submit" size="sm" loading={save.isPending}>
              {mine ? 'Update review' : 'Post review'}
            </Button>
          </div>
        </form>
      )}

      {/* list */}
      <div className="mt-8 space-y-6">
        {isLoading &&
          [0, 1].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}

        {mine && !editing && (
          <ReviewItem review={mine} isMine onEdit={() => setEditing(true)} onDelete={() => remove.mutate(mine.id)} deleting={remove.isPending} />
        )}
        {others.map((r) => (
          <ReviewItem key={r.id} review={r} />
        ))}

        {!isLoading && !reviews?.length && (
          <div className="flex items-center gap-3 text-stone-warm">
            <MessageCircle className="h-5 w-5" aria-hidden />
            <p>{isAuthor ? 'No reviews yet. Share your recipe and they will start coming in.' : 'No reviews yet — be the first to cook it.'}</p>
          </div>
        )}
      </div>
    </section>
  )
}

function ReviewItem({
  review,
  isMine,
  onEdit,
  onDelete,
  deleting,
}: {
  review: NonNullable<Awaited<ReturnType<typeof fetchReviews>>>[number]
  isMine?: boolean
  onEdit?: () => void
  onDelete?: () => void
  deleting?: boolean
}) {
  return (
    <article className="flex gap-4">
      <Link to={review.author ? `/cooks/${review.author.username}` : '#'}>
        <Avatar src={review.author?.avatar_url} name={review.author?.display_name} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link to={review.author ? `/cooks/${review.author.username}` : '#'} className="font-semibold text-charcoal hover:text-forest-700">
            {review.author?.display_name ?? 'A Savour cook'}
          </Link>
          {isMine && <span className="text-xs font-semibold uppercase tracking-wide text-forest-600">You</span>}
          <StarRow value={review.rating} />
          <span className="text-xs text-stone-warm">{formatRelative(review.created_at)}</span>
        </div>
        {review.body && <p className="mt-1.5 whitespace-pre-line leading-relaxed text-charcoal-soft">{review.body}</p>}
        {isMine && (
          <div className="mt-2 flex gap-4 text-sm">
            <button onClick={onEdit} className="font-semibold text-forest-700 hover:underline">
              Edit
            </button>
            <button onClick={onDelete} disabled={deleting} className="inline-flex items-center gap-1 font-semibold text-terracotta-600 hover:underline">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
