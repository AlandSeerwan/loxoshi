import { z } from 'zod'

export const registerSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter a display name').max(60, 'Max 60 characters'),
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
})

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter a display name').max(60, 'Max 60 characters'),
  departmentId: z.number().int().nullable(),
  yearOfStudy: z.number().int().min(1).max(7).nullable(),
  bio: z.string().trim().max(300, 'Max 300 characters'),
  interestIds: z.array(z.number().int()),
  courseIds: z.array(z.number().int()),
})
export type ProfileInput = z.infer<typeof profileSchema>
