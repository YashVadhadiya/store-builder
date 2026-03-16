import { Package } from 'lucide-react'

export default function ProductLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-10 w-10 bg-gray-200 rounded animate-pulse" />
        </div>
      </div>
      <main className="container mx-auto px-4 py-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8">
          <div className="aspect-square bg-gray-200 rounded-lg animate-pulse mb-8 lg:mb-0" />
          <div className="lg:pr-8">
            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse mb-4" />
            <div className="h-10 w-64 bg-gray-200 rounded animate-pulse mb-4" />
            <div className="flex items-center gap-4 mb-6">
              <div className="h-8 w-24 bg-gray-200 rounded animate-pulse" />
              <div className="h-6 w-20 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="space-y-2 mb-6">
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-6" />
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-32 bg-gray-200 rounded animate-pulse" />
                <div className="h-12 flex-1 bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="h-12 w-full bg-gray-200 rounded animate-pulse" />
            </div>
          </div>
        </div>
        <div className="mt-16">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <div className="aspect-square bg-gray-200 rounded-lg animate-pulse mb-3" />
                <div className="h-5 w-32 bg-gray-200 rounded animate-pulse mb-2" />
                <div className="h-5 w-20 bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
