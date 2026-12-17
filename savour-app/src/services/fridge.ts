import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { RECIPE_CARD_SELECT } from './recipes'
import type { RecipeSummary } from '@/types/recipe'

export interface DetectedIngredient {
  name: string
  confidence: 'high' | 'medium'
}

export interface ScanResult {
  ingredients: DetectedIngredient[]
  note: string
  scansLeft?: number
}

export type ScanErrorCode = 'not_configured' | 'unauthenticated' | 'rate_limited' | 'ai_error' | 'network' | 'unknown'

export class ScanError extends Error {
  code: ScanErrorCode
  constructor(message: string, code: ScanErrorCode) {
    super(message)
    this.code = code
  }
}

/** Sends a photo to the scan-fridge Edge Function and returns what it found. */
export async function scanFridge(image: { base64: string; mediaType: string }): Promise<ScanResult> {
  const { data, error } = await supabase.functions.invoke<ScanResult>('scan-fridge', {
    body: { image: image.base64, mediaType: image.mediaType },
  })

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const status = error.context instanceof Response ? error.context.status : 0
      let body: { error?: string; code?: ScanErrorCode } = {}
      try {
        body = await (error.context as Response).json()
      } catch {
        /* not JSON */
      }
      if (status === 404) {
        throw new ScanError("Photo scanning isn't switched on yet. You can still type your ingredients.", 'not_configured')
      }
      throw new ScanError(body.error ?? "We couldn't read that photo. Please try again.", body.code ?? 'unknown')
    }
    if (error instanceof FunctionsRelayError || error instanceof FunctionsFetchError) {
      throw new ScanError("We couldn't reach the photo scanner. Check your connection, or type your ingredients instead.", 'network')
    }
    throw new ScanError("We couldn't read that photo. Please try again.", 'unknown')
  }

  return data ?? { ingredients: [], note: '' }
}

export interface RecipeMatch {
  recipe: RecipeSummary
  matched: number
  total: number
  missing: string[]
}

/** Recipes you can make from a list of ingredients, best matches first. */
export async function matchRecipes(have: string[], assumeBasics: boolean): Promise<RecipeMatch[]> {
  if (!have.length) return []
  const { data: matches, error } = await supabase.rpc('match_recipes', { have, assume_basics: assumeBasics })
  if (error) throw error
  if (!matches.length) return []

  const { data: recipes, error: recipeError } = await supabase
    .from('recipes')
    .select(RECIPE_CARD_SELECT)
    .in('id', matches.map((m) => m.recipe_id))
    .overrideTypes<RecipeSummary[], { merge: false }>()
  if (recipeError) throw recipeError

  const byId = new Map(recipes.map((r) => [r.id, r]))
  return matches.flatMap((m) => {
    const recipe = byId.get(m.recipe_id)
    return recipe ? [{ recipe, matched: m.matched, total: m.total, missing: m.missing }] : []
  })
}
