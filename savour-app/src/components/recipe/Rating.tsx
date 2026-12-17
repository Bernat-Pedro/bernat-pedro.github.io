import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function StarRow({ value, className, size = 'sm' }: { value: number; className?: string; size?: 'sm' | 'md' }) {
  const px = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)))
        return (
          <span key={i} className={cn('relative', px)} aria-hidden>
            <Star className={cn('absolute inset-0 text-cream-300', px)} fill="currentColor" strokeWidth={0} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={cn('text-terracotta-400', px)} fill="currentColor" strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/** Interactive 1–5 picker. */
export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const labels = ['', 'Not for me', 'It was okay', 'Good', 'Really good', 'Absolutely delicious']
  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Your rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={value === i}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            onClick={() => onChange(i)}
            className="rounded p-0.5 transition hover:scale-110"
          >
            <Star
              className={cn('h-7 w-7', i <= value ? 'text-terracotta-400' : 'text-cream-300')}
              fill="currentColor"
              strokeWidth={0}
            />
          </button>
        ))}
      </div>
      {value > 0 && <span className="text-sm font-medium text-stone-warm">{labels[value]}</span>}
    </div>
  )
}
