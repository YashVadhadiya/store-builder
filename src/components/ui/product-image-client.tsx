'use client'

import { useState, useEffect } from 'react'

interface ProductImageProps {
  src: string | null
  alt: string
  className?: string
  fallbackText?: string
  fill?: boolean
}

export function ProductImage({ src, alt, className, fallbackText, fill }: ProductImageProps) {
  const [imageError, setImageError] = useState(false)
  const [imageSrc, setImageSrc] = useState<string | null>(null)

  useEffect(() => {
    setImageError(false)
    setImageSrc(src || null)
  }, [src])

  if (imageError || !imageSrc) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${fill ? 'absolute inset-0' : ''} ${className || ''}`}>
        <span className="text-gray-400 text-xs">{fallbackText || 'No img'}</span>
      </div>
    )
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={fill ? { objectFit: 'cover' } : undefined}
      onError={() => {
        console.error('Image failed to load:', imageSrc)
        setImageError(true)
      }}
    />
  )
}
