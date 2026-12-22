import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Category = model('Category', new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  image: String,
  sort: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: true }))
