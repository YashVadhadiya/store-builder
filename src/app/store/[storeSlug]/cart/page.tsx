'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { useCartStore } from '@/store'
import { Button, Spinner } from '@/components/ui'
import { StorefrontHeader } from '@/components/store'
import { formatPrice } from '@/lib/utils'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'

interface StoreInfo {
  id: string
  name: string
  slug: string
  description?: string | null
  categories: { id: string; name: string; slug: string }[]
  settings: {
    currency?: string
    taxRate?: number
    shippingFee?: number
    freeShippingThreshold?: number
  }
}

export default function CartPage() {
  const params = useParams()
  const storeSlug = params.storeSlug as string
  
  const [store, setStore] = useState<StoreInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  
  const items = useCartStore((state) => state.items)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const clearCart = useCartStore((state) => state.clearCart)
  const subtotal = useCartStore((state) => state.getSubtotal())

  useEffect(() => {
    setMounted(true)
  }, [])

  const taxRate = store?.settings?.taxRate ?? 0
  const shippingFee = store?.settings?.shippingFee ?? 0
  const freeShippingThreshold = store?.settings?.freeShippingThreshold ?? 0
  const actualShipping = subtotal >= freeShippingThreshold ? 0 : shippingFee
  const tax = taxRate > 0 ? subtotal * (taxRate / 100) : 0
  const total = subtotal + tax + actualShipping

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const response = await axios.get(`/api/store/${storeSlug}`)
        if (response.data.success) {
          setStore(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching store:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStore()
  }, [storeSlug])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500">Loading...</p>
      </div>
    )
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500">Loading cart...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white">
        <StorefrontHeader 
          storeName={store?.name || 'Store'} 
          storeSlug={storeSlug}
          categories={store?.categories}
        />
        <main className="container mx-auto px-3 sm:px-4 py-10 sm:py-16 text-center">
          <ShoppingBag className="h-12 w-12 sm:h-16 sm:w-16 mx-auto text-gray-300 mb-3 sm:mb-4" />
          <h1 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">Your cart is empty</h1>
          <p className="text-sm sm:text-base text-gray-500 mb-4 sm:mb-6">Add some products to get started</p>
          <Link href={`/store/${storeSlug}`}>
            <Button className="text-sm sm:text-base">Continue Shopping</Button>
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <StorefrontHeader 
        storeName={store?.name || 'Store'} 
        storeSlug={storeSlug}
        categories={store?.categories}
      />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Link href={`/store/${storeSlug}`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold">Shopping Cart</h1>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-x-12">
          <div className="lg:col-span-7">
            <div className="border-b border-gray-200 pb-3 sm:pb-4 mb-3 sm:mb-4 flex justify-between items-center">
              <span className="text-xs sm:text-sm text-gray-500">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
              <button
                onClick={() => clearCart()}
                className="text-xs sm:text-sm text-red-500 hover:text-red-600"
              >
                Clear cart
              </button>
            </div>

            <ul className="divide-y divide-gray-200">
              {items.map((item) => (
                <li key={`${item.productId}-${item.variantId || 'default'}`} className="py-4 sm:py-6 flex">
                  <div className="h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/96x96/e2e8f0/64748b?text=No+Image'
                        }}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-gray-400 text-xs bg-gray-100">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="ml-3 sm:ml-4 flex flex-1 flex-col">
                    <div className="flex justify-between">
                      <div className="min-w-0 flex-1 mr-2">
                        <h3 className="text-xs sm:text-sm font-medium truncate">{item.name}</h3>
                        {item.variantId && (
                          <p className="text-xs text-gray-500 mt-0.5 sm:mt-1">Variant ID: {item.variantId.slice(-8)}</p>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-medium flex-shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center border border-gray-300 rounded-md">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                          className="p-1.5 sm:p-2 text-gray-600 hover:bg-gray-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                        <span className="px-3 sm:px-4 py-1.5 sm:py-2 min-w-[40px] sm:min-w-[48px] text-center text-xs sm:text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                          className="p-1.5 sm:p-2 text-gray-600 hover:bg-gray-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId, item.variantId)}
                        className="text-gray-400 hover:text-red-500 p-1.5 sm:p-2"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 mt-8 sm:mt-10 lg:mt-0">
            <div className="border border-gray-200 rounded-lg p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-medium mb-3 sm:mb-4">Order Summary</h2>

              <div className="space-y-3 sm:space-y-4">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-500">Shipping</span>
                  {actualShipping === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    <span>{formatPrice(actualShipping)}</span>
                  )}
                </div>
                {taxRate > 0 && (
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-500">Tax ({taxRate}%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                )}
                <div className="border-t border-gray-200 pt-3 sm:pt-4">
                  <div className="flex justify-between font-medium text-base sm:text-lg">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>

              <Link href={`/store/${storeSlug}/checkout`}>
                <Button className="w-full mt-4 sm:mt-6 h-10 sm:h-12 text-sm sm:text-base">
                  Proceed to Checkout
                </Button>
              </Link>

              <Link href={`/store/${storeSlug}`}>
                <Button variant="outline" className="w-full mt-2 sm:mt-3 h-10 sm:h-12 text-sm sm:text-base">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
