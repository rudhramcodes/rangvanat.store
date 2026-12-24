import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
const KEY = 'rangvanat-cart'
const same = (a, b) => a.product._id === b.product._id && a.size === b.size

// Line: { product: { _id, slug, code, name, price, image }, size, qty }. Server re-prices on checkout.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)) }, [items])
  // The piece just added, for the header to animate: { line, before (count until it lands), photo, button }.
  const [justAdded, setJustAdded] = useState(null)

  const add = (line) => setItems((xs) => xs.some((x) => same(x, line))
    ? xs.map((x) => same(x, line) ? { ...x, qty: Math.min(x.qty + line.qty, 10) } : x)
    : [...xs, line])
  const setQty = (line, qty) => setItems((xs) => xs.map((x) => same(x, line) ? { ...x, qty } : x))
  const remove = (line) => setItems((xs) => xs.filter((x) => !same(x, line)))
  const clear = () => setItems([])

  const count = items.reduce((n, x) => n + x.qty, 0)
  const subtotal = items.reduce((n, x) => n + x.qty * x.product.price, 0)
  return <CartContext value={{ items, add, setQty, remove, clear, count, subtotal, justAdded, setJustAdded }}>{children}</CartContext>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
