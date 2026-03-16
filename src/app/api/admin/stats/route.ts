import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET() {
  try {
    await requireSuperAdmin()

    const [
      totalStores,
      totalCustomers,
      totalOrders,
      totalRevenue,
      storesByPlan,
      recentStores,
      recentOrders,
    ] = await Promise.all([
      prisma.store.count(),
      prisma.customer.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { total: true },
      }),
      prisma.store.groupBy({
        by: ['plan'],
        _count: { id: true },
      }),
      prisma.store.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          plan: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              products: true,
              orders: true,
              customers: true,
            },
          },
        },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          store: { select: { name: true, slug: true } },
          customer: { select: { email: true, firstName: true, lastName: true } },
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalStores,
          totalCustomers,
          totalOrders,
          totalRevenue: totalRevenue._sum.total || 0,
        },
        storesByPlan: storesByPlan.map(s => ({
          plan: s.plan,
          count: s._count.id,
        })),
        recentStores: recentStores.map(s => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          plan: s.plan,
          isActive: s.isActive,
          createdAt: s.createdAt.toISOString(),
          productsCount: s._count.products,
          ordersCount: s._count.orders,
          customersCount: s._count.customers,
        })),
        recentOrders: recentOrders.map(o => ({
          id: o.id,
          orderNumber: o.orderNumber,
          total: o.total,
          status: o.status,
          paymentStatus: o.paymentStatus,
          storeName: o.store.name,
          storeSlug: o.store.slug,
          customerEmail: o.customer.email,
          createdAt: o.createdAt.toISOString(),
        })),
      },
    })
  } catch (error: any) {
    console.error('Admin stats error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch stats' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}
