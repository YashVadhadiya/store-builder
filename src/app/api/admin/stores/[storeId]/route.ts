import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ storeId: string }> }
) {
  try {
    await requireSuperAdmin()
    const { storeId } = await params

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            products: true,
            orders: true,
            customers: true,
            categories: true,
          },
        },
      },
    })

    if (!store) {
      return NextResponse.json(
        { success: false, error: 'Store not found' },
        { status: 404 }
      )
    }

    const totalRevenue = await prisma.order.aggregate({
      where: { storeId },
      _sum: { total: true },
    })

    const recentOrders = await prisma.order.findMany({
      where: { storeId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { email: true, firstName: true, lastName: true } },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        subdomain: store.subdomain,
        customDomain: store.customDomain,
        description: store.description,
        logo: store.logo,
        banner: store.banner,
        plan: store.plan,
        planStartDate: store.planStartDate?.toISOString() || null,
        planEndDate: store.planEndDate?.toISOString() || null,
        isActive: store.isActive,
        createdAt: store.createdAt.toISOString(),
        updatedAt: store.updatedAt.toISOString(),
        stats: {
          productsCount: store._count.products,
          ordersCount: store._count.orders,
          customersCount: store._count.customers,
          categoriesCount: store._count.categories,
          totalRevenue: totalRevenue._sum.total || 0,
        },
        users: store.users,
        recentOrders: recentOrders.map(o => ({
          id: o.id,
          orderNumber: o.orderNumber,
          total: o.total,
          status: o.status,
          paymentStatus: o.paymentStatus,
          customerEmail: o.customer.email,
          createdAt: o.createdAt.toISOString(),
        })),
      },
    })
  } catch (error: any) {
    console.error('Admin store detail error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch store' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ storeId: string }> }
) {
  try {
    await requireSuperAdmin()
    const { storeId } = await params
    const body = await request.json()

    const { plan, isActive, name } = body

    const updateData: any = {}
    if (typeof isActive === 'boolean') {
      updateData.isActive = isActive
    }
    if (name) {
      updateData.name = name
    }
    if (plan) {
      updateData.plan = plan
      if (plan === 'starter') {
        updateData.planStartDate = null
        updateData.planEndDate = null
      }
    }

    const store = await prisma.store.update({
      where: { id: storeId },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      data: store,
    })
  } catch (error: any) {
    console.error('Admin store update error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update store' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}
