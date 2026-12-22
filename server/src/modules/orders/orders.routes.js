import { Router } from 'express'
import { requireUser, requireAdmin } from '../../middlewares/auth.middleware.js'
import { validate } from '../../middlewares/validate.middleware.js'
import * as c from './orders.controller.js'
import * as v from './orders.validation.js'

const router = Router()
router.post('/', validate(v.createOrderSchema), c.create)
router.get('/mine', requireUser, c.mine)
router.get('/', requireAdmin, validate(v.listOrdersSchema), c.list)
router.get('/:id', requireUser, validate(v.getOrderSchema), c.get)
router.patch('/:id', requireAdmin, validate(v.updateOrderSchema), c.update)

export default router
