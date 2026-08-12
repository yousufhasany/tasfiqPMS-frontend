import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Search, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Lock, 
  Coins, 
  Landmark,
  X,
  Check
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function FinanceCashBook() {
  const { user } = useAuth()
  const [incomes, setIncomes] = useState([])
  const [expenses, setExpenses] = useState([])
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Tab state: 'all' | 'income' | 'expense'
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')

  // Form states
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null) // { type: 'income'|'expense', data }

  // Income Fields
  const [incSource, setIncSource] = useState('')
  const [incAmount, setIncAmount] = useState('')
  const [incDate, setIncDate] = useState(new Date().toISOString().split('T')[0])
  const [incMethod, setIncMethod] = useState('Cash')
  const [incBank, setIncBank] = useState('')
  const [incDesc, setIncDesc] = useState('')

  // Expense Fields
  const [expCategory, setExpCategory] = useState('Office Expense')
  const [expAmount, setExpAmount] = useState('')
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0])
  const [expMethod, setExpMethod] = useState('Cash')
  const [expBank, setExpBank] = useState('')
  const [expDesc, setExpDesc] = useState('')

  const expenseCategories = [
    'Office Expense',
    'Utility Bills',
    'Internet',
    'Transportation',
    'Food',
    'Equipment',
    'Maintenance',
    'Other'
  ]

  const fetchData = async () => {
    try {
      setLoading(true)
      const [incRes, expRes, bankRes] = await Promise.all([
        api.get('/finance/income'),
        api.get('/finance/expense'),
        api.get('/bank-accounts')
      ])
      setIncomes(incRes.data)
      setExpenses(expRes.data)
      setBanks(bankRes.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch transaction records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const resetForm = (type) => {
    if (type === 'income') {
      setIncSource('')
      setIncAmount('')
      setIncDate(new Date().toISOString().split('T')[0])
      setIncMethod('Cash')
      setIncBank('')
      setIncDesc('')
    } else {
      setExpCategory('Office Expense')
      setExpAmount('')
      setExpDate(new Date().toISOString().split('T')[0])
      setExpMethod('Cash')
      setExpBank('')
      setExpDesc('')
    }
    setEditingItem(null)
  }

  const handleOpenEdit = (type, item) => {
    setEditingItem({ type, id: item._id })
    if (type === 'income') {
      setIncSource(item.incomeSource)
      setIncAmount(item.amount)
      setIncDate(new Date(item.date).toISOString().split('T')[0])
      setIncMethod(item.paymentMethod)
      setIncBank(item.bankAccount?._id || '')
      setIncDesc(item.description || '')
      setIsIncomeModalOpen(true)
    } else {
      setExpCategory(item.category)
      setExpAmount(item.amount)
      setExpDate(new Date(item.date).toISOString().split('T')[0])
      setExpMethod(item.paymentMethod)
      setExpBank(item.bankAccount?._id || '')
      setExpDesc(item.description || '')
      setIsExpenseModalOpen(true)
    }
  }

  const handleAddIncome = async (e) => {
    e.preventDefault()
    if ((incMethod === 'Bank' || incMethod === 'Mobile Banking') && !incBank) {
      setError('Please select a bank account')
      return
    }
    try {
      const payload = {
        date: incDate,
        incomeSource: incSource,
        amount: Number(incAmount),
        paymentMethod: incMethod,
        bankAccount: incBank || null,
        description: incDesc
      }

      if (editingItem && editingItem.type === 'income') {
        await api.put(`/finance/income/${editingItem.id}`, payload)
        setSuccess('Income updated successfully')
      } else {
        await api.post('/finance/income', payload)
        setSuccess('Income entry added to cash book')
      }
      setIsIncomeModalOpen(false)
      resetForm('income')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save income record')
    }
  }

  const handleAddExpense = async (e) => {
    e.preventDefault()
    if ((expMethod === 'Bank' || expMethod === 'Mobile Banking') && !expBank) {
      setError('Please select a bank account')
      return
    }
    try {
      const payload = {
        date: expDate,
        category: expCategory,
        amount: Number(expAmount),
        paymentMethod: expMethod,
        bankAccount: expBank || null,
        description: expDesc
      }

      if (editingItem && editingItem.type === 'expense') {
        await api.put(`/finance/expense/${editingItem.id}`, payload)
        setSuccess('Expense updated successfully')
      } else {
        await api.post('/finance/expense', payload)
        setSuccess('Expense entry added to cash book')
      }
      setIsExpenseModalOpen(false)
      resetForm('expense')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save expense record')
    }
  }

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type} record?`)) return
    try {
      if (type === 'income') {
        await api.delete(`/finance/income/${id}`)
        setSuccess('Income record deleted')
      } else {
        await api.delete(`/finance/expense/${id}`)
        setSuccess('Expense record deleted')
      }
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete record')
    }
  }

  // Combined and sorted lists
  const combinedLogs = [
    ...incomes.map(item => ({ ...item, type: 'income', label: item.incomeSource })),
    ...expenses.map(item => ({ ...item, type: 'expense', label: `${item.category} - ${item.description}` }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date))

  const filteredLogs = combinedLogs.filter(log => {
    if (activeTab === 'income' && log.type !== 'income') return false
    if (activeTab === 'expense' && log.type !== 'expense') return false
    
    return (
      log.label.toLowerCase().includes(search.toLowerCase()) ||
      log.paymentMethod.toLowerCase().includes(search.toLowerCase()) ||
      (log.description && log.description.toLowerCase().includes(search.toLowerCase()))
    )
  })

  // Calculations
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0)
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0)

  // Disable check for admin record protection
  const canModify = (item) => {
    const role = (user?.role || '').toLowerCase();
    if (role === 'admin' || role === 'admin2') return true
    if (role === 'finance_manager') {
      const creatorRole = (item.createdBy?.role || '').toLowerCase();
      return creatorRole !== 'admin' && creatorRole !== 'admin2';
    }
    return false
  }

  return (
    <div className="space-y-6 py-6">
      {/* Alert display */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm flex justify-between items-center shadow-sm"
          >
            <span className="flex items-center gap-2">⚠️ {error}</span>
            <button onClick={() => setError(null)}><X size={16} /></button>
          </motion.div>
        )}
        {success && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl text-emerald-700 text-sm flex justify-between items-center shadow-sm"
          >
            <span className="flex items-center gap-2"><Check size={16} /> {success}</span>
            <button onClick={() => setSuccess(null)}><X size={16} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Daily Cash Book</h1>
          <p className="text-slate-500 mt-1">Record and list daily incomes and expenses directly into ledger logs.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={() => { resetForm('income'); setIsIncomeModalOpen(true); }}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-emerald-100"
          >
            <Plus size={16} />
            <span>Income Entry</span>
          </button>
          <button
            onClick={() => { resetForm('expense'); setIsExpenseModalOpen(true); }}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm shadow-rose-100"
          >
            <Plus size={16} />
            <span>Expense Entry</span>
          </button>
        </div>
      </div>

      {/* Summary figures */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card border border-white/20 p-5 rounded-3xl shadow-sm flex items-center gap-4 bg-emerald-500/5">
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 border border-emerald-100">
            <ArrowDownCircle size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase block">Total Income (Booked)</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block">৳{totalIncome.toLocaleString()}</span>
          </div>
        </div>
        <div className="glass-card border border-white/20 p-5 rounded-3xl shadow-sm flex items-center gap-4 bg-rose-500/5">
          <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 border border-rose-100">
            <ArrowUpCircle size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase block">Total Expense (Booked)</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block">৳{totalExpense.toLocaleString()}</span>
          </div>
        </div>
        <div className="glass-card border border-white/20 p-5 rounded-3xl shadow-sm flex items-center gap-4 bg-primary/5">
          <div className="p-3 bg-indigo-50 rounded-2xl text-primary border border-indigo-100">
            <Coins size={22} />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold uppercase block">Cashbook Net Balance</span>
            <span className="text-xl font-extrabold text-slate-800 mt-0.5 block">৳{(totalIncome - totalExpense).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Filter and Tab Section */}
      <div className="glass-card border border-white/20 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div className="flex bg-slate-100 rounded-xl p-1 border border-slate-200/50 self-start">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              All Ledgers
            </button>
            <button
              onClick={() => setActiveTab('income')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-emerald-600'}`}
            >
              Incomes
            </button>
            <button
              onClick={() => setActiveTab('expense')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500 hover:text-rose-600'}`}
            >
              Expenses
            </button>
          </div>

          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search income source, category, description, method..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Tables */}
        <div className="overflow-x-auto">
          {loading ? (
            <p className="text-center text-slate-400 py-8 text-sm">Loading ledger history...</p>
          ) : filteredLogs.length === 0 ? (
            <p className="text-center text-slate-400 py-8 text-sm">No transaction entries found matching criteria.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pl-3">Date</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Source / Category</th>
                  <th className="pb-3">Payment Method</th>
                  <th className="pb-3">Details / Bank</th>
                  <th className="pb-3 text-right">Amount</th>
                  <th className="pb-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {filteredLogs.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/45 transition-colors group">
                    <td className="py-3.5 pl-3 text-slate-500 font-medium">
                      {new Date(item.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${item.type === 'income' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                        {item.type}
                      </span>
                    </td>
                    <td className="py-3.5 font-semibold text-slate-800">
                      {item.type === 'income' ? item.incomeSource : item.category}
                    </td>
                    <td className="py-3.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        {item.paymentMethod === 'Cash' ? <Coins size={14} className="text-sky-500" /> : <Landmark size={14} className="text-purple-500" />}
                        {item.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-500 max-w-[200px] truncate">
                      {item.paymentMethod !== 'Cash' && item.bankAccount 
                        ? `${item.bankAccount.bankName} (${item.bankAccount.accountName})` 
                        : item.description || '-'}
                    </td>
                    <td className={`py-3.5 text-right font-bold text-base ${item.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {item.type === 'income' ? '+' : '-'} ৳{item.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center justify-center gap-1">
                        {canModify(item) ? (
                          <>
                            <button
                              onClick={() => handleOpenEdit(item.type, item)}
                              className="p-1.5 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition-all"
                              title="Edit Record"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => handleDelete(item.type, item._id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="Delete Record"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        ) : (
                          <span className="p-1.5 text-slate-300 flex items-center gap-1 text-[11px]" title="Admin Record Locked">
                            <Lock size={12} />
                            Locked
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* INCOME ENTRY MODAL */}
      {isIncomeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-600" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Edit Income Entry' : 'New Income Entry'}
              </h2>
              <button onClick={() => { setIsIncomeModalOpen(false); resetForm('income'); }} className="p-1.5 hover:bg-slate-50 rounded-lg"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleAddIncome} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={incDate}
                  onChange={e => setIncDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Income Source</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Service Revenue, Rent, Investment"
                  value={incSource}
                  onChange={e => setIncSource(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Amount (৳)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="0.00"
                    value={incAmount}
                    onChange={e => setIncAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Payment Method</label>
                  <select
                    value={incMethod}
                    onChange={e => setIncMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-white cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                  </select>
                </div>
              </div>

              {(incMethod === 'Bank' || incMethod === 'Mobile Banking') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Bank Account</label>
                  <select
                    required
                    value={incBank}
                    onChange={e => setIncBank(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-white cursor-pointer"
                  >
                    <option value="">-- Choose Account --</option>
                    {banks.map(bank => (
                      <option key={bank._id} value={bank._id}>
                        {bank.bankName} - {bank.accountName} (৳{bank.currentBalance.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows="3"
                  placeholder="Additional transaction logs/receipt numbers"
                  value={incDesc}
                  onChange={e => setIncDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-600 transition-all bg-slate-50/50 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsIncomeModalOpen(false); resetForm('income'); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  {editingItem ? 'Save Updates' : 'Record Income'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* EXPENSE ENTRY MODAL */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-600" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Edit Expense Entry' : 'New Expense Entry'}
              </h2>
              <button onClick={() => { setIsExpenseModalOpen(false); resetForm('expense'); }} className="p-1.5 hover:bg-slate-50 rounded-lg"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={expDate}
                  onChange={e => setExpDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Expense Category</label>
                  <select
                    value={expCategory}
                    onChange={e => setExpCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-white cursor-pointer"
                  >
                    {expenseCategories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Payment Method</label>
                  <select
                    value={expMethod}
                    onChange={e => setExpMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-white cursor-pointer"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Amount (৳)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="0.00"
                    value={expAmount}
                    onChange={e => setExpAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-slate-50/50"
                  />
                </div>
              </div>

              {(expMethod === 'Bank' || expMethod === 'Mobile Banking') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Bank Account</label>
                  <select
                    required
                    value={expBank}
                    onChange={e => setExpBank(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-white cursor-pointer"
                  >
                    <option value="">-- Choose Account --</option>
                    {banks.map(bank => (
                      <option key={bank._id} value={bank._id}>
                        {bank.bankName} - {bank.accountName} (৳{bank.currentBalance.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  placeholder="Provide brief details on what this expense represents"
                  value={expDesc}
                  onChange={e => setExpDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-rose-600 transition-all bg-slate-50/50 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsExpenseModalOpen(false); resetForm('expense'); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  {editingItem ? 'Save Updates' : 'Record Expense'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
