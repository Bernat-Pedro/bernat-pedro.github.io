import { useEffect, useRef, useState } from 'react'
import { Controller, useFieldArray, useForm, type FieldErrors, type Path } from 'react-hook-form'
import { useBlocker } from 'react-router-dom'
import { ArrowDown, ArrowUp, ClipboardList, GripVertical, Plus, Timer, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useCategories } from '@/hooks/useRecipes'
import { DIETARY_OPTIONS, DIFFICULTY_LABELS, UNIT_SUGGESTIONS } from '@/lib/constants'
import { parseIngredientList } from '@/lib/parseIngredients'
import { cn, formatMinutes } from '@/lib/utils'
import {
  draftRecipeSchema,
  emptyIngredient,
  emptyStep,
  publishRecipeSchema,
  type RecipeFormInput,
  type RecipeFormValues,
} from '@/schemas/recipe'
import type { RecipeDifficulty, RecipeStatus } from '@/types/recipe'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { Dialog, ConfirmDialog } from '@/components/ui/Dialog'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { ImageUpload } from './ImageUpload'

export const blankRecipe = (): RecipeFormInput => ({
  title: '',
  description: '',
  cover_image_url: null,
  category_id: null,
  cuisine: '',
  difficulty: 'easy',
  prep_minutes: 15,
  cook_minutes: 30,
  servings: 4,
  dietary_tags: [],
  tips: '',
  ingredients: [emptyIngredient(), emptyIngredient(), emptyIngredient()],
  steps: [emptyStep(), emptyStep()],
})

const isFilledIngredient = (i: RecipeFormInput['ingredients'][number]) =>
  Boolean(i.name?.trim() || i.unit?.trim() || i.note?.trim() || (i.quantity != null && !Number.isNaN(i.quantity)))
const isFilledStep = (s: RecipeFormInput['steps'][number]) => Boolean(s.instruction?.trim())

/**
 * Rows the cook left completely empty are ignored rather than flagged.
 * Returns the cleaned values plus where each kept row sits in the form,
 * so validation errors land on the right row.
 */
function dropEmptyRows(values: RecipeFormInput) {
  const ingIndex = values.ingredients.flatMap((r, i) => (isFilledIngredient(r) ? [i] : []))
  const stepIndex = values.steps.flatMap((r, i) => (isFilledStep(r) ? [i] : []))
  return {
    cleaned: {
      ...values,
      ingredients: ingIndex.map((i) => values.ingredients[i]),
      steps: stepIndex.map((i) => values.steps[i]),
    },
    ingIndex,
    stepIndex,
  }
}

interface RecipeFormProps {
  initialValues?: RecipeFormInput
  initialStatus?: RecipeStatus
  onSubmit: (values: RecipeFormValues, status: RecipeStatus) => Promise<void>
}

