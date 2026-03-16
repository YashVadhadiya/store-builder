import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

interface RouteParams {
  params: Promise<{ productId: string }>
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { productId } = await params

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        storeId: session.user.storeId,
      },
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    const variants = await prisma.productVariant.findMany({
      where: { productId },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json({ success: true, data: variants })
  } catch (error) {
    console.error('Error fetching variants:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch variants' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await auth()
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { productId } = await params
    const body = await request.json()

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        storeId: session.user.storeId,
      },
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    if (!body.name) {
      return NextResponse.json(
        { success: false, error: 'Variant name is required' },
        { status: 400 }
      )
    }

    const variant = await prisma.productVariant.create({
      data: {
        name: body.name,
        sku: body.sku || null,
        price: body.price ?? null,
        inventory: body.inventory ?? 0,
        options: body.options ? JSON.stringify(body.options) : '{}',
        productId,
      },
    })

    return NextResponse.json(
      { success: true, data: variant },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating variant:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create variant' },
      { status: 500 }
    )
  }
}
