'use client'

import { useState, useEffect, createContext, useContext, ReactNode } from 'react'
import axios from 'axios'

interface Category {
  id: string
  name: string
  slug: string
}

interface StoreSettings {
  currency?: string
  timezone?: string
  language?: string
  taxRate?: number
  shippingFee?: number
  freeShippingThreshold?: number
}

interface StoreInfo {
  id: string
  name: string
  slug: string
  subdomain: string
  customDomain?: string | null
  description?: string | null
  logo?: string | null
  banner?: string | null
  plan: string
  categories: Category[]
  productCount: number
  settings: StoreSettings
}

interface StoreContextType {
  store: StoreInfo | null
  isLoading: boolean
  error: string | null
}

const StoreContext = createContext<StoreContextType>({
  store: null,
  isLoading: true,
  error: null,
})

export function useStore() {
  return useContext(StoreContext)
}

export function StoreProvider({ 
  children, 
  storeSlug 
}: { 
  children: ReactNode
  storeSlug: string 
}) {
  const [store, setStore] = useState<StoreInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStore = async () => {
      try {
        setIsLoading(true)
        const response = await axios.get(`/api/store/${storeSlug}`)
        if (response.data.success) {
          setStore(response.data.data)
        } else {
          setError('Store not found')
        }
      } catch (err: any) {
        console.error('Error fetching store:', err)
        setError(err.response?.data?.error || 'Failed to load store')
      } finally {
        setIsLoading(false)
      }
    }

    if (storeSlug) {
      fetchStore()
    }
  }, [storeSlug])

  return (
    <StoreContext.Provider value={{ store, isLoading, error }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStoreInfo() {
  const { store, isLoading, error } = useStore()
  
  const getCurrency = () => store?.settings?.currency || 'INR'
  const getTaxRate = () => store?.settings?.taxRate ?? 18
  const getShippingFee = () => store?.settings?.shippingFee || 0
  const getFreeShippingThreshold = () => store?.settings?.freeShippingThreshold || 0
  
  return {
    store,
    isLoading,
    error,
    getCurrency,
    getTaxRate,
    getShippingFee,
    getFreeShippingThreshold,
  }
}
