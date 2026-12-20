"use client"

import * as React from "react"

export type CartItem = {
  lineId: string
  menuItemId: string
  slug: string
  name: string
  optionIds: string[]
  optionLabels: string[]
  unitPriceKobo: number
  quantity: number
  imageFile?: string
  note?: string
}

export type AddToCartInput = {
  dishId?: string
  menuItemId?: string
  slug: string
  name: string
  optionIds?: string[]
  optionLabels?: string[]
  unitPriceKobo: number
  imageFile?: string
  note?: string
}

type CartContextValue = {
  items: CartItem[]
  open: boolean
  setOpen: (open: boolean) => void
  addItem: (item: AddToCartInput, quantity?: number) => void
  updateQuantity: (lineId: string, quantity: number) => void
  removeItem: (lineId: string) => void
  clear: () => void
  totalCount: number
  subtotalKobo: number
}

const CartContext = React.createContext<CartContextValue | null>(null)
const STORAGE_KEY = "restaurant_cart_v2"
const CART_EVENT = "restaurant-cart-change"
const EMPTY_CART: CartItem[] = []

let cachedRaw: string | null = null
let cachedItems: CartItem[] = EMPTY_CART

function readCart(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === cachedRaw) return cachedItems
    cachedRaw = raw
    if (!raw) {
      cachedItems = EMPTY_CART
      return cachedItems
    }
    const parsed = JSON.parse(raw)
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART
    return cachedItems
  } catch {
    return EMPTY_CART
  }
}

function writeCart(next: CartItem[]) {
  const raw = JSON.stringify(next)
  cachedRaw = raw
  cachedItems = next
  try {
    window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Ignore storage write errors in private mode.
  }
  window.dispatchEvent(new Event(CART_EVENT))
}

function subscribeCart(onStoreChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onStoreChange()
  }
  window.addEventListener(CART_EVENT, onStoreChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(CART_EVENT, onStoreChange)
    window.removeEventListener("storage", onStorage)
  }
}

function makeLineKey(menuItemId: string, optionIds: string[]) {
  return `${menuItemId}::${[...optionIds].sort().join(",")}`
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = React.useSyncExternalStore(
    subscribeCart,
    readCart,
    () => EMPTY_CART
  )
  const [open, setOpen] = React.useState(false)

  const addItem = React.useCallback(
    (input: AddToCartInput, quantity = 1) => {
      const menuItemId = input.menuItemId ?? input.dishId ?? input.slug
      const optionIds = input.optionIds ?? []
      const optionLabels = input.optionLabels ?? []
      const key = makeLineKey(menuItemId, optionIds)
      const prev = readCart()
      const existing = prev.find(
        (p) => makeLineKey(p.menuItemId, p.optionIds ?? []) === key
      )

      const next = existing
        ? prev.map((p) =>
            p.lineId === existing.lineId
              ? { ...p, quantity: Math.min(50, p.quantity + quantity) }
              : p
          )
        : [
            ...prev,
            {
              lineId: `${menuItemId}-${Date.now()}`,
              menuItemId,
              slug: input.slug,
              name: input.name,
              optionIds,
              optionLabels,
              unitPriceKobo: input.unitPriceKobo,
              quantity: Math.max(1, Math.min(50, quantity)),
              imageFile: input.imageFile,
              note: input.note,
            },
          ]

      writeCart(next)
      setOpen(true)
    },
    []
  )

  const updateQuantity = React.useCallback(
    (lineId: string, quantity: number) => {
      const prev = readCart()
      const next =
        quantity <= 0
          ? prev.filter((p) => p.lineId !== lineId)
          : prev.map((p) =>
              p.lineId === lineId
                ? { ...p, quantity: Math.min(50, quantity) }
                : p
            )
      writeCart(next)
    },
    []
  )

  const removeItem = React.useCallback((lineId: string) => {
    writeCart(readCart().filter((p) => p.lineId !== lineId))
  }, [])

  const clear = React.useCallback(() => writeCart([]), [])

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0)
  const subtotalKobo = items.reduce(
    (sum, i) => sum + i.unitPriceKobo * i.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        open,
        setOpen,
        addItem,
        updateQuantity,
        removeItem,
        clear,
        totalCount,
        subtotalKobo,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = React.useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return ctx
}
