import mongoose from 'mongoose'

const { Schema, model } = mongoose

const productSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  type: String,
  price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, min: 0 },
  images: [String],
  sizes: [String],
  inStock: { type: Boolean, default: true },
  inspiredBy: [String],
  features: [String],
  story: String,
  tagline: String,
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
}, { timestamps: true })
productSchema.index({ name: 'text', code: 'text', type: 'text', features: 'text' })

export const Product = model('Product', productSchema)
