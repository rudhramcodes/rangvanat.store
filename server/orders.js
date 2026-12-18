import { Router } from 'express'
import { randomBytes } from 'node:crypto'
import { Order, Product, ORDER_STATUSES } from './models.js'
import { requireUser, requireAdmin } from './auth.js'

const router = Router()
const SHIPPING_FEE = Number(process.env.SHIPPING_FEE || 0)
const FREE_SHIPPING_ABOVE = Number(process.env.FREE_SHIPPING_ABOVE || 0)

// Prices always come from the database, never from the browser.
export async function priceItems(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50) throw Object.assign(new Error('Your cart is empty'), { status: 400 })
  const products = await Product.find({ _id: { $in: items.map((i) => i.product) }, active: true })
  const lines = items.map(({ product, size = '', qty }) => {
    const p = products.find((x) => x.id === String(product))
    qty = Number(qty)
    if (!p || !p.inStock) throw Object.assign(new Error('An item in your cart is no longer available'), { status: 409 })
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw Object.assign(new Error('Invalid quantity'), { status: 400 })
    if (p.sizes.length && !p.sizes.includes(size)) throw Object.assign(new Error(`Choose a size for ${p.name}`), { status: 400 })
    return { product: p._id, code: p.code, name: p.name, image: p.images[0], size, price: p.price, qty }
  })
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const shipping = FREE_SHIPPING_ABOVE && subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE
  return { items: lines, subtotal, shipping, total: subtotal + shipping }
}

// ponytail: COD only for now; Razorpay create/verify routes land with checkout.
router.post('/', async (req, res) => {
  const { items, customer, address, note } = req.body
  const priced = await priceItems(items)
  const order = await Order.create({
    ...priced, customer, address, note,
    user: req.user?.id,
    number: `RV${Date.now().toString(36).toUpperCase()}${randomBytes(1).toString('hex').toUpperCase()}`,
    payment: { method: 'cod' },
  })
  res.status(201).json(order)
})

router.get('/mine', requireUser, async (req, res) => {
  res.json(await Order.find({ user: req.user.id }).sort('-createdAt'))
})

router.get('/', requireAdmin, async (req, res) => {
  const filter = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {}
  res.json(await Order.find(filter).sort('-createdAt').limit(200))
})

router.get('/:id', requireUser, async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order || (req.user.role !== 'admin' && String(order.user) !== req.user.id)) return res.status(404).json({ error: 'Not found' })
  res.json(order)
})

router.patch('/:id', requireAdmin, async (req, res) => {
  const { status, payment } = req.body
  const update = {}
  if (status) update.status = status
  if (payment?.status) update['payment.status'] = payment.status
  const order = await Order.findByIdAndUpdate(req.params.id, update, { returnDocument: 'after', runValidators: true })
  order ? res.json(order) : res.status(404).json({ error: 'Not found' })
})

export default router
