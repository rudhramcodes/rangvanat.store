import { Router } from 'express'
import { requireAdmin } from '../../middlewares/auth.middleware.js'
import { uploadImages } from '../../middlewares/upload.middleware.js'
import { validate } from '../../middlewares/validate.middleware.js'
import * as c from './catalog.controller.js'
import * as v from './catalog.validation.js'

// Auth runs before validation so guests get 403, not 400, on admin routes.
const router = Router()

router.get('/categories', validate(v.listCategoriesSchema), c.listCategories)
router.get('/categories/:slug', validate(v.getCategorySchema), c.getCategory)
router.post('/categories', requireAdmin, validate(v.createCategorySchema), c.createCategory)
router.put('/categories/:id', requireAdmin, validate(v.updateCategorySchema), c.updateCategory)
router.delete('/categories/:id', requireAdmin, validate(v.deleteCategorySchema), c.deleteCategory)

router.get('/products', validate(v.listProductsSchema), c.listProducts)
router.get('/products/:slug', validate(v.getProductSchema), c.getProduct)
router.post('/products', requireAdmin, validate(v.createProductSchema), c.createProduct)
router.put('/products/:id', requireAdmin, validate(v.updateProductSchema), c.updateProduct)
router.delete('/products/:id', requireAdmin, validate(v.deleteProductSchema), c.deleteProduct)

router.post('/upload', requireAdmin, uploadImages, c.uploadImages)

export default router
