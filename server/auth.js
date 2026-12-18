import { Router } from 'express'
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { User } from './models.js'

const { JWT_SECRET, NODE_ENV } = process.env
if (!JWT_SECRET) throw new Error('JWT_SECRET missing in .env')

export const hashPassword = (pw) => {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`
}
const checkPassword = (pw, stored) => {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(pw, salt, 64))
}

const setCookie = (res, user) => res.cookie('token', jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' }), {
  httpOnly: true, sameSite: 'lax', secure: NODE_ENV === 'production', maxAge: 7 * 864e5,
})
const publicUser = ({ _id, name, email, phone, role }) => ({ _id, name, email, phone, role })

// Attaches req.user ({id, role}) when a valid cookie is present; never blocks.
export const readUser = (req, _res, next) => {
  try { req.user = jwt.verify(req.cookies.token, JWT_SECRET) } catch { req.user = null }
  next()
}
export const requireUser = (req, res, next) => req.user ? next() : res.status(401).json({ error: 'Please log in' })
export const requireAdmin = (req, res, next) => req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' })

const router = Router()

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body
  if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' })
  const user = await User.create({ name, email, phone, password: hashPassword(password) })
  setCookie(res, user).status(201).json(publicUser(user))
})

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password')
  if (!user || !checkPassword(String(req.body.password || ''), user.password)) return res.status(401).json({ error: 'Wrong email or password' })
  setCookie(res, user).json(publicUser(user))
})

router.post('/logout', (_req, res) => res.clearCookie('token').json({ ok: true }))

router.get('/me', requireUser, async (req, res) => {
  const user = await User.findById(req.user.id)
  user ? res.json(publicUser(user)) : res.status(401).json({ error: 'Please log in' })
})

export default router
