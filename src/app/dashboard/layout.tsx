import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { DashboardLayout } from './dashboard-layout'
import prisma from '@/lib/db'

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/auth/login')
  }

  let storeData = { slug: '', name: 'My Store' }
  
  if (session.user.storeId) {
    const store = await prisma.store.findUnique({
      where: { id: session.user.storeId },
      select: { slug: true, name: true },
    })
    if (store) {
      storeData = store
    }
  }

  return (
    <DashboardLayout
      storeId={session.user.storeId || ''}
      storeSlug={storeData.slug}
      storeName={storeData.name}
      user={{
        name: session.user.name || 'User',
        email: session.user.email,
      }}
    >
      {children}
    </DashboardLayout>
  )
}
