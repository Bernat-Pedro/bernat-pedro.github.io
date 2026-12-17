import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Camera, Check, ImageUp, Loader2, Plus, Refrigerator, ScanSearch, ShoppingBasket, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { useDebounce, useDocumentTitle, useLocalStorage } from '@/hooks/useLocalStorage'
import { prepareImage } from '@/lib/image'
import { cn, errorMessage } from '@/lib/utils'
import { matchRecipes, scanFridge, ScanError, type RecipeMatch } from '@/services/fridge'
import { ButtonLink, Button } from '@/components/ui/Button'
import { EmptyState, ErrorState } from '@/components/ui/Feedback'
import { RecipeCard, RecipeCardSkeleton } from '@/components/recipe/RecipeCard'

interface FridgeItem {
  name: string
  /** "medium" = the scanner wasn't completely sure. */
  confidence?: 'high' | 'medium'
}

const normalise = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

export function FridgePage() {
  useDocumentTitle("What's in your fridge?")
  // Remember the list on this device, so you can come back after a trip to the shops.
  const [items, setItems] = useLocalStorage<FridgeItem[]>('savour:fridge-items', [])
  const [assumeBasics, setAssumeBasics] = useLocalStorage('savour:fridge-basics', true)

  const namesKey = items.map((i) => i.name).join('\n')
  const debouncedKey = useDebounce(namesKey, 400)
  const debouncedNames = debouncedKey ? debouncedKey.split('\n') : []
  const matches = useQuery({
    queryKey: ['fridge-matches', debouncedKey, assumeBasics],
    queryFn: () => matchRecipes(debouncedNames, assumeBasics),
    enabled: debouncedNames.length > 0,
    placeholderData: (prev) => prev,
  })

  const addItems = (incoming: FridgeItem[]) => {
    setItems((current) => {
      const seen = new Set(current.map((i) => i.name))
      const fresh: FridgeItem[] = []
      for (const item of incoming) {
        const name = normalise(item.name)
        if (name.length < 2 || seen.has(name)) continue
        seen.add(name)
        fresh.push({ ...item, name })
      }
      return [...current, ...fresh]
    })
  }

  return (
    <div className="pb-8">
      {/* header */}
      <section className="border-b border-cream-200 bg-gradient-to-b from-sage-100/80 to-cream-100">
        <div className="container-page grid gap-10 py-10 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:py-14">
          <div className="animate-fade-up">
            <p className="eyebrow inline-flex items-center gap-1.5">
              <Refrigerator className="h-3.5 w-3.5" /> Fridge mode
            </p>
            <h1 className="mt-3 text-balance font-display text-5xl leading-[1.03] text-charcoal sm:text-6xl">
              What's in your <em className="text-forest-700">fridge?</em>
            </h1>
            <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed text-stone-warm">
              Snap a photo of your fridge or cupboard and we'll find recipes you can make with what you've already got. No more
              staring into the fridge.
            </p>
            <ol className="mt-8 grid gap-4 text-sm text-charcoal-soft sm:grid-cols-3">
              {[
                ['1', 'Snap or type', 'Take a photo, or list a few ingredients.'],
                ['2', 'Check the list', 'Remove anything we got wrong.'],
                ['3', 'Start cooking', 'Recipes you can make right now, first.'],
              ].map(([n, title, body]) => (
                <li key={n} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-700 font-display text-sm text-cream-50">
                    {n}
                  </span>
                  <span>
                    <span className="block font-semibold text-charcoal">{title}</span>
                    {body}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-5 animate-fade-up [animation-delay:100ms]">
            <PhotoScanner onFound={addItems} />
            <IngredientEditor
              items={items}
              onAdd={(name) => addItems([{ name, confidence: 'high' }])}
              onRemove={(name) => setItems((cur) => cur.filter((i) => i.name !== name))}
              onClear={() => setItems([])}
              assumeBasics={assumeBasics}
              onAssumeBasics={setAssumeBasics}
            />
          </div>
        </div>
      </section>

      {/* results */}
      <section className="container-page pt-12" aria-live="polite">
        {items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBasket className="h-6 w-6" />}
            title="Your recipe ideas will appear here."
            description="Add a few ingredients or snap a photo, and we'll show you what you can cook."
          />
        ) : matches.isError ? (
          <ErrorState message={errorMessage(matches.error)} onRetry={() => matches.refetch()} />
        ) : matches.isLoading ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <RecipeCardSkeleton key={i} />)}
          </div>
        ) : (
          <Results matches={matches.data ?? []} fetching={matches.isFetching} />
        )}
      </section>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────── */

