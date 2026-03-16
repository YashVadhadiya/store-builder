import { slugify, formatPrice, generateOrderNumber, validateEmail, validatePassword, truncate, capitalize } from '@/lib/utils'

describe('slugify', () => {
  it('should convert text to slug format', () => {
    expect(slugify('Hello World')).toBe('hello-world')
    expect(slugify('This is a Test!')).toBe('this-is-a-test')
    expect(slugify('Multiple   Spaces')).toBe('multiple-spaces')
    expect(slugify('UPPERCASE TEXT')).toBe('uppercase-text')
  })

  it('should handle special characters', () => {
    expect(slugify('Hello@World!#$%')).toBe('helloworld')
    expect(slugify('Test & More')).toBe('test-more')
  })

  it('should handle empty string', () => {
    expect(slugify('')).toBe('')
  })
})

describe('formatPrice', () => {
  it('should format price in INR by default', () => {
    expect(formatPrice(100)).toBe('₹100')
    expect(formatPrice(99.99)).toBe('₹99.99')
    expect(formatPrice(0)).toBe('₹0')
  })

  it('should format price in USD when specified', () => {
    expect(formatPrice(100, 'USD')).toBe('$100')
    expect(formatPrice(99.99, 'USD')).toBe('$99.99')
    expect(formatPrice(0, 'USD')).toBe('$0')
  })

  it('should handle different currencies', () => {
    expect(formatPrice(100, 'EUR')).toContain('100')
    expect(formatPrice(100, 'GBP')).toContain('100')
  })
})

describe('generateOrderNumber', () => {
  it('should generate order number with correct format', () => {
    const orderNumber = generateOrderNumber()
    expect(orderNumber).toMatch(/^ORD-[A-Z0-9]+-[A-Z0-9]+$/)
  })

  it('should generate unique order numbers', () => {
    const orderNumbers = new Set()
    for (let i = 0; i < 100; i++) {
      orderNumbers.add(generateOrderNumber())
    }
    expect(orderNumbers.size).toBe(100)
  })
})

describe('validateEmail', () => {
  it('should return true for valid emails', () => {
    expect(validateEmail('test@example.com')).toBe(true)
    expect(validateEmail('user.name@domain.co')).toBe(true)
    expect(validateEmail('user+tag@example.org')).toBe(true)
  })

  it('should return false for invalid emails', () => {
    expect(validateEmail('invalid')).toBe(false)
    expect(validateEmail('test@')).toBe(false)
    expect(validateEmail('@domain.com')).toBe(false)
    expect(validateEmail('test @example.com')).toBe(false)
  })
})

describe('validatePassword', () => {
  it('should validate strong passwords', () => {
    const result = validatePassword('Password123')
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should reject weak passwords', () => {
    const shortPassword = validatePassword('Pass1')
    expect(shortPassword.valid).toBe(false)
    expect(shortPassword.errors).toContain('Password must be at least 8 characters long')

    const noUppercase = validatePassword('password123')
    expect(noUppercase.valid).toBe(false)
    expect(noUppercase.errors).toContain('Password must contain at least one uppercase letter')

    const noLowercase = validatePassword('PASSWORD123')
    expect(noLowercase.valid).toBe(false)
    expect(noLowercase.errors).toContain('Password must contain at least one lowercase letter')

    const noNumber = validatePassword('Password')
    expect(noNumber.valid).toBe(false)
    expect(noNumber.errors).toContain('Password must contain at least one number')
  })
})

describe('truncate', () => {
  it('should truncate long strings', () => {
    expect(truncate('Hello World', 5)).toBe('Hello...')
    expect(truncate('This is a long text', 10)).toBe('This is a ...')
  })

  it('should not truncate short strings', () => {
    expect(truncate('Hello', 10)).toBe('Hello')
    expect(truncate('', 5)).toBe('')
  })
})

describe('capitalize', () => {
  it('should capitalize first letter', () => {
    expect(capitalize('hello')).toBe('Hello')
    expect(capitalize('WORLD')).toBe('World')
    expect(capitalize('tEST')).toBe('Test')
  })

  it('should handle empty string', () => {
    expect(capitalize('')).toBe('')
  })
})
