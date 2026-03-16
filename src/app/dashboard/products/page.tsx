'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Plus, Search, Edit, Trash2, Eye, Loader2 } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, Badge, ProductImage } from '@/components/ui'
import { formatPrice } from '@/lib/utils'
import Swal from 'sweetalert2'

interface Product {
  id: string
  name: string
  slug: string
  price: number
  comparePrice: number | null
  inventory: number
  sku: string | null
  images: string | null
  isActive: boolean
  category: { name: string } | null
  variants: { id: string }[]
}

export default function ProductsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [searchParams.get('search')])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      const searchValue = searchParams.get('search')
      if (searchValue) params.set('search', searchValue)
      
      const res = await fetch(`/api/products?${params.toString()}`)
      const data = await res.json()
      if (data.success) {
        setProducts(data.data)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams.toString())
    if (search) {
      params.set('search', search)
    } else {
      params.delete('search')
    }
    router.push(`/dashboard/products?${params.toString()}`)
  }

  const handleDelete = async (productId: string, productName: string) => {
    const result = await Swal.fire({
      title: 'Delete Product',
      text: `Are you sure you want to delete "${productName}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f43f5e',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
    })

    if (result.isConfirmed) {
      setDeletingId(productId)
      try {
        const res = await fetch(`/api/products/${productId}`, {
          method: 'DELETE',
        })
        const data = await res.json()
        
        if (data.success) {
          Swal.fire({
            title: 'Deleted!',
            text: 'Product has been deleted.',
            icon: 'success',
            confirmButtonColor: '#f43f5e',
          })
          setProducts(products.filter(p => p.id !== productId))
        } else {
          Swal.fire({
            title: 'Error!',
            text: data.error || 'Failed to delete product',
            icon: 'error',
            confirmButtonColor: '#f43f5e',
          })
        }
      } catch (error) {
        Swal.fire({
          title: 'Error!',
          text: 'Something went wrong',
          icon: 'error',
          confirmButtonColor: '#f43f5e',
        })
      } finally {
        setDeletingId(null)
      }
    }
  }

  const parseImages = (imagesStr: string | null): string[] => {
    if (!imagesStr) return []
    // Check for our custom separator first
    if (imagesStr.includes('||IMAGES_SEPARATOR||')) {
      return imagesStr.split('||IMAGES_SEPARATOR||').filter(Boolean)
    }
    // If it's a data URL (base64), don't split by comma
    if (imagesStr.startsWith('data:')) {
      return [imagesStr]
    }
    // Otherwise, split by comma
    return imagesStr.split(',').filter(Boolean)
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Products</h1>
          <p className="text-xs sm:text-sm text-gray-500">Manage your store products</p>
        </div>
        <Link href="/dashboard/products/new">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <form onSubmit={handleSearch} className="flex items-center gap-2 sm:gap-4">
            <div className="relative flex-1 max-w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                placeholder="Search products..."
                className="h-9 sm:h-10 w-full rounded-md border border-gray-300 bg-gray-50 pl-10 pr-4 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button type="submit" variant="outline" className="sm:hidden">
              Search
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <p className="text-sm sm:text-base text-gray-500">No products found</p>
              <Link href="/dashboard/products/new">
                <Button variant="outline" className="mt-3 sm:mt-4 text-sm">
                  Add your first product
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="block sm:hidden space-y-3 px-4">
                {products.map((product) => {
                  const images = parseImages(product.images)
                  const imageSrc = images[0] || null
                  return (
                    <div key={product.id} className="bg-gray-50 rounded-lg p-3 space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="h-14 w-14 rounded-md bg-gray-100 overflow-hidden flex-shrink-0">
                          <ProductImage
                            src={imageSrc}
                            alt={product.name}
                            className="h-full w-full object-cover"
                            fallbackText="No img"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{product.name}</p>
                          <p className="text-xs text-gray-500">{product.category?.name || '-'}</p>
                        </div>
                        <Badge variant={product.isActive ? 'success' : 'secondary'} className="text-xs flex-shrink-0">
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{formatPrice(Number(product.price))}</p>
                          <p className="text-xs text-gray-500">Stock: {product.inventory}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Link href={`/dashboard/products/${product.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/products/${product.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => handleDelete(product.id, product.name)}
                            disabled={deletingId === product.id}
                          >
                            {deletingId === product.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-red-500" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              <table className="hidden sm:table w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Product</th>
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden md:table-cell">Category</th>
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Price</th>
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden lg:table-cell">Stock</th>
                    <th className="text-left py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Status</th>
                    <th className="text-right py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const images = parseImages(product.images)
                    const imageSrc = images[0] || null
                    return (
                    <tr key={product.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-md bg-gray-100 overflow-hidden flex-shrink-0">
                            <ProductImage
                              src={imageSrc}
                              alt={product.name}
                              className="h-full w-full object-cover"
                              fallbackText="No img"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-xs sm:text-sm truncate">{product.name}</p>
                            {/* SKU - Commented out
                            <p className="text-xs text-gray-500 truncate">
                              {product.sku || 'No SKU'}
                            </p>
                            */}
                          </div>
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden md:table-cell">
                        <span className="text-xs sm:text-sm">{product.category?.name || '-'}</span>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <div>
                          <p className="font-medium text-xs sm:text-sm">{formatPrice(Number(product.price))}</p>
                          {/* Compare at Price - Commented out
                          {product.comparePrice && (
                            <p className="text-xs text-gray-500 line-through hidden sm:block">
                              {formatPrice(Number(product.comparePrice))}
                            )}
                          )}
                          */}
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden lg:table-cell">
                        <span className={`font-medium text-xs sm:text-sm ${product.inventory <= 10 ? 'text-red-500' : 'text-gray-900'}`}>
                          {product.inventory}
                        </span>
                        {product.variants.length > 0 && (
                          <span className="text-xs text-gray-500 ml-1">
                            ({product.variants.length} variants)
                          </span>
                        )}
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <Badge variant={product.isActive ? 'success' : 'secondary'} className="text-xs">
                          {product.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                        <div className="flex items-center justify-end gap-0.5 sm:gap-2">
                          <Link href={`/dashboard/products/${product.id}`}>
                            <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                              <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/products/${product.id}`}>
                            <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                              <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 sm:h-8 sm:w-8"
                            onClick={() => handleDelete(product.id, product.name)}
                            disabled={deletingId === product.id}
                          >
                            {deletingId === product.id ? (
                              <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin text-red-500" />
                            ) : (
                              <Trash2 className="h-3 w-3 sm:h-4 sm:w-4 text-red-500" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
