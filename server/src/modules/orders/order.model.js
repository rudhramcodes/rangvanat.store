import mongoose from 'mongoose'
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '../../constants/index.js'

const { Schema, model } = mongoose
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name })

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
    method: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: 'pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
  },
  status: { type: String, enum: ORDER_STATUSES, default: 'placed', index: true },
  note: String,
}, { timestamps: true }))
