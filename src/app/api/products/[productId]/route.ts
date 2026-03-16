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
      include: {
        category: true,
        variants: true,
        _count: {
          select: { orderItems: true },
        },
      },
    })

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch product' },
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
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized - Please log in' },
        { status: 401 }
      )
    }

    const { productId } = await params
    const body = await request.json()

    const existingProduct = await prisma.product.findFirst({
      where: {
        id: productId,
        storeId: session.user.storeId,
      },
    })

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      )
    }

    if (body.slug && body.slug !== existingProduct.slug) {
      const slugExists = await prisma.product.findFirst({
        where: {
          storeId: session.user.storeId,
          slug: body.slug,
          NOT: { id: productId },
        },
      })
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Product with this slug already exists' },
          { status: 400 }
        )
      }
    }

    const updateData: Record<string, any> = {}
    if (body.name !== undefined) updateData.name = body.name.trim()
    if (body.slug !== undefined) updateData.slug = body.slug.trim()
    if (body.description !== undefined) updateData.description = body.description?.trim() || ''
    if (body.price !== undefined) {
      const price = parseFloat(body.price)
      if (isNaN(price) || price <= 0) {
        return NextResponse.json(
          { success: false, error: 'Price must be a positive number' },
          { status: 400 }
        )
      }
      updateData.price = price
    }
    if (body.comparePrice !== undefined) updateData.comparePrice = body.comparePrice ? parseFloat(body.comparePrice) : null
    if (body.images !== undefined) updateData.images = Array.isArray(body.images) ? body.images.join('||IMAGES_SEPARATOR||') : ''
    if (body.inventory !== undefined) updateData.inventory = parseInt(body.inventory) || 0
    if (body.sku !== undefined) updateData.sku = body.sku?.trim() || null
    if (body.isActive !== undefined) updateData.isActive = body.isActive
    if (body.isFeatured !== undefined) updateData.isFeatured = body.isFeatured
    if (body.categoryId !== undefined) updateData.categoryId = body.categoryId || null

    const product = await prisma.product.update({
      where: { id: productId },
      data: updateData,
      include: {
        category: true,
        variants: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Product updated successfully',
    })
  } catch (error: any) {
    console.error('Error updating product:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update product' },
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

    await prisma.product.delete({
      where: { id: productId },
    })

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
