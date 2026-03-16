import { registerSchema, loginSchema, createStoreSchema, createProductSchema, createCategorySchema, createCustomerSchema, createOrderSchema, updateOrderStatusSchema } from '@/lib/validators'

describe('registerSchema', () => {
  it('should validate correct registration data', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid email', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'invalid-email',
      password: 'Password123',
      confirmPassword: 'Password123',
    })
    expect(result.success).toBe(false)
  })

  it('should reject weak password', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'weak',
      confirmPassword: 'weak',
    })
    expect(result.success).toBe(false)
  })

  it('should reject mismatched passwords', () => {
    const result = registerSchema.safeParse({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123',
      confirmPassword: 'Password456',
    })
    expect(result.success).toBe(false)
  })

  it('should reject short name', () => {
    const result = registerSchema.safeParse({
      name: 'J',
      email: 'john@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
    })
    expect(result.success).toBe(false)
  })
})

describe('loginSchema', () => {
  it('should validate correct login data', () => {
    const result = loginSchema.safeParse({
      email: 'john@example.com',
      password: 'anypassword',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'invalid',
      password: 'password',
    })
    expect(result.success).toBe(false)
  })

  it('should reject empty password', () => {
    const result = loginSchema.safeParse({
      email: 'john@example.com',
      password: '',
    })
    expect(result.success).toBe(false)
  })
})

describe('createStoreSchema', () => {
  it('should validate correct store data', () => {
    const result = createStoreSchema.safeParse({
      name: 'My Store',
      slug: 'my-store',
      subdomain: 'mystore',
      description: 'A great store',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid slug', () => {
    const result = createStoreSchema.safeParse({
      name: 'My Store',
      slug: 'My Store!',
      subdomain: 'mystore',
    })
    expect(result.success).toBe(false)
  })

  it('should reject short subdomain', () => {
    const result = createStoreSchema.safeParse({
      name: 'My Store',
      slug: 'my-store',
      subdomain: 'ab',
    })
    expect(result.success).toBe(false)
  })

  it('should reject uppercase in slug', () => {
    const result = createStoreSchema.safeParse({
      name: 'My Store',
      slug: 'My-Store',
      subdomain: 'mystore',
    })
    expect(result.success).toBe(false)
  })
})

describe('createProductSchema', () => {
  it('should validate correct product data', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test-product',
      price: 99.99,
      images: ['https://example.com/image.jpg'],
      inventory: 100,
    })
    expect(result.success).toBe(true)
  })

  it('should validate product data without images', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test-product',
      price: 99.99,
      images: [],
      inventory: 100,
    })
    expect(result.success).toBe(true)
  })

  it('should reject negative price', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test-product',
      price: -10,
      images: ['https://example.com/image.jpg'],
      inventory: 100,
    })
    expect(result.success).toBe(false)
  })

  it('should reject negative inventory', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test-product',
      price: 99.99,
      images: ['https://example.com/image.jpg'],
      inventory: -1,
    })
    expect(result.success).toBe(false)
  })

  it('should accept any string as image', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test-product',
      price: 99.99,
      images: ['any-string'],
      inventory: 100,
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid slug with uppercase', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'Test-Product',
      price: 99.99,
      images: [],
      inventory: 100,
    })
    expect(result.success).toBe(false)
  })

  it('should reject invalid slug with spaces', () => {
    const result = createProductSchema.safeParse({
      name: 'Test Product',
      slug: 'test product',
      price: 99.99,
      images: [],
      inventory: 100,
    })
    expect(result.success).toBe(false)
  })
})

describe('createCategorySchema', () => {
  it('should validate correct category data', () => {
    const result = createCategorySchema.safeParse({
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic products',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid slug', () => {
    const result = createCategorySchema.safeParse({
      name: 'Electronics',
      slug: 'Elec@tronics!',
    })
    expect(result.success).toBe(false)
  })

  it('should accept optional image', () => {
    const result = createCategorySchema.safeParse({
      name: 'Electronics',
      slug: 'electronics',
      image: 'https://example.com/image.jpg',
    })
    expect(result.success).toBe(true)
  })

  it('should reject short name', () => {
    const result = createCategorySchema.safeParse({
      name: 'A',
      slug: 'a',
    })
    expect(result.success).toBe(false)
  })
})

describe('createCustomerSchema', () => {
  it('should validate correct customer data', () => {
    const result = createCustomerSchema.safeParse({
      email: 'customer@example.com',
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1234567890',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid email', () => {
    const result = createCustomerSchema.safeParse({
      email: 'invalid-email',
      firstName: 'John',
      lastName: 'Doe',
    })
    expect(result.success).toBe(false)
  })

  it('should accept address object', () => {
    const result = createCustomerSchema.safeParse({
      email: 'customer@example.com',
      firstName: 'John',
      lastName: 'Doe',
      address: {
        address1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
      },
    })
    expect(result.success).toBe(true)
  })

  it('should reject missing firstName', () => {
    const result = createCustomerSchema.safeParse({
      email: 'customer@example.com',
      firstName: '',
      lastName: 'Doe',
    })
    expect(result.success).toBe(false)
  })
})

describe('createOrderSchema', () => {
  it('should validate correct order data', () => {
    const result = createOrderSchema.safeParse({
      customerId: 'clh1234567890',
      items: [
        { productId: 'clp1234567890', quantity: 2 },
      ],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
      },
    })
    expect(result.success).toBe(true)
  })

  it('should reject empty items', () => {
    const result = createOrderSchema.safeParse({
      customerId: 'clh1234567890',
      items: [],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
      },
    })
    expect(result.success).toBe(false)
  })

  it('should accept variant in items', () => {
    const result = createOrderSchema.safeParse({
      customerId: 'clh1234567890',
      items: [
        { productId: 'clp1234567890', variantId: 'clv1234567890', quantity: 1 },
      ],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
      },
    })
    expect(result.success).toBe(true)
  })

  it('should accept optional billing address', () => {
    const result = createOrderSchema.safeParse({
      customerId: 'clh1234567890',
      items: [
        { productId: 'clp1234567890', quantity: 1 },
      ],
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address1: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA',
      },
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address1: '456 Oak Ave',
        city: 'New York',
        state: 'NY',
        zipCode: '10002',
        country: 'USA',
      },
    })
    expect(result.success).toBe(true)
  })
})

describe('updateOrderStatusSchema', () => {
  it('should validate correct status', () => {
    const result = updateOrderStatusSchema.safeParse({
      status: 'SHIPPED',
    })
    expect(result.success).toBe(true)
  })

  it('should accept optional tracking number', () => {
    const result = updateOrderStatusSchema.safeParse({
      status: 'SHIPPED',
      trackingNumber: 'TRACK123456',
    })
    expect(result.success).toBe(true)
  })

  it('should reject invalid status', () => {
    const result = updateOrderStatusSchema.safeParse({
      status: 'INVALID_STATUS',
    })
    expect(result.success).toBe(false)
  })

  it('should accept all valid statuses', () => {
    const statuses = ['PENDING', 'PROCESSING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']
    statuses.forEach(status => {
      const result = updateOrderStatusSchema.safeParse({ status })
      expect(result.success).toBe(true)
    })
  })
})
