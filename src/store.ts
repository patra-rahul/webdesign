import { createContext, useContext } from 'react'
import { catalog, type Item, kit, individualTotal } from './catalog'

export type Cart = Record<string, number>
export type Overlay = 'cart' | 'menu' | 'search' | null
export type Receipt = {
  number: string
  email: string
  total: number
  shipping: string
  payment: string
}
export const storageKey = 'octane-cart-v1'
export function loadCart(): Cart {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return Object.fromEntries(
      catalog
        .filter(
          (p) =>
            !p.soldOut &&
            Number.isSafeInteger(stored[p.id]) &&
            stored[p.id] > 0 &&
            stored[p.id] <= 99,
        )
        .map((p) => [p.id, stored[p.id]]),
    )
  } catch {
    return {}
  }
}
export function summarize(cart: Cart, express = false) {
  const items = catalog.filter((p) => cart[p.id] && !p.soldOut)
  const count = items.reduce((n, p) => n + cart[p.id], 0)
  const subtotal = items.reduce((n, p) => n + cart[p.id] * p.price, 0)
  const savings = (cart[kit.id] || 0) * (individualTotal - kit.price)
  const shipping = express ? 12 : subtotal >= 50 || !subtotal ? 0 : 5
  return {
    items,
    count,
    subtotal,
    savings,
    shipping,
    total: subtotal + shipping,
  }
}
type Store = {
  cart: Cart
  change: (product: Item, count: number) => void
  add: (product: Item, count?: number) => void
  open: (overlay: Overlay) => void
  finish: (receipt: Receipt) => void
}
export const StoreContext = createContext<Store | null>(null)
export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw Error('Missing Octane store')
  return store
}
