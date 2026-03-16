'use client'

import { LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'

export function AdminLogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/admin-auth/login' })}
      className="flex items-center gap-2 justify-center w-full px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
    >
      <LogOut className="h-4 w-4" />
      Logout
    </button>
  )
}
