import React, { useEffect, useState, useCallback, useRef } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Building, 
  Coins, 
  DollarSign, 
  TrendingDown, 
  Calendar, 
  Printer, 
  Search, 
  Briefcase, 
  ArrowRight,
  TrendingUp,
  Tag,
  CreditCard,
  Download,
  AlertCircle
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatNumber } from '../utils/files'

export default function OfficeReports() {
  const { user } = useAuth()
  const isAdmin = user?.role?.toLowerCase() === 'admin' || user?.role?.toLowerCase() === 'admin2'
  const isOffice = user?.role?.toLowerCase() === 'office'
  const isManager = user?.role?.toLowerCase() === 'manager'
  const showAdminReports = isAdmin || isOffice

  // Navigation tabs
  const tabs = [
    { id: 'summary', name: 'Financial Summaries', icon: Briefcase },
    { id: 'expenses', name: 'Daily Expenses', icon: TrendingDown },
    { id: 'funding', name: 'Project Funding', icon: Coins },
    { id: 'bank', name: 'Bank Transactions', icon: Building },
    ...(showAdminReports ? [
      { id: 'cash', name: 'Cash Transactions', icon: DollarSign },
      { id: 'loans', name: 'Loan Transactions', icon: TrendingUp }
    ] : [])
  ]

  const [activeTab, setActiveTab] = useState('summary')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Dropdown lists for filters
  const [projects, setProjects] = useState([])
  const [bankAccounts, setBankAccounts] = useState([])
  const [loans, setLoans] = useState([])

  // Filter States
  const [projectId, setProjectId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [bankAccountId, setBankAccountId] = useState('')
  const [loanId, setLoanId] = useState('')

  // Report Data State
  const [reportData, setReportData] = useState([])

  // Fetch filter dropdown values
  const loadFiltersData = useCallback(async () => {
    try {
      const [projRes, banksRes, loansRes] = await Promise.all([
        api.get('/office-projects'),
        showAdminReports ? api.get('/bank-accounts') : Promise.resolve({ data: [] }),
        showAdminReports ? api.get('/fund-sources/loans') : Promise.resolve({ data: { loans: [] } })
      ])
      setProjects(projRes.data || [])
      setBankAccounts(banksRes.data || [])
      setLoans(loansRes.data?.loans || [])
    } catch (err) {
      console.error('Failed to load filters', err)
    }
  }, [showAdminReports])

  // Fetch Report Data based on active tab and filters
  const fetchReport = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let endpoint = `/reports/office/project-summary`
      const params = {}

      if (projectId) params.project = projectId
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate

      switch (activeTab) {
        case 'summary':
          endpoint = `/reports/office/project-summary`
          break
        case 'expenses':
          endpoint = `/reports/office/expenses`
          break
        case 'funding':
          endpoint = `/reports/office/funding`
          break
        case 'bank':
          endpoint = `/reports/office/bank`
          if (bankAccountId) params.bankAccount = bankAccountId
          break
        case 'cash':
          endpoint = `/reports/office/cash`
          break
        case 'loans':
          endpoint = `/reports/office/loans`
          if (loanId) params.loan = loanId
          break
        default:
          break
      }

      const res = await api.get(endpoint, { params })
      setReportData(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to generate report')
      setReportData([])
    } finally {
      setLoading(false)
    }
  }, [activeTab, projectId, startDate, endDate, bankAccountId, loanId])

  useEffect(() => {
    loadFiltersData()
  }, [loadFiltersData])

  useEffect(() => {
    fetchReport()
  }, [fetchReport])

  const handleClearFilters = () => {
    setProjectId('')
    setStartDate('')
    setEndDate('')
    setBankAccountId('')
    setLoanId('')
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadAttachment = async (expenseId, filename) => {
    try {
      const res = await api.get(`/project-expenses/${expenseId}/attachment`, {
        responseType: 'blob'
      })
      const blob = new Blob([res.data], { type: res.headers['content-type'] })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename || 'receipt')
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Failed to download receipt attachment')
    }
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 print:space-y-0 print:p-0">
      {/* Title / Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Financial & Ledger Reports</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate and print reports for project funding, daily expenditures, and bank, cash, or loan balances.
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl transition-all text-sm font-medium shadow-md shadow-slate-100"
        >
          <Printer size={15} />
          <span>Print Report</span>
        </button>
      </div>

      {/* Filter Card */}
      <div className="glass-card border border-white/20 rounded-2xl shadow-sm p-6 print:hidden">
        <div className="flex items-center gap-2 pb-3 border-b mb-4 text-slate-700">
          <Search size={16} className="text-indigo-500" />
          <h3 className="font-bold text-sm uppercase tracking-wider">Report Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-550 mb-1">Project</label>
            <select
              value={projectId}
              onChange={e => setProjectId(e.target.value)}
              className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3 bg-white cursor-pointer"
            >
              <option value="">All Projects</option>
              {projects.map(p => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          {activeTab === 'bank' && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-550 mb-1">Bank Account</label>
              <select
                value={bankAccountId}
                onChange={e => setBankAccountId(e.target.value)}
                className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3 bg-white cursor-pointer"
              >
                <option value="">All Banks</option>
                {bankAccounts.map(b => (
                  <option key={b._id} value={b._id}>{b.bankName} ({b.accountName})</option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'loans' && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-550 mb-1">Loan Account</label>
              <select
                value={loanId}
                onChange={e => setLoanId(e.target.value)}
                className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3 bg-white cursor-pointer"
              >
                <option value="">All Loans</option>
                {loans.map(l => (
                  <option key={l._id} value={l._id}>{l.lenderName} (৳{formatNumber(l.amount)})</option>
                ))}
              </select>
            </div>
          )}

          {activeTab !== 'summary' && (
            <>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-550 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-550 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full rounded-xl outline-none text-xs premium-input py-2 px-3"
                />
              </div>
            </>
          )}

          <div className="flex items-end justify-start gap-2">
            <button
              onClick={handleClearFilters}
              className="px-3.5 py-2 text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-1 overflow-x-auto print:hidden">
        {tabs.map(tab => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id)
                handleClearFilters()
              }}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                isActive 
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/20' 
                  : 'border-transparent text-slate-500 hover:text-slate-750 hover:bg-slate-50'
              }`}
            >
              <Icon size={16} />
              <span>{tab.name}</span>
            </button>
          )
        })}
      </div>

      {/* Print-only Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Property Management System</h1>
        <h2 className="text-xl font-bold text-slate-700 mt-1 uppercase tracking-wider">
          Office Management Report: {tabs.find(t => t.id === activeTab)?.name}
        </h2>
        <div className="flex gap-4 mt-2 text-xs text-slate-500">
          <span>Date Run: {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
          <span>Role: {user?.role}</span>
          {(startDate || endDate) && (
            <span>Date Filter: {startDate || 'Beginning'} to {endDate || 'Present'}</span>
          )}
        </div>
      </div>

      {/* Report Container */}
      <div className="glass-card border border-white/20 rounded-2xl shadow-sm p-6 print:border-none print:shadow-none print:p-0">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-550">Compiling report entries...</p>
            </div>
          </div>
        ) : error ? (
          <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        ) : reportData.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Briefcase size={36} className="mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-semibold">No transactions or ledger details match the filters.</p>
          </div>
        ) : (
          <div>
            {/* Render report table based on active tab */}
            {activeTab === 'summary' && (
              <div className="space-y-8">
                {reportData.map(item => (
                  <div key={item.project?._id} className="border border-slate-150 rounded-2xl p-5 space-y-4 shadow-sm bg-slate-50/20 break-inside-avoid">
                    <div className="flex items-center justify-between border-b pb-3 flex-wrap gap-2">
                      <div>
                        <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                          {item.project?.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">Manager: {item.project?.manager?.name || 'Unassigned'}</p>
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        item.project?.status === 'active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-600 border'
                      }`}>
                        {item.project?.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div className="bg-indigo-50/35 border border-indigo-100/50 rounded-xl p-3">
                        <div className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">Approved Budget</div>
                        <div className="text-lg font-bold text-indigo-800 mt-1">৳ {formatNumber(item.totalApprovedBudget)}</div>
                      </div>
                      <div className="bg-rose-50/35 border border-rose-100/50 rounded-xl p-3">
                        <div className="text-[10px] text-rose-500 font-bold uppercase tracking-wider">Total Expenses</div>
                        <div className="text-lg font-bold text-rose-800 mt-1">৳ {formatNumber(item.totalExpenses)}</div>
                      </div>
                      <div className="bg-emerald-50/35 border border-emerald-100/50 rounded-xl p-3">
                        <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Remaining Balance</div>
                        <div className="text-lg font-bold text-emerald-800 mt-1">৳ {formatNumber(item.remainingBalance)}</div>
                      </div>
                      <div className="bg-amber-50/35 border border-amber-100/50 rounded-xl p-3">
                        <div className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">Pending Requests</div>
                        <div className="text-lg font-bold text-amber-800 mt-1">
                          ৳ {formatNumber(item.pendingRequestsAmount)}
                          <span className="text-[11px] font-normal text-slate-450 block mt-0.5">({item.pendingRequestsCount} pending requests)</span>
                        </div>
                      </div>
                    </div>

                    {item.budgetHistory && item.budgetHistory.length > 0 && (
                      <div className="pt-2">
                        <h4 className="font-bold text-slate-700 text-xs mb-2 uppercase tracking-wider">Budget Allocation History</h4>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-slate-100 text-slate-400 font-medium">
                                <th className="py-1">Date</th>
                                <th className="py-1">Details</th>
                                <th className="py-1 text-right">Amount</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {item.budgetHistory.map((h, i) => (
                                <tr key={i} className="hover:bg-slate-50/30">
                                  <td className="py-1.5 text-slate-500">{new Date(h.date).toLocaleDateString()}</td>
                                  <td className="py-1.5 text-slate-650">{h.details}</td>
                                  <td className="py-1.5 text-right font-bold text-emerald-600">৳ {formatNumber(h.credit)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'expenses' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 font-semibold text-slate-550 uppercase tracking-wider">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Project</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Details</th>
                      <th className="py-3 px-3">Logged By</th>
                      <th className="py-3 px-3">Method</th>
                      <th className="py-3 px-3 text-right">Amount</th>
                      <th className="py-3 px-3 text-center print:hidden">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.map(exp => (
                      <tr key={exp._id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                          {new Date(exp.expenseDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{exp.project?.name || 'Unknown Project'}</td>
                        <td className="py-3 px-3 font-bold text-indigo-700">{exp.category}</td>
                        <td className="py-3 px-3 text-slate-550 max-w-xs truncate" title={exp.description}>{exp.description}</td>
                        <td className="py-3 px-3 text-slate-600">{exp.manager?.name || 'Admin'}</td>
                        <td className="py-3 px-3 font-medium text-slate-600">{exp.paymentMethod}</td>
                        <td className="py-3 px-3 text-right font-bold text-rose-700 whitespace-nowrap">
                          ৳ {formatNumber(exp.amount)}
                        </td>
                        <td className="py-3 px-3 text-center print:hidden">
                          {exp.attachment && exp.attachment.originalName ? (
                            <button
                              onClick={() => handleDownloadAttachment(exp._id, exp.attachment.originalName)}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-md font-semibold transition"
                            >
                              <Download size={11} />
                              <span>Get</span>
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'funding' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 font-semibold text-slate-550 uppercase tracking-wider">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Project</th>
                      <th className="py-3 px-3">Manager</th>
                      <th className="py-3 px-3">Description</th>
                      <th className="py-3 px-3">Source</th>
                      <th className="py-3 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.map(fund => (
                      <tr key={fund._id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                          {new Date(fund.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800">{fund.project?.name || 'Unknown Project'}</td>
                        <td className="py-3 px-3 text-slate-600">{fund.manager?.name || 'Unknown Manager'}</td>
                        <td className="py-3 px-3 text-slate-550 max-w-xs truncate" title={fund.description}>{fund.description}</td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-indigo-700">{fund.sourceType}</span>
                          {fund.sourceType === 'Bank' && fund.bankAccount && (
                            <span className="text-[10px] text-slate-450 block">{fund.bankAccount.bankName} ({fund.bankAccount.accountName})</span>
                          )}
                          {fund.sourceType === 'Loan' && fund.loan && (
                            <span className="text-[10px] text-slate-450 block">Lender: {fund.loan.lenderName}</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700 whitespace-nowrap">
                          ৳ {formatNumber(fund.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'bank' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 font-semibold text-slate-550 uppercase tracking-wider">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Bank Account</th>
                      <th className="py-3 px-3">Project Target</th>
                      <th className="py-3 px-3">Details / Type</th>
                      <th className="py-3 px-3 text-right">Debit (Withdrawal)</th>
                      <th className="py-3 px-3 text-right">Credit (Deposit)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.map(txn => {
                      const isDebit = txn.amount < 0
                      return (
                        <tr key={txn._id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                            {new Date(txn.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-800">
                            {txn.bankAccount?.bankName} ({txn.bankAccount?.accountName})
                            <span className="text-[10px] text-slate-400 block">Acct: {txn.bankAccount?.accountNumber || 'N/A'}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-650">{txn.project?.name || 'Office Overhead'}</td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1 ${
                              txn.type === 'funding' ? 'bg-indigo-50 text-indigo-700 border' : 'bg-slate-50 text-slate-600 border'
                            }`}>{txn.type}</span>
                            <div className="text-slate-500 max-w-xs truncate" title={txn.description}>{txn.description}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-rose-700">
                            {isDebit ? `৳ ${formatNumber(Math.abs(txn.amount))}` : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-700">
                            {!isDebit ? `৳ ${formatNumber(txn.amount)}` : '-'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'cash' && showAdminReports && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 font-semibold text-slate-550 uppercase tracking-wider">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Details / Type</th>
                      <th className="py-3 px-3 text-right">Debit (Outflow)</th>
                      <th className="py-3 px-3 text-right">Credit (Inflow)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.map(txn => {
                      const isOutflow = txn.amount < 0
                      return (
                        <tr key={txn._id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                            {new Date(txn.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1 ${
                              txn.type === 'inflow' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}>{txn.type}</span>
                            <div className="text-slate-550">{txn.description}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-rose-700">
                            {isOutflow ? `৳ ${formatNumber(Math.abs(txn.amount))}` : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-700">
                            {!isOutflow ? `৳ ${formatNumber(txn.amount)}` : '-'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'loans' && showAdminReports && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 font-semibold text-slate-550 uppercase tracking-wider">
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Lender Source</th>
                      <th className="py-3 px-3">Project Target</th>
                      <th className="py-3 px-3">Details / Type</th>
                      <th className="py-3 px-3 text-right">Debit (Funding Drew)</th>
                      <th className="py-3 px-3 text-right">Credit (Disbursement)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportData.map(txn => {
                      const isDebit = txn.amount < 0
                      return (
                        <tr key={txn._id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600">
                            {new Date(txn.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-800">
                            {txn.loan?.lenderName}
                            <span className="text-[10px] text-slate-400 block">Total Principal: ৳{formatNumber(txn.loan?.amount || 0)}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-650">{txn.project?.name || 'N/A'}</td>
                          <td className="py-3 px-3">
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1 ${
                              txn.type === 'disbursement' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                            }`}>{txn.type}</span>
                            <div className="text-slate-550 max-w-xs truncate" title={txn.description}>{txn.description}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-rose-700">
                            {isDebit ? `৳ ${formatNumber(Math.abs(txn.amount))}` : '-'}
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-emerald-700">
                            {!isDebit ? `৳ ${formatNumber(txn.amount)}` : '-'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
