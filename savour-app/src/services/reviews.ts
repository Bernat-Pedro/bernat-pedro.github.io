import { supabase } from '@/lib/supabase'
import type { Review } from '@/types/recipe'

export async function fetchReviews(recipeId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('recipe_reviews')
    .select('*, author:profiles!recipe_reviews_user_id_fkey ( id, username, display_name, avatar_url )')
    .eq('recipe_id', recipeId)
    .order('created_at', { ascending: false })
    .overrideTypes<Review[], { merge: false }>()
  if (error) throw error
  return data
}

export async function upsertReview(input: { recipeId: string; userId: string; rating: number; body: string }) {
  const { error } = await supabase.from('recipe_reviews').upsert(
    { recipe_id: input.recipeId, user_id: input.userId, rating: input.rating, body: input.body || null },
    { onConflict: 'recipe_id,user_id' },
  )
  if (error) throw error
}

export async function deleteReview(id: string) {
  const { error } = await supabase.from('recipe_reviews').delete().eq('id', id)
  if (error) throw error
}
