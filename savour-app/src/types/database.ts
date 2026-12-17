/**
 * Supabase database types for Savour.
 * Mirrors supabase/migrations. Regenerate with:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type RecipeDifficulty = 'easy' | 'medium' | 'hard'
export type RecipeStatus = 'draft' | 'published'

type RecipeRow = {
  id: string
  author_id: string
  slug: string
  title: string
  description: string | null
  cover_image_url: string | null
  category_id: number | null
  cuisine: string | null
  difficulty: RecipeDifficulty
  prep_minutes: number
  cook_minutes: number
  total_minutes: number
  servings: number
  dietary_tags: string[]
  tips: string | null
  status: RecipeStatus
  published_at: string | null
  like_count: number
  save_count: number
  review_count: number
  rating_avg: number
  search_vector: unknown
  created_at: string
  updated_at: string
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          bio: string | null
          avatar_url: string | null
          location: string | null
          website: string | null
          created_at: string
          updated_at: string
        }
        Insert: never
        Update: {
          username?: string
          display_name?: string
          bio?: string | null
          avatar_url?: string | null
          location?: string | null
          website?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: number
          slug: string
          name: string
          description: string | null
          sort_order: number
        }
        Insert: never
        Update: never
        Relationships: []
      }
      recipes: {
        Row: RecipeRow
        Insert: never
        Update: {
          status?: RecipeStatus
        }
        Relationships: [
          {
            foreignKeyName: 'recipes_author_id_fkey'
            columns: ['author_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'recipes_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          id: string
          recipe_id: string
          position: number
          group_label: string | null
          quantity: number | null
          unit: string | null
          name: string
          note: string | null
        }
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'recipe_ingredients_recipe_id_fkey'
            columns: ['recipe_id']
            isOneToOne: false
            referencedRelation: 'recipes'
            referencedColumns: ['id']
          },
        ]
      }
      recipe_steps: {
        Row: {
          id: string
          recipe_id: string
          position: number
          instruction: string
          timer_minutes: number | null
        }
        Insert: never
        Update: never
        Relationships: [
          {
            foreignKeyName: 'recipe_steps_recipe_id_fkey'
            columns: ['recipe_id']
            isOneToOne: false
            referencedRelation: 'recipes'
            referencedColumns: ['id']
          },
        ]
      }
      saved_recipes: {
        Row: { user_id: string; recipe_id: string; created_at: string }
        Insert: { user_id: string; recipe_id: string }
        Update: never
        Relationships: [
          {
            foreignKeyName: 'saved_recipes_recipe_id_fkey'
            columns: ['recipe_id']
            isOneToOne: false
            referencedRelation: 'recipes'
            referencedColumns: ['id']
          },
        ]
      }
      recipe_likes: {
        Row: { user_id: string; recipe_id: string; created_at: string }
        Insert: { user_id: string; recipe_id: string }
        Update: never
        Relationships: []
      }
      recipe_reviews: {
        Row: {
          id: string
          recipe_id: string
          user_id: string
          rating: number
          body: string | null
          created_at: string
          updated_at: string
        }
        Insert: { recipe_id: string; user_id: string; rating: number; body?: string | null }
        Update: { rating?: number; body?: string | null }
        Relationships: [
          {
            foreignKeyName: 'recipe_reviews_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      follows: {
        Row: { follower_id: string; following_id: string; created_at: string }
        Insert: { follower_id: string; following_id: string }
        Update: never
        Relationships: [
          {
            foreignKeyName: 'follows_follower_id_fkey'
            columns: ['follower_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'follows_following_id_fkey'
            columns: ['following_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      save_recipe: {
        Args: { payload: Json }
        Returns: RecipeRow
      }
      match_recipes: {
        Args: { have: string[]; assume_basics?: boolean }
        Returns: { recipe_id: string; matched: number; total: number; missing: string[] }[]
      }
      search_recipes: {
        Args: {
          q?: string | null
          category_slug?: string | null
          difficulty?: string | null
          max_minutes?: number | null
          dietary?: string[] | null
          sort?: string
        }
        Returns: RecipeRow[]
        SetofOptions: {
          from: '*'
          to: 'recipes'
          isOneToOne: false
          isSetofReturn: true
        }
      }
    }
    Enums: {
      recipe_difficulty: RecipeDifficulty
      recipe_status: RecipeStatus
    }
    CompositeTypes: { [_ in never]: never }
  }
}
