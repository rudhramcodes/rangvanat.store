import { z } from 'zod'

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')
export const idParams = z.object({ id: objectId })
export const slugParams = z.object({ slug: z.string().trim().min(1).max(200) })

// schema: z.object({ body?, params?, query? }). Failures go to the error middleware as a ZodError.
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({ body: req.body, params: req.params, query: req.query })
  if (!result.success) return next(result.error)
  req.validated = result.data
  next()
}
