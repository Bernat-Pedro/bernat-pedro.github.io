import { supabase } from '@/lib/supabase'
import { PAGE_SIZE } from '@/lib/constants'
import type { Json } from '@/types/database'
import type { RecipeFormValues } from '@/schemas/recipe'
import type {
  Category,
  RecipeDetail,
  RecipeFilters,
  RecipeRow,
  RecipeStatus,
  RecipeSummary,
} from '@/types/recipe'

/** Columns + embeds for a recipe card. */
export const RECIPE_CARD_SELECT = `
  id, slug, title, description, cover_image_url, difficulty, total_minutes, servings,
  dietary_tags, status, like_count, save_count, review_count, rating_avg, published_at, created_at, updated_at, cuisine,
  author:profiles!recipes_author_id_fkey ( id, username, display_name, avatar_url ),
  category:categories ( id, slug, name )
`

const RECIPE_DETAIL_SELECT = `
  *,
  author:profiles!recipes_author_id_fkey ( id, username, display_name, avatar_url ),
  category:categories ( id, slug, name ),
  ingredients:recipe_ingredients ( * ),
  steps:recipe_steps ( * )
`

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('sort_order')
  if (error) throw error
  return data
}

export interface RecipePage {
  recipes: RecipeSummary[]
  nextPage: number | null
}

/** Browse / search published recipes, one page at a time. */
export async function searchRecipes(filters: RecipeFilters, page = 0, pageSize = PAGE_SIZE): Promise<RecipePage> {
  const from = page * pageSize
  const to = from + pageSize // fetch one extra to know if there's a next page
  const sort = filters.sort ?? (filters.q ? 'relevance' : 'newest')

  const { data, error } = await supabase
    .rpc('search_recipes', {
      q: filters.q?.trim() || null,
      category_slug: filters.category || null,
      difficulty: filters.difficulty || null,
      max_minutes: filters.maxMinutes ?? null,
      dietary: filters.dietary?.length ? filters.dietary : null,
      sort,
    })
    .select(RECIPE_CARD_SELECT)
    .range(from, to)
    .overrideTypes<RecipeSummary[], { merge: false }>()

  if (error) throw error
  const hasMore = data.length > pageSize
  return { recipes: data.slice(0, pageSize), nextPage: hasMore ? page + 1 : null }
}

export async function fetchRecipeBySlug(slug: string): Promise<RecipeDetail | null> {
  const { data, error } = await supabase
    .from('recipes')
    .select(RECIPE_DETAIL_SELECT)
    .eq('slug', slug)
    .maybeSingle()
    .overrideTypes<RecipeDetail | null, { merge: false }>()

  if (error) throw error
  if (!data) return null
  return {
    ...data,
    ingredients: [...data.ingredients].sort((a, b) => a.position - b.position),
    steps: [...data.steps].sort((a, b) => a.position - b.position),
  }
}

export async function fetchRecipesByAuthor(authorId: string, includeDrafts: boolean): Promise<RecipeSummary[]> {
  let query = supabase
    .from('recipes')
    .select(RECIPE_CARD_SELECT)
    .eq('author_id', authorId)
    .order('updated_at', { ascending: false })

  if (!includeDrafts) query = query.eq('status', 'published')

  const { data, error } = await query.overrideTypes<RecipeSummary[], { merge: false }>()
  if (error) throw error
  return data
}

/** Recent recipes from the cooks a user follows. */
export async function fetchFollowingFeed(userId: string, limit = 8): Promise<RecipeSummary[]> {
  const { data: follows, error: followError } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', userId)
  if (followError) throw followError
  if (!follows.length) return []

  const { data, error } = await supabase
    .from('recipes')
    .select(RECIPE_CARD_SELECT)
    .in('author_id', follows.map((f) => f.following_id))
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit)
    .overrideTypes<RecipeSummary[], { merge: false }>()
  if (error) throw error
  return data
}

/** Create or update a recipe with its ingredients and steps in a single transaction. */
export async function saveRecipe(
  values: RecipeFormValues,
  status: RecipeStatus,
  id?: string,
): Promise<RecipeRow> {
  const payload = {
    id: id ?? null,
    status,
    title: values.title,
    description: values.description,
    cover_image_url: values.cover_image_url,
    category_id: values.category_id,
    cuisine: values.cuisine,
    difficulty: values.difficulty,
    prep_minutes: values.prep_minutes,
    cook_minutes: values.cook_minutes,
    servings: values.servings,
    dietary_tags: values.dietary_tags,
    tips: values.tips,
    ingredients: values.ingredients.map((i) => ({
      group_label: i.group_label,
      quantity: i.quantity,
      unit: i.unit,
      name: i.name,
      note: i.note,
    })),
    steps: values.steps.map((s) => ({ instruction: s.instruction, timer_minutes: s.timer_minutes })),
  } satisfies Json

  const { data, error } = await supabase.rpc('save_recipe', { payload })
  if (error) throw error
  return data
}

export async function setRecipeStatus(id: string, status: RecipeStatus) {
  const { error } = await supabase.from('recipes').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteRecipe(id: string) {
  const { error } = await supabase.from('recipes').delete().eq('id', id)
  if (error) throw error
}
