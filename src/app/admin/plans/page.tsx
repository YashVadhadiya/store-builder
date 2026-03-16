'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, X, Loader2, Check, Star, Sparkles } from 'lucide-react'
import Swal from 'sweetalert2'

interface PlanFeature {
  key: string
  label: string
  value: string | number | boolean
  type: 'boolean' | 'number' | 'text'
}

interface Plan {
  id: string
  name: string
  price: number
  priceDisplay: string | null
  period: string
  description: string | null
  features: PlanFeature[]
  isPopular: boolean
  isActive: boolean
  sortOrder: number
}

const defaultFeatures: PlanFeature[] = [
  { key: 'products', label: 'Products', value: 100, type: 'number' },
  { key: 'storage', label: 'Storage (GB)', value: 1, type: 'number' },
  { key: 'bandwidth', label: 'Bandwidth (GB)', value: 10, type: 'number' },
  { key: 'customDomain', label: 'Custom Domain', value: false, type: 'boolean' },
  { key: 'analytics', label: 'Analytics', value: false, type: 'boolean' },
  { key: 'transactionFee', label: 'Transaction Fee (%)', value: 1, type: 'number' },
]

function formatFeatureValue(key: string, value: string | number | boolean): string {
  if (key === 'products' && typeof value === 'number' && value === -1) return 'Unlimited products'
  if (key === 'transactionFee') return `${value}% transaction fee`
  if (typeof value === 'number') return `${value}`
  return String(value)
}

