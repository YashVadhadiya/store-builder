'use client'

import { useState } from 'react'
import { Sidebar, Header } from '@/components/layout'

interface DashboardLayoutProps {
  children: React.ReactNode
  storeId: string
  storeSlug: string
  storeName: string
  user: {
    name: string
    email: string
  }
}

export function DashboardLayout({ children, storeId, storeSlug, storeName, user }: DashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar 
        storeId={storeId} 
        storeSlug={storeSlug} 
        storeName={storeName} 
        isMobileOpen={isMobileMenuOpen} 
        setIsMobileOpen={setIsMobileMenuOpen} 
      />
      <div className="lg:pl-64">
        <Header onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
