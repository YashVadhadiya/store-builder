import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '@/lib/auth'
import prisma from '@/lib/db'

export async function GET() {
  try {
    const plans = await prisma.plan.findMany({
      orderBy: { sortOrder: 'asc' },
    })

    return NextResponse.json({
      success: true,
      data: plans.map(p => ({
        ...p,
        features: JSON.parse(p.features),
      })),
    })
  } catch (error: any) {
    console.error('Plans GET error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch plans' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    await requireSuperAdmin()
    const body = await request.json()

    const { name, price, priceDisplay, period, description, features, isPopular, isActive, sortOrder } = body

    if (!name || price === undefined) {
      return NextResponse.json(
        { success: false, error: 'Name and price are required' },
        { status: 400 }
      )
    }

    const plan = await prisma.plan.create({
      data: {
        name,
        price,
        priceDisplay: priceDisplay || `₹${price.toLocaleString('en-IN')}`,
        period: period || '/month',
        description: description || '',
        features: typeof features === 'string' ? features : JSON.stringify(features || {}),
        isPopular: isPopular || false,
        isActive: isActive !== false,
        sortOrder: sortOrder || 0,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        ...plan,
        features: JSON.parse(plan.features),
      },
    })
  } catch (error: any) {
    console.error('Plans POST error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create plan' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    await requireSuperAdmin()
    const body = await request.json()

    const { id, name, price, priceDisplay, period, description, features, isPopular, isActive, sortOrder } = body

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Plan ID is required' },
        { status: 400 }
      )
    }

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (price !== undefined) updateData.price = price
    if (priceDisplay !== undefined) updateData.priceDisplay = priceDisplay
    if (period !== undefined) updateData.period = period
    if (description !== undefined) updateData.description = description
    if (features !== undefined) updateData.features = typeof features === 'string' ? features : JSON.stringify(features)
    if (isPopular !== undefined) updateData.isPopular = isPopular
    if (isActive !== undefined) updateData.isActive = isActive
    if (sortOrder !== undefined) updateData.sortOrder = sortOrder

    const plan = await prisma.plan.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      data: {
        ...plan,
        features: JSON.parse(plan.features),
      },
    })
  } catch (error: any) {
    console.error('Plans PUT error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update plan' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    await requireSuperAdmin()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Plan ID is required' },
        { status: 400 }
      )
    }

    await prisma.plan.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Plan deleted successfully',
    })
  } catch (error: any) {
    console.error('Plans DELETE error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete plan' },
      { status: error.message?.includes('Forbidden') ? 403 : 500 }
    )
  }
}
