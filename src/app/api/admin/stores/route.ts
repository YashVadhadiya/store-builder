import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    await requireSuperAdmin()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const plan = searchParams.get('plan') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
        { users: { some: { email: { contains: search } } } },
      ]
    }
    
    if (plan) {
      where.plan = plan
    }

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          subdomain: true,
          plan: true,
          planStartDate: true,
          planEndDate: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              products: true,
              orders: true,
              customers: true,
              users: true,
            },
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      prisma.store.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: stores.map(s => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        subdomain: s.subdomain,
        plan: s.plan,
        planStartDate: s.planStartDate?.toISOString() || null,
        planEndDate: s.planEndDate?.toISOString() || null,
        isActive: s.isActive,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
        productsCount: s._count.products,
        ordersCount: s._count.orders,
        customersCount: s._count.customers,
        usersCount: s._count.users,
        users: s.users,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error('Admin stores error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch stores' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}
