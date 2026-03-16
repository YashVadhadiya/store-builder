'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Users, ShoppingCart, Package, CreditCard, ExternalLink, Save, Store, Check } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import Swal from 'sweetalert2'

interface StoreData {
  id: string
  name: string
  slug: string
  subdomain: string
  customDomain: string | null
  description: string | null
  logo: string | null
  banner: string | null
  plan: string
  planStartDate: string | null
  planEndDate: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  stats: {
    productsCount: number
    ordersCount: number
    customersCount: number
    categoriesCount: number
    totalRevenue: number
  }
  users: {
    id: string
    name: string | null
    email: string
    role: string
    createdAt: string
  }[]
  recentOrders: {
    id: string
    orderNumber: string
    total: number
    status: string
    paymentStatus: string
    customerEmail: string
    createdAt: string
  }[]
}

interface Plan {
  id: string
  name: string
  price: number
  priceDisplay: string | null
}

export default function AdminStoreDetailPage() {
  const params = useParams()
  const storeId = params.storeId as string

  const [store, setStore] = useState<StoreData | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [storeName, setStoreName] = useState('')
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    if (storeId) {
      fetchStore()
      fetchPlans()
    }
  }, [storeId])

  const fetchStore = async () => {
    try {
      const response = await fetch(`/api/admin/stores/${storeId}`)
      const data = await response.json()
      if (data.success) {
        setStore(data.data)
        setSelectedPlan(data.data.plan)
        setStoreName(data.data.name)
        setIsActive(data.data.isActive)
      }
    } catch (error) {
      console.error('Error fetching store:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/admin/plans')
      const data = await response.json()
      if (data.success) {
        setPlans(data.data)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch(`/api/admin/stores/${storeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: storeName,
          plan: selectedPlan,
          isActive,
        }),
      })
      const data = await response.json()
      if (data.success) {
        Swal.fire({
          title: 'Success!',
          text: 'Store updated successfully!',
          icon: 'success',
          confirmButtonColor: '#f43f5e',
        })
        fetchStore()
      } else {
        Swal.fire({
          title: 'Error!',
          text: data.error || 'Failed to update store',
          icon: 'error',
          confirmButtonColor: '#f43f5e',
        })
      }
    } catch (error) {
      console.error('Error updating store:', error)
      Swal.fire({
        title: 'Error!',
        text: 'Failed to update store. Please try again.',
        icon: 'error',
        confirmButtonColor: '#f43f5e',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="text-center py-16">
        <Store className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">Store not found</p>
        <Link href="/admin/stores" className="text-rose-600 hover:text-rose-700 mt-2 inline-block font-medium">
          Back to Stores
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <Link href="/admin/stores" className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors self-start">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{store.name}</h1>
          <p className="text-sm text-gray-500 mt-1">{store.subdomain}</p>
        </div>
        <Link
          href={`/store/${store.slug}`}
          target="_blank"
          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-medium transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          View Store
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-blue-100">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-sm text-gray-500">Products</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{store.stats.productsCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-green-100">
              <ShoppingCart className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-sm text-gray-500">Orders</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{store.stats.ordersCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-purple-100">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
            <span className="text-sm text-gray-500">Customers</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{store.stats.customersCount}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-orange-100">
              <CreditCard className="h-5 w-5 text-orange-600" />
            </div>
            <span className="text-sm text-gray-500">Revenue</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatPrice(store.stats.totalRevenue)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Store Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subdomain</label>
                <p className="px-4 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-600">{store.subdomain}</p>
              </div>
              {store.customDomain && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Custom Domain</label>
                  <p className="px-4 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-600">{store.customDomain}</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <p className="px-4 py-2.5 bg-gray-50 rounded-xl text-sm text-gray-600">{store.description || 'No description'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                  />
                  <span className={`text-sm font-medium ${isActive ? 'text-green-600' : 'text-gray-500'}`}>
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Recent Orders</h2>
            {store.recentOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {store.recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{order.orderNumber}</p>
                      <p className="text-xs text-gray-500 truncate">{order.customerEmail}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-4">
                      <p className="font-semibold text-gray-900">{formatPrice(order.total)}</p>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Plan Management</h2>
            <div className="space-y-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`p-4 border rounded-xl cursor-pointer transition-all ${
                    selectedPlan === plan.id 
                      ? 'border-rose-200 bg-rose-50 ring-2 ring-rose-100' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedPlan(plan.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{plan.name}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{plan.priceDisplay || `₹${plan.price.toLocaleString('en-IN')}/month`}</p>
                    </div>
                    {selectedPlan === plan.id && (
                      <div className="h-6 w-6 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 flex items-center justify-center">
                        <Check className="h-3.5 w-3.5 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full mt-5 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl hover:opacity-90 disabled:opacity-50 text-sm font-medium shadow-lg shadow-rose-500/25"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Team Members</h2>
            <div className="space-y-3">
              {store.users.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">{user.name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{user.name || 'No name'}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 bg-gray-100 rounded-full font-medium text-gray-600">{user.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
