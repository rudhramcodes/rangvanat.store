import { z } from 'zod'
import { email } from '../auth/auth.validation.js'

export const subscribeSchema = z.object({ body: z.object({ email: email.max(254, 'Enter a valid email') }) })
