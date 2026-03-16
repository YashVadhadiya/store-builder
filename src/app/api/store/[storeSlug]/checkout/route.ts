import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { generateOrderNumber } from '@/lib/utils'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> }
) {
  try {
    const { storeSlug } = await params
    const body = await request.json()

    const store = await prisma.store.findUnique({
      where: { slug: storeSlug },
    })

    if (!store) {
      return NextResponse.json(
        { success: false, error: 'Store not found' },
        { status: 404 }
      )
    }

    const deliveryOption = body.deliveryOption || 'delivery'
    const isTakeaway = deliveryOption === 'takeaway'

    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Cart is empty' },
        { status: 400 }
      )
    }

    if (!body.customerEmail) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      )
    }

    // For takeaway, we still need customer name
    if (!body.shippingAddress?.firstName || !body.shippingAddress?.lastName) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      )
    }

    // Shipping address only required for delivery, not for takeaway
    if (!isTakeaway) {
      if (!body.shippingAddress?.address1 || !body.shippingAddress?.city) {
        return NextResponse.json(
          { success: false, error: 'Address is required' },
          { status: 400 }
        )
      }
    }

    let customer = await prisma.customer.findFirst({
      where: {
        storeId: store.id,
        email: body.customerEmail.toLowerCase(),
      },
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          email: body.customerEmail.toLowerCase(),
          firstName: body.shippingAddress.firstName,
          lastName: body.shippingAddress.lastName,
          phone: body.shippingAddress.phone || null,
          address: JSON.stringify(body.shippingAddress),
          storeId: store.id,
        },
      })
    }

    const productIds = [...new Set(body.items.map((item: { productId: string }) => item.productId))] as string[]
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        storeId: store.id,
        isActive: true,
      },
      include: { variants: true },
    })

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { success: false, error: 'One or more products are unavailable' },
        { status: 400 }
      )
    }

    const taxRate = store.taxRate ?? 0
    const shippingFee = isTakeaway ? 0 : (store.shippingFee ?? 0)
    const freeShippingThreshold = store.freeShippingThreshold ?? 0

    let subtotal = 0
    const orderItems: { productId: string; variantId: string | null; quantity: number; price: number }[] = []

    for (const item of body.items) {
      const product = products.find((p) => p.id === item.productId)
      if (!product) continue

      if (product.inventory < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Not enough inventory for ${product.name}` },
          { status: 400 }
        )
      }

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

    const tax = subtotal * (taxRate / 100)
    const shipping = isTakeaway ? 0 : (subtotal >= freeShippingThreshold ? 0 : shippingFee)
    const total = subtotal + tax + shipping

    // Build shipping address - use shop address for takeaway
    let shippingAddressJson: string
    if (isTakeaway && store.shopAddress) {
      shippingAddressJson = JSON.stringify({
        firstName: body.shippingAddress.firstName,
        lastName: body.shippingAddress.lastName,
        phone: body.shippingAddress.phone || null,
        address: `${store.shopAddress}, ${store.shopCity || ''}, ${store.shopState || ''} ${store.shopZipCode || ''}`.trim(),
        city: store.shopCity,
        state: store.shopState,
        zipCode: store.shopZipCode,
        country: store.shopCountry,
        isTakeaway: true,
        storeName: store.name,
      })
    } else {
      shippingAddressJson = JSON.stringify({
        ...body.shippingAddress,
        isTakeaway: false,
      })
    }

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        status: 'PENDING',
        paymentStatus: body.paymentMethod === 'cod' ? 'PENDING' : 'PENDING',
        subtotal,
        tax,
        shipping,
        total,
        shippingAddress: shippingAddressJson,
        billingAddress: body.billingAddress ? JSON.stringify(body.billingAddress) : null,
        notes: body.notes || null,
        metadata: JSON.stringify({ 
          paymentMethod: body.paymentMethod || 'cod',
          deliveryOption: deliveryOption,
        }),
        storeId: store.id,
        customerId: customer.id,
        items: {
          create: orderItems,
        },
      },
      include: {
        customer: true,
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
              },
            },
          },
        },
      },
    })

    for (const item of orderItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: {
          inventory: {
            decrement: item.quantity,
          },
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        total: order.total,
        customer: order.customer,
      },
      message: 'Order placed successfully',
    })
  } catch (error: any) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to place order' },
      { status: 500 }
    )
  }
}
