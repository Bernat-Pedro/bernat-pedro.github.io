import { useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { useRecipe } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { queryKeys } from '@/lib/queryClient'
import { errorMessage } from '@/lib/utils'
import type { RecipeFormInput, RecipeFormValues } from '@/schemas/recipe'
import { saveRecipe } from '@/services/recipes'
import type { RecipeDetail, RecipeStatus } from '@/types/recipe'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback'
import { RecipeForm } from '@/components/forms/RecipeForm'

function useSubmitRecipe(id?: string) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  return async (values: RecipeFormValues, status: RecipeStatus) => {
    try {
      const saved = await saveRecipe(values, status, id)
      await qc.invalidateQueries({ queryKey: queryKeys.recipes.all })
      toast.success(status === 'published' ? 'Your recipe is now part of Savour.' : 'Draft saved. Come back to it any time.')
      navigate(`/recipes/${saved.slug}`)
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't save your recipe. Please try again."))
      throw e
    }
  }
}

export function CreateRecipePage() {
  useDocumentTitle('Share a recipe')
  const submit = useSubmitRecipe()
  return (
    <div className="container-page max-w-4xl pt-10">
      <header className="mb-10">
        <p className="eyebrow">New recipe</p>
        <h1 className="mt-2 font-display text-5xl text-charcoal sm:text-6xl">Share something delicious.</h1>
        <p className="mt-3 text-lg text-stone-warm">Write it the way you'd explain it to a friend in your kitchen. You can save a draft and finish later.</p>
      </header>
      <RecipeForm onSubmit={submit} />
    </div>
  )
}

function toFormValues(r: RecipeDetail): RecipeFormInput {
  return {
    title: r.title,
    description: r.description ?? '',
    cover_image_url: r.cover_image_url,
    category_id: r.category_id,
    cuisine: r.cuisine ?? '',
    difficulty: r.difficulty,
    prep_minutes: r.prep_minutes,
    cook_minutes: r.cook_minutes,
    servings: r.servings,
    dietary_tags: r.dietary_tags,
    tips: r.tips ?? '',
    ingredients: r.ingredients.map((i) => ({
      group_label: i.group_label ?? '',
      quantity: i.quantity != null ? Number(i.quantity) : null,
      unit: i.unit ?? '',
      name: i.name,
      note: i.note ?? '',
    })),
    steps: r.steps.map((s) => ({ instruction: s.instruction, timer_minutes: s.timer_minutes })),
  }
}

export function EditRecipePage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { data: recipe, isLoading, isError, refetch } = useRecipe(slug)
  const submit = useSubmitRecipe(recipe?.id)
  useDocumentTitle(recipe ? `Edit ${recipe.title}` : 'Edit recipe')

  if (isLoading) return <PageLoader message="Fetching your recipe…" />
  if (isError) return <div className="container-page pt-16"><ErrorState onRetry={() => refetch()} /></div>
  if (!recipe || recipe.author_id !== user?.id) {
    return (
      <div className="container-page pt-16">
        <EmptyState
          icon={<Lock className="h-6 w-6" />}
          title="Only the author can edit this recipe."
          description="If it's yours, make sure you're signed in to the right account."
          action={<ButtonLink to={recipe ? `/recipes/${recipe.slug}` : '/explore'}>Back to the recipe</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <div className="container-page max-w-4xl pt-10">
      <header className="mb-10">
        <p className="eyebrow">{recipe.status === 'published' ? 'Editing a published recipe' : 'Editing a draft'}</p>
        <h1 className="mt-2 font-display text-4xl text-charcoal sm:text-5xl">{recipe.title}</h1>
      </header>
      <RecipeForm key={recipe.id} initialValues={toFormValues(recipe)} initialStatus={recipe.status} onSubmit={submit} />
    </div>
  )
}
