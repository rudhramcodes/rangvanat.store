import { randomBytes } from 'node:crypto'
import { env } from '../../config/env.js'
import { ApiError } from '../../utils/ApiError.js'
import { Product } from '../catalog/product.model.js'
import { Order } from './order.model.js'

// Prices always come from the database, never from the browser.
export async function priceItems(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50) throw new ApiError(400, 'Your cart is empty')
  const products = await Product.find({ _id: { $in: items.map((i) => i.product) }, active: true })
  const lines = items.map(({ product, size = '', qty }) => {
    const p = products.find((x) => x.id === String(product))
    qty = Number(qty)
    if (!p || !p.inStock) throw new ApiError(409, 'An item in your cart is no longer available')
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw new ApiError(400, 'Invalid quantity')
    if (p.sizes.length && !p.sizes.includes(size)) throw new ApiError(400, `Choose a size for ${p.name}`)
    return { product: p._id, code: p.code, name: p.name, image: p.images[0], size, price: p.price, qty }
  })
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const shipping = env.FREE_SHIPPING_ABOVE && subtotal >= env.FREE_SHIPPING_ABOVE ? 0 : env.SHIPPING_FEE
  return { items: lines, subtotal, shipping, total: subtotal + shipping }
}

// shortcut: COD only for now; Razorpay create/verify routes land with checkout.
export async function createOrder({ items, customer, address, note }, userId) {
  const priced = await priceItems(items)
  return Order.create({
    ...priced, customer, address, note,
    user: userId,
    number: `RV${Date.now().toString(36).toUpperCase()}${randomBytes(1).toString('hex').toUpperCase()}`,
    payment: { method: 'cod' },
  })
}

export const listMine = (userId) => Order.find({ user: userId }).sort('-createdAt')

export const listAll = ({ status }) => Order.find(status ? { status } : {}).sort('-createdAt').limit(200)

export async function getForUser(id, user) {
  const order = await Order.findById(id)
  if (!order || (user.role !== 'admin' && String(order.user) !== user.id)) throw new ApiError(404, 'Not found')
  return order
}

export async function updateStatus(id, { status, payment }) {
  const update = {}
  if (status) update.status = status
  if (payment?.status) update['payment.status'] = payment.status
  const order = await Order.findByIdAndUpdate(id, update, { returnDocument: 'after', runValidators: true })
  if (!order) throw new ApiError(404, 'Not found')
  return order
}
