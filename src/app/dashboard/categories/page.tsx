'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { Button, Input, Label, Textarea, Card, CardContent, CardHeader, CardTitle, Alert, Badge } from '@/components/ui'
import { Plus, Edit2, Trash2, Package, ArrowLeft, X, Save } from 'lucide-react'
import Swal from 'sweetalert2'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image: string | null
  _count: {
    products: number
  }
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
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
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch categories')
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ name: '', description: '', image: '' })
    setEditingCategory(null)
    setError(null)
  }

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        description: category.description || '',
        image: category.image || '',
      })
    } else {
      resetForm()
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSaving(true)

    try {
      if (editingCategory) {
        await axios.put(`/api/categories/${editingCategory.id}`, formData)
        Swal.fire({
          title: 'Success!',
          text: 'Category updated successfully!',
          icon: 'success',
          confirmButtonColor: '#8b5cf6',
        })
      } else {
        await axios.post('/api/categories', formData)
        Swal.fire({
          title: 'Success!',
          text: 'Category created successfully!',
          icon: 'success',
          confirmButtonColor: '#8b5cf6',
        })
      }
      fetchCategories()
      handleCloseModal()
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save category')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (categoryId: string) => {
    const result = await Swal.fire({
      title: 'Delete Category?',
      text: 'Are you sure you want to delete this category? Products in this category will be uncategorized.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return

    try {
      await axios.delete(`/api/categories/${categoryId}`)
      Swal.fire({
        title: 'Deleted!',
        text: 'Category has been deleted successfully.',
        icon: 'success',
        confirmButtonColor: '#8b5cf6',
      })
      fetchCategories()
    } catch (err: any) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to delete category',
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Package className="h-8 w-8 animate-pulse text-gray-400" />
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Categories</h1>
            <p className="text-xs sm:text-sm text-gray-500">Manage your product categories</p>
          </div>
        </div>
        <Button onClick={() => handleOpenModal()} className="text-sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      {error && <Alert variant="destructive">{error}</Alert>}

      {categories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10 sm:py-12">
            <Package className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium mb-1 sm:mb-2">No categories yet</h3>
            <p className="text-sm text-gray-500 mb-3 sm:mb-4">Create your first category to organize products</p>
            <Button onClick={() => handleOpenModal()} className="text-sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Card key={category.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base sm:text-lg truncate">{category.name}</CardTitle>
                <div className="flex gap-1 ml-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenModal(category)}
                    className="h-8 w-8"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(category.id)}
                    className="h-8 w-8"
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {category.description && (
                  <p className="text-xs sm:text-sm text-gray-500 mb-2 sm:mb-3 line-clamp-2">
                    {category.description}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {category._count.products} {category._count.products === 1 ? 'product' : 'products'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-3 sm:p-4 border-b">
              <h2 className="text-base sm:text-lg font-semibold">
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h2>
              <Button variant="ghost" size="icon" onClick={handleCloseModal} className="h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                {error && <Alert variant="destructive">{error}</Alert>}
                
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Electronics"
                    className="h-9 sm:h-10 text-sm sm:text-base"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Category description"
                    rows={3}
                    className="text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image" className="text-sm">Image URL</Label>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    className="h-9 sm:h-10 text-sm sm:text-base"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 p-3 sm:p-4 border-t">
                <Button type="button" variant="outline" onClick={handleCloseModal} className="text-sm h-9">
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving} className="text-sm h-9">
                  <Save className="h-4 w-4 mr-2" />
                  {editingCategory ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
