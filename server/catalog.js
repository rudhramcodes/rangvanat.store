import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import multer from 'multer'
import sharp from 'sharp'
import { Category, Product, slugify } from './models.js'
import { requireAdmin } from './auth.js'

const router = Router()
const isAdmin = (req) => req.user?.role === 'admin'
const notFound = (res) => res.status(404).json({ error: 'Not found' })

// ---- Categories ----
router.get('/categories', async (req, res) => {
  const filter = isAdmin(req) && req.query.all ? {} : { active: true }
  res.json(await Category.find(filter).sort('sort name'))
})

router.get('/categories/:slug', async (req, res) => {
  const cat = await Category.findOne({ slug: req.params.slug, ...(isAdmin(req) ? {} : { active: true }) })
  cat ? res.json(cat) : notFound(res)
})

router.post('/categories', requireAdmin, async (req, res) => {
  res.status(201).json(await Category.create({ ...req.body, slug: slugify(req.body.slug || req.body.name || '') }))
})

router.put('/categories/:id', requireAdmin, async (req, res) => {
  const body = req.body.slug ? { ...req.body, slug: slugify(req.body.slug) } : req.body
  const cat = await Category.findByIdAndUpdate(req.params.id, body, { returnDocument: 'after', runValidators: true })
  cat ? res.json(cat) : notFound(res)
})

router.delete('/categories/:id', requireAdmin, async (req, res) => {
  if (await Product.exists({ category: req.params.id })) return res.status(409).json({ error: 'Move or delete the products in this category first' })
  await Category.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
})

// ---- Products ----
const SORTS = { new: '-createdAt', price: 'price', '-price': '-price', code: 'code' }

router.get('/products', async (req, res) => {
  const { category, q, sort, featured, all } = req.query
  const filter = isAdmin(req) && all ? {} : { active: true }
  if (category) {
    const cat = await Category.findOne({ slug: category })
    if (!cat) return res.json({ items: [], total: 0 })
    filter.category = cat._id
  }
  if (featured) filter.featured = true
  if (q) filter.$text = { $search: String(q) }
  const limit = Math.min(Number(req.query.limit) || 24, 100)
  const page = Math.max(Number(req.query.page) || 1, 1)
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(SORTS[sort] || 'code').skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ])
  res.json({ items, total, page, pages: Math.ceil(total / limit) })
})

router.get('/products/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, ...(isAdmin(req) ? {} : { active: true }) }).populate('category', 'name slug')
  product ? res.json(product) : notFound(res)
})

const productSlug = (b) => slugify(`${b.code} ${b.name}`)

router.post('/products', requireAdmin, async (req, res) => {
  res.status(201).json(await Product.create({ ...req.body, slug: productSlug(req.body) }))
})

router.put('/products/:id', requireAdmin, async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return notFound(res)
  product.set(req.body)
  product.slug = productSlug(product)
  res.json(await product.save())
})

router.delete('/products/:id', requireAdmin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id)
  res.json({ ok: true })
})

// ---- Image upload: any image in, 1600px WebP out ----
const upload = multer({ limits: { fileSize: 15e6, files: 10 }, fileFilter: (_req, f, cb) => cb(null, f.mimetype.startsWith('image/')) })

router.post('/upload', requireAdmin, upload.array('images'), async (req, res) => {
  const urls = await Promise.all(req.files.map(async (f) => {
    const name = `products/${randomUUID()}.webp`
    await sharp(f.buffer).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(`uploads/${name}`)
    return `/uploads/${name}`
  }))
  res.status(201).json({ urls })
})

export default router
