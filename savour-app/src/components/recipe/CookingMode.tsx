import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Check, ListChecks, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { RecipeDetail } from '@/types/recipe'
import { Button } from '@/components/ui/Button'
import { IngredientLine } from './IngredientList'
import { StepTimer } from './StepTimer'

interface WakeLockSentinelLike {
  release: () => Promise<void>
}

/** Keeps the screen on while cooking, where the browser supports it. */
function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    let lock: WakeLockSentinelLike | null = null
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }
    nav.wakeLock?.request('screen').then((l) => (lock = l)).catch(() => {})
    return () => {
      lock?.release().catch(() => {})
    }
  }, [active])
}

/**
 * Full-screen, distraction-free cooking: one step at a time, big type,
 * timers, ingredients a tap away, and arrow-key navigation.
 */
export function CookingMode({
  recipe,
  servings,
  checkedSteps,
  onToggleStep,
  onClose,
}: {
  recipe: RecipeDetail
  servings: number
  checkedSteps: Set<string>
  onToggleStep: (id: string) => void
  onClose: () => void
}) {
  const steps = recipe.steps
  const firstUndone = Math.max(0, steps.findIndex((s) => !checkedSteps.has(s.id)))
  const [index, setIndex] = useState(firstUndone)
  const [showIngredients, setShowIngredients] = useState(false)
  const finished = index >= steps.length
  const step = steps[index]

  useWakeLock(true)

  const next = useCallback(() => {
    if (step && !checkedSteps.has(step.id)) onToggleStep(step.id)
    setIndex((i) => Math.min(steps.length, i + 1))
  }, [step, checkedSteps, onToggleStep, steps.length])

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [next, prev, onClose])

  const progress = steps.length ? Math.min(index, steps.length) / steps.length : 0

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Cooking ${recipe.title}`} className="fixed inset-0 z-50 flex flex-col bg-cream-50 animate-fade-in">
      {/* header */}
      <header className="flex items-center justify-between gap-4 border-b border-cream-200 px-4 py-3 sm:px-8">
        <div className="min-w-0">
          <p className="eyebrow">Let's get cooking.</p>
          <p className="truncate font-display text-lg text-charcoal">{recipe.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" icon={<ListChecks className="h-4 w-4" />} onClick={() => setShowIngredients((v) => !v)}>
            <span className="hidden sm:inline">Ingredients</span>
          </Button>
          <button onClick={onClose} className="rounded-full p-2 text-stone-warm hover:bg-cream-200 hover:text-charcoal" aria-label="Exit cooking mode">
            <X className="h-6 w-6" />
          </button>
        </div>
      </header>
      <div className="h-1 bg-cream-200">
        <div className="h-full bg-terracotta-400 transition-all duration-500" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="relative flex flex-1 overflow-hidden">
        {/* main step */}
        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-10">
          {finished ? (
            <div className="max-w-xl text-center animate-fade-up">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-forest-700 text-cream-50">
                <Check className="h-8 w-8" strokeWidth={2.5} />
              </div>
              <h2 className="font-display text-4xl text-charcoal sm:text-5xl">Time to eat.</h2>
              <p className="mt-4 text-lg text-stone-warm">
                Every step is done. Enjoy it — and if you loved it, leave a review so other cooks know.
              </p>
              <div className="mt-8 flex justify-center gap-3">
                <Button variant="outline" onClick={() => setIndex(steps.length - 1)}>
                  Back to last step
                </Button>
                <Button onClick={onClose}>Finish</Button>
              </div>
            </div>
          ) : step ? (
            <div key={step.id} className="w-full max-w-3xl animate-fade-up">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest-600">
                Step {index + 1} of {steps.length}
              </p>
              <p className="mt-5 whitespace-pre-line font-display text-[1.75rem] leading-[1.4] text-charcoal sm:text-4xl sm:leading-[1.35]">
                {step.instruction}
              </p>
              {step.timer_minutes && (
                <div className="mt-8">
                  <StepTimer minutes={step.timer_minutes} size="lg" />
                </div>
              )}
            </div>
          ) : null}
        </main>

        {/* ingredients drawer */}
        <aside
          className={cn(
            'absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto border-l border-cream-200 bg-white p-6 shadow-lift transition-transform duration-300 sm:static sm:shadow-none',
            showIngredients ? 'translate-x-0' : 'translate-x-full sm:hidden',
          )}
          aria-hidden={!showIngredients}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">Ingredients</h3>
            <button onClick={() => setShowIngredients(false)} className="rounded-full p-1.5 hover:bg-cream-100 sm:hidden" aria-label="Hide ingredients">
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-sm text-stone-warm">For {servings} {servings === 1 ? 'serving' : 'servings'}</p>
          <ul className="mt-4 space-y-3 text-[15px] text-charcoal-soft">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id} className="border-b border-cream-100 pb-3">
                <IngredientLine ingredient={ing} baseServings={recipe.servings} servings={servings} />
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* footer nav */}
      {!finished && (
        <footer className="flex items-center justify-between gap-4 border-t border-cream-200 bg-white px-4 py-4 sm:px-8">
          <Button variant="ghost" size="lg" onClick={prev} disabled={index === 0} icon={<ArrowLeft className="h-5 w-5" />}>
            <span className="hidden sm:inline">Previous</span>
          </Button>
          <div className="hidden gap-1.5 sm:flex" aria-hidden>
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={cn('h-2 rounded-full transition-all', i === index ? 'w-6 bg-forest-700' : checkedSteps.has(s.id) ? 'w-2 bg-sage-400' : 'w-2 bg-cream-300')}
              />
            ))}
          </div>
          <Button size="lg" onClick={next}>
            {index === steps.length - 1 ? 'Done' : 'Next step'}
            <ArrowRight className="h-5 w-5" />
          </Button>
        </footer>
      )}
    </div>,
    document.body,
  )
}
