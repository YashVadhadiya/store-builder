'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { Button, Input, Label, Textarea, Card, CardContent, CardHeader, CardTitle, Alert, Badge } from '@/components/ui'
import { ArrowLeft, Plus, X, Trash2, Package, Edit2, Save, Upload, Loader2 } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import Swal from 'sweetalert2'

interface Variant {
  id: string
  name: string
  price: number | null
  inventory: number
  options: string
}

interface Category {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  images: string
  inventory: number
  isActive: boolean
  isFeatured: boolean
  category: { id: string; name: string } | null
  categoryId: string | null
  variants: Variant[]
}

export default function ProductDetailPage() {
  const router = useRouter()
  const params = useParams()
  const productId = params.productId as string
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageError, setImageError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [variants, setVariants] = useState<Variant[]>([])
  const [isAddingVariant, setIsAddingVariant] = useState(false)
  const [editingVariant, setEditingVariant] = useState<string | null>(null)
  const [variantForm, setVariantForm] = useState({
    name: '',
    price: '',
    inventory: '0',
  })
  const [variantError, setVariantError] = useState<string | null>(null)
  const [isSavingVariant, setIsSavingVariant] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    images: [] as string[],
    isActive: true,
    isFeatured: false,
  })

  const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']

  useEffect(() => {
    fetchProduct()
    fetchCategories()
  }, [productId])

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories')
      if (response.data.success) {
        setCategories(response.data.data)
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/api/products/${productId}`)
      const data = response.data.data
      setProduct(data)
      setVariants(data.variants || [])
      setSelectedCategoryId(data.categoryId || '')
      setFormData({
        name: data.name,
        description: data.description || '',
        price: data.price.toString(),
        images: data.images ? (data.images.includes('||IMAGES_SEPARATOR||') 
          ? data.images.split('||IMAGES_SEPARATOR||').filter(Boolean)
          : data.images.startsWith('data:')
            ? [data.images]
            : data.images.split(',').filter(Boolean)) : [],
        isActive: data.isActive,
        isFeatured: data.isFeatured,
      })
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch product')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
    
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleAddImage = () => {
    if (imageUrl && !formData.images.includes(imageUrl)) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, imageUrl],
      }))
      setImageUrl('')
    }
  }

  const handleAddPlaceholderImage = () => {
    const placeholderUrl = `https://placehold.co/400x400/e2e8f0/64748b?text=Product+${formData.images.length + 1}`
    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, placeholderUrl],
    }))
  }

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setImageError(null)
    setIsUploading(true)

    try {
      const fileArray = Array.from(files)
      
      // Validate files
      const invalidFiles: string[] = []
      const oversizedFiles: string[] = []
      
      for (const file of fileArray) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          invalidFiles.push(file.name)
        } else if (file.size > MAX_IMAGE_SIZE) {
          oversizedFiles.push(file.name)
        }
      }

      if (invalidFiles.length > 0) {
        setImageError(`Invalid file types: ${invalidFiles.join(', ')}. Allowed: JPEG, PNG, GIF, WebP, SVG`)
        e.target.value = ''
        return
      }

      if (oversizedFiles.length > 0) {
        setImageError(`File too large: ${oversizedFiles.join(', ')}. Max size: 5MB`)
        e.target.value = ''
        return
      }

      const imageFiles = fileArray.filter(f => f.type.startsWith('image/'))
      
      if (imageFiles.length === 0) {
        setImageError('Please select image files only')
        return
      }

      const newImages: string[] = []

      for (const file of imageFiles) {
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result as string)
            reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
            reader.readAsDataURL(file)
          })
          newImages.push(base64)
        } catch (err) {
          console.error('Error reading file:', file.name, err)
          setImageError(`Failed to read file: ${file.name}`)
        }
      }

      if (newImages.length > 0) {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...newImages],
        }))
      }
    } catch (err) {
      console.error('Error uploading images:', err)
      setImageError('Failed to upload images. Please try again.')
    } finally {
      setIsUploading(false)
      e.target.value = ''
    }
  }

  const handleVariantChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setVariantForm((prev) => ({ ...prev, [name]: value }))
  }

  const resetVariantForm = () => {
    setVariantForm({ name: '', price: '', inventory: '0' })
    setVariantError(null)
    setIsAddingVariant(false)
    setEditingVariant(null)
  }

  const handleAddVariant = () => {
    setIsAddingVariant(true)
    setEditingVariant(null)
    setVariantForm({ name: '', price: '', inventory: '0' })
    setVariantError(null)
  }

  const handleEditVariant = (variant: Variant) => {
    setEditingVariant(variant.id)
    setIsAddingVariant(false)
    setVariantForm({
      name: variant.name,
      price: variant.price?.toString() || '',
      inventory: variant.inventory.toString(),
    })
    setVariantError(null)
  }

  const handleSaveVariant = async () => {
    if (!variantForm.name.trim()) {
      setVariantError('Variant name is required')
      return
    }

    setIsSavingVariant(true)
    setVariantError(null)

    try {
      const payload = {
        name: variantForm.name.trim(),
        price: variantForm.price ? parseFloat(variantForm.price) : null,
        inventory: parseInt(variantForm.inventory) || 0,
      }

      if (editingVariant) {
        await axios.put(`/api/products/${productId}/variants/${editingVariant}`, payload)
      } else {
        await axios.post(`/api/products/${productId}/variants`, payload)
      }

      const response = await axios.get(`/api/products/${productId}`)
      setVariants(response.data.data.variants || [])
      resetVariantForm()
    } catch (err: any) {
      setVariantError(err.response?.data?.error || 'Failed to save variant')
    } finally {
      setIsSavingVariant(false)
    }
  }

  const handleDeleteVariant = async (variantId: string) => {
    const result = await Swal.fire({
      title: 'Delete Variant?',
      text: 'Are you sure you want to delete this variant?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return

    try {
      await axios.delete(`/api/products/${productId}/variants/${variantId}`)
      const response = await axios.get(`/api/products/${productId}`)
      setVariants(response.data.data.variants || [])
      Swal.fire({
        title: 'Deleted!',
        text: 'Variant has been deleted successfully.',
        icon: 'success',
        confirmButtonColor: '#8b5cf6',
      })
    } catch (err: any) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to delete variant',
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
      })
    }
  }

  const calculateTotalInventory = () => {
    if (variants.length > 0) {
      return variants.reduce((total, v) => total + v.inventory, 0)
    }
    return product?.inventory || 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSaving(true)

    try {
      const finalInventory = variants.length > 0
        ? variants.reduce((total, v) => total + v.inventory, 0)
        : product?.inventory || 0

      const payload = {
        name: formData.name,
        slug: product?.slug,
        description: formData.description || undefined,
        price: parseFloat(formData.price) || 0,
        images: formData.images,
        inventory: finalInventory,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
        categoryId: selectedCategoryId || null,
      }

      const response = await axios.put(`/api/products/${productId}`, payload)
      
      if (response.data.success) {
        router.push('/dashboard/products')
        router.refresh()
      }
    } catch (err: any) {
      console.error('Error updating product:', err)
      const errorMessage = err.response?.data?.error || 'Failed to update product'
      setError(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Delete Product?',
      text: 'Are you sure you want to delete this product? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return
    
    setIsDeleting(true)
    try {
      await axios.delete(`/api/products/${productId}`)
      Swal.fire({
        title: 'Deleted!',
        text: 'Product has been deleted successfully.',
        icon: 'success',
        confirmButtonColor: '#8b5cf6',
      })
      router.push('/dashboard/products')
    } catch (err: any) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to delete product',
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Package className="h-8 w-8 animate-pulse text-gray-400" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Product not found</h2>
        <Link href="/dashboard/products">
          <Button variant="outline" className="mt-4">Back to Products</Button>
        </Link>
      </div>
    )
  }

  const hasVariants = variants.length > 0
  const totalInventory = calculateTotalInventory()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/products">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            <p className="text-gray-500">Edit product details</p>
          </div>
        </div>
        <Button variant="destructive" onClick={handleDelete} isLoading={isDeleting}>
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && <Alert variant="destructive">{error}</Alert>}
                
                <div className="space-y-2">
                  <Label htmlFor="name" required>Product Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Slug - Commented out
                <div className="space-y-2">
                  <Label htmlFor="slug" required>Slug</Label>
                  <Input
                    id="slug"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                  />
                </div>
                */}

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="">No Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pricing & Inventory</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasVariants && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-md mb-4">
                    <p className="text-sm text-blue-800">
                      <strong>Note:</strong> When variants exist, inventory is calculated from variant stock ({totalInventory}).
                      Price shown is from variant or base price.
                    </p>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="price" required>Price {!hasVariants && "(Base Price)"}</Label>
                    <Input
                      id="price"
                      name="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      required={!hasVariants}
                      disabled={hasVariants}
                    />
                    {hasVariants && (
                      <p className="text-xs text-gray-500">Base price - each variant can have its own price</p>
                    )}
                  </div>
                  {/* Compare at Price - Commented out
                  <div className="space-y-2">
                    <Label htmlFor="comparePrice">Compare at Price</Label>
                    <Input
                      id="comparePrice"
                      name="comparePrice"
                      type="number"
                      step="0.01"
                      value={formData.comparePrice}
                      onChange={handleChange}
                    />
                  </div>
                  */}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="inventory">Inventory (Stock)</Label>
                    <Input
                      id="inventory"
                      name="inventory"
                      type="number"
                      value={hasVariants ? totalInventory : product?.inventory}
                      disabled={hasVariants}
                      readOnly={hasVariants}
                    />
                    {hasVariants && (
                      <p className="text-xs text-gray-500">Auto-calculated from variants: {totalInventory}</p>
                    )}
                  </div>
                  {/* SKU - Commented out
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                    />
                  </div>
                  */}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Images</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                    multiple
                    style={{ display: 'none' }}
                    id="image-upload-edit"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                  <label 
                    htmlFor="image-upload-edit" 
                    className={`cursor-pointer inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 ${isUploading ? 'opacity-50' : ''}`}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4 mr-1" />
                    )}
                    {isUploading ? 'Uploading...' : 'Upload'}
                  </label>
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or paste image URL"
                    className="flex-1 min-w-[200px]"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddImage())}
                  />
                  <Button type="button" onClick={handleAddImage}>
                    Add URL
                  </Button>
                  <Button type="button" variant="outline" onClick={handleAddPlaceholderImage}>
                    <Plus className="h-4 w-4 mr-1" />
                    Placeholder
                  </Button>
                </div>
                {imageError && (
                  <Alert variant="destructive" className="text-sm">{imageError}</Alert>
                )}

                {formData.images.length > 0 ? (
                  <div className="grid grid-cols-4 gap-4">
                    {formData.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`Product ${index + 1}`}
                          className="h-24 w-24 object-cover rounded-md border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://placehold.co/96x96/e2e8f0/64748b?text=Error'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(index)}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No images added. Click &quot;Placeholder&quot; to add a sample image.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Variants</CardTitle>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Variant
                  </Button>
                </CardHeader>
                <CardContent>
                  {(isAddingVariant || editingVariant) && (
                    <div className="mb-4 p-4 border rounded-md bg-gray-50 space-y-4">
                      <h4 className="font-medium">{editingVariant ? 'Edit Variant' : 'Add New Variant'}</h4>
                      {variantError && <Alert variant="destructive">{variantError}</Alert>}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="variantName">Name *</Label>
                          <Input
                            id="variantName"
                            name="name"
                            value={variantForm.name}
                            onChange={handleVariantChange}
                            placeholder="e.g., Black, Large"
                          />
                        </div>
                        {/* Variant SKU - Commented out
                        <div className="space-y-2">
                          <Label htmlFor="variantSku">SKU</Label>
                          <Input
                            id="variantSku"
                            name="sku"
                            value={variantForm.sku}
                            onChange={handleVariantChange}
                            placeholder="e.g., PROD-BLK-LG"
                          />
                        </div>
                        */}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="variantPrice">Price Override</Label>
                          <Input
                            id="variantPrice"
                            name="price"
                            type="number"
                            step="0.01"
                            value={variantForm.price}
                            onChange={handleVariantChange}
                            placeholder="Leave empty to use base price"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="variantInventory">Inventory</Label>
                          <Input
                            id="variantInventory"
                            name="inventory"
                            type="number"
                            value={variantForm.inventory}
                            onChange={handleVariantChange}
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button type="button" size="sm" onClick={handleSaveVariant} isLoading={isSavingVariant}>
                          <Save className="h-4 w-4 mr-1" />
                          {editingVariant ? 'Update' : 'Add'} Variant
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={resetVariantForm}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                  <div className="space-y-3">
                    {variants.map((variant) => (
                      <div key={variant.id} className="flex items-center justify-between p-3 border rounded-md">
                        <div className="flex-1">
                          <p className="font-medium">{variant.name}</p>
                        </div>
                        <div className="text-right mr-4">
                          <p className="font-medium">
                            {variant.price != null && variant.price > 0 
                              ? formatPrice(variant.price) 
                              : `${formatPrice(parseFloat(formData.price) || 0)} (base)`}
                          </p>
                          <p className="text-sm text-gray-500">{variant.inventory} in stock</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditVariant(variant)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteVariant(variant.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    {variants.length === 0 && !isAddingVariant && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        No variants yet. Click &quot;Add Variant&quot; to create one.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive">Active</Label>
                  <input
                    type="checkbox"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="h-4 w-4"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="isFeatured">Featured</Label>
                  <input
                    type="checkbox"
                    id="isFeatured"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    className="h-4 w-4"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <Button type="submit" className="w-full" isLoading={isSaving}>
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
