'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { Button, Input, Label, Textarea, Card, CardContent, CardHeader, CardTitle, CardDescription, Alert } from '@/components/ui'
import { ArrowLeft, Plus, X, Upload, Loader2 } from 'lucide-react'
import { slugify } from '@/lib/utils'

interface Category {
  id: string
  name: string
}

interface ProductForm {
  name: string
  description: string
  price: string
  images: string[]
  inventory: string
  categoryId: string
  isActive: boolean
  isFeatured: boolean
  variants: { name: string; price: string; inventory: string; options: Record<string, string> }[]
}

const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']

export default function NewProductPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [imageUrl, setImageUrl] = useState('')
  const [imageError, setImageError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [formData, setFormData] = useState<ProductForm>({
    name: '',
    description: '',
    price: '',
    images: [],
    inventory: '0',
    categoryId: '',
    isActive: true,
    isFeatured: false,
    variants: [],
  })

  useEffect(() => {
    fetchCategories()
  }, [])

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

  const calculateTotalInventory = () => {
    if (formData.variants.length > 0) {
      return formData.variants.reduce((total, v) => total + (parseInt(v.inventory) || 0), 0)
    }
    return parseInt(formData.inventory) || 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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

  const handleAddVariant = () => {
    setFormData((prev) => ({
      ...prev,
      variants: [...prev.variants, { name: '', price: '', inventory: '0', options: {} }],
    }))
  }

  const handleRemoveVariant = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }))
  }

  const handleVariantChange = (index: number, field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === index ? { ...v, [field]: value } : v
      ),
    }))
  }

  const getDisplayPrice = () => {
    return formData.price
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const finalInventory = formData.variants.length > 0
        ? formData.variants.reduce((total, v) => total + (parseInt(v.inventory) || 0), 0)
        : parseInt(formData.inventory) || 0

      const payload = {
        name: formData.name,
        slug: slugify(formData.name),
        description: formData.description || undefined,
        price: parseFloat(formData.price) || 0,
        images: formData.images.length > 0 ? formData.images : [],
        inventory: finalInventory,
        categoryId: formData.categoryId || undefined,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
        variants: formData.variants.length > 0 ? formData.variants.map((v) => ({
          name: v.name,
          price: v.price ? parseFloat(v.price) : null,
          inventory: parseInt(v.inventory) || 0,
          options: v.options,
        })) : undefined,
      }

      const response = await axios.post('/api/products', payload)
      
      if (response.data.success) {
        router.push('/dashboard/products')
        router.refresh()
      }
    } catch (err: any) {
      console.error('Error creating product:', err)
      const errorMessage = err.response?.data?.error || 'Failed to create product'
      const validationDetails = err.response?.data?.details
      if (validationDetails && Array.isArray(validationDetails)) {
        const messages = validationDetails.map((d: any) => d.message).join(', ')
        setError(`${errorMessage}: ${messages}`)
      } else {
        setError(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const totalInventory = calculateTotalInventory()
  const hasVariants = formData.variants.length > 0

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Add Product</h1>
          <p className="text-gray-500">Create a new product for your store</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Information</CardTitle>
                <CardDescription>Basic details about your product</CardDescription>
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
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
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
                      <strong>Note:</strong> When variants are added, inventory is calculated from variant stock. 
                      Set inventory for each variant below.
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
                      placeholder="0.00"
                      required={!hasVariants}
                      disabled={hasVariants}
                    />
                    {hasVariants && (
                      <p className="text-xs text-gray-500">Used as fallback when variant has no price</p>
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
                      placeholder="0.00"
                    />
                  </div>
                  */}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="inventory" required>Inventory {!hasVariants && "(Stock)"}</Label>
                    <Input
                      id="inventory"
                      name="inventory"
                      type="number"
                      value={hasVariants ? totalInventory : formData.inventory}
                      onChange={handleChange}
                      placeholder="0"
                      required={!hasVariants}
                      disabled={hasVariants}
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
                      placeholder="SKU-001"
                    />
                  </div>
                  */}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Images</CardTitle>
                <CardDescription>Add product images (optional)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                    multiple
                    style={{ display: 'none' }}
                    id="image-upload"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                  <label 
                    htmlFor="image-upload" 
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
                    No images added. Products can be created without images.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Variants</CardTitle>
                    <CardDescription>Add product variations (size, color, etc.)</CardDescription>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleAddVariant}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variant
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {formData.variants.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No variants added</p>
                ) : (
                  <div className="space-y-4">
                    {formData.variants.map((variant, index) => (
                      <div key={index} className="p-4 border rounded-md space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Variant {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveVariant(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                              value={variant.name}
                              onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                              placeholder="Small / Red"
                            />
                          </div>
                          {/* Variant SKU - Commented out
                          <div className="space-y-2">
                            <Label>SKU</Label>
                            <Input
                              value={variant.sku}
                              onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                              placeholder="SKU-001-S"
                            />
                          </div>
                          */}
                          <div className="space-y-2">
                            <Label>Price Override</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={variant.price}
                              onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                              placeholder="Leave empty to use base price"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Inventory</Label>
                            <Input
                              type="number"
                              value={variant.inventory}
                              onChange={(e) => handleVariantChange(index, 'inventory', e.target.value)}
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
                <Button type="submit" className="w-full" isLoading={isLoading}>
                  Create Product
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
