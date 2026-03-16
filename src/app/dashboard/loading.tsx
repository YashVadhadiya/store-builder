import { Spinner } from '@/components/ui'

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <Spinner size="lg" />
      <p className="mt-4 text-gray-500">Loading...</p>
    </div>
  )
}
