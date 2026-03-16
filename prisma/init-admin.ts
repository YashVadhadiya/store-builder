const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  const existingUser = await prisma.user.findFirst()
  
  if (existingUser) {
    console.log('Database already has users, skipping seed')
    await prisma.$disconnect()
    return
  }

  console.log('Creating initial user...')

  const hashedPassword = await bcrypt.hash('Test123!', 12)

  await prisma.user.upsert({
    where: { email: 'admin@storebuilder.com' },
    update: {},
    create: {
      email: 'admin@storebuilder.com',
      name: 'Admin',
      password: hashedPassword,
      role: 'OWNER',
      emailVerified: new Date(),
    },
  })

  console.log('Created admin user: admin@storebuilder.com / Test123!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
