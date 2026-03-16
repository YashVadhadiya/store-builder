'use client'

import { useState, useEffect, useCallback } from 'react'
import { 
  Database, Table, Search, Plus, Edit, Trash2, 
  ChevronLeft, ChevronRight, Play, RefreshCw,
  Save, ArrowUpDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

interface TableInfo {
  name: string
  count: number
}

interface Field {
  name: string
  type: string
  isRequired: boolean
  isUnique: boolean
  isId: boolean
}

export default function DatabasePage() {
  const [tables, setTables] = useState<TableInfo[]>([])
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [items, setItems] = useState<any[]>([])
  const [fields, setFields] = useState<Field[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingTables, setLoadingTables] = useState(true)
  
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [limit] = useState(50)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('id')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const [showQueryModal, setShowQueryModal] = useState(false)
  const [query, setQuery] = useState('')
  const [queryResult, setQueryResult] = useState<any>(null)
  const [queryError, setQueryError] = useState('')
  const [runningQuery, setRunningQuery] = useState(false)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const [saving, setSaving] = useState(false)

  const fetchTables = useCallback(async () => {
    setLoadingTables(true)
    try {
      const res = await fetch('/api/admin/database')
      const data = await res.json()
      if (data.success) {
        setTables(data.data.tables)
      }
    } catch (error) {
      console.error('Error fetching tables:', error)
    } finally {
      setLoadingTables(false)
    }
  }, [])

  const fetchData = useCallback(async () => {
    if (!selectedTable) return
    setLoading(true)
    try {
      const params = new URLSearchParams({
        table: selectedTable,
        page: page.toString(),
        limit: limit.toString(),
        sortBy,
        sortOrder,
      })
      if (search) params.append('search', search)
      
      const res = await fetch(`/api/admin/database?${params}`)
      const data = await res.json()
      if (data.success) {
        setItems(data.data.items)
        setFields(data.data.fields)
        setTotal(data.data.total)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedTable, page, limit, search, sortBy, sortOrder])

  useEffect(() => {
    fetchTables()
  }, [fetchTables])

  useEffect(() => {
    if (selectedTable) {
      setPage(1)
      fetchData()
    }
  }, [selectedTable])

  useEffect(() => {
    fetchData()
  }, [page, sortBy, sortOrder])

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (selectedTable) {
        setPage(1)
        fetchData()
      }
    }, 300)
    return () => clearTimeout(debounce)
  }, [search])

  const handleRunQuery = async () => {
    setRunningQuery(true)
    setQueryResult(null)
    setQueryError('')
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'query', tableName: selectedTable, data: { query } })
      })
      const data = await res.json()
      if (data.success) {
        setQueryResult(data.data)
      } else {
        setQueryError(data.error)
      }
    } catch (error: any) {
      setQueryError(error.message)
    } finally {
      setRunningQuery(false)
    }
  }

  const handleCreate = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', tableName: selectedTable, data: formData })
      })
      const data = await res.json()
      if (data.success) {
        setShowCreateModal(false)
        setFormData({})
        fetchData()
      } else {
        alert(data.error)
      }
    } catch (error: any) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update', tableName: selectedTable, id: selectedItem.id, data: formData })
      })
      const data = await res.json()
      if (data.success) {
        setShowEditModal(false)
        setSelectedItem(null)
        setFormData({})
        fetchData()
      } else {
        alert(data.error)
      }
    } catch (error: any) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', tableName: selectedTable, id: selectedItem.id })
      })
      const data = await res.json()
      if (data.success) {
        setShowDeleteModal(false)
        setSelectedItem(null)
        fetchData()
      } else {
        alert(data.error)
      }
    } catch (error: any) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  const openEdit = (item: any) => {
    setSelectedItem(item)
    const editableFields: any = {}
    fields.forEach(f => {
      if (!f.isId && f.name !== 'createdAt' && f.name !== 'updatedAt') {
        editableFields[f.name] = item[f.name] ?? ''
      }
    })
    setFormData(editableFields)
    setShowEditModal(true)
  }

  const openDelete = (item: any) => {
    setSelectedItem(item)
    setShowDeleteModal(true)
  }

  const openCreate = () => {
    const defaultData: any = {}
    fields.forEach(f => {
      if (!f.isId && f.name !== 'createdAt' && f.name !== 'updatedAt') {
        defaultData[f.name] = f.type === 'Boolean' ? false : ''
      }
    })
    setFormData(defaultData)
    setShowCreateModal(true)
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="h-6 w-6" />
            Database Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and manage your database tables
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowQueryModal(true)}
            disabled={!selectedTable}
          >
            <Play className="h-4 w-4 mr-2" />
            SQL Query
          </Button>
          <Button
            variant="outline"
            onClick={fetchTables}
          >
            <RefreshCw className={`h-4 w-4 ${loadingTables ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Table className="h-4 w-4" />
              Tables ({tables.length})
            </h2>
            {loadingTables ? (
              <div className="flex justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : (
              <div className="space-y-1 max-h-[calc(100vh-300px)] overflow-y-auto">
                {tables.map(table => (
                  <button
                    key={table.name}
                    onClick={() => setSelectedTable(table.name)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between transition-colors ${
                      selectedTable === table.name
                        ? 'bg-rose-50 text-rose-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span>{table.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      selectedTable === table.name ? 'bg-rose-100' : 'bg-gray-100'
                    }`}>
                      {table.count}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          {selectedTable ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-gray-900">{selectedTable}</h2>
                  <span className="text-sm text-gray-500">({total} records)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search..."
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      className="pl-9 w-48"
                    />
                  </div>
                  <Button onClick={openCreate}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Record
                  </Button>
                </div>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No records found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50">
                        {fields.slice(0, 8).map(field => (
                          <th
                            key={field.name}
                            className="text-left py-3 px-4 text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              if (sortBy === field.name) {
                                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                              } else {
                                setSortBy(field.name)
                                setSortOrder('asc')
                              }
                            }}
                          >
                            <div className="flex items-center gap-1">
                              {field.name}
                              {sortBy === field.name && (
                                <ArrowUpDown className="h-3 w-3" />
                              )}
                            </div>
                          </th>
                        ))}
                        <th className="text-right py-3 px-4 text-xs font-medium text-gray-500 uppercase">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, idx) => (
                        <tr key={item.id || idx} className="border-b border-gray-50 hover:bg-gray-50/50">
                          {fields.slice(0, 8).map(field => (
                            <td key={field.name} className="py-3 px-4 text-sm text-gray-600 max-w-[200px] truncate">
                              {field.type === 'Boolean' ? (
                                <span className={`px-2 py-0.5 rounded-full text-xs ${
                                  item[field.name] ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>
                                  {item[field.name] ? 'Yes' : 'No'}
                                </span>
                              ) : field.type === 'DateTime' ? (
                                item[field.name] ? new Date(item[field.name]).toLocaleString() : '-'
                              ) : (
                                String(item[field.name] ?? '-')
                              )}
                            </td>
                          ))}
                          <td className="py-3 px-4 text-right">
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => openEdit(item)}
                                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-blue-600"
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openDelete(item)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {totalPages > 1 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Page {page} of {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <Database className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Select a Table
              </h3>
              <p className="text-gray-500">
                Choose a table from the list to view and manage its data
              </p>
            </div>
          )}
        </div>
      </div>

      <Dialog 
        open={showQueryModal} 
        onClose={() => setShowQueryModal(false)}
        title="Run SQL Query"
        description="Only SELECT queries are allowed for security reasons."
        className="max-w-2xl"
      >
        <div className="space-y-4">
          <Textarea
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder='SELECT * FROM "Store" LIMIT 10'
            className="font-mono h-32"
          />
          {queryError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {queryError}
            </div>
          )}
          {queryResult && (
            <div className="max-h-64 overflow-auto">
              <pre className="text-xs bg-gray-50 p-3 rounded-lg overflow-x-auto">
                {JSON.stringify(queryResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setShowQueryModal(false)}>
            Close
          </Button>
          <Button onClick={handleRunQuery} disabled={runningQuery || !query}>
            <Play className="h-4 w-4 mr-2" />
            {runningQuery ? 'Running...' : 'Run Query'}
          </Button>
        </div>
      </Dialog>

      <Dialog 
        open={showCreateModal} 
        onClose={() => setShowCreateModal(false)}
        title={`Add New ${selectedTable} Record`}
        className="max-w-lg"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {fields.filter(f => !f.isId && f.name !== 'createdAt' && f.name !== 'updatedAt').map(field => (
            <div key={field.name} className="space-y-1">
              <Label htmlFor={field.name}>
                {field.name}
                {field.isRequired && <span className="text-red-500 ml-1">*</span>}
              </Label>
              {field.type === 'Boolean' ? (
                <input
                  type="checkbox"
                  id={field.name}
                  checked={formData[field.name] || false}
                  onChange={e => setFormData({ ...formData, [field.name]: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
              ) : (
                <Input
                  id={field.name}
                  type={field.type === 'Int' || field.type === 'Float' ? 'number' : 'text'}
                  value={formData[field.name] || ''}
                  onChange={e => setFormData({ ...formData, [field.name]: field.type === 'Int' || field.type === 'Float' ? parseFloat(e.target.value) : e.target.value })}
                  placeholder={field.type}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </Dialog>

      <Dialog 
        open={showEditModal} 
        onClose={() => setShowEditModal(false)}
        title={`Edit ${selectedTable} Record`}
        className="max-w-lg"
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto">
          {fields.filter(f => !f.isId && f.name !== 'createdAt' && f.name !== 'updatedAt').map(field => (
            <div key={field.name} className="space-y-1">
              <Label htmlFor={`edit-${field.name}`}>
                {field.name}
                {field.isRequired && <span className="text-red-500 ml-1">*</span>}
              </Label>
              {field.type === 'Boolean' ? (
                <input
                  type="checkbox"
                  id={`edit-${field.name}`}
                  checked={formData[field.name] || false}
                  onChange={e => setFormData({ ...formData, [field.name]: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300"
                />
              ) : (
                <Input
                  id={`edit-${field.name}`}
                  type={field.type === 'Int' || field.type === 'Float' ? 'number' : 'text'}
                  value={formData[field.name] ?? ''}
                  onChange={e => setFormData({ ...formData, [field.name]: field.type === 'Int' || field.type === 'Float' ? parseFloat(e.target.value) : e.target.value })}
                  placeholder={field.type}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpdate} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Update'}
          </Button>
        </div>
      </Dialog>

      <Dialog 
        open={showDeleteModal} 
        onClose={() => setShowDeleteModal(false)}
        title="Delete Record"
        description="Are you sure you want to delete this record? This action cannot be undone."
      >
        <div className="py-4">
          <p className="text-sm text-gray-600">
            You are about to delete a record from <strong>{selectedTable}</strong>.
          </p>
          {selectedItem && (
            <p className="mt-2 text-sm bg-gray-50 p-2 rounded font-mono">
              ID: {selectedItem.id}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleDelete} 
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {saving ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
