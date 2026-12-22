import { z } from 'zod'
import { PRODUCT_SORTS } from '../../constants/index.js'
import { objectId, idParams, slugParams } from '../../middlewares/validate.middleware.js'

const text = z.string().trim()
const required = (label) => z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`)
const list = z.array(text)
// Query flags: ?all=1 / ?featured=true etc.
const flag = z.stringbool().optional()

const categoryBody = z.object({
  name: required('Name'),
  slug: text.optional(),
  description: text.optional(),
  image: text.optional(),
  sort: z.number().optional(),
  active: z.boolean().optional(),
})

const productBody = z.object({
  code: required('Code'),
  name: required('Name'),
  category: objectId,
  type: text.optional(),
  price: z.number({ error: (i) => i.input === undefined ? 'Price is required' : 'Price must be a number' }).min(0),
  mrp: z.number().min(0).optional(),
  images: list.optional(),
  sizes: list.optional(),
  inStock: z.boolean().optional(),
  inspiredBy: list.optional(),
  features: list.optional(),
  story: text.optional(),
  tagline: text.optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
})

export const listCategoriesSchema = z.object({ query: z.object({ all: flag }) })
export const getCategorySchema = z.object({ params: slugParams })
export const createCategorySchema = z.object({ body: categoryBody })
export const updateCategorySchema = z.object({ params: idParams, body: categoryBody.partial() })
export const deleteCategorySchema = z.object({ params: idParams })

export const listProductsSchema = z.object({
  query: z.object({
    category: text.optional(),
    q: text.max(200).optional(),
    sort: z.enum(Object.keys(PRODUCT_SORTS)).optional(),
    featured: flag,
    all: flag,
    limit: z.coerce.number().int().positive().optional(),
    page: z.coerce.number().int().positive().optional(),
  }),
})
export const getProductSchema = z.object({ params: slugParams })
export const createProductSchema = z.object({ body: productBody })
export const updateProductSchema = z.object({ params: idParams, body: productBody.partial() })
export const deleteProductSchema = z.object({ params: idParams })
