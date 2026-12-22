import { fileURLToPath } from 'node:url'

// Absolute paths so scripts work from any cwd.
export const ROOT_DIR = fileURLToPath(new URL('../../', import.meta.url))
export const UPLOADS_DIR = fileURLToPath(new URL('../../uploads/', import.meta.url))
export const SEED_DIR = fileURLToPath(new URL('../../seed/', import.meta.url))

export const USER_ROLES = ['customer', 'admin']
export const ORDER_STATUSES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled']
export const PAYMENT_METHODS = ['cod', 'razorpay']
export const PAYMENT_STATUSES = ['pending', 'paid', 'failed']
export const PRODUCT_SORTS = { new: '-createdAt', price: 'price', '-price': '-price', code: 'code' }

export const AUTH_COOKIE = 'token'
export const AUTH_TTL_MS = 7 * 864e5
