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
  yearOfStudy: z.number().int().min(1, 'Choose a year from 1 to 7').max(7, 'Choose a year from 1 to 7').nullable(),
})
export type ProfileInput = z.infer<typeof profileSchema>

export const announcementSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(120, 'Max 120 characters'),
  body: z.string().trim().min(1, 'Enter the announcement text').max(5000, 'Max 5000 characters'),
})

export const clubDescriptionSchema = z.object({
  short: z.string().trim().max(160, 'Max 160 characters'),
  description: z.string().trim().max(2000, 'Max 2000 characters'),
})
