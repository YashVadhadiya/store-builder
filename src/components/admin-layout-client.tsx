'use client'

import { useState } from 'react'
import { AdminSidebar } from '@/components/admin-sidebar'
import { AdminHeader } from '@/components/admin-header'

interface AdminLayoutClientProps {
  children: React.ReactNode
  user: {
    name?: string | null
    email?: string | null
  }
}

export function AdminLayoutClient({ children, user }: AdminLayoutClientProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar 
        user={user} 
        isMobileOpen={isMobileMenuOpen} 
        setIsMobileOpen={setIsMobileMenuOpen} 
      />
      <div className="lg:pl-64">
        <AdminHeader 
          user={user} 
          onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
        />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
