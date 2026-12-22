import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { PRODUCT_SORTS, UPLOADS_DIR } from '../../constants/index.js'
import { ApiError } from '../../utils/ApiError.js'
import { slugify } from '../../utils/slugify.js'
import { Category } from './category.model.js'
import { Product } from './product.model.js'

const notFound = () => new ApiError(404, 'Not found')
const productSlug = (p) => slugify(`${p.code} ${p.name}`)

// ---- Categories ----
export const listCategories = ({ admin, all }) => Category.find(admin && all ? {} : { active: true }).sort('sort name')

export async function getCategory(slug, { admin }) {
  const cat = await Category.findOne({ slug, ...(admin ? {} : { active: true }) })
  if (!cat) throw notFound()
  return cat
}

export const createCategory = (body) => Category.create({ ...body, slug: slugify(body.slug || body.name || '') })

export async function updateCategory(id, body) {
  const cat = await Category.findByIdAndUpdate(id, body.slug ? { ...body, slug: slugify(body.slug) } : body, { returnDocument: 'after', runValidators: true })
  if (!cat) throw notFound()
  return cat
}

export async function deleteCategory(id) {
  if (await Product.exists({ category: id })) throw new ApiError(409, 'Move or delete the products in this category first')
  await Category.findByIdAndDelete(id)
}

// ---- Products ----
export async function listProducts({ category, q, sort, featured, all, limit, page }, { admin }) {
  const filter = admin && all ? {} : { active: true }
  if (category) {
    const cat = await Category.findOne({ slug: category })
    if (!cat) return { items: [], total: 0 }
    filter.category = cat._id
  }
  if (featured) filter.featured = true
  if (q) filter.$text = { $search: q }
  limit = Math.min(limit || 24, 100)
  page = page || 1
  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(PRODUCT_SORTS[sort] || 'code').skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ])
  return { items, total, page, pages: Math.ceil(total / limit) }
}

export async function getProduct(slug, { admin }) {
  const product = await Product.findOne({ slug, ...(admin ? {} : { active: true }) }).populate('category', 'name slug')
  if (!product) throw notFound()
  return product
}

export const createProduct = (body) => Product.create({ ...body, slug: productSlug(body) })

export async function updateProduct(id, body) {
  const product = await Product.findById(id)
  if (!product) throw notFound()
  product.set(body)
  product.slug = productSlug(product)
  return product.save()
}

export const deleteProduct = (id) => Product.findByIdAndDelete(id)

// ---- Images: any image in, 1600px WebP out ----
export const saveImages = (files = []) => Promise.all(files.map(async (f) => {
  const name = `products/${randomUUID()}.webp`
  await sharp(f.buffer).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(UPLOADS_DIR + name)
  return `/uploads/${name}`
}))
