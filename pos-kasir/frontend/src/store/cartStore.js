import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  items: [],
  diskon: 0,
  pajak: 0,   // percentage

  addItem: (product, size) => {
    const items = get().items
    const existing = items.find(i => i.productId === product.id && i.size === size)
    const price = size === 'M' ? product.priceM : product.priceL

    if (existing) {
      set({
        items: items.map(i =>
          i.productId === product.id && i.size === size
            ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.price }
            : i
        ),
      })
    } else {
      set({
        items: [
          ...items,
          {
            id: `${product.id}-${size}-${Date.now()}`,
            productId: product.id,
            productName: product.name,
            size,
            qty: 1,
            price,
            subtotal: price,
          },
        ],
      })
    }
  },

  updateQty: (itemId, qty) => {
    if (qty <= 0) {
      get().removeItem(itemId)
      return
    }
    set({
      items: get().items.map(i =>
        i.id === itemId ? { ...i, qty, subtotal: qty * i.price } : i
      ),
    })
  },

  removeItem: (itemId) => {
    set({ items: get().items.filter(i => i.id !== itemId) })
  },

  clearCart: () => set({ items: [], diskon: 0, pajak: 0 }),

  setDiskon: (diskon) => set({ diskon: parseInt(diskon) || 0 }),
  setPajak:  (pajak)  => set({ pajak:  parseInt(pajak)  || 0 }),

  getSubtotal: () => get().items.reduce((sum, i) => sum + i.subtotal, 0),
  getPajak:    () => Math.round(get().getSubtotal() * (get().pajak / 100)),
  getTotal:    () => get().getSubtotal() - get().diskon + get().getPajak(),
  getTotalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))

export default useCartStore
