'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { Button, Input, Label, Alert } from '@/components/ui'
import { slugify } from '@/lib/utils'
import { CheckCircle, ArrowLeft, Store, Sparkles, ArrowRight } from 'lucide-react'
import { useSession } from 'next-auth/react'

export default function CreateStorePage() {
  const { update: updateSession } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState(1)

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    subdomain: '',
    description: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const updated = { ...prev, [name]: value }
      if (name === 'name' && step === 1) {
        updated.slug = slugify(value)
        updated.subdomain = slugify(value)
      }
      return updated
    })
  }

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.name.trim()) {
        setError('Store name is required')
        return
      }
      setError(null)
      setStep(2)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await axios.post('/api/stores', formData)
      
      await new Promise(resolve => setTimeout(resolve, 500))
      
      await updateSession()
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      window.location.href = '/dashboard'
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create store')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50 flex flex-col lg:flex-row">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-xl">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 sm:mb-8 transition-colors text-sm sm:text-base">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>

          <div className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Store className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Create Your Store</h1>
                <p className="text-xs sm:text-sm text-gray-500">Set up your e-commerce store in minutes</p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs sm:text-sm ${step >= 1 ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                {step > 1 ? <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" /> : '1'}
              </div>
              <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-gradient-to-r from-violet-600 to-indigo-600' : 'bg-gray-200'}`} />
              <div className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs sm:text-sm ${step >= 2 ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                2
              </div>
            </div>
          </div>

          {error && <Alert variant="destructive" className="mb-4 sm:mb-6">{error}</Alert>}

          <form onSubmit={handleSubmit}>
            {step === 1 && (
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-4 sm:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name" required>Store Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="My Awesome Store"
                    className="h-10 sm:h-12 text-sm sm:text-base"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="flex min-h-[80px] sm:min-h-[100px] w-full rounded-xl border border-gray-200 bg-white px-3 sm:px-4 py-2 sm:py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                    placeholder="Tell us about your store..."
                  />
                </div>
                <Button type="button" className="w-full h-10 sm:h-12 btn-gradient text-base sm:text-lg" onClick={handleNextStep}>
                  Continue
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 ml-2" />
                </Button>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 space-y-4 sm:space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="slug" required>Store Slug</Label>
                  <Input
                    id="slug"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    placeholder="my-awesome-store"
                    className="h-10 sm:h-12 text-sm sm:text-base"
                    required
                  />
                  <p className="text-xs sm:text-sm text-gray-500">Used in your store URL: storebuilder.com/store/{formData.slug || 'your-slug'}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subdomain" required>Subdomain</Label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <Input
                      id="subdomain"
                      name="subdomain"
                      value={formData.subdomain}
                      onChange={handleChange}
                      placeholder="my-store"
                      className="h-10 sm:h-12 flex-1 text-sm sm:text-base"
                      required
                    />
                    <span className="text-gray-500 whitespace-nowrap text-xs sm:text-sm">.storebuilder.com</span>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="h-10 sm:h-12 px-4 sm:px-6 order-2 sm:order-1">
                    Back
                  </Button>
                  <Button type="submit" className="flex-1 h-10 sm:h-12 btn-gradient text-base sm:text-lg order-1 sm:order-2" isLoading={isLoading}>
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                    Create Store
                  </Button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-violet-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative h-full flex items-center justify-center p-12">
          <div className="text-center text-white">
            <Store className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 sm:mb-6 opacity-80" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Your Store, Your Way</h2>
            <p className="text-base sm:text-lg text-violet-200 max-w-md">
              Create a unique shopping experience that represents your brand.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
