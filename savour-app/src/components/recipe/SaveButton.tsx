import { Bookmark } from 'lucide-react'
import { useRequireAuth, useSavedIds, useToggleSave } from '@/hooks/useInteractions'
import { cn } from '@/lib/utils'

/** Bookmark toggle. Works anywhere a recipe appears. */
export function SaveButton({
  recipeId,
  variant = 'floating',
  className,
}: {
  recipeId: string
  variant?: 'floating' | 'full'
  className?: string
}) {
  const requireAuth = useRequireAuth()
  const { data: savedIds } = useSavedIds()
  const toggle = useToggleSave()
  const saved = savedIds?.has(recipeId) ?? false

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!requireAuth('Sign in to save recipes to your cookbook.')) return
    toggle.mutate({ recipeId, saved: !saved })
  }

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={cn(
          'inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[15px] font-semibold transition active:scale-[0.98]',
          saved
            ? 'border-forest-700 bg-forest-700 text-cream-50 hover:bg-forest-800'
            : 'border-cream-300 bg-white text-charcoal hover:border-sage-300',
          className,
        )}
      >
        <Bookmark className={cn('h-4 w-4', saved && 'fill-current')} aria-hidden />
        {saved ? 'Saved' : 'Save'}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from cookbook' : 'Save to cookbook'}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-full shadow-card backdrop-blur transition hover:scale-105 active:scale-95',
        saved ? 'bg-forest-700 text-cream-50' : 'bg-white/90 text-charcoal hover:text-forest-700',
        className,
      )}
    >
      <Bookmark className={cn('h-[18px] w-[18px]', saved && 'fill-current')} aria-hidden />
    </button>
  )
}
