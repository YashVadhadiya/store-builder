'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Store, Users, ShoppingCart, DollarSign, 
  TrendingUp, ArrowRight 
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface Stats {
  totalStores: number
  totalCustomers: number
  totalOrders: number
  totalRevenue: number
}

interface StoresByPlan {
  plan: string
  count: number
}

interface RecentStore {
  id: string
  name: string
  slug: string
  plan: string
  isActive: boolean
  createdAt: string
  productsCount: number
  ordersCount: number
  customersCount: number
}

interface RecentOrder {
  id: string
  orderNumber: string
  total: number
  status: string
  paymentStatus: string
  storeName: string
  storeSlug: string
  customerEmail: string
  createdAt: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalStores: 0, totalCustomers: 0, totalOrders: 0, totalRevenue: 0 })
  const [storesByPlan, setStoresByPlan] = useState<StoresByPlan[]>([])
  const [recentStores, setRecentStores] = useState<RecentStore[]>([])
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      const data = await response.json()
      if (data.success) {
        setStats(data.data.stats)
        setStoresByPlan(data.data.storesByPlan)
        setRecentStores(data.data.recentStores)
        setRecentOrders(data.data.recentOrders)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
      </div>
    )
  }

  const statCards = [
    { 
      title: 'Total Stores', 
      value: stats.totalStores.toString(), 
      icon: Store, 
      gradient: 'from-blue-500 to-cyan-500',
      href: '/admin/stores'
    },
    { 
      title: 'Total Customers', 
      value: stats.totalCustomers.toString(), 
      icon: Users, 
      gradient: 'from-green-500 to-emerald-500',
      href: '/admin/customers'
    },
    { 
      title: 'Total Orders', 
      value: stats.totalOrders.toString(), 
      icon: ShoppingCart, 
      gradient: 'from-purple-500 to-violet-500',
      href: '/admin/stores'
    },
    { 
      title: 'Total Revenue', 
      value: formatPrice(stats.totalRevenue), 
      icon: DollarSign, 
      gradient: 'from-orange-500 to-amber-500',
      href: '/admin/stores'
    },
  ]

  const planColors: Record<string, string> = {
    starter: 'bg-gray-100 text-gray-700',
    growth: 'bg-blue-100 text-blue-700',
    scale: 'bg-purple-100 text-purple-700',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Welcome back! Here&apos;s an overview of your platform.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Link
              key={stat.title}
              href={stat.href}
              className="group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <p className="text-2xl font-bold mt-2 text-gray-900">{stat.value}</p>
                </div>
                <div className={`bg-gradient-to-br ${stat.gradient} p-3 rounded-xl shadow-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900">Stores by Plan</h2>
            <Link href="/admin/stores" className="text-sm text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {storesByPlan.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">No stores yet</p>
            ) : (
              storesByPlan.map((item) => (
                <div key={item.plan} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize ${planColors[item.plan] || 'bg-gray-100'}`}>
                    {item.plan}
                  </span>
                  <span className="font-bold text-lg text-gray-900">{item.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/admin/stores" className="text-sm text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-8 text-sm">No orders yet</p>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-gray-900 truncate">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500 truncate">{order.storeName}</p>
                  </div>
                  <div className="text-right ml-4 flex-shrink-0">
                    <p className="font-semibold text-sm text-gray-900">{formatPrice(order.total)}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      order.paymentStatus === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Recent Stores</h2>
          <Link href="/admin/stores" className="text-sm text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        
        <div className="block sm:hidden space-y-3">
          {recentStores.length === 0 ? (
            <p className="text-center py-8 text-gray-500 text-sm">No stores yet</p>
          ) : (
            recentStores.map((store) => (
              <Link key={store.id} href={`/admin/stores/${store.id}`} className="block bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{store.name}</span>
                  <span className={`px-2 py-1 rounded-full text-xs capitalize ${planColors[store.plan] || 'bg-gray-100'}`}>
                    {store.plan}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span>{store.productsCount} products</span>
                  <span>{store.ordersCount} orders</span>
                  <span className={`px-2 py-0.5 rounded-full ${store.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {store.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Store</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Plan</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Products</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 hidden md:table-cell">Orders</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500 hidden lg:table-cell">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentStores.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500 text-sm">No stores yet</td>
                </tr>
              ) : (
                recentStores.map((store) => (
                  <tr key={store.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="py-3 px-4">
                      <Link href={`/admin/stores/${store.id}`} className="font-medium text-gray-900 hover:text-rose-600">
                        {store.name}
                      </Link>
                      <p className="text-xs text-gray-500">{store.slug}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${planColors[store.plan] || 'bg-gray-100'}`}>
                        {store.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-sm text-gray-600">{store.productsCount}</td>
                    <td className="py-3 px-4 hidden md:table-cell text-sm text-gray-600">{store.ordersCount}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${store.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {store.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500 hidden lg:table-cell">
                      {new Date(store.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
