import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { StorefrontHeader, ProductCard } from '@/components/store'

interface CategoryPageProps {
  params: Promise<{ storeSlug: string; categorySlug: string }>
  searchParams: Promise<{ search?: string }>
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

async function getCategory(storeId: string, categorySlug: string) {
  return prisma.category.findFirst({
    where: {
      storeId,
      slug: categorySlug,
    },
  })
}

async function getProducts(storeId: string, categoryId: string, search?: string) {
  const products = await prisma.product.findMany({
    where: {
      storeId,
      categoryId,
      isActive: true,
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

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { storeSlug, categorySlug } = await params
  const { search } = await searchParams

  const store = await getStoreBySlug(storeSlug)

  if (!store) {
    notFound()
  }

  const category = await getCategory(store.id, categorySlug)

  if (!category) {
    notFound()
  }

  const products = await getProducts(store.id, category.id, search)

  return (
    <div className="min-h-screen bg-white">
      <StorefrontHeader
        storeName={store.name}
        storeSlug={store.slug}
        categories={store.categories}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
          {category.description && (
            <p className="text-gray-600">{category.description}</p>
          )}
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No products found in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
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

      <footer className="border-t border-gray-200 py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
          <p className="mt-1">Powered by StoreBuilder</p>
        </div>
      </footer>
    </div>
  )
}
