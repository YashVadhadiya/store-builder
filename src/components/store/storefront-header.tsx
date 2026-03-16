'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Menu, Search, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { useCartStore } from '@/store'
import { useState, FormEvent } from 'react'

interface StorefrontHeaderProps {
  storeName: string
  storeSlug: string
  categories?: { id: string; name: string; slug: string }[]
}

export function StorefrontHeader({ storeName, storeSlug, categories = [] }: StorefrontHeaderProps) {
  const router = useRouter()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const itemCount = useCartStore((state) => state.getItemCount())

  const handleSearch = (e: FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/store/${storeSlug}?search=${encodeURIComponent(searchQuery.trim())}`)
      setIsSearchOpen(false)
      setSearchQuery('')
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <div className="flex items-center gap-4 sm:gap-8">
            <Link href={`/store/${storeSlug}`} className="text-lg sm:text-xl font-bold truncate max-w-[120px] sm:max-w-none">
              {storeName}
            </Link>
            
            <nav className="hidden md:flex items-center gap-4 sm:gap-6">
              {categories.slice(0, 5).map((category) => (
                <Link
                  key={category.id}
                  href={`/store/${storeSlug}/category/${category.slug}`}
                  className="text-xs sm:text-sm text-gray-600 hover:text-gray-900 transition-colors whitespace-nowrap"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md"
            >
              {isSearchOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Search className="h-4 w-4 sm:h-5 sm:w-5" />}
            </button>

            <Link href={`/store/${storeSlug}/cart`}>
              <Button variant="ghost" size="icon" className="relative h-9 w-9 sm:h-10 sm:w-10">
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 sm:h-5 sm:w-5 rounded-full bg-black text-white text-xs flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </Button>
            </Link>

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-1.5 sm:p-2 hover:bg-gray-100 rounded-md"
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>

        {isSearchOpen && (
          <div className="py-3 sm:py-4 border-t border-gray-200">
            <form onSubmit={handleSearch} className="flex gap-2">
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 h-9 sm:h-10 px-3 sm:px-4 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <Button type="submit" className="h-9 sm:h-10 text-sm">Search</Button>
            </form>
          </div>
        )}
      </div>

      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <nav className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 space-y-1">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/store/${storeSlug}/category/${category.slug}`}
                className="block py-2 text-sm text-gray-600 hover:text-gray-900"
                onClick={() => setIsMenuOpen(false)}
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
