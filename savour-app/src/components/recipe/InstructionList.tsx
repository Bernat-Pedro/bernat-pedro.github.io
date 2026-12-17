import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Step } from '@/types/recipe'
import { StepTimer } from './StepTimer'

export function InstructionList({
  steps,
  checked,
  onToggle,
}: {
  steps: Step[]
  checked: Set<string>
  onToggle: (id: string) => void
}) {
  return (
    <ol className="space-y-2">
      {steps.map((step, i) => {
        const done = checked.has(step.id)
        return (
          <li
            key={step.id}
            className={cn('flex gap-4 rounded-2xl p-4 transition sm:gap-5 sm:p-5', done ? 'bg-sage-50' : 'hover:bg-white')}
          >
            <button
              type="button"
              onClick={() => onToggle(step.id)}
              aria-pressed={done}
              aria-label={done ? `Mark step ${i + 1} as not done` : `Mark step ${i + 1} as done`}
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold transition',
                done ? 'bg-forest-600 text-white' : 'bg-forest-50 text-forest-700 ring-1 ring-forest-100 hover:bg-forest-100',
              )}
            >
              {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </button>
            <div className="min-w-0 flex-1 pt-1">
              <p
                className={cn(
                  'whitespace-pre-line text-[16px] leading-[1.75] text-charcoal-soft transition',
                  done && 'text-stone-light',
                )}
              >
                {step.instruction}
              </p>
              {step.timer_minutes && (
                <div className="mt-3">
                  <StepTimer minutes={step.timer_minutes} />
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
