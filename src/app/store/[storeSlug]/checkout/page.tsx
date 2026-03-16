'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { useCartStore } from '@/store'
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, Alert, Spinner } from '@/components/ui'
import { StorefrontHeader } from '@/components/store'
import { formatPrice } from '@/lib/utils'
import { ArrowLeft, Check, Truck, CreditCard, AlertCircle, Package, Store } from 'lucide-react'

interface StoreInfo {
  id: string
  name: string
  slug: string
  description?: string | null
  categories: { id: string; name: string; slug: string }[]
  settings: {
    currency?: string
    taxRate?: number
    shippingFee?: number
    freeShippingThreshold?: number
  }
  shopAddress?: string | null
  shopCity?: string | null
  shopState?: string | null
  shopZipCode?: string | null
  shopCountry?: string | null
}

interface FormData {
  email: string
  phone: string
  firstName: string
  lastName: string
  address1: string
  address2: string
  city: string
  state: string
  zipCode: string
  country: string
  notes: string
}

const initialFormData: FormData = {
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
  notes: '',
}

export default function CheckoutPage() {
  const router = useRouter()
  const params = useParams()
  const storeSlug = params.storeSlug as string
  
  const [store, setStore] = useState<StoreInfo | null>(null)
  const [isStoreLoading, setIsStoreLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderData, setOrderData] = useState<{ orderNumber: string; total: number; deliveryOption?: string } | null>(null)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [mounted, setMounted] = useState(false)
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'takeaway'>('delivery')
  
  const items = useCartStore((state) => state.items)
  const subtotal = useCartStore((state) => state.getSubtotal())
  const clearCart = useCartStore((state) => state.clearCart)

  useEffect(() => {
    setMounted(true)
  }, [])

  const taxRate = store?.settings?.taxRate ?? 0
  const shippingFee = deliveryOption === 'takeaway' ? 0 : (store?.settings?.shippingFee ?? 0)
  const freeShippingThreshold = store?.settings?.freeShippingThreshold ?? 0
  const actualShipping = deliveryOption === 'takeaway' ? 0 : (subtotal >= freeShippingThreshold ? 0 : shippingFee)
  const tax = taxRate > 0 ? subtotal * (taxRate / 100) : 0
  const total = subtotal + tax + actualShipping

  useEffect(() => {
    const fetchStore = async () => {
      try {
        const response = await axios.get(`/api/store/${storeSlug}`)
        if (response.data.success) {
          setStore(response.data.data)
        }
      } catch (error) {
        console.error('Error fetching store:', error)
      } finally {
        setIsStoreLoading(false)
      }
    }

    fetchStore()
  }, [storeSlug])

  useEffect(() => {
    if (!isStoreLoading && items.length === 0 && !orderComplete) {
      router.push(`/store/${storeSlug}`)
    }
  }, [items.length, orderComplete, router, storeSlug, isStoreLoading])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError(null)
    setValidationErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.email?.trim()) {
      errors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email'
    }

    // Customer name is always required
    if (!formData.firstName?.trim()) {
      errors.firstName = 'First name is required'
    }
    if (!formData.lastName?.trim()) {
      errors.lastName = 'Last name is required'
    }

    // Shipping address only required for delivery, not for takeaway
    if (deliveryOption === 'delivery') {
      if (!formData.address1?.trim()) {
        errors.address1 = 'Address is required'
      }
      if (!formData.city?.trim()) {
        errors.city = 'City is required'
      }
      if (!formData.state?.trim()) {
        errors.state = 'State is required'
      }
      if (!formData.zipCode?.trim()) {
        errors.zipCode = 'ZIP code is required'
      }
      if (!formData.country?.trim()) {
        errors.country = 'Country is required'
      }
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      const response = await axios.post(`/api/store/${storeSlug}/checkout`, {
        customerEmail: formData.email,
        deliveryOption: deliveryOption,
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          address1: formData.address1,
          address2: formData.address2,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
          phone: formData.phone,
        },
        notes: formData.notes,
        paymentMethod: 'cod',
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      })

      if (response.data.success) {
        setOrderData({
          orderNumber: response.data.data.orderNumber,
          total: total,
          deliveryOption: deliveryOption,
        })
        setOrderComplete(true)
        clearCart()
      }
    } catch (err: any) {
      console.error('Checkout error:', err)
      setError(err.response?.data?.error || 'Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isStoreLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500">Loading checkout...</p>
      </div>
    )
  }

  if (orderComplete && orderData) {
    const isTakeaway = orderData.deliveryOption === 'takeaway'
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader 
          storeName={store?.name || 'Store'} 
          storeSlug={storeSlug}
          categories={store?.categories}
        />
        <main className="container mx-auto px-3 sm:px-4 py-10 sm:py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <Check className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mb-1 sm:mb-2">Order Placed Successfully!</h1>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              {isTakeaway ? (
                <>
                  Thank you for your order from <strong>{store?.name}</strong>. 
                  Please pick up your order from our store. You will pay <strong>{formatPrice(orderData.total)}</strong> at pickup.
                </>
              ) : (
                <>
                  Thank you for your order from <strong>{store?.name}</strong>. 
                  You will pay <strong>{formatPrice(orderData.total)}</strong> when your order is delivered.
                </>
              )}
            </p>
            <div className="bg-white rounded-lg border p-4 sm:p-6 mb-4 sm:mb-6">
              <p className="text-xs sm:text-sm text-gray-500 mb-1">Order Number</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900">{orderData.orderNumber}</p>
              <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
                  {isTakeaway ? (
                    <>
                      <Store className="h-4 w-4" />
                      <span>Takeaway / Pickup from Store</span>
                    </>
                  ) : (
                    <>
                      <Truck className="h-4 w-4" />
                      <span>Cash on Delivery</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">
              A confirmation email has been sent to <strong>{formData.email}</strong>
            </p>
            <Link href={`/store/${storeSlug}`}>
              <Button className="w-full text-sm sm:text-base">Continue Shopping</Button>
            </Link>
          </div>
        </main>
      </div>
    )
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500">Loading checkout...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <Package className="h-16 w-16 text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-4">Add items to your cart to checkout</p>
        <Link href={`/store/${storeSlug}`}>
          <Button>Browse Products</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader 
        storeName={store?.name || 'Store'} 
        storeSlug={storeSlug}
        categories={store?.categories}
      />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Link href={`/store/${storeSlug}/cart`}>
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Checkout</h1>
            <p className="text-xs sm:text-sm text-gray-500">Complete your order from {store?.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-12">
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <Card>
                <CardHeader className="pb-2 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg">Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" required>Email Address</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      error={validationErrors.email}
                      className="h-9 sm:h-10 text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number (for delivery updates)</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (555) 000-0000"
                      className="h-9 sm:h-10 text-sm sm:text-base"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
                    Delivery Option
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-3">
                    <label
                      className={`flex items-center gap-3 p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                        deliveryOption === 'delivery' 
                          ? 'border-black bg-gray-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryOption"
                        value="delivery"
                        checked={deliveryOption === 'delivery'}
                        onChange={() => setDeliveryOption('delivery')}
                        className="h-4 w-4 text-black"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm sm:text-base">Home Delivery</p>
                        <p className="text-xs sm:text-sm text-gray-500">Deliver to your address</p>
                      </div>
                      <Truck className="h-5 w-5 text-gray-400" />
                    </label>
                    
                    <label
                      className={`flex items-center gap-3 p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                        deliveryOption === 'takeaway' 
                          ? 'border-black bg-gray-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryOption"
                        value="takeaway"
                        checked={deliveryOption === 'takeaway'}
                        onChange={() => setDeliveryOption('takeaway')}
                        className="h-4 w-4 text-black"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm sm:text-base">Takeaway / Pickup</p>
                        <p className="text-xs sm:text-sm text-gray-500">Pick up from store</p>
                      </div>
                      <Store className="h-5 w-5 text-gray-400" />
                    </label>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    {deliveryOption === 'delivery' ? (
                      <>
                        <Truck className="h-4 w-4 sm:h-5 sm:w-5" />
                        Shipping Address
                      </>
                    ) : (
                      <>
                        <Store className="h-4 w-4 sm:h-5 sm:w-5" />
                        Pickup Information
                      </>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="grid gap-3 sm:gap-4 grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName" required>First Name</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        error={validationErrors.firstName}
                        className="h-9 sm:h-10 text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName" required>Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        error={validationErrors.lastName}
                        className="h-9 sm:h-10 text-sm sm:text-base"
                        required
                      />
                    </div>
                  </div>

                  {deliveryOption === 'delivery' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="address1" required>Address</Label>
                      <Input
                        id="address1"
                        name="address1"
                        value={formData.address1}
                        onChange={handleChange}
                        error={validationErrors.address1}
                        placeholder="Street address"
                        className="h-9 sm:h-10 text-sm sm:text-base"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address2">Apartment, suite, etc. (optional)</Label>
                      <Input
                        id="address2"
                        name="address2"
                        value={formData.address2}
                        onChange={handleChange}
                        className="h-9 sm:h-10 text-sm sm:text-base"
                      />
                    </div>
                    <div className="grid gap-3 sm:gap-4 grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="city" required>City</Label>
                        <Input
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          error={validationErrors.city}
                          className="h-9 sm:h-10 text-sm sm:text-base"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state" required>State</Label>
                        <Input
                          id="state"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          error={validationErrors.state}
                          className="h-9 sm:h-10 text-sm sm:text-base"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:gap-4 grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="zipCode" required>ZIP Code</Label>
                        <Input
                          id="zipCode"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleChange}
                          error={validationErrors.zipCode}
                          className="h-9 sm:h-10 text-sm sm:text-base"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country" required>Country</Label>
                        <Input
                          id="country"
                          name="country"
                          value={formData.country}
                          onChange={handleChange}
                          error={validationErrors.country}
                          className="h-9 sm:h-10 text-sm sm:text-base"
                          required
                        />
                      </div>
                    </div>
                  </>
                  )}

                  {deliveryOption === 'takeaway' && store?.shopAddress && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Pickup Location:</p>
                      <p className="text-sm font-medium">{store.name}</p>
                      <p className="text-sm text-gray-600">{store.shopAddress}</p>
                      <p className="text-sm text-gray-600">
                        {store.shopCity}{store.shopState ? `, ${store.shopState}` : ''} {store.shopZipCode}
                      </p>
                      {store.shopCountry && <p className="text-sm text-gray-600">{store.shopCountry}</p>}
                      <p className="text-xs text-gray-500 mt-2">Present this order at the store to pick up your items.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg">Order Notes (Optional)</CardTitle>
                </CardHeader>
                <CardContent>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full rounded-md border border-gray-300 p-2 sm:p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    placeholder="Add any special instructions for delivery..."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <CreditCard className="h-4 w-4 sm:h-5 sm:w-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg p-3 sm:p-4 bg-green-50 border-green-200">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-green-800 text-sm sm:text-base">Cash on Delivery (COD)</p>
                        <p className="text-xs sm:text-sm text-green-600">Pay {formatPrice(total)} when you receive your order</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2 sm:mt-3">
                    More payment options (Credit Card, UPI, Net Banking) coming soon.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-5 mt-6 sm:mt-10 lg:mt-0">
              <div className="sticky top-16 sm:top-24">
                <Card>
                  <CardHeader className="pb-2 sm:pb-4">
                    <CardTitle className="text-base sm:text-lg">Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    {error && (
                      <Alert variant="destructive" className="flex items-start gap-2 text-xs sm:text-sm">
                        <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                      </Alert>
                    )}

                    <div className="divide-y divide-gray-200 max-h-48 sm:max-h-64 overflow-y-auto">
                      {items.map((item) => (
                        <div key={`${item.productId}-${item.variantId || 'default'}`} className="py-2 sm:py-3 flex gap-2 sm:gap-3">
                          <div className="h-12 w-12 sm:h-16 sm:w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-100">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://placehold.co/64x64/e2e8f0/64748b?text=No'
                                }}
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-gray-400 text-xs bg-gray-100">
                                No img
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium truncate">{item.name}</p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                            <p className="text-xs sm:text-sm font-medium">{formatPrice(item.price * item.quantity)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 border-t pt-3 sm:pt-4">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-gray-500">Subtotal ({items.length} {items.length === 1 ? 'item' : 'items'})</span>
                        <span>{formatPrice(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-gray-500">Shipping</span>
                        {actualShipping === 0 ? (
                          <span className="text-green-600">Free</span>
                        ) : (
                          <span>{formatPrice(actualShipping)}</span>
                        )}
                      </div>
                      {taxRate > 0 && (
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-gray-500">Tax ({taxRate}%)</span>
                        <span>{formatPrice(tax)}</span>
                      </div>
                      )}
                      <div className="border-t pt-2">
                        <div className="flex justify-between font-medium text-base sm:text-lg">
                          <span>Total</span>
                          <span>{formatPrice(total)}</span>
                        </div>
                        <p className="text-xs text-gray-500 text-right mt-1">
                          Pay on delivery
                        </p>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-10 sm:h-12 text-sm sm:text-base"
                      isLoading={isSubmitting}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Placing Order...' : `Place Order - ${formatPrice(total)}`}
                    </Button>

                    <p className="text-xs text-gray-500 text-center">
                      By placing this order, you agree to the store&apos;s terms and conditions.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}
