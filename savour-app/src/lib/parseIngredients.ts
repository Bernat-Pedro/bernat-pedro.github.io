import { UNIT_SUGGESTIONS } from './constants'

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅕': 0.2, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
}

const UNIT_ALIASES: Record<string, string> = {
  teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp',
  tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', tbs: 'tbsp',
  gram: 'g', grams: 'g', gr: 'g',
  kilogram: 'kg', kilograms: 'kg', kilo: 'kg', kilos: 'kg',
  millilitre: 'ml', millilitres: 'ml', milliliter: 'ml', milliliters: 'ml',
  litre: 'l', litres: 'l', liter: 'l', liters: 'l',
  ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb',
  clove: 'cloves', sprig: 'sprigs', slice: 'slices', tins: 'tin', can: 'tin', cans: 'tin', bunches: 'bunch', pinches: 'pinch', handfuls: 'handful',
}

const KNOWN_UNITS = new Set([...UNIT_SUGGESTIONS, ...Object.keys(UNIT_ALIASES)])

function parseNumber(token: string): number | null {
  if (UNICODE_FRACTIONS[token] != null) return UNICODE_FRACTIONS[token]
  const mixedUnicode = token.match(/^(\d+)([½⅓⅔¼¾⅕⅛⅜⅝⅞])$/)
  if (mixedUnicode) return Number(mixedUnicode[1]) + UNICODE_FRACTIONS[mixedUnicode[2]]
  const frac = token.match(/^(\d+)\/(\d+)$/)
  if (frac) return Number(frac[2]) ? Number(frac[1]) / Number(frac[2]) : null
  const n = Number(token.replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : null
}

export interface ParsedIngredient {
  quantity: number | null
  unit: string
  name: string
  note: string
}

/**
 * Best-effort parse of a pasted line like "1 1/2 cups plain flour, sifted"
 * or "200g butter". Anything it can't place goes into the name.
 */
export function parseIngredientLine(raw: string): ParsedIngredient | null {
  // Strip bullets ("- ", "• ") and list numbering ("1. ", "2) ").
  let line = raw.trim().replace(/^[-•*·–—]\s*/, '').replace(/^\d+[.)]\s+/, '').trim()
  if (!line) return null

  // "200g" → "200 g"
  line = line.replace(/^(\d+(?:[.,]\d+)?)([a-zA-Z]+)\b/, '$1 $2')

  const tokens = line.split(/\s+/)
  let quantity: number | null = null
  let i = 0

  const first = tokens[0] ? parseNumber(tokens[0]) : null
  if (first != null) {
    quantity = first
    i = 1
    const second = tokens[1] ? parseNumber(tokens[1]) : null
    if (second != null && second < 1 && /\/|[½⅓⅔¼¾⅕⅛⅜⅝⅞]/.test(tokens[1])) {
      quantity += second
      i = 2
    }
  }

  let unit = ''
  const maybeUnit = tokens[i]?.toLowerCase().replace(/\.$/, '')
  if (quantity != null && maybeUnit && KNOWN_UNITS.has(maybeUnit)) {
    unit = UNIT_ALIASES[maybeUnit] ?? maybeUnit
    i += 1
    if (tokens[i]?.toLowerCase() === 'of') i += 1
  }

  const rest = tokens.slice(i).join(' ')
  const commaAt = rest.indexOf(',')
  const name = (commaAt >= 0 ? rest.slice(0, commaAt) : rest).trim()
  const note = commaAt >= 0 ? rest.slice(commaAt + 1).trim() : ''

  if (!name) return null
  return { quantity: quantity != null ? Math.round(quantity * 1000) / 1000 : null, unit, name, note }
}

export function parseIngredientList(text: string): ParsedIngredient[] {
  return text
    .split(/\r?\n/)
    .map(parseIngredientLine)
    .filter((x): x is ParsedIngredient => x !== null)
}
