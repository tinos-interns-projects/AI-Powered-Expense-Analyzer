import { useState } from 'react'
import { 
  Search, 
  Filter, 
  Download, 
  ShoppingBasket,
  Zap,
  Film,
  Car,
  Utensils,
  HeartPulse,
  Trash2,
  PieChart,
  X,
  Calendar,
  SortAsc,
  SortDesc
} from 'lucide-react'
import { categories, Transaction } from '../data'
import { formatINR } from '../utils/format'
import Papa from 'papaparse'

interface ReportsProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: number) => void;
}

interface FilterState {
  categories: string[];
  dateRange: {
    start: string;
    end: string;
  };
  amountRange: {
    min: string;
    max: string;
  };
  sortBy: 'date' | 'amount' | 'merchant';
  sortOrder: 'asc' | 'desc';
}

const Reports: React.FC<ReportsProps> = ({ transactions, onDeleteTransaction }) => {
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [showFilters, setShowFilters] = useState<boolean>(false)
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    dateRange: { start: '', end: '' },
    amountRange: { min: '', max: '' },
    sortBy: 'date',
    sortOrder: 'desc'
  })

  const handleExport = () => {
    if (filteredAndSortedTransactions.length === 0) {
      alert('No transactions to export.')
      return
    }

    const exportData = filteredAndSortedTransactions.map(t => ({
      ...t,
      'Transaction Link': `${window.location.origin}/#reports?id=${t.id}`,
      'Receipt Link': t.note.toLowerCase().includes('receipt') ? 'Check App' : 'N/A'
    }))

    const csv = Papa.unparse(exportData)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `finbot-reports-${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getIcon = (catId: string) => {
    switch(catId) {
      case 'groceries': return ShoppingBasket
      case 'utilities': return Zap
      case 'entertainment': return Film
      case 'transport': return Car
      case 'dining': return Utensils
      case 'health': return HeartPulse
      default: return Filter
    }
  }

  const toggleCategoryFilter = (categoryId: string) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter(c => c !== categoryId)
        : [...prev.categories, categoryId]
    }))
  }

  const clearAllFilters = () => {
    setFilters({
      categories: [],
      dateRange: { start: '', end: '' },
      amountRange: { min: '', max: '' },
      sortBy: 'date',
      sortOrder: 'desc'
    })
    setSearchTerm('')
  }

  const getActiveFilterCount = () => {
    let count = 0
    if (filters.categories.length > 0) count++
    if (filters.dateRange.start || filters.dateRange.end) count++
    if (filters.amountRange.min || filters.amountRange.max) count++
    if (searchTerm) count++
    return count
  }

  const filteredAndSortedTransactions = transactions
    .filter((t: Transaction) => {
      // Search filter
      const normalizedCategory = t.category === 'others' ? 'other' : t.category
      const matchesSearch = searchTerm === '' || 
        t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
        normalizedCategory.toLowerCase().includes(searchTerm.toLowerCase())

      // Category filter
      const matchesCategory = filters.categories.length === 0 || 
        filters.categories.includes(normalizedCategory)

      // Date range filter
      let matchesDate = true
      if (filters.dateRange.start) {
        matchesDate = matchesDate && new Date(t.date) >= new Date(filters.dateRange.start)
      }
      if (filters.dateRange.end) {
        matchesDate = matchesDate && new Date(t.date) <= new Date(filters.dateRange.end)
      }

      // Amount range filter
      let matchesAmount = true
      if (filters.amountRange.min) {
        matchesAmount = matchesAmount && t.amount >= parseFloat(filters.amountRange.min)
      }
      if (filters.amountRange.max) {
        matchesAmount = matchesAmount && t.amount <= parseFloat(filters.amountRange.max)
      }

      return matchesSearch && matchesCategory && matchesDate && matchesAmount
    })
    .sort((a, b) => {
      let comparison = 0
      switch (filters.sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime()
          break
        case 'amount':
          comparison = a.amount - b.amount
          break
        case 'merchant':
          comparison = a.merchant.localeCompare(b.merchant)
          break
      }
      return filters.sortOrder === 'asc' ? comparison : -comparison
    })

  // Calculate summary stats
  const totalAmount = filteredAndSortedTransactions.reduce((sum, t) => sum + t.amount, 0)
  const averageAmount = filteredAndSortedTransactions.length > 0 
    ? totalAmount / filteredAndSortedTransactions.length 
    : 0

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Financial Reports</h2>
          <p className="text-sm text-gray-500 mt-1">Detailed history of your transactions</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Download size={16} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Summary Stats */}
      {filteredAndSortedTransactions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Total Transactions</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{filteredAndSortedTransactions.length}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Total Amount</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{formatINR(totalAmount)}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-xs text-gray-500 uppercase tracking-wider">Average Transaction</p>
            <p className="text-2xl font-semibold text-gray-900 mt-1">{formatINR(averageAmount)}</p>
          </div>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by merchant or category..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
              showFilters || getActiveFilterCount() > 0
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter size={16} />
            <span>Filters</span>
            {getActiveFilterCount() > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-white text-gray-900 rounded-full">
                {getActiveFilterCount()}
              </span>
            )}
          </button>
        </div>

        {/* Active Filters Tags */}
        {getActiveFilterCount() > 0 && (
          <div className="flex flex-wrap gap-2">
            {filters.categories.map(cat => {
              const category = categories.find(c => c.id === cat)
              return (
                <span key={cat} className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
                  {category?.name || cat}
                  <button onClick={() => toggleCategoryFilter(cat)} className="hover:text-gray-900">
                    <X size={12} />
                  </button>
                </span>
              )
            })}
            {(filters.dateRange.start || filters.dateRange.end) && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
                <Calendar size={12} />
                {filters.dateRange.start && filters.dateRange.end 
                  ? `${filters.dateRange.start} to ${filters.dateRange.end}`
                  : filters.dateRange.start || filters.dateRange.end}
                <button onClick={() => setFilters(prev => ({ ...prev, dateRange: { start: '', end: '' } }))}>
                  <X size={12} />
                </button>
              </span>
            )}
            {(filters.amountRange.min || filters.amountRange.max) && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
                {filters.amountRange.min && `Min: ₹${filters.amountRange.min}`}
                {filters.amountRange.min && filters.amountRange.max && ' • '}
                {filters.amountRange.max && `Max: ₹${filters.amountRange.max}`}
                <button onClick={() => setFilters(prev => ({ ...prev, amountRange: { min: '', max: '' } }))}>
                  <X size={12} />
                </button>
              </span>
            )}
            {searchTerm && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md">
                Search: {searchTerm}
                <button onClick={() => setSearchTerm('')}>
                  <X size={12} />
                </button>
              </span>
            )}
            <button 
              onClick={clearAllFilters}
              className="px-2 py-1 text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900">Advanced Filters</h3>
              <button onClick={() => setShowFilters(false)} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-2 block">Categories</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => toggleCategoryFilter(category.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                      filters.categories.includes(category.id)
                        ? 'bg-gray-900 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">From Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400"
                  value={filters.dateRange.start}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    dateRange: { ...prev.dateRange, start: e.target.value }
                  }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">To Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400"
                  value={filters.dateRange.end}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    dateRange: { ...prev.dateRange, end: e.target.value }
                  }))}
                />
              </div>
            </div>

            {/* Amount Range Filter */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Min Amount (₹)</label>
                <input
                  type="number"
                  placeholder="0"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400"
                  value={filters.amountRange.min}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    amountRange: { ...prev.amountRange, min: e.target.value }
                  }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Max Amount (₹)</label>
                <input
                  type="number"
                  placeholder="Any"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400"
                  value={filters.amountRange.max}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    amountRange: { ...prev.amountRange, max: e.target.value }
                  }))}
                />
              </div>
            </div>

            {/* Sort Options */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Sort By</label>
                <select
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400"
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    sortBy: e.target.value as 'date' | 'amount' | 'merchant'
                  }))}
                >
                  <option value="date">Date</option>
                  <option value="amount">Amount</option>
                  <option value="merchant">Merchant</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Order</label>
                <button
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc'
                  }))}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white flex items-center justify-center gap-2 hover:bg-gray-50"
                >
                  {filters.sortOrder === 'asc' ? <SortAsc size={16} /> : <SortDesc size={16} />}
                  {filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <th className="px-6 py-3">Transaction</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Amount</th>
                <th className="px-6 py-3 text-center">Action</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredAndSortedTransactions.map((t: Transaction) => {
                const normalizedCategory = t.category === 'others' ? 'other' : t.category
                const Icon = getIcon(normalizedCategory)
                const category = categories.find(
                  c => c.id.toLowerCase() === normalizedCategory.toLowerCase()
                )
                
                return (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-gray-50 text-gray-600 group-hover:bg-white transition-colors">
                          <Icon size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{t.merchant}</p>
                          <p className="text-xs text-gray-500">{t.note}</p>
                        </div>
                      </div>
                     </td>
                    <td className="px-6 py-4">
                      <span 
                        className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ 
                          backgroundColor: (category?.color || '#999') + '15',
                          color: category?.color || '#666'
                        }}
                      >
                        {category?.name || normalizedCategory}
                      </span>
                     </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(t.date).toLocaleDateString('en-IN', { 
                        day: 'numeric', 
                        month: 'short', 
                        year: 'numeric' 
                      })}
                     </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-semibold text-gray-900">
                        {formatINR(t.amount)}
                      </span>
                     </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => onDeleteTransaction(t.id)}
                        className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete expense"
                      >
                        <Trash2 size={16} />
                      </button>
                     </td>
                   </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {filteredAndSortedTransactions.length === 0 && (
          <div className="py-16 text-center">
            <div className="mb-4">
              <PieChart size={48} className="mx-auto text-gray-300" />
            </div>
            <p className="text-gray-500 font-medium">
              {searchTerm || getActiveFilterCount() > 0 ? 'No transactions match your filters.' : 'No expenses added yet.'}
            </p>
            {!searchTerm && getActiveFilterCount() === 0 && transactions.length === 0 && (
              <p className="text-xs text-gray-400 mt-2">
                Start by adding your first expense in the 'Add Expense' tab.
              </p>
            )}
            {(searchTerm || getActiveFilterCount() > 0) && (
              <button 
                onClick={clearAllFilters}
                className="mt-4 text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Reports