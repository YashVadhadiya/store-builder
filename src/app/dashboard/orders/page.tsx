import Link from 'next/link'
import { Search, Eye, Store, Truck } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, Badge, ProductImage } from '@/components/ui'
import prisma from '@/lib/db'
import { auth } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

const statusColors: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
  PENDING: 'warning',
  PROCESSING: 'secondary',
  PAID: 'success',
  SHIPPED: 'success',
  DELIVERED: 'success',
  CANCELLED: 'destructive',
  REFUNDED: 'destructive',
}

interface OrderMetadata {
  paymentMethod?: string
  deliveryOption?: string
}

function getOrderInfo(order: { metadata: string | null }) {
  const metadata: OrderMetadata = order.metadata ? JSON.parse(order.metadata) : {}
  const isTakeaway = metadata.deliveryOption === 'takeaway'
  const paymentMethod = metadata.paymentMethod || 'cod'
  return { isTakeaway, paymentMethod }
}

async function getOrders(storeId: string, search?: string, status?: string) {
  const orders = await prisma.order.findMany({
    where: {
      storeId,
      ...(status && { status: status as any }),
      ...(search && {
        OR: [
          { orderNumber: { contains: search } },
        ],
      }),
    },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      subtotal: true,
      tax: true,
      shipping: true,
      metadata: true,
      createdAt: true,
      customer: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              images: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return orders.map(order => ({
    ...order,
    items: order.items.map(item => ({
      ...item,
      product: {
        ...item.product,
        images: item.product.images ? (item.product.images.includes('||IMAGES_SEPARATOR||') 
          ? item.product.images.split('||IMAGES_SEPARATOR||').filter(Boolean)
          : item.product.images.startsWith('data:')
            ? [item.product.images]
            : item.product.images.split(',').filter(Boolean)) : [],
      },
    })),
  }))
}

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>
}) {
  const session = await auth()
  
  if (!session?.user?.storeId) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">No store found</h2>
      </div>
    )
  }

  const params = await searchParams
  const orders = await getOrders(session.user.storeId, params.search, params.status)

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Orders</h1>
          <p className="text-xs sm:text-sm text-gray-500">Manage your store orders</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                placeholder="Search orders..."
                className="h-9 sm:h-10 w-full rounded-md border border-gray-300 bg-gray-50 pl-10 pr-4 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
                defaultValue={params.search}
              />
            </div>
            <select
              className="h-9 sm:h-10 rounded-md border border-gray-300 bg-white px-2 sm:px-3 text-xs sm:text-sm w-full sm:w-auto"
              defaultValue={params.status || ''}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="PAID">Paid</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <p className="text-sm sm:text-base text-gray-500">No orders found</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="block sm:hidden space-y-3 px-4">
                {orders.map((order) => {
                  const { isTakeaway, paymentMethod } = getOrderInfo(order)
                  return (
                  <Link key={order.id} href={`/dashboard/orders/${order.id}`} className="block bg-gray-50 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm">{order.orderNumber}</p>
                      <Badge variant={statusColors[order.status]} className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {isTakeaway ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                          <Store className="h-3 w-3" />
                          Takeaway
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          <Truck className="h-3 w-3" />
                          Delivery
                        </span>
                      )}
                      <span className={`inline-flex px-2 py-0.5 text-xs rounded-full ${paymentMethod === 'cod' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                        {paymentMethod === 'cod' ? 'COD' : paymentMethod}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{order.customer.firstName} {order.customer.lastName}</span>
                      <span>{formatPrice(Number(order.total))}</span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </Link>
                )})}
              </div>
              <table className="hidden sm:table w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Order</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden md:table-cell">Customer</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden lg:table-cell">Items</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Total</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Status</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden md:table-cell">Date</th>
                    <th className="text-right py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const { isTakeaway, paymentMethod } = getOrderInfo(order)
                    return (
                    <tr key={order.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <p className="font-medium text-xs sm:text-sm">{order.orderNumber}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {isTakeaway ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">
                              <Store className="h-2.5 w-2.5" />
                              Takeaway
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                              <Truck className="h-2.5 w-2.5" />
                              Delivery
                            </span>
                          )}
                          <span className={`inline-flex px-1.5 py-0.5 text-xs rounded ${paymentMethod === 'cod' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                            {paymentMethod === 'cod' ? 'COD' : paymentMethod}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden md:table-cell">
                        <div>
                          <p className="font-medium text-xs sm:text-sm">
                            {order.customer.firstName} {order.customer.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{order.customer.email}</p>
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden lg:table-cell">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item, index) => (
                            <div
                              key={index}
                              className="h-6 w-6 sm:h-8 sm:w-8 rounded-full border-2 border-white bg-gray-100 overflow-hidden"
                            >
                              <ProductImage
                                src={item.product.images[0] || null}
                                alt={item.product.name}
                                className="h-full w-full object-cover"
                                fallbackText={String(item.quantity)}
                              />
                            </div>
                          ))}
                          {order.items.length > 3 && (
                            <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center">
                              <span className="text-xs font-medium">
                                +{order.items.length - 3}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <p className="font-medium text-xs sm:text-sm">{formatPrice(Number(order.total))}</p>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <Badge variant={statusColors[order.status]} className="text-xs">
                          {order.status}
                        </Badge>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden md:table-cell">
                        <p className="text-xs sm:text-sm">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </p>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                        <Link href={`/dashboard/orders/${order.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                            <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
