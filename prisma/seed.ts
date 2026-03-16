import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database with comprehensive test data...\n')

  const hashedPassword = await bcrypt.hash('Test123!', 12)

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@storebuilder.com' },
    update: {},
    create: {
      email: 'admin@storebuilder.com',
      name: 'Super Admin',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      emailVerified: new Date(),
    },
  })

  console.log('✅ Created super admin:', superAdmin.email)

  const user = await prisma.user.upsert({
    where: { email: 'test@storebuilder.com' },
    update: {},
    create: {
      email: 'test@storebuilder.com',
      name: 'Test User',
      password: hashedPassword,
      role: 'OWNER',
      emailVerified: new Date(),
    },
  })

  console.log('✅ Created user:', user.email)

  const store = await prisma.store.upsert({
    where: { slug: 'test-store' },
    update: {},
    create: {
      name: 'Test Store',
      slug: 'test-store',
      subdomain: 'teststore',
      description: 'A comprehensive test store with all product types and order statuses',
      plan: 'GROWTH',
      logo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200',
      banner: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200',
      isActive: true,
      users: {
        connect: { id: user.id },
      },
    },
  })

  console.log('✅ Created store:', store.name)

  await prisma.user.update({
    where: { id: user.id },
    data: { storeId: store.id },
  })

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { storeId_slug: { storeId: store.id, slug: 'electronics' } },
      update: {},
      create: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Latest electronic gadgets and devices',
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500',
        storeId: store.id,
      },
    }),
    prisma.category.upsert({
      where: { storeId_slug: { storeId: store.id, slug: 'clothing' } },
      update: {},
      create: {
        name: 'Clothing',
        slug: 'clothing',
        description: 'Fashion and apparel for all ages',
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500',
        storeId: store.id,
      },
    }),
    prisma.category.upsert({
      where: { storeId_slug: { storeId: store.id, slug: 'accessories' } },
      update: {},
      create: {
        name: 'Accessories',
        slug: 'accessories',
        description: 'Bags, jewelry, watches and more',
        image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500',
        storeId: store.id,
      },
    }),
    prisma.category.upsert({
      where: { storeId_slug: { storeId: store.id, slug: 'home-garden' } },
      update: {},
      create: {
        name: 'Home & Garden',
        slug: 'home-garden',
        description: 'Home decor and garden essentials',
        image: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500',
        storeId: store.id,
      },
    }),
    prisma.category.upsert({
      where: { storeId_slug: { storeId: store.id, slug: 'sports' } },
      update: {},
      create: {
        name: 'Sports',
        slug: 'sports',
        description: 'Sports equipment and fitness gear',
        image: 'https://images.unsplash.com/photo-1461896836934- voices-mad?w=500',
        storeId: store.id,
      },
    }),
  ])

  console.log('✅ Created categories:', categories.length)

  const products = []

  const product1 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'wireless-headphones-pro' } },
    update: {},
    create: {
      name: 'Wireless Headphones Pro',
      slug: 'wireless-headphones-pro',
      description: 'Premium noise-cancelling headphones with 30-hour battery life and premium sound quality',
      price: 299.99,
      comparePrice: 399.99,
      images: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
      inventory: 50,
      sku: 'WHP-001',
      barcode: '123456789012',
      isActive: true,
      isFeatured: true,
      weight: 0.35,
      dimensions: '20x18x8',
      metadata: JSON.stringify({ brand: 'SoundMax', color: 'Black' }),
      storeId: store.id,
      categoryId: categories[0].id,
    },
  })
  products.push(product1)

  const product2 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'smart-watch-ultra' } },
    update: {},
    create: {
      name: 'Smart Watch Ultra',
      slug: 'smart-watch-ultra',
      description: 'Advanced smartwatch with health monitoring, GPS, ECG, and 7-day battery',
      price: 449.99,
      images: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      inventory: 25,
      sku: 'SWU-001',
      barcode: '123456789013',
      isActive: true,
      isFeatured: true,
      weight: 0.05,
      dimensions: '44x44x12',
      storeId: store.id,
      categoryId: categories[0].id,
    },
  })
  products.push(product2)

  const product3 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'laptop-stand-ergonomic' } },
    update: {},
    create: {
      name: 'Laptop Stand Ergonomic',
      slug: 'laptop-stand-ergonomic',
      description: 'Adjustable aluminum laptop stand for better posture',
      price: 49.99,
      comparePrice: 69.99,
      images: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500',
      inventory: 100,
      sku: 'LSE-001',
      isActive: true,
      isFeatured: false,
      weight: 0.8,
      dimensions: '28x24x5',
      storeId: store.id,
      categoryId: categories[0].id,
    },
  })
  products.push(product3)

  const product4 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'webcam-hd-4k' } },
    update: {},
    create: {
      name: 'Webcam HD 4K',
      slug: 'webcam-hd-4k',
      description: 'Professional 4K webcam with autofocus and built-in microphone',
      price: 129.99,
      images: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=500',
      inventory: 5,
      sku: 'W4K-001',
      barcode: '123456789014',
      isActive: true,
      isFeatured: true,
      weight: 0.2,
      dimensions: '10x5x5',
      storeId: store.id,
      categoryId: categories[0].id,
    },
  })
  products.push(product4)

  const product5 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'bluetooth-speaker-waterproof' } },
    update: {},
    create: {
      name: 'Bluetooth Speaker Waterproof',
      slug: 'bluetooth-speaker-waterproof',
      description: 'Portable waterproof speaker with 360° sound',
      price: 79.99,
      images: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500',
      inventory: 0,
      sku: 'BSW-001',
      barcode: '123456789015',
      isActive: true,
      isFeatured: false,
      weight: 0.5,
      dimensions: '15x8x8',
      storeId: store.id,
      categoryId: categories[0].id,
    },
  })
  products.push(product5)

  const product6 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'premium-cotton-tshirt' } },
    update: {},
    create: {
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-tshirt',
      description: '100% organic cotton t-shirt, soft and breathable',
      price: 29.99,
      images: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
      inventory: 200,
      sku: 'PCT-001',
      barcode: '223456789012',
      isActive: true,
      isFeatured: false,
      weight: 0.2,
      storeId: store.id,
      categoryId: categories[1].id,
    },
  })
  products.push(product6)

  const product7 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'denim-jacket-classic' } },
    update: {},
    create: {
      name: 'Denim Jacket Classic',
      slug: 'denim-jacket-classic',
      description: 'Classic fit denim jacket for men and women',
      price: 89.99,
      comparePrice: 129.99,
      images: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500',
      inventory: 45,
      sku: 'DJC-001',
      barcode: '223456789013',
      isActive: true,
      isFeatured: true,
      weight: 1.0,
      dimensions: '60x50x10',
      storeId: store.id,
      categoryId: categories[1].id,
    },
  })
  products.push(product7)

  const product8 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'running-shoes-pro' } },
    update: {},
    create: {
      name: 'Running Shoes Pro',
      slug: 'running-shoes-pro',
      description: 'Lightweight running shoes with advanced cushioning',
      price: 149.99,
      comparePrice: 179.99,
      images: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
      inventory: 30,
      sku: 'RSP-001',
      barcode: '223456789014',
      isActive: true,
      isFeatured: true,
      weight: 0.6,
      dimensions: '32x20x12',
      storeId: store.id,
      categoryId: categories[1].id,
    },
  })
  products.push(product8)

  const product9 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'winter-jacket-waterproof' } },
    update: {},
    create: {
      name: 'Winter Jacket Waterproof',
      slug: 'winter-jacket-waterproof',
      description: 'Warm winter jacket with waterproof exterior',
      price: 199.99,
      images: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500',
      inventory: 3,
      sku: 'WJW-001',
      barcode: '223456789015',
      isActive: true,
      isFeatured: false,
      weight: 1.5,
      dimensions: '70x60x15',
      storeId: store.id,
      categoryId: categories[1].id,
    },
  })
  products.push(product9)

  const product10 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'leather-belt-premium' } },
    update: {},
    create: {
      name: 'Leather Belt Premium',
      slug: 'leather-belt-premium',
      description: 'Genuine leather belt with automatic buckle',
      price: 39.99,
      images: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
      inventory: 80,
      sku: 'LBP-001',
      isActive: true,
      isFeatured: false,
      weight: 0.15,
      storeId: store.id,
      categoryId: categories[2].id,
    },
  })
  products.push(product10)

  const product11 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'minimalist-watch-silver' } },
    update: {},
    create: {
      name: 'Minimalist Watch Silver',
      slug: 'minimalist-watch-silver',
      description: 'Elegant minimalist watch with silver case and leather strap',
      price: 159.99,
      comparePrice: 199.99,
      images: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500',
      inventory: 20,
      sku: 'MWS-001',
      barcode: '323456789012',
      isActive: true,
      isFeatured: true,
      weight: 0.1,
      dimensions: '40x40x8',
      storeId: store.id,
      categoryId: categories[2].id,
    },
  })
  products.push(product11)

  const product12 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'sunglasses-polarized' } },
    update: {},
    create: {
      name: 'Sunglasses Polarized',
      slug: 'sunglasses-polarized',
      description: 'UV400 polarized sunglasses with classic design',
      price: 69.99,
      images: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500',
      inventory: 60,
      sku: 'SP-001',
      barcode: '323456789013',
      isActive: true,
      isFeatured: false,
      weight: 0.05,
      storeId: store.id,
      categoryId: categories[2].id,
    },
  })
  products.push(product12)

  const product13 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'leather-crossbody-bag' } },
    update: {},
    create: {
      name: 'Leather Crossbody Bag',
      slug: 'leather-crossbody-bag',
      description: 'Handcrafted genuine leather crossbody bag',
      price: 129.99,
      images: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500',
      inventory: 15,
      sku: 'LCB-001',
      barcode: '323456789014',
      isActive: true,
      isFeatured: true,
      weight: 0.8,
      dimensions: '25x20x10',
      storeId: store.id,
      categoryId: categories[2].id,
    },
  })
  products.push(product13)

  const product14 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'wall-clock-modern' } },
    update: {},
    create: {
      name: 'Wall Clock Modern',
      slug: 'wall-clock-modern',
      description: 'Modern design wall clock with silent movement',
      price: 44.99,
      images: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=500',
      inventory: 0,
      sku: 'WCM-001',
      isActive: true,
      isFeatured: false,
      weight: 1.2,
      dimensions: '40x40x5',
      storeId: store.id,
      categoryId: categories[3].id,
    },
  })
  products.push(product14)

  const product15 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'desk-lamp-led' } },
    update: {},
    create: {
      name: 'Desk Lamp LED',
      slug: 'desk-lamp-led',
      description: 'Adjustable LED desk lamp with multiple brightness levels',
      price: 34.99,
      comparePrice: 49.99,
      images: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500',
      inventory: 55,
      sku: 'DLL-001',
      barcode: '423456789012',
      isActive: true,
      isFeatured: false,
      weight: 1.0,
      dimensions: '15x15x45',
      storeId: store.id,
      categoryId: categories[3].id,
    },
  })
  products.push(product15)

  const product16 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'yoga-mat-premium' } },
    update: {},
    create: {
      name: 'Yoga Mat Premium',
      slug: 'yoga-mat-premium',
      description: 'Extra thick non-slip yoga mat with carrying strap',
      price: 54.99,
      images: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500',
      inventory: 40,
      sku: 'YMP-001',
      barcode: '523456789012',
      isActive: true,
      isFeatured: false,
      weight: 2.0,
      dimensions: '180x60x0.6',
      storeId: store.id,
      categoryId: categories[4].id,
    },
  })
  products.push(product16)

  const product17 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'fitness-tracker-band' } },
    update: {},
    create: {
      name: 'Fitness Tracker Band',
      slug: 'fitness-tracker-band',
      description: 'Waterproof fitness band with heart rate monitor',
      price: 49.99,
      images: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500',
      inventory: 70,
      sku: 'FTB-001',
      barcode: '523456789013',
      isActive: true,
      isFeatured: true,
      weight: 0.03,
      dimensions: '25x5x1',
      storeId: store.id,
      categoryId: categories[4].id,
    },
  })
  products.push(product17)

  const product18 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'basketball-game-quality' } },
    update: {},
    create: {
      name: 'Basketball Game Quality',
      slug: 'basketball-game-quality',
      description: 'Official size and weight indoor/outdoor basketball',
      price: 39.99,
      images: 'https://images.unsplash.com/photo-1519861531473-9200263931a2?w=500',
      inventory: 25,
      sku: 'BBG-001',
      isActive: false,
      isFeatured: false,
      weight: 0.6,
      dimensions: '30x30x30',
      storeId: store.id,
      categoryId: categories[4].id,
    },
  })
  products.push(product18)

  const product19 = await prisma.product.upsert({
    where: { storeId_slug: { storeId: store.id, slug: 'tennis-racket-pro' } },
    update: {},
    create: {
      name: 'Tennis Racket Pro',
      slug: 'tennis-racket-pro',
      description: 'Professional grade tennis racket with carbon fiber frame',
      price: 189.99,
      comparePrice: 229.99,
      images: 'https://images.unsplash.com/photo-1617083934551-ac1f1b6a50ea?w=500',
      inventory: 12,
      sku: 'TRP-001',
      barcode: '523456789014',
      isActive: true,
      isFeatured: false,
      weight: 0.3,
      dimensions: '70x30x2',
      storeId: store.id,
      categoryId: categories[4].id,
    },
  })
  products.push(product19)

  console.log('✅ Created products:', products.length)

  const existingVariants = await prisma.productVariant.count({ where: { productId: product1.id } })
  if (existingVariants === 0) {
    await prisma.productVariant.createMany({
      data: [
        {
          name: 'Black',
          sku: 'WHP-001-BLK',
          price: 299.99,
          inventory: 20,
          options: JSON.stringify({ color: 'Black' }),
          productId: product1.id,
        },
        {
          name: 'White',
          sku: 'WHP-001-WHT',
          price: 299.99,
          inventory: 15,
          options: JSON.stringify({ color: 'White' }),
          productId: product1.id,
        },
        {
          name: 'Navy Blue',
          sku: 'WHP-001-NVY',
          price: 319.99,
          inventory: 15,
          options: JSON.stringify({ color: 'Navy Blue' }),
          productId: product1.id,
        },
      ],
    })
  }

  const existingVariants2 = await prisma.productVariant.count({ where: { productId: product2.id } })
  if (existingVariants2 === 0) {
    await prisma.productVariant.createMany({
      data: [
        {
          name: 'Black - 40mm',
          sku: 'SWU-001-BLK40',
          price: 449.99,
          inventory: 10,
          options: JSON.stringify({ color: 'Black', size: '40mm' }),
          productId: product2.id,
        },
        {
          name: 'Silver - 44mm',
          sku: 'SWU-001-SLV44',
          price: 479.99,
          inventory: 8,
          options: JSON.stringify({ color: 'Silver', size: '44mm' }),
          productId: product2.id,
        },
        {
          name: 'Gold - 44mm',
          sku: 'SWU-001-GLD44',
          price: 529.99,
          inventory: 7,
          options: JSON.stringify({ color: 'Gold', size: '44mm' }),
          productId: product2.id,
        },
      ],
    })
  }

  const existingVariants3 = await prisma.productVariant.count({ where: { productId: product6.id } })
  if (existingVariants3 === 0) {
    await prisma.productVariant.createMany({
      data: [
        {
          name: 'S - Navy',
          sku: 'PCT-001-NVY-S',
          price: 29.99,
          inventory: 50,
          options: JSON.stringify({ color: 'Navy', size: 'S' }),
          productId: product6.id,
        },
        {
          name: 'M - Navy',
          sku: 'PCT-001-NVY-M',
          price: 29.99,
          inventory: 60,
          options: JSON.stringify({ color: 'Navy', size: 'M' }),
          productId: product6.id,
        },
        {
          name: 'L - Navy',
          sku: 'PCT-001-NVY-L',
          price: 29.99,
          inventory: 50,
          options: JSON.stringify({ color: 'Navy', size: 'L' }),
          productId: product6.id,
        },
        {
          name: 'S - White',
          sku: 'PCT-001-WHT-S',
          price: 29.99,
          inventory: 20,
          options: JSON.stringify({ color: 'White', size: 'S' }),
          productId: product6.id,
        },
        {
          name: 'M - White',
          sku: 'PCT-001-WHT-M',
          price: 29.99,
          inventory: 20,
          options: JSON.stringify({ color: 'White', size: 'M' }),
          productId: product6.id,
        },
      ],
    })
  }

  console.log('✅ Created product variants')

  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'john.doe@example.com' } },
      update: {},
      create: {
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1-555-0101',
        address: JSON.stringify({
          address1: '123 Main Street',
          address2: 'Apt 4B',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'jane.smith@example.com' } },
      update: {},
      create: {
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+1-555-0102',
        address: JSON.stringify({
          address1: '456 Oak Avenue',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'mike.wilson@example.com' } },
      update: {},
      create: {
        email: 'mike.wilson@example.com',
        firstName: 'Mike',
        lastName: 'Wilson',
        phone: '+1-555-0103',
        address: JSON.stringify({
          address1: '789 Pine Road',
          address2: 'Suite 100',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'sarah.johnson@example.com' } },
      update: {},
      create: {
        email: 'sarah.johnson@example.com',
        firstName: 'Sarah',
        lastName: 'Johnson',
        phone: '+1-555-0104',
        address: JSON.stringify({
          address1: '321 Elm Street',
          city: 'Houston',
          state: 'TX',
          zipCode: '77001',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'david.brown@example.com' } },
      update: {},
      create: {
        email: 'david.brown@example.com',
        firstName: 'David',
        lastName: 'Brown',
        phone: '+1-555-0105',
        address: JSON.stringify({
          address1: '555 Maple Drive',
          city: 'Phoenix',
          state: 'AZ',
          zipCode: '85001',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'emily.davis@example.com' } },
      update: {},
      create: {
        email: 'emily.davis@example.com',
        firstName: 'Emily',
        lastName: 'Davis',
        phone: '+1-555-0106',
        address: JSON.stringify({
          address1: '777 Cedar Lane',
          city: 'San Diego',
          state: 'CA',
          zipCode: '92101',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'alex.chen@example.com' } },
      update: {},
      create: {
        email: 'alex.chen@example.com',
        firstName: 'Alex',
        lastName: 'Chen',
        phone: '+1-555-0107',
        address: JSON.stringify({
          address1: '888 Birch Court',
          city: 'San Jose',
          state: 'CA',
          zipCode: '95101',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
    prisma.customer.upsert({
      where: { storeId_email: { storeId: store.id, email: 'lisa.anderson@example.com' } },
      update: {},
      create: {
        email: 'lisa.anderson@example.com',
        firstName: 'Lisa',
        lastName: 'Anderson',
        phone: '+1-555-0108',
        address: JSON.stringify({
          address1: '999 Walnut Way',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          country: 'USA',
        }),
        storeId: store.id,
      },
    }),
  ])

  console.log('✅ Created customers:', customers.length)

  const productVariants = await prisma.productVariant.findMany({
    where: { product: { storeId: store.id } },
  })

  const variantBlack = productVariants.find(v => v.name === 'Black' && v.productId === product1.id)
  const variantSilver44 = productVariants.find(v => v.name === 'Silver - 44mm' && v.productId === product2.id)
  const variantNavyM = productVariants.find(v => v.name === 'M - Navy' && v.productId === product6.id)

  const orderData = [
    {
      orderNumber: 'ORD-001',
      status: 'PENDING',
      paymentStatus: 'PENDING',
      subtotal: 299.99,
      tax: 29.99,
      shipping: 9.99,
      total: 339.97,
      customerIndex: 0,
      items: [{ productId: product1.id, variantId: variantBlack?.id, quantity: 1, price: 299.99 }],
    },
    {
      orderNumber: 'ORD-002',
      status: 'PROCESSING',
      paymentStatus: 'COMPLETED',
      subtotal: 479.99,
      tax: 48.00,
      shipping: 0,
      total: 527.99,
      customerIndex: 1,
      items: [{ productId: product2.id, variantId: variantSilver44?.id, quantity: 1, price: 479.99 }],
    },
    {
      orderNumber: 'ORD-003',
      status: 'PAID',
      paymentStatus: 'COMPLETED',
      subtotal: 89.97,
      tax: 9.00,
      shipping: 9.99,
      total: 108.96,
      customerIndex: 2,
      items: [
        { productId: product6.id, variantId: variantNavyM?.id, quantity: 2, price: 29.99 },
        { productId: product10.id, variantId: null, quantity: 1, price: 39.99 },
      ],
    },
    {
      orderNumber: 'ORD-004',
      status: 'SHIPPED',
      paymentStatus: 'COMPLETED',
      subtotal: 354.98,
      tax: 35.50,
      shipping: 0,
      total: 390.48,
      customerIndex: 3,
      items: [
        { productId: product7.id, variantId: null, quantity: 1, price: 89.99 },
        { productId: product8.id, variantId: null, quantity: 1, price: 149.99 },
        { productId: product12.id, variantId: null, quantity: 1, price: 69.99 },
        { productId: product10.id, variantId: null, quantity: 1, price: 39.99 },
      ],
    },
    {
      orderNumber: 'ORD-005',
      status: 'DELIVERED',
      paymentStatus: 'COMPLETED',
      subtotal: 629.97,
      tax: 63.00,
      shipping: 0,
      total: 692.97,
      customerIndex: 4,
      items: [
        { productId: product1.id, variantId: variantBlack?.id, quantity: 1, price: 299.99 },
        { productId: product2.id, variantId: variantSilver44?.id, quantity: 1, price: 479.99 },
      ],
    },
    {
      orderNumber: 'ORD-006',
      status: 'CANCELLED',
      paymentStatus: 'REFUNDED',
      subtotal: 159.99,
      tax: 16.00,
      shipping: 9.99,
      total: 185.98,
      customerIndex: 5,
      items: [{ productId: product11.id, variantId: null, quantity: 1, price: 159.99 }],
    },
    {
      orderNumber: 'ORD-007',
      status: 'REFUNDED',
      paymentStatus: 'REFUNDED',
      subtotal: 229.98,
      tax: 23.00,
      shipping: 0,
      total: 252.98,
      customerIndex: 6,
      items: [
        { productId: product8.id, variantId: null, quantity: 1, price: 149.99 },
        { productId: product16.id, variantId: null, quantity: 1, price: 54.99 },
      ],
    },
    {
      orderNumber: 'ORD-008',
      status: 'DELIVERED',
      paymentStatus: 'COMPLETED',
      subtotal: 54.99,
      tax: 5.50,
      shipping: 9.99,
      total: 70.48,
      customerIndex: 7,
      items: [{ productId: product16.id, variantId: null, quantity: 1, price: 54.99 }],
    },
    {
      orderNumber: 'ORD-009',
      status: 'PENDING',
      paymentStatus: 'FAILED',
      subtotal: 399.98,
      tax: 40.00,
      shipping: 0,
      total: 439.98,
      customerIndex: 0,
      items: [
        { productId: product7.id, variantId: null, quantity: 2, price: 89.99 },
        { productId: product19.id, variantId: null, quantity: 1, price: 189.99 },
      ],
    },
    {
      orderNumber: 'ORD-010',
      status: 'PROCESSING',
      paymentStatus: 'COMPLETED',
      subtotal: 129.99,
      tax: 13.00,
      shipping: 9.99,
      total: 152.98,
      customerIndex: 1,
      items: [{ productId: product13.id, variantId: null, quantity: 1, price: 129.99 }],
    },
    {
      orderNumber: 'ORD-011',
      status: 'SHIPPED',
      paymentStatus: 'COMPLETED',
      subtotal: 79.98,
      tax: 8.00,
      shipping: 9.99,
      total: 97.97,
      customerIndex: 2,
      items: [
        { productId: product6.id, variantId: variantNavyM?.id, quantity: 2, price: 29.99 },
        { productId: product10.id, variantId: null, quantity: 1, price: 39.99 },
      ],
    },
    {
      orderNumber: 'ORD-012',
      status: 'DELIVERED',
      paymentStatus: 'COMPLETED',
      subtotal: 104.98,
      tax: 10.50,
      shipping: 0,
      total: 115.48,
      customerIndex: 3,
      items: [
        { productId: product3.id, variantId: null, quantity: 1, price: 49.99 },
        { productId: product15.id, variantId: null, quantity: 1, price: 34.99 },
        { productId: product10.id, variantId: null, quantity: 1, price: 39.99 },
      ],
    },
  ]

  for (const order of orderData) {
    const customer = customers[order.customerIndex]
    const createdOrder = await prisma.order.create({
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        subtotal: order.subtotal,
        tax: order.tax,
        shipping: order.shipping,
        total: order.total,
        currency: 'USD',
        shippingAddress: customer.address || '{}',
        billingAddress: customer.address || '{}',
        notes: order.status === 'CANCELLED' ? 'Customer requested cancellation' : null,
        storeId: store.id,
        customerId: customer.id,
        items: {
          create: order.items.map(item => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    })

    if (order.paymentStatus !== 'PENDING') {
      await prisma.payment.create({
        data: {
          amount: order.total,
          currency: 'USD',
          status: order.paymentStatus,
          provider: 'stripe',
          providerId: `pi_${Math.random().toString(36).substring(7)}`,
          orderId: createdOrder.id,
        },
      })
    }
  }

  console.log('✅ Created orders:', orderData.length)

  console.log('\n========================================')
  console.log('✅ Comprehensive seeding completed!')
  console.log('========================================\n')
  console.log('Login credentials:')
  console.log('Email: test@storebuilder.com')
  console.log('Password: Test123!\n')
  console.log('Store: http://teststore.localhost:3000\n')
  console.log('Test data summary:')
  console.log('- 1 Store with GROWTH plan')
  console.log('- 5 Categories')
  console.log('- 19 Products (various states: active, inactive, featured, out of stock)')
  console.log('- Multiple Product Variants (colors, sizes)')
  console.log('- 8 Customers')
  console.log('- 12 Orders with all status types:')
  console.log('  - PENDING (2 orders)')
  console.log('  - PROCESSING (2 orders)')
  console.log('  - PAID (1 order)')
  console.log('  - SHIPPED (2 orders)')
  console.log('  - DELIVERED (3 orders)')
  console.log('  - CANCELLED (1 order)')
  console.log('  - REFUNDED (1 order)')
  console.log('\nPayment statuses:')
  console.log('  - PENDING')
  console.log('  - COMPLETED')
  console.log('  - FAILED')
  console.log('  - REFUNDED')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
