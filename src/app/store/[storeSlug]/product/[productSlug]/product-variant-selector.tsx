'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui'
import { useCartStore } from '@/store'
import { formatPrice } from '@/lib/utils'
import { ShoppingCart, Check, Minus, Plus } from 'lucide-react'

interface Variant {
  id: string
  name: string
  price: number | null
  inventory: number
}

interface ProductDetailsProps {
  product: {
    id: string
    name: string
    price: number
    comparePrice: number | null
    image: string
    inventory: number
    hasVariants: boolean
    variants: Variant[]
  }
  storeSlug: string
  disabled?: boolean
}

export function ProductVariantSelector({ product, storeSlug, disabled }: ProductDetailsProps) {
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id || null
  )
  const [added, setAdded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  useEffect(() => {
    setMounted(true)
  }, [])

  const selectedVariant = product.variants.find(v => v.id === selectedVariantId)
  const currentPrice = selectedVariant?.price ?? product.price
  const currentComparePrice = selectedVariant?.price && product.comparePrice 
    ? (product.comparePrice > selectedVariant.price ? selectedVariant.price + (product.comparePrice - product.price) : product.comparePrice)
    : product.comparePrice
  const currentInventory = selectedVariant?.inventory ?? product.inventory
  const isOutOfStock = currentInventory <= 0
  const maxQuantity = Math.min(currentInventory, 99)

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(Math.max(1, Math.min(newQuantity, maxQuantity)))
  }

  const handleAddToCart = () => {
    if (isOutOfStock) return
    
    addItem({
      productId: product.id,
      variantId: selectedVariantId || undefined,
      quantity,
      price: currentPrice,
      name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
      image: product.image,
    })

    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    if (isOutOfStock) return
    
    addItem({
      productId: product.id,
      variantId: selectedVariantId || undefined,
      quantity,
      price: currentPrice,
      name: selectedVariant ? `${product.name} - ${selectedVariant.name}` : product.name,
      image: product.image,
    })
    
    router.push(`/store/${storeSlug}/checkout`)
  }

  if (!mounted) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        <div className="h-10 bg-gray-200 rounded w-1/2"></div>
        <div className="h-12 bg-gray-200 rounded"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {product.hasVariants && product.variants.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-900">
            Select Variant
          </label>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                  setSelectedVariantId(variant.id)
                  setQuantity(1)
                }}
                disabled={variant.inventory <= 0}
                className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors ${
                  selectedVariantId === variant.id
                    ? 'border-black bg-black text-white'
                    : variant.inventory <= 0
                    ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                }`}
              >
                {variant.name}
                {variant.inventory <= 0 && ' (Out of stock)'}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center gap-4 mb-4">
          <span className="text-3xl font-bold">{formatPrice(currentPrice)}</span>
          {currentComparePrice && currentComparePrice > currentPrice && (
            <span className="text-xl text-gray-500 line-through">
              {formatPrice(currentComparePrice)}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600">
          {isOutOfStock ? (
            <span className="text-red-600 font-medium">Out of Stock</span>
          ) : (
            <span className="text-green-600">In Stock ({currentInventory} available)</span>
          )}
        </p>
        {!isOutOfStock && currentInventory <= 10 && (
          <p className="text-sm text-orange-600 mt-1">
            Only {currentInventory} left in stock - order soon!
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center border border-gray-300 rounded-md">
          <button
            type="button"
            onClick={() => handleQuantityChange(quantity - 1)}
            disabled={quantity <= 1}
            className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-16 text-center">{quantity}</span>
          <button
            type="button"
            onClick={() => handleQuantityChange(quantity + 1)}
            disabled={quantity >= maxQuantity}
            className="p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <Button
          className="flex-1 gap-2"
          onClick={handleAddToCart}
          disabled={disabled || isOutOfStock || added}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : isOutOfStock ? (
            'Out of Stock'
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </Button>
      </div>

      <Button
        variant="outline"
        className="w-full"
        onClick={handleBuyNow}
        disabled={disabled || isOutOfStock}
      >
        {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
      </Button>
    </div>
  )
}