function formatFeatureLabel(key: string): string {
  const labels: Record<string, string> = {
    products: 'Products',
    storage: 'Storage (GB)',
    bandwidth: 'Bandwidth (GB)',
    customDomain: 'Custom Domain',
    analytics: 'Analytics',
    transactionFee: 'Transaction Fee (%)',
    apiAccess: 'API Access',
    prioritySupport: 'Priority Support',
  }
  return labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
}

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    price: 0,
    priceDisplay: '',
    period: '/month',
    description: '',
    isPopular: false,
    isActive: true,
    sortOrder: 0,
    features: [...defaultFeatures] as PlanFeature[],
  })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/admin/plans')
      const data = await response.json()
      if (data.success) {
        const formattedPlans = data.data.map((plan: any) => ({
          ...plan,
          features: Object.entries(plan.features || {}).map(([key, value]) => ({
            key,
            label: formatFeatureLabel(key),
            value,
            type: typeof value === 'boolean' ? 'boolean' : typeof value === 'number' ? 'number' : 'text',
          })),
        }))
        setPlans(formattedPlans)
      }
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setIsCreating(true)
    setEditingPlan(null)
    setFormData({
      name: '',
      price: 0,
      priceDisplay: '',
      period: '/month',
      description: '',
      isPopular: false,
      isActive: true,
      sortOrder: plans.length + 1,
      features: [...defaultFeatures],
    })
  }

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan)
    setIsCreating(false)
    setFormData({
      name: plan.name,
      price: plan.price,
      priceDisplay: plan.priceDisplay || '',
      period: plan.period,
      description: plan.description || '',
      isPopular: plan.isPopular,
      isActive: plan.isActive,
      sortOrder: plan.sortOrder,
      features: [...plan.features],
    })
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Delete Plan?',
      text: 'Are you sure you want to delete this plan? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
    })

    if (!result.isConfirmed) return

    try {
      const response = await fetch(`/api/admin/plans?id=${id}`, { method: 'DELETE' })
      const data = await response.json()
      if (data.success) {
        Swal.fire({
          title: 'Deleted!',
          text: 'Plan has been deleted successfully.',
          icon: 'success',
          confirmButtonColor: '#f43f5e',
        })
        fetchPlans()
      } else {
        Swal.fire({
          title: 'Error!',
          text: data.error || 'Failed to delete plan',
          icon: 'error',
          confirmButtonColor: '#f43f5e',
        })
      }
    } catch (error) {
      console.error('Error deleting plan:', error)
      Swal.fire({
        title: 'Error!',
        text: 'Failed to delete plan. Please try again.',
        icon: 'error',
        confirmButtonColor: '#f43f5e',
      })
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const featuresObj: Record<string, any> = {}
      formData.features.forEach(f => {
        featuresObj[f.key] = f.value
      })

      const payload = {
        ...(editingPlan ? { id: editingPlan.id } : {}),
        name: formData.name,
        price: formData.price,
        priceDisplay: formData.priceDisplay || `₹${formData.price.toLocaleString('en-IN')}`,
        period: formData.period,
        description: formData.description,
        features: featuresObj,
        isPopular: formData.isPopular,
        isActive: formData.isActive,
        sortOrder: formData.sortOrder,
      }

      const url = '/api/admin/plans'
      const method = editingPlan ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (data.success) {
        Swal.fire({
          title: 'Success!',
          text: editingPlan ? 'Plan updated successfully!' : 'Plan created successfully!',
          icon: 'success',
          confirmButtonColor: '#f43f5e',
        })
        setEditingPlan(null)
        setIsCreating(false)
        fetchPlans()
      } else {
        Swal.fire({
          title: 'Error!',
          text: data.error || 'Failed to save plan',
          icon: 'error',
          confirmButtonColor: '#f43f5e',
        })
      }
    } catch (error) {
      console.error('Error saving plan:', error)
      Swal.fire({
        title: 'Error!',
        text: 'Failed to save plan. Please try again.',
        icon: 'error',
        confirmButtonColor: '#f43f5e',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleFeatureChange = (key: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map(f => 
        f.key === key ? { ...f, value } : f
      ),
    }))
  }

  const addFeature = () => {
    const newKey = `feature_${Date.now()}`
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, { key: newKey, label: 'New Feature', value: true, type: 'boolean' }],
    }))
  }

  const removeFeature = (key: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter(f => f.key !== key),
    }))
  }

  const updateFeatureLabel = (key: string, label: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map(f => 
        f.key === key ? { ...f, label } : f
      ),
    }))
  }

  const updateFeatureType = (key: string, type: 'boolean' | 'number' | 'text') => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map(f => 
        f.key === key ? { ...f, type, value: type === 'boolean' ? false : type === 'number' ? 0 : '' } : f
      ),
    }))
  }

  const cancelEdit = () => {
    setEditingPlan(null)
    setIsCreating(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-rose-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Plans</h1>
          <p className="text-sm text-gray-500 mt-1">Manage subscription plans for your platform</p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl hover:opacity-90 text-sm font-medium shadow-lg shadow-rose-500/25"
        >
          <Plus className="h-4 w-4" />
          Add Plan
        </button>
      </div>

      {(isCreating || editingPlan) && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">
            {editingPlan ? 'Edit Plan' : 'Create New Plan'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Plan Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                placeholder="e.g., Starter, Growth, Scale"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹) *</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                placeholder="1499"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Display</label>
              <input
                type="text"
                value={formData.priceDisplay}
                onChange={(e) => setFormData({ ...formData, priceDisplay: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                placeholder="₹1,499"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
              <input
                type="text"
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                placeholder="/month"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
                rows={2}
                placeholder="Brief description of this plan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>
              <input
                type="number"
                value={formData.sortOrder}
                onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent text-sm bg-gray-50"
              />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPopular}
                  onChange={(e) => setFormData({ ...formData, isPopular: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                />
                <span className="text-sm text-gray-700">Popular Plan</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                />
                <span className="text-sm text-gray-700">Active</span>
              </label>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">Features</label>
              <button
                type="button"
                onClick={addFeature}
                className="text-sm text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add Feature
              </button>
            </div>
            <div className="space-y-3">
              {formData.features.map((feature) => (
                <div key={feature.key} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 bg-gray-50 rounded-xl">
                  <input
                    type="text"
                    value={feature.label}
                    onChange={(e) => updateFeatureLabel(feature.key, e.target.value)}
                    className="flex-1 w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                    placeholder="Feature label"
                  />
                  <select
                    value={feature.type}
                    onChange={(e) => updateFeatureType(feature.key, e.target.value as 'boolean' | 'number' | 'text')}
                    className="w-full sm:w-auto px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="boolean">Yes/No</option>
                    <option value="number">Number</option>
                    <option value="text">Text</option>
                  </select>
                  {feature.type === 'boolean' ? (
                    <input
                      type="checkbox"
                      checked={feature.value as boolean}
                      onChange={(e) => handleFeatureChange(feature.key, e.target.checked)}
                      className="h-5 w-5 rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                    />
                  ) : feature.type === 'number' ? (
                    <input
                      type="number"
                      value={feature.value as number}
                      onChange={(e) => handleFeatureChange(feature.key, parseInt(e.target.value) || 0)}
                      className="w-full sm:w-28 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                    />
                  ) : (
                    <input
                      type="text"
                      value={feature.value as string}
                      onChange={(e) => handleFeatureChange(feature.key, e.target.value)}
                      className="w-full sm:w-36 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removeFeature(feature.key)}
                    className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !formData.name || formData.price <= 0}
              className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl hover:opacity-90 disabled:opacity-50 text-sm font-medium shadow-lg shadow-rose-500/25"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? 'Saving...' : 'Save Plan'}
            </button>
            <button
              onClick={cancelEdit}
              className="flex items-center justify-center gap-2 px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-medium"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`bg-white rounded-2xl shadow-sm border p-6 relative overflow-hidden ${
              plan.isPopular ? 'border-rose-200 ring-2 ring-rose-100' : 'border-gray-100'
            }`}
          >
            {plan.isPopular && (
              <div className="absolute top-0 right-0 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-medium px-3 py-1 rounded-bl-xl flex items-center gap-1">
                <Star className="h-3 w-3 fill-current" />
                Popular
              </div>
            )}
            <div className="flex items-start justify-between mb-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{plan.description}</p>
              </div>
              <div className="flex gap-1 ml-2">
                <button
                  onClick={() => handleEdit(plan)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  <Pencil className="h-4 w-4 text-gray-500" />
                </button>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="p-2 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </button>
              </div>
            </div>
            <div className="flex items-baseline mb-4">
              <span className="text-3xl font-bold text-gray-900">₹{plan.price.toLocaleString('en-IN')}</span>
              <span className="text-gray-500 ml-1 text-sm">{plan.period}</span>
            </div>
            {!plan.isActive && (
              <span className="mb-3 inline-flex px-2.5 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                Inactive
              </span>
            )}
            <ul className="space-y-2">
              {plan.features.filter(f => f.type !== 'boolean' || f.value).map((feature) => (
                <li key={feature.key} className="flex items-start gap-2 text-sm text-gray-600">
                  <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span>{formatFeatureValue(feature.key, feature.value)} {feature.label}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
