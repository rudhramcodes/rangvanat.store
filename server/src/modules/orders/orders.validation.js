import { z } from 'zod'
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../../constants/index.js'
import { objectId, idParams } from '../../middlewares/validate.middleware.js'

const required = (label) => z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`)

// Only product, size and qty are read: any price sent by the browser is dropped here and ignored in priceItems.
const item = z.object({
  product: objectId,
  size: z.string().trim().optional(),
  qty: z.coerce.number({ error: 'Invalid quantity' }).int('Invalid quantity').min(1, 'Invalid quantity').max(10, 'Invalid quantity'),
})

export const createOrderSchema = z.object({
  body: z.object({
    items: z.array(item, { error: 'Your cart is empty' }).min(1, 'Your cart is empty').max(50, 'Your cart is empty'),
    customer: z.object({
      name: required('Name'),
      email: required('Email').regex(/^\S+@\S+\.\S+$/, 'Enter a valid email'),
      phone: required('Phone'),
    }, { error: 'Customer details are required' }),
    address: z.object({
      line1: required('Address'),
      line2: z.string().trim().optional(),
      city: required('City'),
      state: required('State'),
      pincode: required('Pincode'),
      country: z.string().trim().optional(),
    }, { error: 'Address is required' }),
    note: z.string().trim().max(1000).optional(),
  }),
})

export const listOrdersSchema = z.object({ query: z.object({ status: z.enum(ORDER_STATUSES).optional() }) })
export const getOrderSchema = z.object({ params: idParams })
export const updateOrderSchema = z.object({
  params: idParams,
  body: z.object({
    status: z.enum(ORDER_STATUSES).optional(),
    payment: z.object({ status: z.enum(PAYMENT_STATUSES).optional() }).optional(),
  }),
})
