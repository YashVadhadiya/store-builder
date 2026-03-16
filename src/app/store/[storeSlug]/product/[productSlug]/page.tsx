import { notFound } from 'next/navigation'
import Link from 'next/link'
import prisma from '@/lib/db'
import { Button, ProductImage } from '@/components/ui'
import { StorefrontHeader } from '@/components/store'
import { formatPrice } from '@/lib/utils'
import { ProductVariantSelector } from './product-variant-selector'

interface ProductPageProps {
  params: Promise<{ storeSlug: string; productSlug: string }>
}

async function getStore(slug: string) {
  return prisma.store.findUnique({
    where: { slug },
    include: {
      categories: {
        select: { id: true, name: true, slug: true },
      },
    },
  })
}

async function getProduct(storeId: string, productSlug: string) {
  const product = await prisma.product.findFirst({
    where: {
      storeId,
      slug: productSlug,
      isActive: true,
    },
    include: {
      category: true,
      variants: true,
    },
  })
  
  if (!product) return null
  
  const parseImages = (imagesStr: string | null): string[] => {
    if (!imagesStr) return []
    if (imagesStr.includes('||IMAGES_SEPARATOR||')) {
      return imagesStr.split('||IMAGES_SEPARATOR||').filter(Boolean)
    }
    if (imagesStr.startsWith('data:')) {
      return [imagesStr]
    }
    return imagesStr.split(',').filter(Boolean)
  }
  
  return {
    ...product,
    images: parseImages(product.images),
  }
}

async function getRelatedProducts(storeId: string, productId: string, categoryId?: string) {
  const products = await prisma.product.findMany({
    where: {
      storeId,
      isActive: true,
      id: { not: productId },
      ...(categoryId && { categoryId }),
    },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })
  
  const parseImages = (imagesStr: string | null): string[] => {
    if (!imagesStr) return []
    if (imagesStr.includes('||IMAGES_SEPARATOR||')) {
      return imagesStr.split('||IMAGES_SEPARATOR||').filter(Boolean)
    }
    if (imagesStr.startsWith('data:')) {
      return [imagesStr]
    }
    return imagesStr.split(',').filter(Boolean)
  }
  
  return products.map(p => ({
    ...p,
    images: parseImages(p.images),
  }))
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { storeSlug, productSlug } = await params

  const store = await getStore(storeSlug)
  if (!store) notFound()

  const product = await getProduct(store.id, productSlug)
  if (!product) notFound()

  const relatedProducts = await getRelatedProducts(store.id, product.id, product.categoryId ?? undefined)

  return (
    <div className="min-h-screen bg-white">
      <StorefrontHeader
        storeName={store.name}
        storeSlug={store.slug}
        categories={store.categories}
      />

      <main className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-6 sm:mb-8 lg:mb-0 relative">
            <ProductImage
              src={product.images[0] || null}
              alt={product.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="lg:pr-8">
            <nav className="mb-3 sm:mb-4 text-xs sm:text-sm text-gray-500 overflow-x-auto whitespace-nowrap">
              <Link href={`/store/${storeSlug}`} className="hover:text-gray-900">
                Home
              </Link>
              {' / '}
              {product.category && (
                <>
                  <span>{product.category.name}</span>
                  {' / '}
                </>
              )}
              <span className="text-gray-900">{product.name}</span>
            </nav>

            <h1 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">{product.name}</h1>

            {product.description && (
              <div className="mb-4 sm:mb-6">
                <h2 className="text-xs sm:text-sm font-medium text-gray-900 mb-1 sm:mb-2">Description</h2>
                <p className="text-sm sm:text-base text-gray-600 whitespace-pre-line">{product.description}</p>
              </div>
            )}

            <ProductVariantSelector
              product={{
                id: product.id,
                name: product.name,
                price: Number(product.price),
                comparePrice: product.comparePrice ? Number(product.comparePrice) : null,
                image: product.images[0] || '',
                inventory: product.inventory,
                hasVariants: product.variants.length > 0,
                variants: product.variants.map(v => ({
                  id: v.id,
                  name: v.name,
                  price: v.price ? Number(v.price) : null,
                  inventory: v.inventory,
                })),
              }}
              storeSlug={storeSlug}
              disabled={product.inventory === 0}
            />
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-10 sm:mt-16">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-8">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/store/${storeSlug}/product/${rp.slug}`}
                  className="group"
                >
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2 sm:mb-3 relative">
                    <ProductImage
                      src={rp.images[0] || null}
                      alt={rp.name}
                      fill
                      className="group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-medium text-gray-900 group-hover:text-gray-600 transition-colors line-clamp-2 text-xs sm:text-sm">
                    {rp.name}
                  </h3>
                  <p className="font-semibold mt-0.5 sm:mt-1 text-sm sm:text-base">{formatPrice(Number(rp.price))}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
