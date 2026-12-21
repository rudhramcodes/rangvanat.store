import { Router } from 'express'
import { requireUser } from '../../middlewares/auth.middleware.js'
import { validate } from '../../middlewares/validate.middleware.js'
import * as c from './auth.controller.js'
import { registerSchema, loginSchema } from './auth.validation.js'

const router = Router()
router.post('/register', validate(registerSchema), c.register)
router.post('/login', validate(loginSchema), c.login)
router.post('/logout', c.logout)
router.get('/me', requireUser, c.me)

export default router
