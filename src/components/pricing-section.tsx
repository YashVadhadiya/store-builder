'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'
import { Check } from 'lucide-react'

interface PlanFeatures {
  products: number
  storage: number
  bandwidth: number
  customDomain: boolean
  analytics: boolean
  transactionFee: number
}

interface Plan {
  id: string
  name: string
  price: number
  priceDisplay: string | null
  period: string
  description: string | null
  features: PlanFeatures
  isPopular: boolean
  isActive: boolean
  sortOrder: number
}

function getFeatureLabel(key: string, value: any): string {
  const labels: Record<string, string> = {
    products: value === -1 ? 'Unlimited products' : `Up to ${value} products`,
    storage: `${value} GB storage`,
    bandwidth: `${value} GB bandwidth`,
    customDomain: 'Custom domain',
    analytics: 'Advanced analytics',
    transactionFee: value === 0 ? 'No transaction fee' : `${value}% transaction fee`,
  }
  return labels[key] || key
}

export function PricingSection() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/plans')
      const data = await response.json()
      if (data.success) {
        setPlans(data.data)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <section id="pricing" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Loading pricing...</h2>
          </div>
        </div>
      </section>
    )
  }

  if (plans.length === 0) {
    return null
  }

  return (
    <section id="pricing" className="py-12 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 sm:mb-16">
          <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Simple, Transparent Pricing</h2>
          <p className="text-base sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Start with a 14-day free trial. No credit card required.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-6 sm:p-8 rounded-xl sm:rounded-2xl ${
                plan.isPopular 
                  ? 'bg-gray-900 text-white ring-2 sm:ring-4 ring-violet-600 scale-100 md:scale-105' 
                  : 'bg-white border border-gray-200'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap">
                  Most Popular
                </div>
              )}
              <div className="mb-4 sm:mb-6">
                <h3 className={`text-base sm:text-lg font-semibold mb-1 sm:mb-2 ${plan.isPopular ? 'text-white' : 'text-gray-900'}`}>
                  {plan.name}
                </h3>
                <p className={`text-xs sm:text-sm ${plan.isPopular ? 'text-gray-400' : 'text-gray-500'}`}>
                  {plan.description}
                </p>
              </div>
              <div className="mb-4 sm:mb-6">
                <span className={`text-3xl sm:text-5xl font-bold ${plan.isPopular ? 'text-white' : 'text-gray-900'}`}>
                  {plan.priceDisplay || `₹${plan.price.toLocaleString('en-IN')}`}
                </span>
                <span className={`text-xs sm:text-sm ${plan.isPopular ? 'text-gray-400' : 'text-gray-500'}`}>/month</span>
              </div>
              <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                {Object.entries(plan.features || {}).filter(([key, value]) => {
                  if (typeof value === 'boolean') return value === true
                  return true
                }).map(([key, value]) => (
                  <li key={key} className="flex items-start gap-2 sm:gap-3">
                    <Check className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 mt-0.5 ${plan.isPopular ? 'text-violet-400' : 'text-green-500'}`} />
                    <span className={`text-xs sm:text-sm ${plan.isPopular ? 'text-gray-300' : 'text-gray-600'}`}>
                      {getFeatureLabel(key, value)}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/auth/register">
                <Button 
                  className={`w-full text-sm sm:text-base ${plan.isPopular ? 'btn-gradient' : 'bg-gray-900 hover:bg-gray-800 text-white'}`}
                >
                  Get Started
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
