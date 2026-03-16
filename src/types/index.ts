export enum Plan {
  STARTER = 'STARTER',
  GROWTH = 'GROWTH',
  SCALE = 'SCALE',
}

export enum Role {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PAID = 'PAID',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
}

export interface Store {
  id: string
  name: string
  slug: string
  subdomain: string
  customDomain?: string | null
  description?: string | null
  logo?: string | null
  banner?: string | null
  plan: Plan
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  email: string
  name?: string | null
  image?: string | null
  role: Role
  storeId?: string | null
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string | null
  price: number
  comparePrice?: number | null
  images: string[]
  inventory: number
  sku?: string | null
  isActive: boolean
  isFeatured: boolean
  storeId: string
  categoryId?: string | null
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  storeId: string
}

export interface Customer {
  id: string
  email: string
  firstName?: string | null
  lastName?: string | null
  phone?: string | null
  storeId: string
}

export interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  subtotal: number
  tax: number
  shipping: number
  total: number
  storeId: string
  customerId: string
}

export interface StoreSettings {
  currency: string
  timezone: string
  language: string
  seo: {
    title?: string
    description?: string
    keywords?: string[]
  }
  social: {
    facebook?: string
    twitter?: string
    instagram?: string
  }
  notifications: {
    email: boolean
    sms: boolean
  }
}

export interface ProductWithVariants {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  comparePrice: number | null
  images: string[]
  inventory: number
  sku: string | null
  isActive: boolean
  isFeatured: boolean
  category: {
    id: string
    name: string
  } | null
  variants: {
    id: string
    name: string
    price: number | null
    inventory: number
    options: Record<string, string>
  }[]
}

export interface CartItem {
  productId: string
  variantId?: string
  quantity: number
  price: number
  name: string
  image: string
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  tax: number
  shipping: number
  total: number
}

export interface CreateStoreInput {
  name: string
  slug: string
  subdomain: string
  description?: string
}

export interface CreateProductInput {
  name: string
  description?: string
  price: number
  comparePrice?: number
  images: string[]
  inventory: number
  sku?: string
  categoryId?: string
  variants?: {
    name: string
    sku?: string
    price?: number
    inventory: number
    options: Record<string, string>
  }[]
}

export interface CreateOrderInput {
  customerId: string
  items: {
    productId: string
    variantId?: string
    quantity: number
  }[]
  shippingAddress: {
    firstName: string
    lastName: string
    address1: string
    address2?: string
    city: string
    state: string
    zipCode: string
    country: string
    phone?: string
  }
  billingAddress?: {
    firstName: string
    lastName: string
    address1: string
    address2?: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  notes?: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
