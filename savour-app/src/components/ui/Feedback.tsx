import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LogoMark } from '@/components/brand/Logo'

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-forest-600" aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** Branded full-page loader. */
export function PageLoader({ message = 'Warming up the kitchen…' }: { message?: string }) {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center animate-fade-in">
      <LogoMark className="h-12 w-12 animate-pulse" />
      <p className="font-display text-lg text-forest-800">{message}</p>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-xl bg-cream-200', className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/50 to-transparent" />
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-dashed border-sage-300 bg-white/60 px-6 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-forest-700">
          {icon}
        </div>
      )}
      <h3 className="font-display text-2xl text-charcoal">{title}</h3>
      {description && <p className="mt-2 max-w-md text-pretty text-stone-warm">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-terracotta-100 bg-terracotta-50 px-6 py-8 text-center">
      <p className="font-display text-xl text-terracotta-700">Something's gone a bit wrong.</p>
      <p className="mt-1 text-sm text-terracotta-700/80">{message ?? "We couldn't load this right now."}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 text-sm font-semibold text-terracotta-700 underline underline-offset-4">
          Try again
        </button>
      )}
    </div>
  )
}

export function Badge({
  children,
  tone = 'sage',
  className,
}: {
  children: ReactNode
  tone?: 'sage' | 'cream' | 'terracotta' | 'forest' | 'white'
  className?: string
}) {
  const tones = {
    sage: 'bg-sage-100 text-forest-800',
    cream: 'bg-cream-200 text-charcoal-soft',
    terracotta: 'bg-terracotta-50 text-terracotta-700',
    forest: 'bg-forest-700 text-cream-50',
    white: 'bg-white/90 text-charcoal backdrop-blur',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}