function PhotoScanner({ onFound }: { onFound: (items: FridgeItem[]) => void }) {
  const { user } = useAuth()
  const location = useLocation()
  const cameraRef = useRef<HTMLInputElement>(null)
  const uploadRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [disabled, setDisabled] = useState(false)
  const [lastCount, setLastCount] = useState<number | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose a photo.')
      return
    }
    setError(null)
    setLastCount(null)
    setScanning(true)
    try {
      const image = await prepareImage(file)
      setPreview(image.previewUrl)
      const result = await scanFridge(image)
      onFound(result.ingredients)
      setLastCount(result.ingredients.length)
      if (result.ingredients.length) {
        toast.success(`Found ${result.ingredients.length} ingredient${result.ingredients.length === 1 ? '' : 's'}. Remove anything we got wrong.`)
      } else {
        setError(result.note || "We couldn't spot any ingredients. Try a closer, brighter photo, or type them in.")
      }
      if (typeof result.scansLeft === 'number' && result.scansLeft <= 3) {
        toast(`${result.scansLeft} photo scan${result.scansLeft === 1 ? '' : 's'} left today.`)
      }
    } catch (e) {
      if (e instanceof ScanError && (e.code === 'not_configured' || e.code === 'rate_limited')) setDisabled(true)
      setError(errorMessage(e))
    } finally {
      setScanning(false)
    }
  }

  const pick = (ref: React.RefObject<HTMLInputElement | null>) => ref.current?.click()

  return (
    <div className="card overflow-hidden">
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Take a photo of your fridge"
        onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={uploadRef} type="file" accept="image/*" className="sr-only" aria-label="Upload a photo of your fridge"
        onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = '' }} />

      {preview ? (
        <div className="relative aspect-[16/9] overflow-hidden bg-charcoal">
          <img src={preview} alt="Your fridge" className={cn('h-full w-full object-cover', scanning && 'opacity-80')} />
          {scanning && (
            <>
              <div className="absolute inset-x-0 h-24 animate-scan bg-gradient-to-b from-transparent via-terracotta-300/50 to-transparent" aria-hidden />
              <div className="absolute inset-x-0 bottom-4 flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold shadow-card">
                  <Loader2 className="h-4 w-4 animate-spin text-forest-700" /> Looking in your fridge…
                </span>
              </div>
            </>
          )}
          {!scanning && lastCount !== null && lastCount > 0 && (
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold text-forest-800 shadow-card">
              <Check className="h-4 w-4" /> {lastCount} found
            </span>
          )}
        </div>
      ) : (
        <div className="flex aspect-[16/7] flex-col items-center justify-center gap-3 bg-forest-800 px-6 text-center text-cream-100">
          <ScanSearch className="h-10 w-10 text-terracotta-300" strokeWidth={1.5} />
          <p className="font-display text-2xl text-cream-50">Let us take a look.</p>
          <p className="max-w-sm text-sm text-cream-200/80">Open the fridge door, step back so the shelves are in view, and snap.</p>
        </div>
      )}

      <div className="space-y-3 p-5">
        {!user ? (
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-stone-warm">Sign in to scan a photo. Typing ingredients works for everyone.</p>
            <ButtonLink to="/login" state={{ from: location.pathname }} size="sm">
              Sign in to scan
            </ButtonLink>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => pick(cameraRef)} disabled={scanning || disabled} icon={<Camera className="h-4 w-4" />}>
              {preview ? 'Take another photo' : 'Take a photo'}
            </Button>
            <Button variant="outline" onClick={() => pick(uploadRef)} disabled={scanning || disabled} icon={<ImageUp className="h-4 w-4" />}>
              Upload a photo
            </Button>
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-terracotta-50 px-4 py-3 text-sm text-terracotta-700">
            {error}
          </p>
        )}
        <p className="text-xs text-stone-light">
          Your photo is sent to an AI service to spot the ingredients. Savour doesn't save it or show it to anyone.
        </p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────── */

