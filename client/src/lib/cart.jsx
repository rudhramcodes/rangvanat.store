import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
const KEY = 'rangvanat-cart'
const SAVED_KEY = 'rangvanat-saved'
const load = (key) => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } }
const same = (a, b) => a.product._id === b.product._id && a.size === b.size

// Line: { product: { _id, slug, code, name, price, image }, size, qty }. Server re-prices on checkout.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => load(KEY))
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)) }, [items])
  // Product ids marked with the heart on a card. shortcut: kept in this browser only; move to the account when customers sign in.
  const [saved, setSaved] = useState(() => load(SAVED_KEY))
  useEffect(() => { localStorage.setItem(SAVED_KEY, JSON.stringify(saved)) }, [saved])
  const toggleSaved = (id) => setSaved((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])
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
  return <CartContext value={{ items, add, setQty, remove, clear, count, subtotal, justAdded, setJustAdded, saved, toggleSaved }}>{children}</CartContext>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
