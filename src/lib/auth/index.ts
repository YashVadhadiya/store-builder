import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import prisma from '@/lib/db'

type Role = 'OWNER' | 'ADMIN' | 'STAFF' | 'SUPER_ADMIN'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const ADMIN_NAME = process.env.ADMIN_NAME || 'Super Admin'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: Role
      storeId: string | null
    }
  }
}

async function checkEnvAdmin(email: string, password: string): Promise<{ id: string; email: string; name: string; role: Role; storeId: null } | null> {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return null
  }

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return null
  }

  const isPasswordValid = await bcrypt.compare(password, ADMIN_PASSWORD)
  if (!isPasswordValid) {
    return null
  }

  return {
    id: 'env-admin-id',
    email: ADMIN_EMAIL,
    name: ADMIN_NAME,
    role: 'SUPER_ADMIN' as Role,
    storeId: null,
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: 'jwt' },
  trustHost: true,
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials): Promise<any> {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const envAdmin = await checkEnvAdmin(
          credentials.email as string,
          credentials.password as string
        )
        
        if (envAdmin) {
          return envAdmin
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })

        if (!user || !user.password) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role as Role,
          storeId: user.storeId,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id ?? ''
        token.email = user.email
        token.role = (user as any).role
        token.storeId = (user as any).storeId ?? null
      }
      
      if (trigger === 'update') {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { storeId: true, role: true },
        })
        token.storeId = dbUser?.storeId ?? null
        token.role = dbUser?.role as Role
      }
      
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.email = token.email as string
        session.user.role = token.role as Role
        session.user.storeId = token.storeId as string | null
      }
      return session
    },
  },
  events: {
    async signIn({ user }) {
      if (user.id) {
        await prisma.user.update({
          where: { id: user.id },
          data: { emailVerified: new Date() },
        }).catch(() => {})
      }
    },
  },
})

export const requireAuth = async () => {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return session
}

export const requireStoreAccess = async (storeId: string) => {
  const session = await requireAuth()
  if (session.user.storeId !== storeId && session.user.role !== 'OWNER') {
    throw new Error('Forbidden')
  }
  return session
}

export const requireSuperAdmin = async () => {
  const session = await requireAuth()
  if (session.user.role !== 'SUPER_ADMIN') {
    throw new Error('Forbidden - Super Admin access required')
  }
  return session
}
