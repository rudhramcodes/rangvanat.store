import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Subscriber = model('Subscriber', new Schema({
  email: { type: String, required: true, unique: true },
}, { timestamps: { updatedAt: false } }))
