'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Search, ArrowRight } from 'lucide-react'

interface Customer {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
  address: string | null
  createdAt: string
  store: {
    id: string
    name: string
    slug: string
    plan: string
  }
  ordersCount: number
}

interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

function CustomersContent() {
  const searchParams = useSearchParams()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const page = searchParams.get('page') || '1'
    const searchParam = searchParams.get('search') || ''
    
    setSearch(searchParam)
    fetchCustomers(parseInt(page), searchParam)
  }, [searchParams])

  const fetchCustomers = async (page: number, searchVal: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('limit', '20')
      if (searchVal) params.set('search', searchVal)

      const response = await fetch(`/api/admin/customers?${params}`)
      const data = await response.json()
      if (data.success) {
        setCustomers(data.data)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    params.set('page', '1')
    if (search) params.set('search', search)
    window.history.pushState({}, '', `?${params.toString()}`)
    fetchCustomers(1, search)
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
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500 mt-1">All customers across all stores</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
            />
          </div>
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
        ) : customers.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No customers found</div>
        ) : (
          <>
            <div className="block sm:hidden space-y-3 p-4">
              {customers.map((customer) => (
                <div key={customer.id} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center">
                        <span className="text-sm font-medium text-white">
                          {customer.firstName?.[0] || customer.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {[customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'N/A'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-gray-100 rounded-full text-xs font-medium">
                      {customer.ordersCount} orders
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <Link href={`/admin/stores/${customer.store.id}`} className="text-rose-600 hover:text-rose-700 font-medium truncate max-w-[60%]">
                      {customer.store.name}
                    </Link>
                    <span className="text-gray-400">{new Date(customer.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Customer</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Store</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden lg:table-cell">Phone</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500">Orders</th>
                    <th className="text-left py-4 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center">
                            <span className="text-sm font-medium text-white">
                              {customer.firstName?.[0] || customer.email[0].toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {[customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 hidden md:table-cell">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/stores/${customer.store.id}`} className="text-gray-900 hover:text-rose-600 font-medium truncate">
                            {customer.store.name}
                          </Link>
                          <span className={`px-2.5 py-1 rounded-full text-xs capitalize flex-shrink-0 ${planColors[customer.store.plan] || 'bg-gray-100'}`}>
                            {customer.store.plan}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 hidden lg:table-cell text-sm text-gray-500">
                        {customer.phone || '-'}
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-2.5 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-700">
                          {customer.ordersCount}
                        </span>
                      </td>
                      <td className="py-4 px-4 hidden md:table-cell text-sm text-gray-500">
                        {new Date(customer.createdAt).toLocaleDateString()}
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
              Showing {(pagination.page - 1) * pagination.limit + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} customers
            </p>
            <div className="flex gap-2">
              {pagination.page > 1 && (
                <Link
                  href={`?page=${pagination.page - 1}${search ? `&search=${search}` : ''}`}
                  className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-medium"
                >
                  Previous
                </Link>
              )}
              {pagination.page < pagination.totalPages && (
                <Link
                  href={`?page=${pagination.page + 1}${search ? `&search=${search}` : ''}`}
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

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
      </div>
    }>
      <CustomersContent />
    </Suspense>
  )
}