function IngredientEditor({
  items,
  onAdd,
  onRemove,
  onClear,
  assumeBasics,
  onAssumeBasics,
}: {
  items: FridgeItem[]
  onAdd: (name: string) => void
  onRemove: (name: string) => void
  onClear: () => void
  assumeBasics: boolean
  onAssumeBasics: (v: boolean) => void
}) {
  const [draft, setDraft] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    // Allow "eggs, milk, spinach" in one go.
    draft.split(',').map((s) => s.trim()).filter(Boolean).forEach(onAdd)
    setDraft('')
  }
  const unsure = items.some((i) => i.confidence === 'medium')

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-charcoal">
          Your ingredients {items.length > 0 && <span className="font-sans text-base text-stone-warm">({items.length})</span>}
        </h2>
        {items.length > 0 && (
          <button onClick={onClear} className="text-sm font-semibold text-stone-warm hover:text-charcoal">
            Clear all
          </button>
        )}
      </div>

      <form onSubmit={submit} className="mt-3 flex gap-2">
        <label className="flex-1">
          <span className="sr-only">Add an ingredient</span>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add an ingredient, e.g. eggs, spinach"
            className="input-base"
            maxLength={120}
          />
        </label>
        <Button type="submit" variant="secondary" disabled={!draft.trim()} icon={<Plus className="h-4 w-4" />} aria-label="Add ingredient">
          <span className="hidden sm:inline">Add</span>
        </Button>
      </form>

      {items.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {items.map((i) => (
            <li key={i.name}>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full py-1.5 pl-3.5 pr-1.5 text-sm font-medium',
                  i.confidence === 'medium'
                    ? 'border border-dashed border-terracotta-300 bg-terracotta-50 text-terracotta-700'
                    : 'bg-sage-100 text-forest-800',
                )}
                title={i.confidence === 'medium' ? "We weren't completely sure about this one" : undefined}
              >
                {i.name}
                {i.confidence === 'medium' && <span aria-label="not sure">?</span>}
                <button
                  onClick={() => onRemove(i.name)}
                  className="ml-0.5 rounded-full p-1 opacity-60 transition hover:bg-white/70 hover:opacity-100"
                  aria-label={`Remove ${i.name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {unsure && (
        <p className="mt-3 text-xs text-terracotta-700">Dashed ones with a “?” are guesses: remove them if they're not in your fridge.</p>
      )}

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl bg-cream-100 p-3 text-sm">
        <input
          type="checkbox"
          checked={assumeBasics}
          onChange={(e) => onAssumeBasics(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-forest-700"
        />
        <span>
          <span className="font-semibold text-charcoal">I have the basics</span>
          <span className="block text-stone-warm">Salt, pepper, cooking oil, sugar and water won't count as missing.</span>
        </span>
      </label>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────── */

function Results({ matches, fetching }: { matches: RecipeMatch[]; fetching: boolean }) {
  const [showAllOthers, setShowAllOthers] = useState(false)
  const ready = matches.filter((m) => m.missing.length === 0)
  const almost = matches.filter((m) => m.missing.length > 0 && m.missing.length <= 2)
  const others = matches.filter((m) => m.missing.length > 2 && m.matched / Math.max(m.total, 1) >= 0.2)
  const shownOthers = showAllOthers ? others : others.slice(0, 6)

  if (!ready.length && !almost.length && !others.length) {
    return (
      <EmptyState
        icon={<ShoppingBasket className="h-6 w-6" />}
        title="Nothing matches just yet."
        description="Try adding a few more ingredients. Staples like onions, garlic, eggs or tinned tomatoes open up lots of recipes."
        action={<ButtonLink to="/explore" variant="outline">Browse all recipes</ButtonLink>}
      />
    )
  }

  return (
    <div className={cn('space-y-16 transition-opacity', fetching && 'opacity-60')}>
      {ready.length > 0 && (
        <ResultGroup
          icon={<Sparkles className="h-5 w-5" />}
          title="Ready to cook"
          subtitle="You have everything you need."
          matches={ready}
        />
      )}
      {almost.length > 0 && (
        <ResultGroup title="Almost there" subtitle="Just one or two things to pick up." matches={almost} />
      )}
      {others.length > 0 && (
        <div>
          <ResultGroup title="More ideas" subtitle="You've got a head start on these." matches={shownOthers} />
          {others.length > shownOthers.length && (
            <div className="mt-10 flex justify-center">
              <Button variant="outline" onClick={() => setShowAllOthers(true)}>
                Show {others.length - shownOthers.length} more
              </Button>
            </div>
          )}
        </div>
      )}
      <p className="text-center text-sm text-stone-warm">
        Can't find what you fancy? <Link to="/explore" className="font-semibold text-forest-700 hover:underline">Browse every recipe</Link>
      </p>
    </div>
  )
}

function ResultGroup({
  icon,
  title,
  subtitle,
  matches,
}: {
  icon?: React.ReactNode
  title: string
  subtitle: string
  matches: RecipeMatch[]
}) {
  return (
    <section>
      <div className="mb-8 flex items-end gap-3">
        {icon && <span className="mb-1 flex h-9 w-9 items-center justify-center rounded-full bg-forest-700 text-cream-50">{icon}</span>}
        <div>
          <h2 className="font-display text-3xl text-charcoal sm:text-4xl">{title}</h2>
          <p className="mt-1 text-stone-warm">{subtitle}</p>
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((m, i) => (
          <div key={m.recipe.id} className="flex flex-col animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <RecipeCard recipe={m.recipe} />
            <MatchInfo match={m} />
          </div>
        ))}
      </div>
    </section>
  )
}

function MatchInfo({ match }: { match: RecipeMatch }) {
  const pct = Math.round((match.matched / Math.max(match.total, 1)) * 100)
  return (
    <div className="mt-3 rounded-xl border border-cream-200 bg-white px-3.5 py-3">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className={match.missing.length ? 'text-charcoal-soft' : 'text-forest-700'}>
          {match.missing.length ? `You have ${match.matched} of ${match.total}` : 'You have everything'}
        </span>
        <span className="text-stone-warm">{pct}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
        <div className={cn('h-full rounded-full', match.missing.length ? 'bg-terracotta-400' : 'bg-forest-600')} style={{ width: `${pct}%` }} />
      </div>
      {match.missing.length > 0 && (
        <p className="mt-2 text-sm text-stone-warm">
          <span className="font-semibold text-charcoal-soft">Need: </span>
          {match.missing.slice(0, 5).join(', ')}
          {match.missing.length > 5 && ` +${match.missing.length - 5} more`}
        </p>
      )}
    </div>
  )
}
