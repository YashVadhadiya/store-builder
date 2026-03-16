import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { createProductSchema } from '@/lib/validators'
import { slugify } from '@/lib/utils'
import { ZodError } from 'zod'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const categoryId = searchParams.get('categoryId') || undefined
    const isActive = searchParams.get('isActive')

    const where = {
      storeId: session.user.storeId,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
          { sku: { contains: search, mode: 'insensitive' as const } },
        ],
      }),
      ...(categoryId && { categoryId }),
      ...(isActive !== null && { isActive: isActive === 'true' }),
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: { id: true, name: true },
          },
          variants: true,
          _count: {
            select: { orderItems: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized - Please log in' },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    if (!body.name || body.name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Product name is required' },
        { status: 400 }
      )
    }

    const generatedSlug = body.slug?.trim() 
      ? body.slug.trim() 
      : slugify(body.name.trim())
    
    const generateSKU = (name: string): string => {
      const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X')
      const timestamp = Date.now().toString(36).toUpperCase()
      const random = Math.random().toString(36).substring(2, 5).toUpperCase()
      return `${prefix}-${timestamp}-${random}`
    }

    const finalSku = body.sku?.trim() 
      ? body.sku.trim() 
      : generateSKU(body.name.trim())

    const price = parseFloat(body.price)
    if (isNaN(price) || price <= 0) {
      return NextResponse.json(
        { success: false, error: 'Price must be a positive number' },
        { status: 400 }
      )
    }

    const inventory = parseInt(body.inventory) || 0
    const images = Array.isArray(body.images) ? body.images : []
    const IMAGES_SEPARATOR = '||IMAGES_SEPARATOR||'

    const existingSlug = await prisma.product.findFirst({
      where: {
        storeId: session.user.storeId,
        slug: generatedSlug,
      },
    })

    let finalSlug = generatedSlug
    if (existingSlug) {
      finalSlug = `${generatedSlug}-${Date.now().toString(36)}`
    }

    const product = await prisma.product.create({
      data: {
        name: body.name.trim(),
        slug: finalSlug,
        description: body.description?.trim() || '',
        price: price,
        comparePrice: body.comparePrice ? parseFloat(body.comparePrice) : null,
        images: images.join(IMAGES_SEPARATOR),
        inventory: inventory,
        sku: finalSku,
        barcode: body.barcode?.trim() || null,
        isActive: body.isActive ?? true,
        isFeatured: body.isFeatured ?? false,
        weight: body.weight ? parseFloat(body.weight) : null,
        storeId: session.user.storeId,
        categoryId: body.categoryId || null,
      },
      include: {
        category: true,
        variants: true,
      },
    })

    if (body.variants && Array.isArray(body.variants) && body.variants.length > 0) {
      const validVariants = body.variants.filter((v: any) => v.name && v.name.trim() !== '')
      if (validVariants.length > 0) {
        await prisma.productVariant.createMany({
          data: validVariants.map((v: any, index: number) => ({
            name: v.name.trim(),
            sku: v.sku?.trim() || `${finalSku}-V${index + 1}`,
            price: v.price ? parseFloat(v.price) : null,
            inventory: parseInt(v.inventory) || 0,
            options: JSON.stringify(v.options || {}),
            productId: product.id,
          })),
        })
      }
    }

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Product created successfully',
    })
  } catch (error: any) {
    console.error('Error creating product:', error)
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'A product with this slug already exists' },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create product' },
      { status: 500 }
    )
  }
}
