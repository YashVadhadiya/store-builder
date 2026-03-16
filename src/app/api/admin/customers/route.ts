import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    await requireSuperAdmin()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const storeId = searchParams.get('storeId') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}
    
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { phone: { contains: search } },
      ]
    }
    
    if (storeId) {
      where.storeId = storeId
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          store: {
            select: {
              id: true,
              name: true,
              slug: true,
              plan: true,
            },
          },
          _count: {
            select: { orders: true },
          },
        },
      }),
      prisma.customer.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: customers.map(c => ({
        id: c.id,
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        address: c.address,
        createdAt: c.createdAt.toISOString(),
        store: {
          id: c.store.id,
          name: c.store.name,
          slug: c.store.slug,
          plan: c.store.plan,
        },
        ordersCount: c._count.orders,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error('Admin customers error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch customers' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}
