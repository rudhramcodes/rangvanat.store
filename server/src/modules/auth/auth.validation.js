import { z } from 'zod'

export const email = z.string({ error: 'Email is required' }).trim().toLowerCase().regex(/^\S+@\S+\.\S+$/, 'Enter a valid email')

export const registerSchema = z.object({
  body: z.object({
    name: z.string({ error: 'Name is required' }).trim().min(1, 'Name is required'),
    email,
    phone: z.string().trim().optional(),
    password: z.string({ error: 'Password must be at least 8 characters' }).min(8, 'Password must be at least 8 characters'),
  }),
})

export const loginSchema = z.object({
  body: z.object({
    email: z.string({ error: 'Email is required' }).trim().toLowerCase().min(1, 'Email is required'),
    password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
  }),
})
