// End-to-end API check. Start the server first (npm run dev), then: npm run check (from server/)
// Creates one throwaway customer, one test order and one test product, and cleans up the product.
import assert from 'node:assert/strict'

const BASE = `http://localhost:${process.env.PORT || 5050}/api`
const call = async (path, { cookie, method = 'GET', body, form } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(cookie && { cookie }), ...(body && { 'content-type': 'application/json' }) },
    body: form || (body && JSON.stringify(body)),
  })
  return { status: res.status, data: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] }
}

const cats = await call('/categories')
assert.equal(cats.data.length, 8)

const coords = await call('/products?category=co-ord-sets')
assert.equal(coords.data.total, 7)

const search = await call('/products?q=chakra')
assert.ok(search.data.items.some((p) => p.code === 'RVC-03'))

const featured = await call('/products?featured=1')
assert.equal(featured.data.total, 6)

const product = await call(`/products/${coords.data.items[2].slug}`)
assert.equal(product.data.category.slug, 'co-ord-sets')
assert.equal((await call('/products/nope')).status, 404)

// Zod: bad input is a 400 with field errors, and still carries `error` for the client
const shortPw = await call('/auth/register', { method: 'POST', body: { name: 'X', email: 'x@example.com', password: 'short' } })
assert.equal(shortPw.status, 400)
assert.equal(shortPw.data.message, 'Validation failed')
assert.equal(shortPw.data.error, 'Password must be at least 8 characters')
assert.deepEqual(shortPw.data.errors, [{ field: 'password', message: 'Password must be at least 8 characters' }])
assert.equal((await call('/products?limit=abc')).status, 400)
assert.equal((await call('/products?sort=bogus')).status, 400)
assert.equal((await call('/orders', { method: 'POST', body: { items: [] } })).data.errors.some((e) => e.field === 'items'), true)

// Not logged in: admin routes blocked
assert.equal((await call('/products', { method: 'POST', body: { code: 'X' } })).status, 403)

// Customer signup + order. A tampered price in the request must be ignored.
const email = `check-${Date.now()}@example.com`
const reg = await call('/auth/register', { method: 'POST', body: { name: 'Meera Patel', email, phone: '9876543210', password: 'khadi-check-1' } })
assert.equal(reg.status, 201)
assert.equal(reg.data.role, 'customer')
const customer = reg.cookie
assert.equal((await call('/products', { method: 'POST', cookie: customer, body: { code: 'X' } })).status, 403)

const saree = (await call('/products?category=sarees')).data.items[0]
const order = {
  customer: { name: 'Meera Patel', email, phone: '9876543210' },
  address: { line1: '12 Station Road', city: 'Bardoli', state: 'Gujarat', pincode: '394601' },
}
const noSize = await call('/orders', { method: 'POST', cookie: customer, body: { ...order, items: [{ product: product.data._id, qty: 1 }] } })
assert.equal(noSize.status, 400)

const placed = await call('/orders', {
  method: 'POST', cookie: customer,
  body: { ...order, items: [{ product: product.data._id, size: 'M', qty: 2, price: 1 }, { product: saree._id, qty: 1 }] },
})
assert.equal(placed.status, 201)
assert.equal(placed.data.subtotal, product.data.price * 2 + saree.price)
assert.equal(placed.data.payment.method, 'cod')
assert.equal((await call('/orders/mine', { cookie: customer })).data.length, 1)
assert.equal((await call(`/orders/${placed.data._id}`, { method: 'PATCH', cookie: customer, body: { status: 'delivered' } })).status, 403)

// Newsletter: subscribing twice is fine, a bad email is not
for (const status of [201, 201]) assert.equal((await call('/newsletter', { method: 'POST', body: { email } })).status, status)
assert.equal((await call('/newsletter', { method: 'POST', body: { email: 'nope' } })).status, 400)
assert.equal((await call('/newsletter', { method: 'POST', body: { email: { $ne: '' } } })).status, 400)

// Admin
const admin = (await call('/auth/login', { method: 'POST', body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } })).cookie
assert.ok(admin, 'admin login failed')
assert.equal((await call('/auth/login', { method: 'POST', body: { email: process.env.ADMIN_EMAIL, password: 'wrong' } })).status, 401)

const shipped = await call(`/orders/${placed.data._id}`, { method: 'PATCH', cookie: admin, body: { status: 'shipped' } })
assert.equal(shipped.data.status, 'shipped')

const form = new FormData()
form.append('images', new Blob([await (await import('node:fs/promises')).readFile(new URL('../seed/images/rvf-01.webp', import.meta.url))], { type: 'image/webp' }), 'a.webp')
const up = await call('/upload', { method: 'POST', cookie: admin, form })
assert.equal(up.status, 201)
assert.match(up.data.urls[0], /^\/uploads\/products\/.+\.webp$/)

const cat = cats.data[0]._id
const created = await call('/products', { method: 'POST', cookie: admin, body: { code: 'rvt-99', name: 'Check Product', category: cat, price: 999, images: up.data.urls } })
assert.equal(created.status, 201)
assert.equal(created.data.slug, 'rvt-99-check-product')
assert.equal((await call('/products', { method: 'POST', cookie: admin, body: { code: 'RVT-99', name: 'Dup', category: cat, price: 1 } })).status, 409)
const renamed = await call(`/products/${created.data._id}`, { method: 'PUT', cookie: admin, body: { name: 'Renamed', active: false } })
assert.equal(renamed.data.slug, 'rvt-99-renamed')
assert.equal((await call(`/products/${renamed.data.slug}`)).status, 404, 'inactive product must be hidden from public')
assert.equal((await call(`/categories/${cat}`, { method: 'DELETE', cookie: admin })).status, 409)
await call(`/products/${created.data._id}`, { method: 'DELETE', cookie: admin })

console.log('All API checks passed')
