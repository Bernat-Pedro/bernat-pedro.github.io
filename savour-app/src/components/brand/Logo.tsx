import { cn } from '@/lib/utils'

/**
 * The Savour symbol: a bowl with an S-shaped curl of steam rising from it.
 * `tone="light"` is for dark backgrounds.
 */
export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const plate = tone === 'dark' ? '#1E4632' : '#FAF6EE'
  const bowl = tone === 'dark' ? '#FAF6EE' : '#1E4632'
  return (
    <svg viewBox="0 0 64 64" className={cn('h-8 w-8 shrink-0', className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill={plate} />
      <path d="M13 36h38a19 19 0 0 1-38 0z" fill={bowl} />
      <path
        d="M35 9c-7 3.2-7 8.6-1 11.6s6 8.6-1 11.6"
        fill="none"
        stroke="#D6845F"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Wordmark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span
      className={cn(
        'font-display text-[1.6rem] font-semibold leading-none tracking-[-0.035em]',
        tone === 'dark' ? 'text-forest-800' : 'text-cream-50',
        className,
      )}
      style={{ fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1" }}
    >
      Savour
      <span className="text-terracotta-400">.</span>
    </span>
  )
}

export function Logo({
  className,
  tone = 'dark',
  showMark = true,
}: {
  className?: string
  tone?: 'dark' | 'light'
  showMark?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {showMark && <LogoMark tone={tone} />}
      <Wordmark tone={tone} />
    </span>
  )
}
