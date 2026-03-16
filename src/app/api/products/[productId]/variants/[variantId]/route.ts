import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'

interface RouteParams {
  params: Promise<{ productId: string; variantId: string }>
}

export async function PUT(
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

    const { productId, variantId } = await params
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

    const variant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        productId,
      },
    })

    if (!variant) {
      return NextResponse.json(
        { success: false, error: 'Variant not found' },
        { status: 404 }
      )
    }

    const updateData: Record<string, any> = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.sku !== undefined) updateData.sku = body.sku || null
    if (body.price !== undefined) updateData.price = body.price ?? null
    if (body.inventory !== undefined) updateData.inventory = body.inventory ?? 0
    if (body.options !== undefined) updateData.options = JSON.stringify(body.options)

    const updatedVariant = await prisma.productVariant.update({
      where: { id: variantId },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      data: updatedVariant,
      message: 'Variant updated successfully',
    })
  } catch (error) {
    console.error('Error updating variant:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update variant' },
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
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { productId, variantId } = await params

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

    const variant = await prisma.productVariant.findFirst({
      where: {
        id: variantId,
        productId,
      },
    })

    if (!variant) {
      return NextResponse.json(
        { success: false, error: 'Variant not found' },
        { status: 404 }
      )
    }

    await prisma.productVariant.delete({
      where: { id: variantId },
    })

    return NextResponse.json({
      success: true,
      message: 'Variant deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting variant:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete variant' },
      { status: 500 }
    )
  }
}
