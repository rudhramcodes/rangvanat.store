import express from 'express'
import cookieParser from 'cookie-parser'
import { SEED_DIR, UPLOADS_DIR } from './constants/index.js'
import { readUser } from './middlewares/auth.middleware.js'
import { notFound, errorHandler } from './middlewares/error.middleware.js'
import healthRoutes from './modules/health/health.routes.js'
import authRoutes from './modules/auth/auth.routes.js'
import catalogRoutes from './modules/catalog/catalog.routes.js'
import newsletterRoutes from './modules/newsletter/newsletter.routes.js'
import ordersRoutes from './modules/orders/orders.routes.js'

export const app = express()

app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }), cookieParser(), readUser)
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', immutable: true }))
// Catalogue photos kept in git, so they survive hosts that wipe uploads/ on every deploy.
app.use('/uploads/products', express.static(`${SEED_DIR}images`, { maxAge: '30d', immutable: true }))

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api', catalogRoutes)
app.use('/api', notFound)

app.use(errorHandler)
