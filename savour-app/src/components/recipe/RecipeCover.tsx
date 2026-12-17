import { useState } from 'react'
import { CATEGORY_ICONS, CATEGORY_TINTS, DEFAULT_TINT } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { ChefHat } from 'lucide-react'

/**
 * Recipe photo, or — when there isn't one — a designed cover in the category's
 * colours so the grid never looks broken.
 */
export function RecipeCover({
  src,
  title,
  categorySlug,
  className,
  size = 'card',
}: {
  src: string | null | undefined
  title: string
  categorySlug?: string | null
  className?: string
  size?: 'card' | 'hero'
}) {
  const [failed, setFailed] = useState(false)
  const tint = (categorySlug && CATEGORY_TINTS[categorySlug]) || DEFAULT_TINT
  const Icon = (categorySlug && CATEGORY_ICONS[categorySlug]) || ChefHat

  if (src && !failed) {
    // Unsplash can resize on the fly: cards get a lighter image than the big recipe header.
    const sized = size === 'card' && src.includes('images.unsplash.com') ? src.replace(/([?&])w=\d+/, '$1w=640') : src
    return (
      <img
        src={sized}
        alt={title}
        loading={size === 'hero' ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={cn('h-full w-full object-cover', className)}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={title}
      className={cn('relative flex h-full w-full items-center justify-center overflow-hidden', className)}
      style={{ backgroundColor: tint.bg, color: tint.fg }}
    >
      {/* soft concentric rings, like a plate seen from above */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.18]" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <circle cx="200" cy="150" r="70" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="150" r="110" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="150" r="150" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="200" cy="150" r="190" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      <div className="relative flex flex-col items-center gap-3 px-6 text-center">
        <Icon className={size === 'hero' ? 'h-14 w-14' : 'h-10 w-10'} strokeWidth={1.4} aria-hidden />
        {size === 'hero' && (
          <span className="max-w-xs font-display text-2xl italic leading-tight opacity-80">{title}</span>
        )}
      </div>
    </div>
  )
}
