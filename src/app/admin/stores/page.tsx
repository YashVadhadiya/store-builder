'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Search, ExternalLink, ArrowRight } from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface Store {
  id: string
  name: string
  slug: string
  subdomain: string
  plan: string
  planStartDate: string | null
  planEndDate: string | null
  isActive: boolean
  createdAt: string
  productsCount: number
  ordersCount: number
  customersCount: number
  usersCount: number
  users: {
    id: string
    name: string | null
    email: string
    role: string
  }[]
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

function StoresContent() {
  const searchParams = useSearchParams()
  const [stores, setStores] = useState<Store[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [plan, setPlan] = useState('')

  useEffect(() => {
    const page = searchParams.get('page') || '1'
    const searchParam = searchParams.get('search') || ''
    const planParam = searchParams.get('plan') || ''
    
    setSearch(searchParam)
    setPlan(planParam)
    fetchStores(parseInt(page), searchParam, planParam)
  }, [searchParams])

  const fetchStores = async (page: number, searchVal: string, planVal: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('limit', '20')
      if (searchVal) params.set('search', searchVal)
      if (planVal) params.set('plan', planVal)

      const response = await fetch(`/api/admin/stores?${params}`)
      const data = await response.json()
      if (data.success) {
        setStores(data.data)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching stores:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    params.set('page', '1')
    if (search) params.set('search', search)
    if (plan) params.set('plan', plan)
    window.history.pushState({}, '', `?${params.toString()}`)
    fetchStores(1, search, plan)
  }

  const handlePlanFilter = (planVal: string) => {
    setPlan(planVal)
    const params = new URLSearchParams()
    params.set('page', '1')
    if (search) params.set('search', search)
    if (planVal) params.set('plan', planVal)
    window.history.pushState({}, '', `?${params.toString()}`)
    fetchStores(1, search, planVal)
  }

  const planColors: Record<string, string> = {
    starter: 'bg-gray-100 text-gray-700',
    growth: 'bg-blue-100 text-blue-700',
    scale: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Stores</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all stores on your platform</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search stores..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
            />
          </div>
          <select
            value={plan}
            onChange={(e) => handlePlanFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
          >
            <option value="">All Plans</option>
            <option value="starter">Starter</option>
            <option value="growth">Growth</option>
            <option value="scale">Scale</option>
          </select>
          <button
            type="submit"
            className="px-6 py-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl hover:opacity-90 text-sm font-medium shadow-lg shadow-rose-500/25"
          >
            Search
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
          </div>
        ) : stores.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No stores found</div>
        ) : (
          <>
            <div className="block sm:hidden space-y-3 p-4">
              {stores.map((store) => (
                <Link key={store.id} href={`/admin/stores/${store.id}`} className="block bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate">{store.name}</p>
                      <p className="text-xs text-gray-500">{store.subdomain}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs capitalize ml-2 flex-shrink-0 ${planColors[store.plan] || 'bg-gray-100'}`}>
                      {store.plan}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
                    <span>{store.productsCount} products</span>
                    <span>{store.ordersCount} orders</span>
                    <span>{store.customersCount} customers</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${store.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {store.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(store.createdAt).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Store</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Owner</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Plan</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden lg:table-cell">Products</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden lg:table-cell">Orders</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden xl:table-cell">Customers</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Status</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Joined</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map((store) => (
                    <tr key={store.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-4 px-4">
                        <Link href={`/admin/stores/${store.id}`} className="font-medium text-gray-900 hover:text-rose-600">
                          {store.name}
                        </Link>
                        <p className="text-xs text-gray-500">{store.subdomain}</p>
                      </td>
                      <td className="py-4 px-4 hidden md:table-cell">
                        {store.users[0] ? (
                          <div>
                            <p className="text-sm text-gray-900">{store.users[0].name || 'N/A'}</p>
                            <p className="text-xs text-gray-500">{store.users[0].email}</p>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No owner</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${planColors[store.plan] || 'bg-gray-100'}`}>
                          {store.plan}
                        </span>
                      </td>
                      <td className="py-4 px-4 hidden lg:table-cell text-sm text-gray-600">{store.productsCount}</td>
                      <td className="py-4 px-4 hidden lg:table-cell text-sm text-gray-600">{store.ordersCount}</td>
                      <td className="py-4 px-4 hidden xl:table-cell text-sm text-gray-600">{store.customersCount}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${store.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {store.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-500 hidden md:table-cell">
                        {new Date(store.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/admin/stores/${store.id}`}
                            className="text-rose-600 hover:text-rose-700 text-sm font-medium"
                          >
                            View
                          </Link>
                          <Link
                            href={`/store/${store.slug}`}
                            target="_blank"
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 border-t border-gray-100 gap-3">
            <p className="text-sm text-gray-500">
              Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} stores
            </p>
            <div className="flex gap-2">
              {pagination.page > 1 && (
                <Link
                  href={`?page=${pagination.page - 1}${search ? `&search=${search}` : ''}${plan ? `&plan=${plan}` : ''}`}
                  className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-medium"
                >
                  Previous
                </Link>
              )}
              {pagination.page < pagination.totalPages && (
                <Link
                  href={`?page=${pagination.page + 1}${search ? `&search=${search}` : ''}${plan ? `&plan=${plan}` : ''}`}
                  className="px-4 py-2 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl hover:opacity-90 text-sm font-medium"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminStoresPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
      </div>
    }>
      <StoresContent />
    </Suspense>
  )
}
