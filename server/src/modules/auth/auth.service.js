import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../../config/env.js'
import { ApiError } from '../../utils/ApiError.js'
import { User } from './user.model.js'

export const hashPassword = (pw) => {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`
}
const checkPassword = (pw, stored) => {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(pw, salt, 64))
}

export const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' })
export const publicUser = ({ _id, name, email, phone, role }) => ({ _id, name, email, phone, role })

export const register = ({ name, email, phone, password }) => User.create({ name, email, phone, password: hashPassword(password) })

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password')
  if (!user || !checkPassword(password, user.password)) throw new ApiError(401, 'Wrong email or password')
  return user
}

export async function getById(id) {
  const user = await User.findById(id)
  if (!user) throw new ApiError(401, 'Please log in')
  return user
}
