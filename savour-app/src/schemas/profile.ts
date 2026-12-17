import { z } from 'zod'
import { usernameSchema } from './auth'

export const profileSchema = z.object({
  display_name: z.string().trim().min(1, 'Your name is required.').max(60, 'Keep it under 60 characters.'),
  username: usernameSchema,
  bio: z.string().trim().max(280, 'Keep your bio under 280 characters.'),
  location: z.string().trim().max(60, 'Keep it under 60 characters.'),
  website: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === '' || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), 'Enter a full link, starting with https://'),
})

export type ProfileValues = z.infer<typeof profileSchema>
