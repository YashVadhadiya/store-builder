'use client'

import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { ProductImage } from '@/components/ui'

interface ProductCardProps {
  id: string
  name: string
  slug: string
  price: number
  comparePrice?: number | null
  images: string[]
  storeSlug: string
}

export function ProductCard({
  id,
  name,
  slug,
  price,
  comparePrice,
  images,
  storeSlug,
}: ProductCardProps) {
  return (
    <Link href={`/store/${storeSlug}/product/${slug}`} className="group">
      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3 relative">
        <ProductImage
          src={images[0] || null}
          alt={name}
          fill
          className="group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <h3 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors line-clamp-2">
        {name}
      </h3>
      <div className="mt-1 flex items-center gap-2">
        <span className="font-semibold">{formatPrice(price)}</span>
        {comparePrice && (
          <span className="text-sm text-gray-500 line-through">
            {formatPrice(comparePrice)}
          </span>
        )}
      </div>
    </Link>
  )
}
