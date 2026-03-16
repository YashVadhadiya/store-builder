import Link from 'next/link'
import { Search, Eye, Mail, Phone } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, Badge } from '@/components/ui'
import prisma from '@/lib/db'
import { auth } from '@/lib/auth'
import { formatPrice } from '@/lib/utils'

async function getCustomers(storeId: string, search?: string) {
  const customers = await prisma.customer.findMany({
    where: {
      storeId,
      ...(search && {
        OR: [
          { email: { contains: search } },
          { firstName: { contains: search } },
          { lastName: { contains: search } },
        ],
      }),
    },
    include: {
      orders: {
        select: {
          total: true,
          status: true,
        },
      },
      _count: {
        select: { orders: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  return customers.map((customer) => ({
    ...customer,
    totalSpent: customer.orders.reduce((sum: number, order) => sum + Number(order.total), 0),
    orderCount: customer.orders.length,
  }))
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>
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
  const customers = await getCustomers(session.user.storeId, params.search)

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Customers</h1>
          <p className="text-xs sm:text-sm text-gray-500">Manage your store customers</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2 sm:pb-4">
          <div className="relative max-w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search customers..."
              className="h-9 sm:h-10 w-full rounded-md border border-gray-300 bg-gray-50 pl-10 pr-4 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-black"
              defaultValue={params.search}
            />
          </div>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <p className="text-sm sm:text-base text-gray-500">No customers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="block sm:hidden space-y-3 px-4">
                {customers.map((customer) => (
                  <Link key={customer.id} href={`/dashboard/customers/${customer.id}`} className="block bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium">
                          {customer.firstName?.[0] || customer.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {customer.firstName && customer.lastName
                            ? `${customer.firstName} ${customer.lastName}`
                            : 'N/A'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <Badge variant="secondary" className="text-xs">
                        {customer.orderCount} orders
                      </Badge>
                      <span className="text-gray-600">{formatPrice(customer.totalSpent)}</span>
                    </div>
                  </Link>
                ))}
              </div>
              <table className="hidden sm:table w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Customer</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden md:table-cell">Contact</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Orders</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Total Spent</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm hidden lg:table-cell">Joined</th>
                    <th className="text-right py-2 sm:py-3 px-2 sm:px-4 font-medium text-gray-500 text-xs sm:text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs sm:text-sm font-medium">
                              {customer.firstName?.[0] || customer.email[0].toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-xs sm:text-sm truncate">
                              {customer.firstName && customer.lastName
                                ? `${customer.firstName} ${customer.lastName}`
                                : 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden md:table-cell">
                        <div className="space-y-1">
                          {customer.phone && (
                            <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
                              <Phone className="h-3 w-3" />
                              {customer.phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <Badge variant="secondary" className="text-xs">
                          {customer.orderCount} orders
                        </Badge>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <p className="font-medium text-xs sm:text-sm">{formatPrice(customer.totalSpent)}</p>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 hidden lg:table-cell">
                        <p className="text-xs sm:text-sm">
                          {new Date(customer.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-right">
                        <Link href={`/dashboard/customers/${customer.id}`}>
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                            <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
