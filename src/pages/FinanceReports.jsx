import React, { useState } from 'react'
import api from '../services/api'
import { 
  FileText, 
  Search, 
  Calendar, 
  Download, 
  Printer,
  TrendingUp,
  TrendingDown,
  Coins,
  Landmark,
  Scale
} from 'lucide-react'
import { motion } from 'framer-motion'

export default function FinanceReports() {
  const [reportType, setReportType] = useState('dailyCashBook')
  const [startDate, setStartDate] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  )
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0])
  
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleGenerate = async (e) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError(null)
      const res = await api.get('/finance/reports', {
        params: { reportType, startDate, endDate }
      })
      setReportData(res.data)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to generate report data')
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  // Format Helpers
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(val || 0)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <div className="space-y-6 py-6 print:py-0 print:space-y-4">
      {/* Header section (hidden on print) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Financial Reports</h1>
          <p className="text-slate-500 mt-1">Select dates to generate official office ledgers and cashflow reports.</p>
        </div>
      </div>

      {/* Query Filter Form (hidden on print) */}
      <div className="glass-card border border-white/20 p-5 rounded-3xl shadow-sm print:hidden">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Report Category</label>
            <select
              value={reportType}
              onChange={e => { setReportType(e.target.value); setReportData(null); }}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
            >
              <option value="dailyCashBook">Daily Cash Book</option>
              <option value="monthlyIncome">Incomes Statement</option>
              <option value="monthlyExpenses">Expenses Statement</option>
              <option value="salaryPayments">Salary Payroll Statement</option>
              <option value="bankTransactions">Bank Ledger Transactions</option>
              <option value="cashTransactions">Cash Ledger Transactions</option>
              <option value="financialSummary">Office Financial Summary</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Start Date</label>
            <input
              type="date"
              required
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">End Date</label>
            <input
              type="date"
              required
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FileText size={15} />
            <span>{loading ? 'Generating...' : 'Generate Report'}</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm print:hidden">
          ⚠️ {error}
        </div>
      )}

      {/* Generated Report Output */}
      {reportData && (
        <div className="glass-card border border-slate-100 p-8 rounded-3xl shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
          
          {/* Printable Report Header */}
          <div className="flex justify-between items-start pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">
                {reportType === 'dailyCashBook' && 'Daily Cash Book Ledger'}
                {reportType === 'monthlyIncome' && 'Office Incomes Statement'}
                {reportType === 'monthlyExpenses' && 'Office Expenses Statement'}
                {reportType === 'salaryPayments' && 'Salary Payroll Registry'}
                {reportType === 'bankTransactions' && 'Bank Accounts Ledger'}
                {reportType === 'cashTransactions' && 'Cash Drawer Ledger'}
                {reportType === 'financialSummary' && 'Office Financial Summary'}
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Statement Period: <span className="font-semibold text-slate-700">{formatDate(startDate)}</span> to <span className="font-semibold text-slate-700">{formatDate(endDate)}</span>
              </p>
            </div>
            
            <div className="flex gap-2 print:hidden">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 hover:border-slate-300 px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase transition-all shadow-sm active:scale-95"
              >
                <Printer size={13} />
                Print Statement
              </button>
            </div>
          </div>

          {/* Render Data Layouts */}

          {/* Category: 1 & 6 & 7: Cash Transactions & Daily Cash Book */}
          {(reportType === 'dailyCashBook' || reportType === 'cashTransactions') && (
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex-1">
                  <span className="text-xs text-emerald-700 font-bold block uppercase tracking-wider">Total Inflow</span>
                  <span className="text-xl font-extrabold text-emerald-600 mt-1 block">
                    {formatCurrency(reportData.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0))}
                  </span>
                </div>
                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex-1">
                  <span className="text-xs text-rose-700 font-bold block uppercase tracking-wider">Total Outflow</span>
                  <span className="text-xl font-extrabold text-rose-600 mt-1 block">
                    {formatCurrency(Math.abs(reportData.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0)))}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3 text-right">Inflow</th>
                      <th className="pb-3 text-right">Outflow</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {reportData.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/20">
                        <td className="py-3 text-slate-500 font-medium">{formatDate(row.date)}</td>
                        <td className="py-3 font-semibold text-slate-700">{row.description}</td>
                        <td className="py-3 text-slate-600">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${row.type === 'inflow' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                            {row.type}
                          </span>
                        </td>
                        <td className="py-3 text-right text-emerald-600 font-bold">
                          {row.amount > 0 ? formatCurrency(row.amount) : '-'}
                        </td>
                        <td className="py-3 text-right text-rose-600 font-bold">
                          {row.amount < 0 ? formatCurrency(Math.abs(row.amount)) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category 2: Incomes */}
          {reportType === 'monthlyIncome' && (
            <div className="space-y-4">
              <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
                <span className="text-xs text-indigo-700 font-bold block uppercase tracking-wider">Sum of Period Revenue</span>
                <span className="text-2xl font-black text-indigo-600 mt-1 block">
                  {formatCurrency(reportData.reduce((sum, d) => sum + d.amount, 0))}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Income Source</th>
                      <th className="pb-3">Payment Method</th>
                      <th className="pb-3">Bank Account</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {reportData.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/20">
                        <td className="py-3 text-slate-500 font-medium">{formatDate(row.date)}</td>
                        <td className="py-3 font-bold text-slate-700">{row.incomeSource}</td>
                        <td className="py-3 text-slate-600">{row.paymentMethod}</td>
                        <td className="py-3 text-slate-500">
                          {row.bankAccount ? `${row.bankAccount.bankName} (${row.bankAccount.accountName})` : '-'}
                        </td>
                        <td className="py-3 text-slate-500">{row.description || '-'}</td>
                        <td className="py-3 text-right font-extrabold text-slate-800">{formatCurrency(row.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category 3: Expenses */}
          {reportType === 'monthlyExpenses' && (
            <div className="space-y-4">
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
                <span className="text-xs text-rose-700 font-bold block uppercase tracking-wider">Sum of Period Expenses</span>
                <span className="text-2xl font-black text-rose-600 mt-1 block">
                  {formatCurrency(reportData.reduce((sum, d) => sum + d.amount, 0))}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">Method</th>
                      <th className="pb-3">Bank Account</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {reportData.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/20">
                        <td className="py-3 text-slate-500 font-medium">{formatDate(row.date)}</td>
                        <td className="py-3 font-bold text-slate-700">{row.category}</td>
                        <td className="py-3 text-slate-600">{row.paymentMethod}</td>
                        <td className="py-3 text-slate-500">
                          {row.bankAccount ? `${row.bankAccount.bankName} (${row.bankAccount.accountName})` : '-'}
                        </td>
                        <td className="py-3 text-slate-500">{row.description || '-'}</td>
                        <td className="py-3 text-right font-extrabold text-slate-800">{formatCurrency(row.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category 4: Salary Payments */}
          {reportType === 'salaryPayments' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                <span className="text-xs text-blue-700 font-bold block uppercase tracking-wider">Sum of Period Salaries Paid</span>
                <span className="text-2xl font-black text-blue-600 mt-1 block">
                  {formatCurrency(reportData.reduce((sum, d) => sum + d.amount, 0))}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Payment Date</th>
                      <th className="pb-3">Employee</th>
                      <th className="pb-3">Designation</th>
                      <th className="pb-3">Method</th>
                      <th className="pb-3">Notes</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {reportData.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/20">
                        <td className="py-3 text-slate-500 font-medium">{formatDate(row.paymentDate)}</td>
                        <td className="py-3 font-bold text-slate-700">{row.employee?.name || 'Deleted Employee'}</td>
                        <td className="py-3 text-slate-500">{row.employee?.designation || '-'}</td>
                        <td className="py-3 text-slate-600">{row.paymentMethod}</td>
                        <td className="py-3 text-slate-500">{row.notes || '-'}</td>
                        <td className="py-3 text-right font-extrabold text-slate-800">{formatCurrency(row.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category 5: Bank Ledger */}
          {reportType === 'bankTransactions' && (
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex-1">
                  <span className="text-xs text-emerald-700 font-bold block uppercase tracking-wider">Total Deposits</span>
                  <span className="text-xl font-extrabold text-emerald-600 mt-1 block">
                    {formatCurrency(reportData.filter(d => d.amount > 0).reduce((sum, d) => sum + d.amount, 0))}
                  </span>
                </div>
                <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex-1">
                  <span className="text-xs text-rose-700 font-bold block uppercase tracking-wider">Total Withdrawals</span>
                  <span className="text-xl font-extrabold text-rose-600 mt-1 block">
                    {formatCurrency(Math.abs(reportData.filter(d => d.amount < 0).reduce((sum, d) => sum + d.amount, 0)))}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Bank Account</th>
                      <th className="pb-3">Description</th>
                      <th className="pb-3">Type</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {reportData.map((row) => (
                      <tr key={row._id} className="hover:bg-slate-50/20">
                        <td className="py-3 text-slate-500 font-medium">{formatDate(row.date)}</td>
                        <td className="py-3 font-semibold text-slate-700">
                          {row.bankAccount ? `${row.bankAccount.bankName} (${row.bankAccount.accountName})` : '-'}
                        </td>
                        <td className="py-3 text-slate-600">{row.description}</td>
                        <td className="py-3 text-slate-600">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${row.type === 'deposit' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                            {row.type}
                          </span>
                        </td>
                        <td className={`py-3 text-right font-extrabold ${row.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                          {row.amount > 0 ? '+' : ''} {formatCurrency(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category 7: Financial Summary Statement */}
          {reportType === 'financialSummary' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl text-center">
                  <span className="text-xs text-slate-400 font-bold block uppercase">Inflow Position</span>
                  <span className="text-2xl font-black text-slate-800 mt-2 block">{formatCurrency(reportData.totalIncome)}</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl text-center">
                  <span className="text-xs text-slate-400 font-bold block uppercase">Outflow Position</span>
                  <span className="text-2xl font-black text-slate-800 mt-2 block">{formatCurrency(reportData.totalExpenses)}</span>
                </div>
                <div className={`p-5 rounded-3xl text-center ${reportData.netFlow >= 0 ? 'bg-emerald-50 border border-emerald-100 text-emerald-800' : 'bg-rose-50 border border-rose-100 text-rose-800'}`}>
                  <span className="text-xs font-bold block uppercase">Net Statement Flow</span>
                  <span className="text-2xl font-black mt-2 block">{formatCurrency(reportData.netFlow)}</span>
                </div>
              </div>

              <div className="border border-slate-100 rounded-3xl p-6 space-y-4">
                <h4 className="font-extrabold text-slate-800 text-base">Consolidated Treasury Statement</h4>
                <div className="divide-y divide-slate-100 text-sm">
                  <div className="py-3 flex justify-between">
                    <span className="text-slate-500 font-medium">Consolidated Cash Drawer Balance</span>
                    <span className="font-bold text-slate-800">{formatCurrency(reportData.cashBalance)}</span>
                  </div>
                  <div className="py-3 flex justify-between">
                    <span className="text-slate-500 font-medium">Consolidated Bank Vault Balances</span>
                    <span className="font-bold text-slate-800">{formatCurrency(reportData.bankBalance)}</span>
                  </div>
                  <div className="py-3 flex justify-between">
                    <span className="text-slate-500 font-medium">Consolidated Outstanding Loan Principal</span>
                    <span className="font-bold text-rose-600">{formatCurrency(reportData.loanBalance)}</span>
                  </div>
                  <div className="py-3 flex justify-between">
                    <span className="text-slate-500 font-medium">Recorded Salary Payments</span>
                    <span className="font-bold text-slate-800">{formatCurrency(reportData.totalSalary)}</span>
                  </div>
                  <div className="py-3.5 flex justify-between border-t border-slate-200/80 font-bold text-base">
                    <span className="text-slate-800">Cumulative Liquid Assets Balance (Cash + Bank)</span>
                    <span className="text-primary">{formatCurrency(reportData.cashBalance + reportData.bankBalance)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {!reportData && !loading && (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3 border-2 border-dashed border-slate-200/60 rounded-3xl">
          <FileText size={36} className="text-slate-300" />
          <p className="text-sm font-semibold">Select dates and choose a statement log category to begin audit.</p>
        </div>
      )}
    </div>
  )
}
