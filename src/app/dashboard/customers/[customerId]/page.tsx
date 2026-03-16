'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import axios from 'axios'
import { Button, Card, CardContent, CardHeader, CardTitle, Alert, Badge, Input, Label } from '@/components/ui'
import { ArrowLeft, Users, Trash2 } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import Swal from 'sweetalert2'

interface Customer {
  id: string
  email: string
  firstName: string
  lastName: string
  phone: string | null
  address: string | null
  createdAt: string
  orders: {
    id: string
    orderNumber: string
    status: string
    total: number
    createdAt: string
  }[]
  totalSpent: number
}

const statusColors: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
  PENDING: 'warning',
  PROCESSING: 'secondary',
  PAID: 'success',
  SHIPPED: 'success',
  DELIVERED: 'success',
  CANCELLED: 'destructive',
  REFUNDED: 'destructive',
}

export default function CustomerDetailPage() {
  const router = useRouter()
  const params = useParams()
  const customerId = params.customerId as string
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  })

  useEffect(() => {
    fetchCustomer()
  }, [customerId])

  const fetchCustomer = async () => {
    try {
      const response = await axios.get(`/api/customers/${customerId}`)
      const data = response.data.data
      setCustomer(data)
      setFormData({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone || '',
      })
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch customer')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSaving(true)

    try {
      await axios.put(`/api/customers/${customerId}`, formData)
      Swal.fire({
        title: 'Success!',
        text: 'Customer updated successfully!',
        icon: 'success',
        confirmButtonColor: '#8b5cf6',
      })
      fetchCustomer()
    } catch (err: any) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to update customer',
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: 'Delete Customer?',
      text: 'Are you sure you want to delete this customer? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return
    
    setIsDeleting(true)
    try {
      await axios.delete(`/api/customers/${customerId}`)
      Swal.fire({
        title: 'Deleted!',
        text: 'Customer has been deleted successfully.',
        icon: 'success',
        confirmButtonColor: '#8b5cf6',
      })
      router.push('/dashboard/customers')
    } catch (err: any) {
      Swal.fire({
        title: 'Error!',
        text: err.response?.data?.error || 'Failed to delete customer',
        icon: 'error',
        confirmButtonColor: '#8b5cf6',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Users className="h-8 w-8 animate-pulse text-gray-400" />
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Customer not found</h2>
        <Link href="/dashboard/customers">
          <Button variant="outline" className="mt-4">Back to Customers</Button>
        </Link>
      </div>
    )
  }

  const address = customer.address ? JSON.parse(customer.address) : null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/customers">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">
              {customer.firstName} {customer.lastName}
            </h1>
            <p className="text-gray-500">{customer.email}</p>
          </div>
        </div>
        <Button variant="destructive" onClick={handleDelete} isLoading={isDeleting}>
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </Button>
      </div>

      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
            </CardHeader>
            <CardContent>
              {customer.orders.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {customer.orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 border rounded-md">
                      <div>
                        <Link href={`/dashboard/orders/${order.id}`} className="font-medium hover:underline">
                          {order.orderNumber}
                        </Link>
                        <p className="text-sm text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatPrice(order.total)}</p>
                        <Badge variant={statusColors[order.status]}>{order.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Edit Customer</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <Button type="submit" className="w-full" isLoading={isSaving}>
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Total Orders</span>
                <span className="font-medium">{customer.orders.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Spent</span>
                <span className="font-medium">{formatPrice(customer.totalSpent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Customer Since</span>
                <span className="font-medium">
                  {new Date(customer.createdAt).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {address && (
            <Card>
              <CardHeader>
                <CardTitle>Address</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-1">
                  <p>{address.address1}</p>
                  {address.address2 && <p>{address.address2}</p>}
                  <p>{address.city}, {address.state} {address.zipCode}</p>
                  <p>{address.country}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
