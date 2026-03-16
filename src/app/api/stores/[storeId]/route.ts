import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { updateStoreSchema } from '@/lib/validators'
import { ZodError } from 'zod'

interface RouteParams {
  params: Promise<{ storeId: string }>
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { storeId } = await params

    const store = await prisma.store.findFirst({
      where: {
        id: storeId,
        users: {
          some: {
            id: session.user.id,
          },
        },
      },
      include: {
        _count: {
          select: {
            products: true,
            orders: true,
            customers: true,
            categories: true,
          },
        },
        categories: {
          select: {
            id: true,
            name: true,
            slug: true,
            _count: {
              select: { products: true },
            },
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

    return NextResponse.json({
      success: true,
      data: store,
    })
  } catch (error) {
    console.error('Error fetching store:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch store' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { storeId } = await params
    const body = await request.json()
    const validatedData = updateStoreSchema.parse(body)

    const existingStore = await prisma.store.findFirst({
      where: {
        id: storeId,
        users: {
          some: {
            id: session.user.id,
          },
        },
      },
    })

    if (!existingStore) {
      return NextResponse.json(
        { success: false, error: 'Store not found' },
        { status: 404 }
      )
    }

    if (validatedData.subdomain && validatedData.subdomain !== existingStore.subdomain) {
      const existingSubdomain = await prisma.store.findUnique({
        where: { subdomain: validatedData.subdomain },
      })
      if (existingSubdomain) {
        return NextResponse.json(
          { success: false, error: 'Subdomain already taken' },
          { status: 400 }
        )
      }
    }

    if (validatedData.slug && validatedData.slug !== existingStore.slug) {
      const existingSlug = await prisma.store.findUnique({
        where: { slug: validatedData.slug },
      })
      if (existingSlug) {
        return NextResponse.json(
          { success: false, error: 'Slug already taken' },
          { status: 400 }
        )
      }
    }

    const store = await prisma.store.update({
      where: { id: storeId },
      data: {
        name: validatedData.name,
        description: validatedData.description,
        ...(body.plan && {
          plan: body.plan,
        }),
        ...(body.taxRate !== undefined && {
          taxRate: body.taxRate,
        }),
        ...(body.shippingFee !== undefined && {
          shippingFee: body.shippingFee,
        }),
        ...(body.freeShippingThreshold !== undefined && {
          freeShippingThreshold: body.freeShippingThreshold,
        }),
        ...(body.shopAddress !== undefined && {
          shopAddress: body.shopAddress,
        }),
        ...(body.shopCity !== undefined && {
          shopCity: body.shopCity,
        }),
        ...(body.shopState !== undefined && {
          shopState: body.shopState,
        }),
        ...(body.shopZipCode !== undefined && {
          shopZipCode: body.shopZipCode,
        }),
        ...(body.shopCountry !== undefined && {
          shopCountry: body.shopCountry,
        }),
      },
    })

    return NextResponse.json({
      success: true,
      data: store,
      message: 'Store updated successfully',
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error updating store:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update store' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { storeId } = await params

    const store = await prisma.store.findFirst({
      where: {
        id: storeId,
        users: {
          some: {
            id: session.user.id,
            role: 'OWNER',
          },
        },
      },
    })

    if (!store) {
      return NextResponse.json(
        { success: false, error: 'Store not found or you do not have permission to delete it' },
        { status: 404 }
      )
    }

    await prisma.store.delete({
      where: { id: storeId },
    })

    return NextResponse.json({
      success: true,
      message: 'Store deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting store:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete store' },
      { status: 500 }
    )
  }
}