export function RecipeForm({ initialValues, initialStatus, onSubmit }: RecipeFormProps) {
  const { data: categories } = useCategories()
  const [submitting, setSubmitting] = useState<RecipeStatus | null>(null)
  const [pasteOpen, setPasteOpen] = useState(false)
  const [useSections, setUseSections] = useState(() => Boolean(initialValues?.ingredients.some((i) => i.group_label)))

  const form = useForm<RecipeFormInput>({ defaultValues: initialValues ?? blankRecipe(), mode: 'onTouched' })
  const { register, control, handleSubmit, setError, clearErrors, watch, formState } = form
  const { errors, isDirty } = formState

  const ingredients = useFieldArray({ control, name: 'ingredients' })
  const steps = useFieldArray({ control, name: 'steps' })

  // Warn before leaving with unsaved changes.
  const leavingAfterSave = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !leavingAfterSave.current && currentLocation.pathname !== nextLocation.pathname,
  )
  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const submitAs = (status: RecipeStatus) => {
    // Errors we set by hand (e.g. "Add at least one step") would otherwise block the next attempt.
    clearErrors()
    return handleSubmit(async (raw) => {
      const { cleaned, ingIndex, stepIndex } = dropEmptyRows(raw)
      const schema = status === 'published' ? publishRecipeSchema : draftRecipeSchema
      const parsed = schema.safeParse(cleaned)

      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const parts = [...issue.path]
          // Translate "row k of the cleaned list" back to the row on screen.
          if (parts[0] === 'ingredients' && typeof parts[1] === 'number') parts[1] = ingIndex[parts[1]]
          if (parts[0] === 'steps' && typeof parts[1] === 'number') parts[1] = stepIndex[parts[1]]
          // List-level messages ("Add at least one…") go on the list's root.
          if ((parts[0] === 'ingredients' || parts[0] === 'steps') && parts.length === 1) parts.push('root')
          setError((parts.join('.') || 'root') as Path<RecipeFormInput>, { message: issue.message })
        }
        toast.error(status === 'published' ? 'A few things need attention before you publish.' : 'Please fix the highlighted fields.')
        requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], [data-form-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
        return
      }

      setSubmitting(status)
      leavingAfterSave.current = true
      try {
        await onSubmit(parsed.data, status)
      } catch {
        leavingAfterSave.current = false
      } finally {
        setSubmitting(null)
      }
    })()
  }

  const prep = watch('prep_minutes')
  const cook = watch('cook_minutes')
  const total = (Number(prep) || 0) + (Number(cook) || 0)

  const ingErr = (i: number) => (errors.ingredients as FieldErrors<RecipeFormInput>['ingredients'])?.[i]
  const stepErr = (i: number) => (errors.steps as FieldErrors<RecipeFormInput>['steps'])?.[i]

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="space-y-8">
      {/* ── The basics ─────────────────────────────── */}
      <FormSection number={1} title="The basics" description="A great title and photo make people want to cook it.">
        <Field label="Recipe title" error={errors.title?.message}>
          {(p) => (
            <Input
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              placeholder="e.g. Grandma's Sunday Lasagne"
              maxLength={120}
              className="font-display text-xl"
              {...register('title')}
            />
          )}
        </Field>
        <Field label="Description" hint="What makes it special? When do you make it?" error={errors.description?.message}>
          {(p) => (
            <Textarea
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              rows={3}
              maxLength={600}
              placeholder="A rich, slow-cooked lasagne with layers of ragù and silky béchamel — the dish my family asks for every birthday."
              {...register('description')}
            />
          )}
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-semibold text-charcoal">
            Cover photo <span className="font-normal text-stone-warm">· optional, but recipes with photos get cooked more</span>
          </p>
          <Controller control={control} name="cover_image_url" render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} />} />
        </div>
      </FormSection>

      {/* ── Details ────────────────────────────────── */}
      <FormSection number={2} title="Details" description="Help cooks find your recipe and plan their time.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" error={errors.category_id?.message}>
            {(p) => (
              <Controller
                control={control}
                name="category_id"
                render={({ field }) => (
                  <Select
                    id={p.id}
                    aria-describedby={p.describedBy}
                    invalid={p.invalid}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                    onBlur={field.onBlur}
                  >
                    <option value="">Choose a category</option>
                    {categories?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            )}
          </Field>
          <Field label="Cuisine" optional error={errors.cuisine?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} placeholder="e.g. Italian, Thai, Mexican" maxLength={40} {...register('cuisine')} />}
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <Field label="Prep (min)" error={errors.prep_minutes?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="number" inputMode="numeric" min={0} {...register('prep_minutes', { valueAsNumber: true })} />}
          </Field>
          <Field label="Cook (min)" error={errors.cook_minutes?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="number" inputMode="numeric" min={0} {...register('cook_minutes', { valueAsNumber: true })} />}
          </Field>
          <Field label="Serves" error={errors.servings?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="number" inputMode="numeric" min={1} {...register('servings', { valueAsNumber: true })} />}
          </Field>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-charcoal">Total time</p>
            <p className="flex h-[46px] items-center rounded-xl bg-cream-200/70 px-4 font-semibold text-charcoal-soft">{formatMinutes(total)}</p>
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-charcoal">Difficulty</legend>
          <Controller
            control={control}
            name="difficulty"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {(Object.keys(DIFFICULTY_LABELS) as RecipeDifficulty[]).map((d) => (
                  <Chip key={d} active={field.value === d} onClick={() => field.onChange(d)}>
                    {DIFFICULTY_LABELS[d]}
                  </Chip>
                ))}
              </div>
            )}
          />
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-charcoal">
            Dietary <span className="font-normal text-stone-warm">· select all that apply</span>
          </legend>
          <Controller
            control={control}
            name="dietary_tags"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {DIETARY_OPTIONS.map((o) => {
                  const on = field.value.includes(o.value)
                  return (
                    <Chip
                      key={o.value}
                      active={on}
                      onClick={() => field.onChange(on ? field.value.filter((v) => v !== o.value) : [...field.value, o.value])}
                    >
                      {o.label}
                    </Chip>
                  )
                })}
              </div>
            )}
          />
        </fieldset>
      </FormSection>

      {/* ── Ingredients ────────────────────────────── */}
      <FormSection
        number={3}
        title="Ingredients"
        description="List them in the order they're used. Quantities scale automatically when cooks change the servings."
        action={
          <Button variant="secondary" size="sm" icon={<ClipboardList className="h-4 w-4" />} onClick={() => setPasteOpen(true)}>
            Paste a list
          </Button>
        }
      >
        {errors.ingredients?.root?.message ? (
          <p data-form-error role="alert" className="text-sm text-terracotta-600">
            {errors.ingredients?.root?.message}
          </p>
        ) : null}

        <div className="hidden grid-cols-[28px_88px_104px_1fr_1fr_76px] gap-2 px-1 text-xs font-semibold uppercase tracking-wider text-stone-warm md:grid">
          <span />
          <span>Amount</span>
          <span>Unit</span>
          <span>Ingredient</span>
          <span>Note</span>
          <span />
        </div>

        <datalist id="unit-suggestions">
          {UNIT_SUGGESTIONS.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>

        <ul className="space-y-3">
          {ingredients.fields.map((field, i) => {
            const err = ingErr(i)
            return (
              <li key={field.id} className="rounded-2xl border border-cream-200 bg-cream-50/60 p-3 md:border-0 md:bg-transparent md:p-0">
                {useSections && (
                  <Input
                    placeholder="Section heading, e.g. For the sauce (optional)"
                    className="mb-2 h-9 border-dashed bg-transparent text-sm md:ml-[36px] md:w-[calc(100%-36px)]"
                    aria-label={`Section heading for ingredient ${i + 1}`}
                    {...register(`ingredients.${i}.group_label`)}
                  />
                )}
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2 md:grid-cols-[28px_88px_104px_1fr_1fr_76px] md:items-start">
                  <span className="hidden h-[46px] items-center justify-center text-stone-light md:flex" aria-hidden>
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <Input
                    type="number"
                    step="any"
                    min={0}
                    inputMode="decimal"
                    placeholder={i === 0 ? '200' : ''}
                    aria-label={`Amount for ingredient ${i + 1}`}
                    invalid={Boolean(err?.quantity)}
                    {...register(`ingredients.${i}.quantity`, { setValueAs: (v) => (v === '' || v == null ? null : Number(v)) })}
                  />
                  <Input list="unit-suggestions" placeholder={i === 0 ? 'g' : ''} aria-label={`Unit for ingredient ${i + 1}`} {...register(`ingredients.${i}.unit`)} />
                  <RowActions
                    className="md:hidden"
                    index={i}
                    count={ingredients.fields.length}
                    onMove={(to) => ingredients.move(i, to)}
                    onRemove={() => ingredients.remove(i)}
                    label="ingredient"
                  />
                  <Input
                    className="col-span-3 md:col-span-1"
                    placeholder={i === 0 ? 'plain flour' : 'Ingredient'}
                    aria-label={`Ingredient ${i + 1}`}
                    invalid={Boolean(err?.name)}
                    {...register(`ingredients.${i}.name`)}
                  />
                  <Input className="col-span-3 md:col-span-1" placeholder={i === 0 ? 'sifted (optional)' : 'Note (optional)'} aria-label={`Note for ingredient ${i + 1}`} {...register(`ingredients.${i}.note`)} />
                  <RowActions
                    className="hidden md:flex"
                    index={i}
                    count={ingredients.fields.length}
                    onMove={(to) => ingredients.move(i, to)}
                    onRemove={() => ingredients.remove(i)}
                    label="ingredient"
                  />
                </div>
                {(err?.name?.message || err?.quantity?.message) && (
                  <p role="alert" className="mt-1 text-sm text-terracotta-600 md:ml-[36px]">
                    {err?.name?.message ?? err?.quantity?.message}
                  </p>
                )}
              </li>
            )
          })}
        </ul>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => ingredients.append(emptyIngredient())}>
            Add ingredient
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-charcoal-soft">
            <input type="checkbox" checked={useSections} onChange={(e) => setUseSections(e.target.checked)} className="h-4 w-4 rounded accent-forest-700" />
            Split into sections (e.g. “For the dough”)
          </label>
        </div>
      </FormSection>

      {/* ── Method ─────────────────────────────────── */}
      <FormSection number={4} title="Method" description="One action per step reads best. Add a timer to any step that involves waiting.">
        {errors.steps?.root?.message ? (
          <p data-form-error role="alert" className="text-sm text-terracotta-600">
            {errors.steps?.root?.message}
          </p>
        ) : null}
        <ol className="space-y-4">
          {steps.fields.map((field, i) => {
            const err = stepErr(i)
            return (
              <li key={field.id} className="flex gap-3 sm:gap-4">
                <span className="mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-50 font-display text-lg font-semibold text-forest-700 ring-1 ring-forest-100">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <Textarea
                    rows={3}
                    placeholder={i === 0 ? 'Heat the oven to 200°C (180°C fan) and line a baking tray…' : 'What happens next?'}
                    aria-label={`Step ${i + 1}`}
                    invalid={Boolean(err?.instruction)}
                    maxLength={2000}
                    {...register(`steps.${i}.instruction`)}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-sm text-stone-warm">
                      <Timer className="h-4 w-4" aria-hidden />
                      Timer
                      <Input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        placeholder="—"
                        className="h-9 w-20 px-3 text-sm"
                        invalid={Boolean(err?.timer_minutes)}
                        {...register(`steps.${i}.timer_minutes`, { setValueAs: (v) => (v === '' || v == null ? null : Number(v)) })}
                      />
                      min
                    </label>
                    <RowActions index={i} count={steps.fields.length} onMove={(to) => steps.move(i, to)} onRemove={() => steps.remove(i)} label="step" />
                  </div>
                  {(err?.instruction?.message || err?.timer_minutes?.message) && (
                    <p role="alert" className="text-sm text-terracotta-600">
                      {err?.instruction?.message ?? err?.timer_minutes?.message}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
        <Button variant="outline" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => steps.append(emptyStep())}>
          Add step
        </Button>
      </FormSection>

      {/* ── Notes ──────────────────────────────────── */}
      <FormSection number={5} title="Cook's notes" description="Swaps, make-ahead advice, how to store leftovers — the things you'd tell a friend." optional>
        <Field error={errors.tips?.message}>
          {(p) => (
            <Textarea
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              aria-label="Cook's notes"
              rows={4}
              maxLength={2000}
              placeholder="Keeps in the fridge for 3 days. Swap the butter for olive oil to make it dairy-free."
              {...register('tips')}
            />
          )}
        </Field>
      </FormSection>

      {/* ── Sticky actions ─────────────────────────── */}
      <div className="sticky bottom-[72px] z-20 -mx-4 border-t border-cream-200 bg-cream-100/95 px-4 py-4 backdrop-blur md:bottom-0 md:mx-0 md:rounded-2xl md:border md:bg-white/95 md:px-6 md:shadow-lift">
        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-sm text-stone-warm sm:text-left">
            {initialStatus === 'published' ? 'Changes go live as soon as you save.' : 'Drafts are only visible to you.'}
          </p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 sm:flex-none" loading={submitting === 'draft'} disabled={Boolean(submitting)} onClick={() => submitAs('draft')}>
              {initialStatus === 'published' ? 'Unpublish & save draft' : 'Save draft'}
            </Button>
            <Button className="flex-1 sm:flex-none" loading={submitting === 'published'} disabled={Boolean(submitting)} onClick={() => submitAs('published')}>
              {initialStatus === 'published' ? 'Save changes' : 'Publish recipe'}
            </Button>
          </div>
        </div>
      </div>

      <PasteIngredientsDialog
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        onAdd={(items) => {
          const current = form.getValues('ingredients')
          const kept = current.filter(isFilledIngredient)
          ingredients.replace([...kept, ...items.map((it) => ({ ...emptyIngredient(), ...it }))])
          toast.success(`Added ${items.length} ingredient${items.length === 1 ? '' : 's'}. Give them a quick check.`)
        }}
      />

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        title="Leave without saving?"
        description="You have changes that haven't been saved. If you leave now, they'll be lost."
        confirmLabel="Leave page"
        danger
      />
    </form>
  )
}

function FormSection({
  number,
  title,
  description,
  optional,
  action,
  children,
}: {
  number: number
  title: string
  description?: string
  optional?: boolean
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="card p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-4">
          <span className="font-display text-3xl italic leading-none text-terracotta-400">{number}</span>
          <div>
            <h2 className="font-display text-2xl text-charcoal">
              {title}
              {optional && <span className="ml-2 align-middle font-sans text-xs font-medium text-stone-warm">Optional</span>}
            </h2>
            {description && <p className="mt-1 text-[15px] text-stone-warm">{description}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  )
}

function RowActions({
  index,
  count,
  onMove,
  onRemove,
  label,
  className,
}: {
  index: number
  count: number
  onMove: (to: number) => void
  onRemove: () => void
  label: string
  className?: string
}) {
  const btn = 'flex h-9 w-8 items-center justify-center rounded-lg text-stone-warm transition hover:bg-cream-200 hover:text-charcoal disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className={cn('flex items-center', className)}>
      <button type="button" className={btn} onClick={() => onMove(index - 1)} disabled={index === 0} aria-label={`Move ${label} ${index + 1} up`}>
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" className={btn} onClick={() => onMove(index + 1)} disabled={index === count - 1} aria-label={`Move ${label} ${index + 1} down`}>
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" className={cn(btn, 'hover:text-terracotta-600')} onClick={onRemove} aria-label={`Remove ${label} ${index + 1}`}>
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

function PasteIngredientsDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean
  onClose: () => void
  onAdd: (items: ReturnType<typeof parseIngredientList>) => void
}) {
  const [text, setText] = useState('')
  const parsed = parseIngredientList(text)
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Paste your ingredient list"
      description="One ingredient per line. We'll split out amounts, units and notes for you."
      className="max-w-lg"
    >
      <Textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'250 g plain flour\n2 tsp baking powder\n1 ½ cups milk\n2 eggs, beaten\nPinch of salt'}
        aria-label="Ingredient list"
        className="font-mono text-sm"
      />
      <p className="mt-2 text-sm text-stone-warm">{parsed.length ? `${parsed.length} ingredient${parsed.length === 1 ? '' : 's'} found` : ' '}</p>
      <div className="mt-4 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={!parsed.length}
          onClick={() => {
            onAdd(parsed)
            setText('')
            onClose()
          }}
        >
          Add ingredients
        </Button>
      </div>
    </Dialog>
  )
}
