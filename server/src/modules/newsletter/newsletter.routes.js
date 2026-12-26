import { Router } from 'express'
import { validate } from '../../middlewares/validate.middleware.js'
import { subscribe } from './newsletter.controller.js'
import { subscribeSchema } from './newsletter.validation.js'

const router = Router()
router.post('/', validate(subscribeSchema), subscribe)

export default router
