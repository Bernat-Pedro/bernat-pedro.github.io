import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useAuthorRecipes, useDeleteRecipe, useSetRecipeStatus } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { cn, formatCount, formatRelative } from '@/lib/utils'
import type { RecipeSummary } from '@/types/recipe'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { RecipeCover } from '@/components/recipe/RecipeCover'

type Tab = 'all' | 'published' | 'draft'

export function MyRecipesPage() {
  useDocumentTitle('Your recipes')
  const { user } = useAuth()
  const { data, isLoading, isError, refetch } = useAuthorRecipes(user?.id, true)
  const [tab, setTab] = useState<Tab>('all')
  const [toDelete, setToDelete] = useState<RecipeSummary | null>(null)
  const del = useDeleteRecipe()
  const setStatus = useSetRecipeStatus()

  const counts = {
    all: data?.length ?? 0,
    published: data?.filter((r) => r.status === 'published').length ?? 0,
    draft: data?.filter((r) => r.status === 'draft').length ?? 0,
  }
  const shown = data?.filter((r) => tab === 'all' || r.status === tab) ?? []

  return (
    <div className="container-page pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your kitchen</p>
          <h1 className="mt-2 font-display text-5xl text-charcoal sm:text-6xl">Your recipes.</h1>
        </div>
        <ButtonLink to="/create" icon={<Plus className="h-4 w-4" />}>
          Share a recipe
        </ButtonLink>
      </div>

      <div role="tablist" aria-label="Filter your recipes" className="mt-8 flex gap-1 border-b border-cream-200">
        {(['all', 'published', 'draft'] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              '-mb-px border-b-2 px-4 py-3 text-[15px] font-semibold capitalize transition',
              tab === t ? 'border-forest-700 text-forest-800' : 'border-transparent text-stone-warm hover:text-charcoal',
            )}
          >
            {t === 'draft' ? 'Drafts' : t} <span className="ml-1 text-sm font-normal text-stone-warm">{counts[t]}</span>
          </button>
        ))}
      </div>

      <div className="mt-8">
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        ) : !data?.length ? (
          <EmptyState
            icon={<NotebookPen className="h-6 w-6" />}
            title="Your first recipe starts here."
            description="That dish everyone asks you to make? Write it down and share it with Savour."
            action={<ButtonLink to="/create">Share something delicious</ButtonLink>}
          />
        ) : !shown.length ? (
          <p className="text-stone-warm">{tab === 'draft' ? 'No drafts — everything is out in the world.' : 'Nothing published yet.'}</p>
        ) : (
          <ul className="divide-y divide-cream-200 rounded-2xl border border-cream-200 bg-white">
            {shown.map((r) => (
              <li key={r.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link to={`/recipes/${r.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl">
                    <RecipeCover src={r.cover_image_url} title={r.title} categorySlug={r.category?.slug} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-display text-lg text-charcoal">{r.title}</p>
                      {r.status === 'draft' ? <Badge tone="terracotta">Draft</Badge> : <Badge>Published</Badge>}
                    </div>
                    <p className="mt-0.5 text-sm text-stone-warm">
                      {r.status === 'published'
                        ? `${formatCount(r.save_count)} saves · ${formatCount(r.like_count)} likes · ${r.review_count} reviews`
                        : `Last edited ${formatRelative(r.updated_at)}`}
                    </p>
                  </div>
                </Link>
                <div className="flex shrink-0 items-center gap-2">
                  {r.status === 'draft' ? (
                    <Button size="sm" variant="accent" loading={setStatus.isPending && setStatus.variables?.id === r.id} onClick={() => setStatus.mutate({ id: r.id, status: 'published' })}>
                      Publish
                    </Button>
                  ) : (
                    <ButtonLink to={`/recipes/${r.slug}`} size="sm" variant="ghost" icon={<Eye className="h-4 w-4" />}>
                      View
                    </ButtonLink>
                  )}
                  <ButtonLink to={`/recipes/${r.slug}/edit`} size="sm" variant="outline" icon={<Pencil className="h-4 w-4" />}>
                    Edit
                  </ButtonLink>
                  <button
                    onClick={() => setToDelete(r)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-stone-warm hover:bg-terracotta-50 hover:text-terracotta-600"
                    aria-label={`Delete ${r.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete this recipe?"
        description={toDelete ? `“${toDelete.title}” will be removed for good, along with its reviews. This can't be undone.` : undefined}
        confirmLabel="Delete recipe"
        danger
        loading={del.isPending}
        onConfirm={() => toDelete && del.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })}
      />
    </div>
  )
}
