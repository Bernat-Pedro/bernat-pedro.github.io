import { Check, Minus, Plus } from 'lucide-react'
import { cn, formatQuantity, scaleQuantity } from '@/lib/utils'
import type { Ingredient } from '@/types/recipe'

export function ServingsControl({
  value,
  base,
  onChange,
}: {
  value: number
  base: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center rounded-full border border-cream-300 bg-white p-1">
        <button
          type="button"
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={value <= 1}
          className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal-soft transition hover:bg-cream-100 disabled:opacity-30"
          aria-label="Fewer servings"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="min-w-[4.5rem] text-center text-sm font-semibold tabular-nums" aria-live="polite">
          {value} {value === 1 ? 'serving' : 'servings'}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(100, value + 1))}
          className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal-soft transition hover:bg-cream-100"
          aria-label="More servings"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {value !== base && (
        <button type="button" onClick={() => onChange(base)} className="text-xs font-semibold text-forest-700 hover:underline">
          Reset to {base}
        </button>
      )}
    </div>
  )
}

/** Groups ingredients under their optional headings ("For the sauce"), keeping order. */
function groupIngredients(ingredients: Ingredient[]) {
  const groups: { label: string | null; items: Ingredient[] }[] = []
  for (const ing of ingredients) {
    const label = ing.group_label || null
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(ing)
    else groups.push({ label, items: [ing] })
  }
  return groups
}

export function IngredientLine({
  ingredient,
  baseServings,
  servings,
}: {
  ingredient: Ingredient
  baseServings: number
  servings: number
}) {
  const qty = formatQuantity(scaleQuantity(ingredient.quantity, baseServings, servings))
  return (
    <span>
      {(qty || ingredient.unit) && (
        <span className="font-semibold text-charcoal">
          {qty}
          {ingredient.unit ? `${qty ? ' ' : ''}${ingredient.unit}` : ''}{' '}
        </span>
      )}
      <span>{ingredient.name}</span>
      {ingredient.note && <span className="text-stone-warm">, {ingredient.note}</span>}
    </span>
  )
}

export function IngredientList({
  ingredients,
  baseServings,
  servings,
  checked,
  onToggle,
}: {
  ingredients: Ingredient[]
  baseServings: number
  servings: number
  checked: Set<string>
  onToggle: (id: string) => void
}) {
  return (
    <div className="space-y-6">
      {groupIngredients(ingredients).map((group, gi) => (
        <div key={gi}>
          {group.label && <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-forest-700">{group.label}</h4>}
          <ul className="divide-y divide-cream-200">
            {group.items.map((ing) => {
              const isChecked = checked.has(ing.id)
              return (
                <li key={ing.id}>
                  <label className="group flex cursor-pointer items-start gap-3.5 py-3">
                    <input type="checkbox" className="peer sr-only" checked={isChecked} onChange={() => onToggle(ing.id)} />
                    <span
                      aria-hidden
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition',
                        'peer-focus-visible:ring-2 peer-focus-visible:ring-forest-500 peer-focus-visible:ring-offset-2',
                        isChecked ? 'border-forest-600 bg-forest-600 text-white' : 'border-sage-300 bg-white group-hover:border-forest-500',
                      )}
                    >
                      {isChecked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <span
                      className={cn(
                        'text-[15px] leading-relaxed text-charcoal-soft transition',
                        isChecked && 'text-stone-light line-through decoration-stone-light [&_*]:!text-stone-light',
                      )}
                    >
                      <IngredientLine ingredient={ing} baseServings={baseServings} servings={servings} />
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
