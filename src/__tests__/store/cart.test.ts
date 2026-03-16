import { useCartStore } from '@/store/cart'

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  describe('addItem', () => {
    it('should add a new item to cart', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].productId).toBe('prod-1')
    })

    it('should increment quantity for existing item', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 2,
        image: 'image.jpg',
      })

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].quantity).toBe(3)
    })

    it('should add items with different variants separately', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        variantId: 'var-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-1',
        variantId: 'var-2',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })

      expect(useCartStore.getState().items).toHaveLength(2)
    })
  })

  describe('removeItem', () => {
    it('should remove item from cart', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.removeItem('prod-1')

      expect(useCartStore.getState().items).toHaveLength(0)
    })

    it('should remove specific variant only', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        variantId: 'var-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-1',
        variantId: 'var-2',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.removeItem('prod-1', 'var-1')

      expect(useCartStore.getState().items).toHaveLength(1)
      expect(useCartStore.getState().items[0].variantId).toBe('var-2')
    })
  })

  describe('updateQuantity', () => {
    it('should update item quantity', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.updateQuantity('prod-1', 5)

      expect(useCartStore.getState().items[0].quantity).toBe(5)
    })

    it('should remove item when quantity is 0', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.updateQuantity('prod-1', 0)

      expect(useCartStore.getState().items).toHaveLength(0)
    })
  })

  describe('clearCart', () => {
    it('should clear all items', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 99.99,
        quantity: 1,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-2',
        name: 'Another Product',
        price: 49.99,
        quantity: 2,
        image: 'image2.jpg',
      })
      store.clearCart()

      expect(useCartStore.getState().items).toHaveLength(0)
    })
  })

  describe('getSubtotal', () => {
    it('should calculate correct subtotal', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 100,
        quantity: 2,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-2',
        name: 'Another Product',
        price: 50,
        quantity: 3,
        image: 'image2.jpg',
      })

      expect(store.getSubtotal()).toBe(350)
    })
  })

  describe('getItemCount', () => {
    it('should count total items', () => {
      const store = useCartStore.getState()
      store.addItem({
        productId: 'prod-1',
        name: 'Test Product',
        price: 100,
        quantity: 2,
        image: 'image.jpg',
      })
      store.addItem({
        productId: 'prod-2',
        name: 'Another Product',
        price: 50,
        quantity: 3,
        image: 'image2.jpg',
      })

      expect(store.getItemCount()).toBe(5)
    })
  })
})
