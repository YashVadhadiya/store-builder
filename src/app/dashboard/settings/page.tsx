'use client'

import { useState, useEffect } from 'react'
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, CardDescription, Alert, Dialog } from '@/components/ui'
import axios from 'axios'
import { Check } from 'lucide-react'

interface Store {
  id: string
  name: string
  slug: string
  subdomain: string
  customDomain: string | null
  description: string | null
  logo: string | null
  plan: string
  taxRate: number
  shippingFee: number
  freeShippingThreshold: number
  shopAddress: string | null
  shopCity: string | null
  shopState: string | null
  shopZipCode: string | null
  shopCountry: string | null
}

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

export default function SettingsPage() {
  const [store, setStore] = useState<Store | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    language: 'en',
    taxRate: 0,
    shippingFee: 0,
    freeShippingThreshold: 500,
    shopAddress: '',
    shopCity: '',
    shopState: '',
    shopZipCode: '',
    shopCountry: '',
  })

  useEffect(() => {
    fetchStore()
    fetchPlans()
  }, [])

  const fetchStore = async () => {
    try {
      const response = await axios.get('/api/stores')
      if (response.data.data && response.data.data.length > 0) {
        const storeData = response.data.data[0]
        setStore(storeData)
        setFormData({
          name: storeData.name || '',
          description: storeData.description || '',
          currency: 'INR',
          timezone: 'Asia/Kolkata',
          language: 'en',
          taxRate: storeData.taxRate ?? 0,
          shippingFee: storeData.shippingFee ?? 0,
          freeShippingThreshold: storeData.freeShippingThreshold ?? 500,
          shopAddress: storeData.shopAddress || '',
          shopCity: storeData.shopCity || '',
          shopState: storeData.shopState || '',
          shopZipCode: storeData.shopZipCode || '',
          shopCountry: storeData.shopCountry || '',
        })
      }
    } catch (err) {
      setError('Failed to load store settings')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPlans = async () => {
    try {
      const response = await axios.get('/api/plans')
      if (response.data.success) {
        setPlans(response.data.data)
      }
    } catch (err) {
      console.error('Failed to load plans')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'number' ? parseFloat(value) || 0 : value 
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!store) return

    setError(null)
    setSuccess(null)
    setIsSaving(true)

    try {
      await axios.put(`/api/stores/${store.id}`, {
        name: formData.name,
        description: formData.description,
        taxRate: formData.taxRate,
        shippingFee: formData.shippingFee,
        freeShippingThreshold: formData.freeShippingThreshold,
        shopAddress: formData.shopAddress || null,
        shopCity: formData.shopCity || null,
        shopState: formData.shopState || null,
        shopZipCode: formData.shopZipCode || null,
        shopCountry: formData.shopCountry || null,
      })
      setSuccess('Settings saved successfully')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpgradePlan = async (planId: string) => {
    setUpgradingPlan(planId)
    setError(null)
    
    try {
      await axios.put(`/api/stores/${store?.id}`, {
        plan: planId,
      })
      setStore((prev) => prev ? { ...prev, plan: planId } : prev)
      setShowUpgradeModal(false)
      setSuccess('Plan upgraded successfully!')
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to upgrade plan')
    } finally {
      setUpgradingPlan(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">No store found</h2>
        <p className="text-gray-500 mt-2">Create a store to access settings</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">Settings</h1>
        <p className="text-xs sm:text-sm text-gray-500">Manage your store settings</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Store Information</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Basic store details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            {error && <Alert variant="destructive">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <div className="space-y-2">
              <Label htmlFor="name">Store Name</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="h-9 sm:h-10 text-sm sm:text-base"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="flex min-h-[60px] sm:min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                placeholder="Describe your store..."
              />
            </div>

            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="flex h-9 sm:h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="INR">INR - Indian Rupee</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <select
                  id="timezone"
                  name="timezone"
                  value={formData.timezone}
                  onChange={handleChange}
                  className="flex h-9 sm:h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="Asia/Kolkata">India (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">Eastern Time</option>
                  <option value="America/Los_Angeles">Pacific Time</option>
                  <option value="Europe/London">London</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Tax & Shipping</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Configure tax rates and shipping fees</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  name="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.taxRate}
                  onChange={handleChange}
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
                <p className="text-xs text-gray-500">Default: 18% (GST)</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="shippingFee">Shipping Fee</Label>
                <Input
                  id="shippingFee"
                  name="shippingFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.shippingFee}
                  onChange={handleChange}
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freeShippingThreshold">Free Shipping Above</Label>
                <Input
                  id="freeShippingThreshold"
                  name="freeShippingThreshold"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.freeShippingThreshold}
                  onChange={handleChange}
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-500">
              Orders above the free shipping threshold will have shipping fee waived.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Shop Address (For Takeaway Orders)</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Enter your shop address for customer pickup/carryout orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shopAddress">Shop Address</Label>
              <Input
                id="shopAddress"
                name="shopAddress"
                value={formData.shopAddress}
                onChange={handleChange}
                placeholder="123 Main Street, Shop No. 5"
                className="h-9 sm:h-10 text-sm sm:text-base"
              />
            </div>
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shopCity">City</Label>
                <Input
                  id="shopCity"
                  name="shopCity"
                  value={formData.shopCity}
                  onChange={handleChange}
                  placeholder="Mumbai"
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shopState">State</Label>
                <Input
                  id="shopState"
                  name="shopState"
                  value={formData.shopState}
                  onChange={handleChange}
                  placeholder="Maharashtra"
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shopZipCode">ZIP / Postal Code</Label>
                <Input
                  id="shopZipCode"
                  name="shopZipCode"
                  value={formData.shopZipCode}
                  onChange={handleChange}
                  placeholder="400001"
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="shopCountry">Country</Label>
                <Input
                  id="shopCountry"
                  name="shopCountry"
                  value={formData.shopCountry}
                  onChange={handleChange}
                  placeholder="India"
                  className="h-9 sm:h-10 text-sm sm:text-base"
                />
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-500">
              This address will be shown to customers who choose &quot;Takeaway&quot; delivery option.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Store URL</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Your store&apos;s web address</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="space-y-2">
              <Label>Subdomain</Label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <Input value={store.subdomain} disabled className="h-9 sm:h-10 text-sm sm:text-base" />
                <span className="text-gray-500 text-xs sm:text-sm">.storebuilder.com</span>
              </div>
            </div>
            {store.customDomain && (
              <div className="space-y-2">
                <Label>Custom Domain</Label>
                <Input value={store.customDomain} disabled className="h-9 sm:h-10 text-sm sm:text-base" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-base sm:text-lg">Plan</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Your current subscription</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="font-medium capitalize text-sm sm:text-base">{store.plan} Plan</p>
                <p className="text-xs sm:text-sm text-gray-500">Manage your subscription</p>
              </div>
              <Button 
                variant="outline" 
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="text-sm"
              >
                Upgrade Plan
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={isSaving} className="text-sm">
            Save Changes
          </Button>
        </div>
      </form>

      <Dialog
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Upgrade Your Plan"
        description="Choose a plan that fits your business needs"
        className="max-w-3xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-lg border p-3 sm:p-4 ${
                plan.isPopular 
                  ? 'border-black ring-1 ring-black' 
                  : 'border-gray-200'
              } ${store?.plan === plan.id ? 'bg-gray-50' : ''}`}
            >
              {plan.isPopular && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-0.5 rounded-full whitespace-nowrap">
                  Popular
                </span>
              )}
              <div className="text-center mb-3 sm:mb-4">
                <h3 className="font-semibold text-sm sm:text-base">{plan.name}</h3>
                <div className="mt-2">
                  <span className="text-lg sm:text-2xl font-bold">{plan.priceDisplay || `₹${plan.price.toLocaleString('en-IN')}`}</span>
                  <span className="text-gray-500 text-xs sm:text-sm">{plan.period}</span>
                </div>
              </div>
              <ul className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4 max-h-32 sm:max-h-40 overflow-y-auto">
                {Object.entries(plan.features || {}).map(([key, value]) => (
                  <li key={key} className="flex items-start gap-2 text-xs sm:text-sm">
                    <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="truncate">
                      {key === 'products' && value === -1 ? 'Unlimited products' :
                       key === 'transactionFee' ? (value === 0 ? 'No transaction fee' : `${value}% transaction fee`) :
                       typeof value === 'boolean' ? (value ? key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1') : null) :
                       `${value} ${key}`}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full text-xs sm:text-sm h-9 sm:h-10"
                variant={store?.plan === plan.id ? 'outline' : 'default'}
                disabled={store?.plan === plan.id || upgradingPlan !== null}
                onClick={() => handleUpgradePlan(plan.id)}
                isLoading={upgradingPlan === plan.id}
              >
                {store?.plan === plan.id ? 'Current Plan' : 'Select Plan'}
              </Button>
            </div>
          ))}
        </div>
      </Dialog>
    </div>
  )
}
