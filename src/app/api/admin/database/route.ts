import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { auth } from '@/lib/auth'

const TABLE_NAMES = [
  'Store', 'Plan', 'User', 'Account', 'Session', 'VerificationToken',
  'Category', 'Product', 'ProductVariant', 'Customer', 'Order', 'OrderItem', 'Payment', 'Theme'
]

const MODEL_FIELDS: Record<string, { name: string; type: string; isRequired: boolean; isUnique: boolean; isId: boolean }[]> = {
  Store: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'slug', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'subdomain', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'customDomain', type: 'String', isRequired: false, isUnique: true, isId: false },
    { name: 'description', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'logo', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'banner', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'plan', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'isActive', type: 'Boolean', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Plan: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'price', type: 'Int', isRequired: true, isUnique: false, isId: false },
    { name: 'isActive', type: 'Boolean', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  User: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'email', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'name', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'role', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Account: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'userId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'type', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'provider', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'providerAccountId', type: 'String', isRequired: true, isUnique: false, isId: false },
  ],
  Session: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'sessionToken', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'userId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'expires', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  VerificationToken: [
    { name: 'identifier', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'token', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'expires', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Category: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'slug', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Product: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'slug', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'price', type: 'Float', isRequired: true, isUnique: false, isId: false },
    { name: 'isActive', type: 'Boolean', isRequired: true, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'categoryId', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  ProductVariant: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'sku', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'price', type: 'Float', isRequired: false, isUnique: false, isId: false },
    { name: 'productId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Customer: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'email', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'firstName', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'lastName', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Order: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'orderNumber', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'status', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'paymentStatus', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'total', type: 'Float', isRequired: true, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'customerId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  OrderItem: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'quantity', type: 'Int', isRequired: true, isUnique: false, isId: false },
    { name: 'price', type: 'Float', isRequired: true, isUnique: false, isId: false },
    { name: 'productId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'orderId', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Payment: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'amount', type: 'Float', isRequired: true, isUnique: false, isId: false },
    { name: 'status', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'provider', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'orderId', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
  Theme: [
    { name: 'id', type: 'String', isRequired: true, isUnique: false, isId: true },
    { name: 'name', type: 'String', isRequired: true, isUnique: false, isId: false },
    { name: 'slug', type: 'String', isRequired: true, isUnique: true, isId: false },
    { name: 'isDefault', type: 'Boolean', isRequired: true, isUnique: false, isId: false },
    { name: 'storeId', type: 'String', isRequired: false, isUnique: false, isId: false },
    { name: 'createdAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
    { name: 'updatedAt', type: 'DateTime', isRequired: true, isUnique: false, isId: false },
  ],
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const tableName = searchParams.get('table')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'id'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    if (!tableName || !TABLE_NAMES.includes(tableName)) {
      const tableInfo = await Promise.all(
        TABLE_NAMES.map(async (name) => {
          try {
            const count = await (prisma as any)[name.toLowerCase()].count()
            return { name, count }
          } catch {
            return { name, count: 0 }
          }
        })
      )
      return NextResponse.json({ success: true, data: { tables: tableInfo } })
    }

    const skip = (page - 1) * limit
    const where: any = {}
    const stringFields = MODEL_FIELDS[tableName]
      ?.filter(f => f.type === 'String')
      .map(f => f.name) || []

    if (search && stringFields.length > 0) {
      where.OR = stringFields.map((field: string) => ({
        [field]: { contains: search, mode: 'insensitive' }
      }))
    }

    const [items, total] = await Promise.all([
      (prisma as any)[tableName.toLowerCase()].findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      (prisma as any)[tableName.toLowerCase()].count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        fields: MODEL_FIELDS[tableName] || []
      }
    })
  } catch (error: any) {
    console.error('Database API error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { action, tableName, data, id } = body

    if (!tableName || !TABLE_NAMES.includes(tableName)) {
      return NextResponse.json({ success: false, error: 'Invalid table name' }, { status: 400 })
    }

    if (action === 'query') {
      const query = data?.query
      if (!query) {
        return NextResponse.json({ success: false, error: 'Query is required' }, { status: 400 })
      }
      
      const lowerQuery = query.toLowerCase().trim()
      if (!lowerQuery.startsWith('select')) {
        return NextResponse.json({ success: false, error: 'Only SELECT queries are allowed for security' }, { status: 400 })
      }

      try {
        const result = await prisma.$queryRawUnsafe(query)
        return NextResponse.json({ success: true, data: result })
      } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 })
      }
    }

    if (action === 'create') {
      if (!data) {
        return NextResponse.json({ success: false, error: 'Data is required' }, { status: 400 })
      }
      const result = await (prisma as any)[tableName.toLowerCase()].create({ data })
      return NextResponse.json({ success: true, data: result })
    }

    if (action === 'update') {
      if (!id || !data) {
        return NextResponse.json({ success: false, error: 'ID and data are required' }, { status: 400 })
      }
      const result = await (prisma as any)[tableName.toLowerCase()].update({
        where: { id },
        data
      })
      return NextResponse.json({ success: true, data: result })
    }

    if (action === 'delete') {
      if (!id) {
        return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 })
      }
      await (prisma as any)[tableName.toLowerCase()].delete({ where: { id } })
      return NextResponse.json({ success: true, data: { deleted: true } })
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 })
  } catch (error: any) {
    console.error('Database API error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
