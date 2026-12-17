import {
  Cake,
  Coffee,
  Croissant,
  CupSoda,
  Fish,
  Leaf,
  Salad,
  Soup,
  Utensils,
  UtensilsCrossed,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { RecipeDifficulty, SortOption } from '@/types/recipe'

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  breakfast: Coffee,
  mains: UtensilsCrossed,
  pasta: Wheat,
  soups: Soup,
  salads: Salad,
  seafood: Fish,
  vegetarian: Leaf,
  baking: Croissant,
  desserts: Cake,
  snacks: Utensils,
  drinks: CupSoda,
}

/** Soft background tints so recipes without a photo still feel designed. */
export const CATEGORY_TINTS: Record<string, { bg: string; fg: string }> = {
  breakfast: { bg: '#F6E7CF', fg: '#B9772F' },
  mains: { bg: '#DCE7DE', fg: '#1E4632' },
  pasta: { bg: '#F3E3C6', fg: '#9A6A22' },
  soups: { bg: '#F3D9CC', fg: '#A95534' },
  salads: { bg: '#E3EBD7', fg: '#4F6A3B' },
  seafood: { bg: '#D9E5E6', fg: '#2F5E63' },
  vegetarian: { bg: '#E2EBDA', fg: '#356D4F' },
  baking: { bg: '#F1E2CE', fg: '#8C5A2B' },
  desserts: { bg: '#F2DCD6', fg: '#97493A' },
  snacks: { bg: '#ECE6D3', fg: '#6E6530' },
  drinks: { bg: '#DEE9E1', fg: '#3D7058' },
}

export const DEFAULT_TINT = { bg: '#E6EBE0', fg: '#26573E' }

export const DIFFICULTY_LABELS: Record<RecipeDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Challenging',
}

export const DIETARY_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-free' },
  { value: 'dairy-free', label: 'Dairy-free' },
  { value: 'nut-free', label: 'Nut-free' },
  { value: 'high-protein', label: 'High protein' },
] as const

export const DIETARY_LABELS: Record<string, string> = Object.fromEntries(
  DIETARY_OPTIONS.map((o) => [o.value, o.label]),
)

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'popular', label: 'Most loved' },
  { value: 'top_rated', label: 'Top rated' },
  { value: 'quickest', label: 'Quickest' },
]

export const TIME_OPTIONS = [
  { value: 15, label: 'Under 15 min' },
  { value: 30, label: 'Under 30 min' },
  { value: 60, label: 'Under 1 hour' },
]

export const UNIT_SUGGESTIONS = [
  'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'cups', 'oz', 'lb',
  'pinch', 'handful', 'cloves', 'sprigs', 'slices', 'tin', 'bunch',
]

export const PAGE_SIZE = 12

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
