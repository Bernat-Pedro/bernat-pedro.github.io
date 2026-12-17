import { z } from 'zod'

const optionalNumber = (opts: { min: number; max: number; int?: boolean; label: string }) =>
  z
    .union([z.number(), z.nan(), z.null(), z.undefined(), z.literal('')])
    .transform((v) => (v === '' || v == null || Number.isNaN(v) ? null : v))
    .refine((v) => v == null || v >= opts.min, `${opts.label} must be at least ${opts.min}.`)
    .refine((v) => v == null || v <= opts.max, `${opts.label} must be ${opts.max} or less.`)
    .refine((v) => v == null || !opts.int || Number.isInteger(v), `${opts.label} must be a whole number.`)

export const ingredientSchema = z.object({
  group_label: z.string().trim().max(60).default(''),
  quantity: optionalNumber({ min: 0.001, max: 100000, label: 'Quantity' }),
  unit: z.string().trim().max(24, 'Keep units short.').default(''),
  name: z.string().trim().min(1, 'Name the ingredient.').max(120),
  note: z.string().trim().max(120).default(''),
})

export const stepSchema = z.object({
  instruction: z.string().trim().min(1, 'Describe this step.').max(2000),
  timer_minutes: optionalNumber({ min: 1, max: 1440, int: true, label: 'Timer' }),
})

const minutes = (label: string) =>
  z
    .number({ error: `Enter ${label.toLowerCase()} in minutes.` })
    .int(`${label} must be a whole number.`)
    .min(0, `${label} can't be negative.`)
    .max(2880, `${label} must be under 48 hours.`)

/** Shared fields. Drafts are lenient; publishing requires the full recipe. */
const baseRecipeSchema = z.object({
  title: z.string().trim().min(3, 'Give your recipe a title (at least 3 characters).').max(120),
  description: z.string().trim().max(600, 'Keep the description under 600 characters.'),
  cover_image_url: z.string().nullable(),
  category_id: z.number().nullable(),
  cuisine: z.string().trim().max(40),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  prep_minutes: minutes('Prep time'),
  cook_minutes: minutes('Cook time'),
  servings: z.number({ error: 'Enter how many it serves.' }).int().min(1, 'Serves at least 1.').max(100),
  dietary_tags: z.array(z.string()),
  tips: z.string().trim().max(2000),
  ingredients: z.array(ingredientSchema),
  steps: z.array(stepSchema),
})

export const draftRecipeSchema = baseRecipeSchema

export const publishRecipeSchema = baseRecipeSchema.extend({
  description: z
    .string()
    .trim()
    .min(10, 'Add a short description so cooks know what to expect.')
    .max(600, 'Keep the description under 600 characters.'),
  category_id: z.number({ error: 'Choose a category.' }),
  ingredients: z.array(ingredientSchema).min(1, 'Add at least one ingredient.'),
  steps: z.array(stepSchema).min(1, 'Add at least one step.'),
})

export type RecipeFormInput = z.input<typeof baseRecipeSchema>
export type RecipeFormValues = z.output<typeof baseRecipeSchema>

export const emptyIngredient = (): RecipeFormInput['ingredients'][number] => ({
  group_label: '',
  quantity: null,
  unit: '',
  name: '',
  note: '',
})

export const emptyStep = (): RecipeFormInput['steps'][number] => ({
  instruction: '',
  timer_minutes: null,
})

export const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Choose a rating.').max(5),
  body: z.string().trim().max(1500, 'Keep your review under 1500 characters.'),
})
export type ReviewValues = z.infer<typeof reviewSchema>
