import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { StorefrontHeader, ProductCard } from '@/components/store'

interface StorePageProps {
  params: Promise<{ storeSlug: string }>
  searchParams: Promise<{ category?: string; search?: string }>
}

async function getStoreBySlug(slug: string) {
  return prisma.store.findUnique({
    where: { slug },
    include: {
      categories: {
        select: { id: true, name: true, slug: true },
      },
    },
  })
}

async function getProducts(storeId: string, categoryId?: string, search?: string) {
  const products = await prisma.product.findMany({
    where: {
      storeId,
      isActive: true,
      ...(categoryId && { categoryId }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    },
    include: {
      category: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  
  return products.map(p => ({
    ...p,
    images: p.images ? (p.images.includes('||IMAGES_SEPARATOR||') 
      ? p.images.split('||IMAGES_SEPARATOR||').filter(Boolean)
      : p.images.startsWith('data:')
        ? [p.images]
        : p.images.split(',').filter(Boolean)) : [],
  }))
}

export default async function StorePage({ params, searchParams }: StorePageProps) {
  const { storeSlug } = await params
  const { category, search } = await searchParams

  const store = await getStoreBySlug(storeSlug)

  if (!store) {
    notFound()
  }

  const products = await getProducts(store.id, category, search)

  return (
    <div className="min-h-screen bg-white">
      <StorefrontHeader
        storeName={store.name}
        storeSlug={store.slug}
        categories={store.categories}
      />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">{store.name}</h1>
          {store.description && (
            <p className="text-sm sm:text-base text-gray-600">{store.description}</p>
          )}
        </div>

        {products.length === 0 ? (
          <div className="text-center py-10 sm:py-12">
            <p className="text-sm sm:text-base text-gray-500">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                comparePrice={product.comparePrice ? Number(product.comparePrice) : null}
                images={product.images}
                storeSlug={store.slug}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 py-6 sm:py-8 mt-8 sm:mt-12">
        <div className="container mx-auto px-3 sm:px-4 text-center text-xs sm:text-sm text-gray-500">
          <p>© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
          <p className="mt-1">Powered by StoreBuilder</p>
        </div>
      </footer>
    </div>
  )
}
