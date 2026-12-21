import { ZodError } from 'zod'
import { isProd } from '../config/env.js'

// Every error body keeps an `error` string: the client shows data.error.
export const notFound = (_req, res) => res.status(404).json({ error: 'Not found' })

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({ field: i.path.slice(1).join('.') || String(i.path[0] ?? ''), message: i.message }))
    return res.status(400).json({ success: false, message: 'Validation failed', error: [...new Set(errors.map((e) => e.message))].join(', '), errors })
  }
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') })
  if (err.code === 11000) return res.status(409).json({ error: `${Object.keys(err.keyValue)[0]} already exists` })
  if (err.name === 'CastError') return err.path === '_id' ? res.status(404).json({ error: 'Not found' }) : res.status(400).json({ error: `Invalid ${err.path}` })
  if (err.name === 'MulterError') return res.status(400).json({ error: err.message })
  if (err.status) return res.status(err.status).json({ error: isProd && err.status >= 500 ? 'Something went wrong' : err.message })
  console.error(isProd ? err.message : err)
  res.status(500).json({ error: 'Something went wrong' })
}
