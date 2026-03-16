import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> }
) {
  try {
    const { storeSlug } = await params

    const store = await prisma.store.findUnique({
      where: { 
        slug: storeSlug,
        isActive: true,
      },
      include: {
        categories: {
          select: { id: true, name: true, slug: true },
        },
        _count: {
          select: { products: true },
        },
      },
    })

    if (!store) {
      return NextResponse.json(
        { success: false, error: 'Store not found' },
        { status: 404 }
      )
    }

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
        categories: store.categories,
        productCount: store._count.products,
        settings: {
          taxRate: store.taxRate,
          shippingFee: store.shippingFee,
          freeShippingThreshold: store.freeShippingThreshold,
        },
        shopAddress: store.shopAddress,
        shopCity: store.shopCity,
        shopState: store.shopState,
        shopZipCode: store.shopZipCode,
        shopCountry: store.shopCountry,
      },
    })
  } catch (error: any) {
    console.error('Error fetching store:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch store' },
      { status: 500 }
    )
  }
}
