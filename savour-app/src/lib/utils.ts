import clsx, { type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

/** "1h 15m", "45 min". */
export function formatMinutes(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return '—'
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

const FRACTIONS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
]

/**
 * Friendly quantity: 0.5 → "½", 1.25 → "1¼", 250 → "250", 1.6 → "1.6".
 * Large or metric-looking numbers keep decimals; small ones use kitchen fractions.
 */
export function formatQuantity(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return ''
  // Big metric amounts: tidy to the nearest 5 (113 g → 115 g) or whole number.
  if (value >= 100) return String(Math.round(value / 5) * 5)
  if (value >= 20) return String(Math.round(value))
  const whole = Math.floor(value)
  const rest = value - whole
  if (rest < 0.04) return String(whole)
  if (rest > 0.96) return String(whole + 1)
  for (const [frac, glyph] of FRACTIONS) {
    if (Math.abs(rest - frac) < 0.04) return whole ? `${whole}${glyph}` : glyph
  }
  return String(Math.round(value * 10) / 10)
}

export function scaleQuantity(value: number | null, base: number, target: number): number | null {
  if (value == null) return null
  if (!base || base === target) return value
  return (value * target) / base
}

export function formatRelative(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  const diff = (Date.now() - date.getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
}

export function formatCount(n: number): string {
  if (n < 1000) return String(n)
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return `${Math.round(n / 1000)}k`
}

export function initials(name: string | null | undefined): string {
  if (!name) return 'S'
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase() || 'S'
}

/** Turn a Supabase/PostgREST error into a sentence a person can read. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error) return fallback
  if (typeof error === 'string') return error
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message
  }
  return fallback
}

export function pluralize(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}
