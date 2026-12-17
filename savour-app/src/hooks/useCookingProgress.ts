import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

interface Progress {
  ingredients: string[]
  steps: string[]
  servings: number | null
}

const empty: Progress = { ingredients: [], steps: [], servings: null }

/**
 * Remembers which ingredients and steps are ticked off for a recipe, and the
 * chosen serving size, on this device — so you can close the tab mid-recipe.
 */
export function useCookingProgress(recipeId: string) {
  const [progress, setProgress] = useLocalStorage<Progress>(`savour:progress:${recipeId}`, empty)

  const toggle = useCallback(
    (kind: 'ingredients' | 'steps', id: string) =>
      setProgress((p) => {
        const list = p[kind]
        return { ...p, [kind]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] }
      }),
    [setProgress],
  )

  const setMany = useCallback(
    (kind: 'ingredients' | 'steps', ids: string[]) => setProgress((p) => ({ ...p, [kind]: ids })),
    [setProgress],
  )

  const setServings = useCallback((servings: number | null) => setProgress((p) => ({ ...p, servings })), [setProgress])

  const reset = useCallback(() => setProgress((p) => ({ ...empty, servings: p.servings })), [setProgress])

  return {
    checkedIngredients: new Set(progress.ingredients),
    checkedSteps: new Set(progress.steps),
    servings: progress.servings,
    toggleIngredient: (id: string) => toggle('ingredients', id),
    toggleStep: (id: string) => toggle('steps', id),
    setCheckedIngredients: (ids: string[]) => setMany('ingredients', ids),
    setServings,
    reset,
  }
}
