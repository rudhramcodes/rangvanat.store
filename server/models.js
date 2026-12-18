import mongoose from 'mongoose'

const { Schema, model } = mongoose
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name })

export const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const Category = model('Category', new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  image: String,
  sort: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: true }))

const productSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  category: { ...ref('Category'), required: true, index: true },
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

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  phone: String,
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true }))

export const ORDER_STATUSES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled']

export const Order = model('Order', new Schema({
  number: { type: String, required: true, unique: true },
  user: ref('User'),
  items: [{
    product: ref('Product'),
    code: String, name: String, image: String, size: String,
    price: Number, qty: { type: Number, min: 1 },
  }],
  subtotal: Number,
  shipping: Number,
  total: Number,
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true, match: /^\S+@\S+\.\S+$/ },
    phone: { type: String, required: true },
  },
  address: {
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: 'India' },
  },
  payment: {
    method: { type: String, enum: ['cod', 'razorpay'], required: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
  },
  status: { type: String, enum: ORDER_STATUSES, default: 'placed', index: true },
  note: String,
}, { timestamps: true }))
