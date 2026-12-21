import { isProd } from '../../config/env.js'
import { AUTH_COOKIE, AUTH_TTL_MS } from '../../constants/index.js'
import * as auth from './auth.service.js'

const setCookie = (res, user) => res.cookie(AUTH_COOKIE, auth.signToken(user), {
  httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: AUTH_TTL_MS,
})

export const register = async (req, res) => {
  const user = await auth.register(req.validated.body)
  setCookie(res, user).status(201).json(auth.publicUser(user))
}

export const login = async (req, res) => {
  const user = await auth.login(req.validated.body)
  setCookie(res, user).json(auth.publicUser(user))
}

export const logout = (_req, res) => res.clearCookie(AUTH_COOKIE).json({ ok: true })

export const me = async (req, res) => res.json(auth.publicUser(await auth.getById(req.user.id)))
