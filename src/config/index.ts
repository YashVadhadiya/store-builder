const requiredEnvVars = ['DATABASE_URL', 'AUTH_SECRET'] as const

function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key])
  if (missing.length > 0) {
    console.warn(`Warning: Missing environment variables: ${missing.join(', ')}`)
  }
}

if (process.env.NODE_ENV === 'production') {
  validateEnv()
}

export const config = {
  app: {
    name: 'StoreBuilder',
    description: 'Build your e-commerce store in minutes',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    baseDomain: process.env.NEXT_PUBLIC_BASE_DOMAIN || 'localhost:3000',
  },
  auth: {
    jwtSecret: process.env.AUTH_SECRET || 'your-secret-key-change-in-production',
    sessionMaxAge: 30 * 24 * 60 * 60,
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  },
  email: {
    from: process.env.EMAIL_FROM || 'noreply@storebuilder.com',
  },
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    cloudinary: {
      cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
      apiKey: process.env.CLOUDINARY_API_KEY || '',
      apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    },
  },
  plans: {
    starter: {
      name: 'Starter',
      price: 1499,
      priceDisplay: '₹1,499',
      period: '/month',
      features: {
        products: 100,
        storage: 1,
        bandwidth: 10,
        customDomain: false,
        analytics: false,
        apiAccess: false,
        transactionFee: 1,
      },
    },
    growth: {
      name: 'Growth',
      price: 3999,
      priceDisplay: '₹3,999',
      period: '/month',
      features: {
        products: 1000,
        storage: 5,
        bandwidth: 50,
        customDomain: true,
        analytics: true,
        apiAccess: false,
        transactionFee: 0,
      },
    },
    scale: {
      name: 'Scale',
      price: 7999,
      priceDisplay: '₹7,999',
      period: '/month',
      features: {
        products: -1,
        storage: 20,
        bandwidth: 200,
        customDomain: true,
        analytics: true,
        apiAccess: true,
        transactionFee: 0,
      },
    },
  },
  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
  },
} as const

export default config
