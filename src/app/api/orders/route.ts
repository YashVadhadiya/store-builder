import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import prisma from '@/lib/db'
import { createOrderSchema, updateOrderStatusSchema } from '@/lib/validators'
import { generateOrderNumber } from '@/lib/utils'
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
    const status = searchParams.get('status')
    const search = searchParams.get('search') || ''

    const where = {
      storeId: session.user.storeId,
      ...(status && { status: status as any }),
      ...(search && {
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' as const } },
          { customer: { email: { contains: search, mode: 'insensitive' as const } } },
        ],
      }),
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  images: true,
                },
              },
              variant: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user || !session.user.storeId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = createOrderSchema.parse(body)

    let customer = await prisma.customer.findFirst({
      where: {
        storeId: session.user.storeId,
        email: body.customerEmail || undefined,
      },
    })

    if (!customer && body.customerEmail) {
      customer = await prisma.customer.create({
        data: {
          email: body.customerEmail,
          firstName: validatedData.shippingAddress.firstName,
          lastName: validatedData.shippingAddress.lastName,
          phone: validatedData.shippingAddress.phone,
          address: JSON.stringify(validatedData.shippingAddress),
          storeId: session.user.storeId,
        },
      })
    }

    if (!customer) {
      return NextResponse.json(
        { success: false, error: 'Customer not found or email required' },
        { status: 400 }
      )
    }

    const productIds = validatedData.items.map((item) => item.productId)
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        storeId: session.user.storeId,
      },
      include: { variants: true },
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { success: false, error: 'One or more products not found' },
        { status: 400 }
      )
    }

    let subtotal = 0
    const orderItems: { productId: string; variantId: string | null; quantity: number; price: number }[] = []

    for (const item of validatedData.items) {
      const product = products.find((p) => p.id === item.productId)
      if (!product) continue

      let price = Number(product.price)
      
      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId)
        if (variant && variant.price) {
          price = Number(variant.price)
        }
      }

      subtotal += price * item.quantity
      orderItems.push({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
        price,
      })
    }

    const tax = subtotal * 0.1
    const shipping = 0
    const total = subtotal + tax + shipping

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        status: 'PENDING',
        paymentStatus: 'PENDING',
        subtotal,
        tax,
        shipping,
        total,
        shippingAddress: JSON.stringify(validatedData.shippingAddress),
        billingAddress: validatedData.billingAddress ? JSON.stringify(validatedData.billingAddress) : null,
        notes: validatedData.notes,
        storeId: session.user.storeId,
        customerId: customer.id,
        items: {
          create: orderItems,
        },
      },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
            variant: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: order,
      message: 'Order created successfully',
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation error', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
