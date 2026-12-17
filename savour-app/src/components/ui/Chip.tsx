import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  icon?: ReactNode
}

/** Toggleable pill, used for filters and dietary tags. */
export function Chip({ active, icon, className, children, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition',
        active
          ? 'border-forest-700 bg-forest-700 text-cream-50 shadow-sm'
          : 'border-cream-300 bg-white text-charcoal-soft hover:border-sage-300 hover:text-charcoal',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
