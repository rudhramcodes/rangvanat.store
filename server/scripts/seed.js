// Loads the booklet catalog. Safe to re-run: only inserts what is missing, never overwrites admin edits.
// Run from server/: npm run seed
import { readFileSync, copyFileSync, mkdirSync, existsSync } from 'node:fs'
import { env } from '../src/config/env.js'
import { connectDB, disconnectDB } from '../src/config/db.js'
import { SEED_DIR, UPLOADS_DIR } from '../src/constants/index.js'
import { slugify } from '../src/utils/slugify.js'
import { Category } from '../src/modules/catalog/category.model.js'
import { Product } from '../src/modules/catalog/product.model.js'
import { User } from '../src/modules/auth/user.model.js'
import { hashPassword } from '../src/modules/auth/auth.service.js'

const FEATURED = ['RVC-03', 'RVJ-05', 'RVD-04', 'RVS-02', 'RVDT-05', 'RVM-02']
const PRICE_OVERRIDES = { 'RVC-01': 7800 }
const APPAREL = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
// Prices taken from the earlier Rangvanat store database (Sept 2026); confirm with client, edit from admin.
const CATEGORIES = [
  { prefix: 'RVC', name: 'Co-ord Sets', price: 14500, sizes: APPAREL },
  { prefix: 'RVJ', name: 'Jackets', price: 16500, sizes: APPAREL },
  { prefix: 'RVD', name: 'Dresses', price: 12500, sizes: APPAREL },
  { prefix: 'RVS', name: 'Sarees', price: 18500, sizes: [] },
  { prefix: 'RVDT', name: 'Dupattas', price: 4800, sizes: [] },
  { prefix: 'RVB', name: 'Bottoms', price: 6500, sizes: APPAREL },
  { prefix: 'RVM', name: 'Menswear', price: 9500, sizes: ['S', 'M', 'L', 'XL', 'XXL'] },
  { prefix: 'RVF', name: 'Designer Fabrics', price: 5500, sizes: [] },
]

await connectDB()
mkdirSync(`${UPLOADS_DIR}products`, { recursive: true })

const catByPrefix = {}
for (const [sort, c] of CATEGORIES.entries()) {
  const slug = slugify(c.name)
  catByPrefix[c.prefix] = { ...c, doc: await Category.findOneAndUpdate({ slug }, { $setOnInsert: { name: c.name, slug, sort, image: '' } }, { upsert: true, returnDocument: 'after' }) }
}

const products = JSON.parse(readFileSync(`${SEED_DIR}products.json`, 'utf8'))
let added = 0
for (const p of products) {
  const c = catByPrefix[p.code.split('-')[0]]
  const file = `${p.code.toLowerCase()}.webp`
  if (!existsSync(`${UPLOADS_DIR}products/${file}`)) copyFileSync(`${SEED_DIR}images/${file}`, `${UPLOADS_DIR}products/${file}`)
  const image = `/uploads/products/${file}`
  const { upsertedCount } = await Product.updateOne({ code: p.code }, {
    $setOnInsert: { ...p, slug: slugify(`${p.code} ${p.name}`), category: c.doc._id, price: PRICE_OVERRIDES[p.code] ?? c.price, sizes: c.sizes, images: p.images ?? [image], featured: FEATURED.includes(p.code) },
  }, { upsert: true })
  added += upsertedCount
  if (!c.doc.image) c.doc = await Category.findByIdAndUpdate(c.doc._id, { image }, { returnDocument: 'after' })
}

const { ADMIN_EMAIL, ADMIN_PASSWORD } = env
if (ADMIN_EMAIL && ADMIN_PASSWORD && !(await User.exists({ email: ADMIN_EMAIL.toLowerCase() }))) {
  await User.create({ name: 'Rangvanat Admin', email: ADMIN_EMAIL, password: hashPassword(ADMIN_PASSWORD), role: 'admin' })
  console.log(`Admin created: ${ADMIN_EMAIL}`)
}

console.log(`Categories: ${await Category.countDocuments()}, products: ${await Product.countDocuments()} (${added} new)`)
await disconnectDB()
