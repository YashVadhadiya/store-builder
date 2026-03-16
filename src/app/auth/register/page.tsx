'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { Button, Input, Label, Alert } from '@/components/ui'
import { registerSchema, type RegisterInput } from '@/lib/validators'
import { signIn } from 'next-auth/react'
import { ShoppingCart, ArrowLeft, Check } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<RegisterInput>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [validationErrors, setValidationErrors] = useState<Partial<Record<keyof RegisterInput, string>>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setValidationErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setValidationErrors({})

    const result = registerSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<Record<keyof RegisterInput, string>> = {}
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof RegisterInput
        errors[field] = err.message
      })
      setValidationErrors(errors)
      return
    }

    setIsLoading(true)

    try {
      await axios.post('/api/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })

      const response = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (response?.error) {
        router.push('/auth/login')
      } else {
        router.push('/create-store')
        router.refresh()
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const benefits = [
    'No credit card required',
    '14-day free trial',
    'Cancel anytime',
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50 flex flex-col lg:flex-row">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 sm:mb-8 transition-colors text-sm sm:text-base">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          <div className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-gray-900">StoreBuilder</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Create your account</h1>
            <p className="text-sm sm:text-base text-gray-600">Start your free trial today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {error && <Alert variant="destructive">{error}</Alert>}
            
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                error={validationErrors.name}
                className="h-10 sm:h-12 text-sm sm:text-base"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                error={validationErrors.email}
                className="h-10 sm:h-12 text-sm sm:text-base"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                error={validationErrors.password}
                className="h-10 sm:h-12 text-sm sm:text-base"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                error={validationErrors.confirmPassword}
                className="h-10 sm:h-12 text-sm sm:text-base"
                required
              />
            </div>

            <Button type="submit" className="w-full h-10 sm:h-12 btn-gradient text-base sm:text-lg" isLoading={isLoading}>
              Create account
            </Button>
          </form>

          <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600">
                <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                {benefit}
              </div>
            ))}
          </div>

          <div className="mt-6 sm:mt-8 text-center">
            <p className="text-sm sm:text-base text-gray-600">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-violet-600 hover:text-violet-700 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-violet-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative h-full flex items-center justify-center p-12">
          <div className="text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Start Selling Today</h2>
            <p className="text-lg sm:text-xl text-violet-200 max-w-md">
              Create your store in minutes and start selling to customers around the world.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
