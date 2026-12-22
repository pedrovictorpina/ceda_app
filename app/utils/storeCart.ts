export interface StoreProduct {
  id: string
  name: string
  description: string | null
  image_path?: string | null
  sale_price: number
  stock_available: number
}

export interface CartItem extends StoreProduct {
  quantity: number
}

export type CartChange
  = | { ok: true, cart: CartItem[] }

export function cartQuantityOf(cart: readonly CartItem[], productId: string) {
  return cart.find(item => item.id === productId)?.quantity ?? 0
}

export function cartTotal(cart: readonly CartItem[]) {
  return cart.reduce((total, item) => total + item.sale_price * item.quantity, 0)
}

export function cartCount(cart: readonly CartItem[]) {
  return cart.reduce((total, item) => total + item.quantity, 0)
}

/** Define a quantidade de um produto no carrinho; zero ou menos remove o item. */
export function setCartQuantity(cart: readonly CartItem[], product: StoreProduct, quantity: number): CartChange {
  const nextQuantity = Math.floor(quantity)
  if (nextQuantity <= 0) return { ok: true, cart: cart.filter(item => item.id !== product.id) }

  const exists = cart.some(item => item.id === product.id)
  const nextCart = exists
    ? cart.map(item => item.id === product.id ? { ...item, ...product, quantity: nextQuantity } : item)
    : [...cart, { ...product, quantity: nextQuantity }]
  return { ok: true, cart: nextCart }
}

/** Atualiza os dados dos produtos e remove itens que saíram do caixa. */
export function reconcileCart(cart: readonly CartItem[], products: readonly StoreProduct[]) {
  const byId = new Map(products.map(product => [product.id, product]))
  return cart.flatMap((item) => {
    const product = byId.get(item.id)
    if (!product) return []
    return [{ ...item, ...product }]
  })
}

const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value: number) {
  return brlFormatter.format(value)
}
