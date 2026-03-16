'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui'
import { Home, Package, ShoppingCart, Users, Settings, Menu, X, ExternalLink, Sparkles, FolderOpen } from 'lucide-react'
import { useState } from 'react'

interface SidebarProps {
  storeId: string
  storeSlug: string
  storeName: string
  isMobileOpen?: boolean
  setIsMobileOpen?: (open: boolean) => void
}

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'Products', href: '/dashboard/products', icon: Package },
  { name: 'Categories', href: '/dashboard/categories', icon: FolderOpen },
  { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCart },
  { name: 'Customers', href: '/dashboard/customers', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar({ storeId, storeSlug, storeName, isMobileOpen: externalIsMobileOpen, setIsMobileOpen: externalSetIsMobileOpen }: SidebarProps) {
  const pathname = usePathname()
  const [internalIsMobileOpen, setInternalIsMobileOpen] = useState(false)
  
  const isMobileOpen = externalIsMobileOpen !== undefined ? externalIsMobileOpen : internalIsMobileOpen
  const setIsMobileOpen = externalSetIsMobileOpen || setInternalIsMobileOpen

  return (
    <>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-56 sm:w-64 bg-white border-r border-gray-100 transform transition-transform duration-200 ease-in-out lg:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="px-4 sm:px-5 py-4 sm:py-5 border-b border-gray-100">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-gray-900 truncate">{storeName || 'My Store'}</h1>
                <p className="text-xs text-gray-500">Store Dashboard</p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 px-2 sm:px-3 py-3 sm:py-4 space-y-0.5 sm:space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'))
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="p-3 sm:p-4 border-t border-gray-100">
            {storeSlug ? (
              <Link href={`/store/${storeSlug}`} target="_blank">
                <Button variant="outline" className="w-full gap-2 text-xs sm:text-sm h-9 sm:h-10">
                  <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
                  View Store
                </Button>
              </Link>
            ) : (
              <Link href="/create-store">
                <Button variant="outline" className="w-full gap-2 text-xs sm:text-sm h-9 sm:h-10">
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
                  Create Store
                </Button>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
    </>
  )
}
