import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem } from '@/types'

interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string, variantId?: string) => void
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void
  clearCart: () => void
  getSubtotal: () => number
  getTotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) => set((state) => {
        const existingIndex = state.items.findIndex(
          (i) => i.productId === item.productId && i.variantId === item.variantId
        )
        
        if (existingIndex > -1) {
          const newItems = [...state.items]
          newItems[existingIndex].quantity += item.quantity
          return { items: newItems }
        }
        
        return { items: [...state.items, item] }
      }),
      
      removeItem: (productId, variantId) => set((state) => ({
        items: state.items.filter(
          (item) => !(item.productId === productId && item.variantId === variantId)
        ),
      })),
      
      updateQuantity: (productId, quantity, variantId) => set((state) => {
        if (quantity <= 0) {
          return {
            items: state.items.filter(
              (item) => !(item.productId === productId && item.variantId === variantId)
            ),
          }
        }
        
        return {
          items: state.items.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity }
              : item
          ),
        }
      }),
      
      clearCart: () => set({ items: [] }),
      
      getSubtotal: () => {
        const state = get()
        return state.items.reduce((total, item) => total + item.price * item.quantity, 0)
      },
      
      getTotal: () => {
        const state = get()
        const subtotal = state.items.reduce((total, item) => total + item.price * item.quantity, 0)
        const tax = subtotal * 0.1
        return subtotal + tax
      },
      
      getItemCount: () => {
        const state = get()
        return state.items.reduce((count, item) => count + item.quantity, 0)
      },
    }),
    {
      name: 'storebuilder-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
