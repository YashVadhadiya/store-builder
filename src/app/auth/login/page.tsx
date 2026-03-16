'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button, Input, Label, Alert } from '@/components/ui'
import { ShoppingCart, ArrowLeft } from 'lucide-react'
import { loginSchema, type LoginInput } from '@/lib/validators'

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<LoginInput>({
    email: '',
    password: '',
  })
  const [validationErrors, setValidationErrors] = useState<Partial<Record<keyof LoginInput, string>>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setValidationErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setValidationErrors({})

    const result = loginSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<Record<keyof LoginInput, string>> = {}
      result.error.issues.forEach((err) => {
        const field = err.path[0] as keyof LoginInput
        errors[field] = err.message
      })
      setValidationErrors(errors)
      return
    }

    setIsLoading(true)

    try {
      const response = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false,
      })

      if (response?.error) {
        setError('Invalid email or password')
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-indigo-50 flex flex-col lg:flex-row">
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          {/* <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 sm:mb-8 transition-colors text-sm sm:text-base">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link> */}

          <div className="mb-6 sm:mb-8">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <span className="text-xl sm:text-2xl font-bold text-gray-900">StoreBuilder</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Welcome back</h1>
            <p className="text-sm sm:text-base text-gray-600">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {error && <Alert variant="destructive">{error}</Alert>}
            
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                error={validationErrors.password}
                className="h-10 sm:h-12 text-sm sm:text-base"
                required
              />
            </div>

            <Button type="submit" className="w-full h-10 sm:h-12 btn-gradient text-base sm:text-lg" isLoading={isLoading}>
              Sign in
            </Button>
          </form>

          <div className="mt-6 sm:mt-8 text-center">
            <p className="text-sm sm:text-base text-gray-600">
              Don&apos;t have an account?{' '}
              <Link href="/auth/register" className="text-violet-600 hover:text-violet-700 font-medium">
                Create one free
              </Link>
            </p>
          </div>

          {/* <div className="mt-6 sm:mt-8 p-3 sm:p-4 bg-violet-100 rounded-xl">
            <p className="text-xs sm:text-sm text-violet-800 font-medium mb-1">Demo Account</p>
            <p className="text-xs sm:text-sm text-violet-700">Email: demo@storebuilder.com</p>
            <p className="text-xs sm:text-sm text-violet-700">Password: Demo123!</p>
          </div> */}
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-violet-600 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative h-full flex items-center justify-center p-12">
          <div className="text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Build Your Dream Store</h2>
            <p className="text-lg sm:text-xl text-violet-200 max-w-md">
              Join thousands of entrepreneurs who trust StoreBuilder to power their online business.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
