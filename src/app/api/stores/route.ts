import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { createStoreSchema } from '@/lib/validators'
import { slugify } from '@/lib/utils'
import { ZodError } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const stores = await prisma.store.findMany({
      where: {
        users: {
          some: {
            id: session.user.id,
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        subdomain: true,
        customDomain: true,
        description: true,
        logo: true,
        banner: true,
        plan: true,
        isActive: true,
        taxRate: true,
        shippingFee: true,
        freeShippingThreshold: true,
        shopAddress: true,
        shopCity: true,
        shopState: true,
        shopZipCode: true,
        shopCountry: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            products: true,
            orders: true,
            customers: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: stores,
    })
  } catch (error) {
    console.error('Error fetching stores:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch stores' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createStoreSchema.parse(body)

    const existingSubdomain = await prisma.store.findUnique({
      where: { subdomain: validatedData.subdomain },
    })

    if (existingSubdomain) {
      return NextResponse.json(
        { success: false, error: 'Subdomain already taken' },
        { status: 400 }
      )
    }

    const existingSlug = await prisma.store.findUnique({
      where: { slug: validatedData.slug },
    })

    if (existingSlug) {
      return NextResponse.json(
        { success: false, error: 'Store slug already taken' },
        { status: 400 }
      )
    }

    const store = await prisma.store.create({
      data: {
        name: validatedData.name,
        slug: validatedData.slug,
        subdomain: validatedData.subdomain,
        description: validatedData.description,
        users: {
          connect: {
            id: session.user.id,
          },
        },
      },
    })

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        storeId: store.id,
        role: 'OWNER',
      },
    })

    return NextResponse.json({
      success: true,
      data: store,
      message: 'Store created successfully',
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error creating store:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create store' },
      { status: 500 }
    )
  }
}
