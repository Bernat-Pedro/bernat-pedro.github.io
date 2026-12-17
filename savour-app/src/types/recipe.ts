import type { Database, RecipeDifficulty, RecipeStatus } from './database'

type Tables = Database['public']['Tables']

export type Profile = Tables['profiles']['Row']
export type Category = Tables['categories']['Row']
export type RecipeRow = Tables['recipes']['Row']
export type Ingredient = Tables['recipe_ingredients']['Row']
export type Step = Tables['recipe_steps']['Row']
export type ReviewRow = Tables['recipe_reviews']['Row']

export type { RecipeDifficulty, RecipeStatus }

export type AuthorSummary = Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>
export type CategorySummary = Pick<Category, 'id' | 'slug' | 'name'>

/** What a recipe card needs. */
export type RecipeSummary = Pick<
  RecipeRow,
  | 'id'
  | 'slug'
  | 'title'
  | 'description'
  | 'cover_image_url'
  | 'difficulty'
  | 'total_minutes'
  | 'servings'
  | 'dietary_tags'
  | 'status'
  | 'like_count'
  | 'save_count'
  | 'review_count'
  | 'rating_avg'
  | 'published_at'
  | 'created_at'
  | 'updated_at'
  | 'cuisine'
> & {
  author: AuthorSummary | null
  category: CategorySummary | null
}

/** Everything on the recipe page. */
export type RecipeDetail = RecipeRow & {
  author: AuthorSummary | null
  category: CategorySummary | null
  ingredients: Ingredient[]
  steps: Step[]
}

export type Review = ReviewRow & {
  author: AuthorSummary | null
}

export type SortOption = 'newest' | 'popular' | 'top_rated' | 'quickest' | 'relevance'

export interface RecipeFilters {
  q?: string
  category?: string
  difficulty?: RecipeDifficulty
  maxMinutes?: number
  dietary?: string[]
  sort?: SortOption
}

export type ProfileStats = {
  recipes: number
  followers: number
  following: number
}
