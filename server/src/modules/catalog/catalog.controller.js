import { isAdmin } from '../../middlewares/auth.middleware.js'
import * as catalog from './catalog.service.js'

export const listCategories = async (req, res) => res.json(await catalog.listCategories({ admin: isAdmin(req), all: req.validated.query.all }))
export const getCategory = async (req, res) => res.json(await catalog.getCategory(req.validated.params.slug, { admin: isAdmin(req) }))
export const createCategory = async (req, res) => res.status(201).json(await catalog.createCategory(req.validated.body))
export const updateCategory = async (req, res) => res.json(await catalog.updateCategory(req.validated.params.id, req.validated.body))
export const deleteCategory = async (req, res) => {
  await catalog.deleteCategory(req.validated.params.id)
  res.json({ ok: true })
}

export const listProducts = async (req, res) => res.json(await catalog.listProducts(req.validated.query, { admin: isAdmin(req) }))
export const getProduct = async (req, res) => res.json(await catalog.getProduct(req.validated.params.slug, { admin: isAdmin(req) }))
export const createProduct = async (req, res) => res.status(201).json(await catalog.createProduct(req.validated.body))
export const updateProduct = async (req, res) => res.json(await catalog.updateProduct(req.validated.params.id, req.validated.body))
export const deleteProduct = async (req, res) => {
  await catalog.deleteProduct(req.validated.params.id)
  res.json({ ok: true })
}

export const uploadImages = async (req, res) => res.status(201).json({ urls: await catalog.saveImages(req.files) })
