import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AUTH_COOKIE } from '../constants/index.js'

// Attaches req.user ({id, role}) when a valid cookie is present; never blocks.
export const readUser = (req, _res, next) => {
  try { req.user = jwt.verify(req.cookies[AUTH_COOKIE], env.JWT_SECRET) } catch { req.user = null }
  next()
}
export const requireUser = (req, res, next) => req.user ? next() : res.status(401).json({ error: 'Please log in' })
export const requireAdmin = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' })
export const isAdmin = (req) => req.user?.role === 'admin'
