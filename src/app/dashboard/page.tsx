import Link from 'next/link'
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, ArrowRight, AlertTriangle, Sparkles, Store, Truck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui'
import prisma from '@/lib/db'
import { auth } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

async function getDashboardStats(storeId: string) {
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)

  const [
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue,
    previousPeriodRevenue,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count({
      where: { storeId, isActive: true },
    }),
    prisma.order.count({
      where: { storeId },
    }),
    prisma.customer.count({
      where: { storeId },
    }),
    prisma.order.aggregate({
      where: { 
        storeId, 
        status: { not: 'CANCELLED' },
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { 
        storeId, 
        status: { not: 'CANCELLED' },
        createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo },
      },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      where: { storeId },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        metadata: true,
        createdAt: true,
        customer: {
          select: { firstName: true, lastName: true, email: true },
        },
        items: {
          include: {
            product: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.product.findMany({
      where: {
        storeId,
        isActive: true,
        inventory: { lte: 10 },
      },
      select: {
        id: true,
        name: true,
        inventory: true,
        sku: true,
      },
      take: 5,
    }),
  ])

  const currentRevenue = Number(totalRevenue._sum.total || 0)
  const prevRevenue = Number(previousPeriodRevenue._sum.total || 0)
  const revenueChange = prevRevenue > 0 
    ? Math.round(((currentRevenue - prevRevenue) / prevRevenue) * 100) 
    : (currentRevenue > 0 ? 100 : 0)

  return {
    totalProducts,
    totalOrders,
    totalCustomers,
    totalRevenue: currentRevenue,
    revenueChange,
    recentOrders,
    lowStockProducts,
  }
}

export default async function DashboardPage() {
  const session = await auth()
  
  if (!session?.user?.storeId) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-6">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Welcome to StoreBuilder!</h2>
          <p className="text-gray-500 mb-6">You don&apos;t have a store yet. Create one to start selling.</p>
          <Link href="/create-store">
            <Button className="btn-gradient">
              Create Your Store
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const stats = await getDashboardStats(session.user.storeId)

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-500">Welcome back! Here&apos;s what&apos;s happening with your store.</p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="card-hover">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-green-100 flex items-center justify-center">
                <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
              </div>
              {stats.revenueChange !== 0 && (
                <span className={`text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full flex items-center gap-0.5 sm:gap-1 ${
                  stats.revenueChange >= 0 
                    ? 'text-green-600 bg-green-50' 
                    : 'text-red-600 bg-red-50'
                }`}>
                  <TrendingUp className={`h-2.5 w-2.5 sm:h-3 sm:w-3 ${stats.revenueChange < 0 ? 'rotate-180' : ''}`} />
                  {stats.revenueChange >= 0 ? '+' : ''}{stats.revenueChange}%
                </span>
              )}
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{formatPrice(stats.totalRevenue)}</div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Total Revenue (30d)</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalOrders}</div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Total Orders</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalProducts}</div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Active Products</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-4 sm:pt-6">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-orange-100 flex items-center justify-center">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{stats.totalCustomers}</div>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Customers</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 sm:pb-0">
            <CardTitle className="text-base sm:text-lg">Recent Orders</CardTitle>
            <Link href="/dashboard/orders">
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <div className="text-center py-6 sm:py-8">
                <ShoppingCart className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-2 sm:mb-3" />
                <p className="text-sm sm:text-base text-gray-500">No orders yet</p>
                <p className="text-xs sm:text-sm text-gray-400">Orders will appear here</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {stats.recentOrders.map((order) => {
                  const metadata = order.metadata ? JSON.parse(order.metadata) : {}
                  const isTakeaway = metadata.deliveryOption === 'takeaway'
                  const paymentMethod = metadata.paymentMethod || 'cod'
                  return (
                  <div key={order.id} className="flex items-center justify-between p-2 sm:p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 mb-1">
                        <p className="font-medium text-gray-900 text-sm sm:text-base truncate">{order.orderNumber}</p>
                        {isTakeaway ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">
                            <Store className="h-2.5 w-2.5" />
                            Takeaway
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                            <Truck className="h-2.5 w-2.5" />
                            Delivery
                          </span>
                        )}
                        <span className={`inline-flex px-1.5 py-0.5 text-xs rounded ${paymentMethod === 'cod' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {paymentMethod === 'cod' ? 'COD' : paymentMethod}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500 truncate">
                        {order.customer.firstName} {order.customer.lastName}
                      </p>
                    </div>
                    <div className="text-right ml-2 sm:ml-4 flex-shrink-0">
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{formatPrice(Number(order.total))}</p>
                      <Badge variant={order.status === 'PAID' || order.status === 'DELIVERED' ? 'success' : 'warning'} className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                )})}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 sm:pb-0">
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              {stats.lowStockProducts.length > 0 && (
                <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
              )}
              Low Stock Alert
            </CardTitle>
            <Link href="/dashboard/products">
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {stats.lowStockProducts.length === 0 ? (
              <div className="text-center py-6 sm:py-8">
                <Package className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-2 sm:mb-3" />
                <p className="text-sm sm:text-base text-gray-500">All products well stocked</p>
                <p className="text-xs sm:text-sm text-gray-400">No alerts at this time</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {stats.lowStockProducts.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-2 sm:p-3 rounded-xl bg-gray-50">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 text-sm sm:text-base truncate">{product.name}</p>
                      <p className="text-xs sm:text-sm text-gray-500">SKU: {product.sku || 'N/A'}</p>
                    </div>
                    <Badge variant={product.inventory <= 5 ? 'destructive' : 'warning'} className="text-xs ml-2 flex-shrink-0">
                      {product.inventory} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
