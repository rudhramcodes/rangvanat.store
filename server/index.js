import express from 'express'
import mongoose from 'mongoose'
import cookieParser from 'cookie-parser'
import { mkdirSync } from 'node:fs'
import auth, { readUser } from './auth.js'
import catalog from './catalog.js'
import orders from './orders.js'

mkdirSync('uploads/products', { recursive: true })
await mongoose.connect(process.env.MONGO_URI)

const app = express()
app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }), cookieParser(), readUser)
app.use('/uploads', express.static('uploads', { maxAge: '30d', immutable: true }))
app.use('/api/auth', auth)
app.use('/api/orders', orders)
app.use('/api', catalog)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') })
  if (err.code === 11000) return res.status(409).json({ error: `${Object.keys(err.keyValue)[0]} already exists` })
  if (err.name === 'CastError') return res.status(404).json({ error: 'Not found' })
  if (err.status) return res.status(err.status).json({ error: err.message })
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
})

const port = process.env.PORT || 5050
app.listen(port, () => console.log(`API on :${port}`))
