import { supabase } from '@/lib/supabase'
import { RECIPE_CARD_SELECT } from './recipes'
import type { RecipeSummary } from '@/types/recipe'

export interface RecipeInteractions {
  saved: boolean
  liked: boolean
}

export async function fetchInteractions(userId: string, recipeId: string): Promise<RecipeInteractions> {
  const [saved, liked] = await Promise.all([
    supabase.from('saved_recipes').select('recipe_id').eq('user_id', userId).eq('recipe_id', recipeId).maybeSingle(),
    supabase.from('recipe_likes').select('recipe_id').eq('user_id', userId).eq('recipe_id', recipeId).maybeSingle(),
  ])
  if (saved.error) throw saved.error
  if (liked.error) throw liked.error
  return { saved: Boolean(saved.data), liked: Boolean(liked.data) }
}

/** IDs of everything a user has saved — lets every card show its bookmark state cheaply. */
export async function fetchSavedIds(userId: string): Promise<Set<string>> {
  const { data, error } = await supabase.from('saved_recipes').select('recipe_id').eq('user_id', userId)
  if (error) throw error
  return new Set(data.map((r) => r.recipe_id))
}

export async function setSaved(userId: string, recipeId: string, saved: boolean) {
  const { error } = saved
    ? await supabase.from('saved_recipes').upsert({ user_id: userId, recipe_id: recipeId }, { ignoreDuplicates: true })
    : await supabase.from('saved_recipes').delete().eq('user_id', userId).eq('recipe_id', recipeId)
  if (error) throw error
}

export async function setLiked(userId: string, recipeId: string, liked: boolean) {
  const { error } = liked
    ? await supabase.from('recipe_likes').upsert({ user_id: userId, recipe_id: recipeId }, { ignoreDuplicates: true })
    : await supabase.from('recipe_likes').delete().eq('user_id', userId).eq('recipe_id', recipeId)
  if (error) throw error
}

type SavedRow = { created_at: string; recipe: RecipeSummary | null }

export async function fetchSavedRecipes(userId: string): Promise<RecipeSummary[]> {
  const { data, error } = await supabase
    .from('saved_recipes')
    .select(`created_at, recipe:recipes ( ${RECIPE_CARD_SELECT} )`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .overrideTypes<SavedRow[], { merge: false }>()
  if (error) throw error
  // A saved recipe can disappear from view if its author unpublishes it.
  return data.flatMap((row) => (row.recipe ? [row.recipe] : []))
}
