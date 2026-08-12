import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  ArrowLeftRight, 
  Landmark, 
  Coins, 
  Scale, 
  Plus, 
  DollarSign, 
  RefreshCw,
  X,
  Check
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function FinanceBankCash() {
  const { user } = useAuth()
  const isReadOnly = user?.role?.toLowerCase() === 'manager'
  const [banks, setBanks] = useState([])
  const [cashBalance, setCashBalance] = useState(0)
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Action Tabs: 'transfer' | 'loan'
  const [activeAction, setActiveAction] = useState('transfer')

  // Transfer Form
  const [transferType, setTransferType] = useState('deposit') // 'deposit' (Cash -> Bank) | 'withdraw' (Bank -> Cash)
  const [transferAmount, setTransferAmount] = useState('')
  const [transferBank, setTransferBank] = useState('')
  const [transferDate, setTransferDate] = useState(new Date().toISOString().split('T')[0])
  const [transferDesc, setTransferDesc] = useState('')

  // Loan Form
  const [loanType, setLoanType] = useState('received') // 'received' | 'repayment'
  const [loanLenderName, setLoanLenderName] = useState('')
  const [loanSelectedId, setLoanSelectedId] = useState('')
  const [loanAmount, setLoanAmount] = useState('')
  const [loanDate, setLoanDate] = useState(new Date().toISOString().split('T')[0])
  const [loanPaymentMethod, setLoanPaymentMethod] = useState('Cash')
  const [loanBankId, setLoanBankId] = useState('')
  const [loanDesc, setLoanDesc] = useState('')

  const fetchData = async () => {
    try {
      setLoading(true)
      const [bankRes, cashRes, loanRes] = await Promise.all([
        api.get('/bank-accounts'),
        api.get('/fund-sources/cash'),
        api.get('/fund-sources/loans')
      ])
      setBanks(bankRes.data)
      setCashBalance(cashRes.data?.currentBalance || 0)
      setLoans(loanRes.data?.loans || [])
      setError(null)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch treasury position')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleTransfer = async (e) => {
    e.preventDefault()
    if (!transferBank) {
      setError('Please select a bank account')
      return
    }
    try {
      const fromType = transferType === 'deposit' ? 'Cash' : 'Bank'
      const toType = transferType === 'deposit' ? 'Bank' : 'Cash'
      
      await api.post('/finance/transfer', {
        fromType,
        toType,
        amount: Number(transferAmount),
        bankAccountId: transferBank,
        date: transferDate,
        description: transferDesc
      })

      setSuccess(`Funds ${transferType === 'deposit' ? 'deposited to' : 'withdrawn from'} bank successfully`)
      setTransferAmount('')
      setTransferDesc('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Transfer transaction failed')
    }
  }

  const handleLoanAction = async (e) => {
    e.preventDefault()
    if (loanType === 'repayment' && !loanSelectedId) {
      setError('Please select a loan to pay back')
      return
    }
    if (loanPaymentMethod === 'Bank' && !loanBankId) {
      setError('Please select a bank account for processing')
      return
    }

    try {
      const payload = {
        actionType: loanType,
        lenderName: loanType === 'received' ? loanLenderName : undefined,
        loanId: loanType === 'repayment' ? loanSelectedId : undefined,
        amount: Number(loanAmount),
        date: loanDate,
        description: loanDesc,
        paymentMethod: loanPaymentMethod,
        bankAccountId: loanPaymentMethod === 'Bank' ? loanBankId : undefined
      }

      await api.post('/finance/loan-action', payload)
      setSuccess(loanType === 'received' ? 'Loan entry created successfully' : 'Loan repayment recorded')
      
      // Reset loan fields
      setLoanLenderName('')
      setLoanSelectedId('')
      setLoanAmount('')
      setLoanDesc('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Loan transaction failed')
    }
  }

  return (
    <div className="space-y-6 py-6">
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

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Bank & Cash Management</h1>
          <p className="text-slate-500 mt-1">Audit liquid asset registers, carry cash-bank operations, and log debts.</p>
        </div>
        <button 
          onClick={fetchData}
          className="flex items-center gap-2 bg-white text-slate-700 border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Registers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bank Accounts Panel */}
        <div className="glass-card border border-white/20 rounded-3xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <h2 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
              <Landmark size={18} className="text-indigo-600" />
              Bank Accounts Register
            </h2>
            <span className="text-xs text-slate-400 font-semibold uppercase">{banks.length} Accounts</span>
          </div>
          
          <div className="overflow-y-auto max-h-[220px] divide-y divide-slate-50">
            {banks.length === 0 ? (
              <p className="text-center text-slate-400 py-6 text-sm">No bank accounts set up yet.</p>
            ) : (
              banks.map(bank => (
                <div key={bank._id} className="py-3 flex justify-between items-center hover:bg-slate-50/50 rounded-xl px-2">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">{bank.bankName}</h4>
                    <span className="text-xs text-slate-400 block">{bank.accountName} {bank.accountNumber ? `(${bank.accountNumber})` : ''}</span>
                  </div>
                  <span className="font-extrabold text-slate-800 text-base">৳{bank.currentBalance.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Cash & Loan Summary Panel */}
        <div className="glass-card border border-white/20 rounded-3xl p-5 shadow-sm space-y-5">
          {/* Cash box */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Coins size={14} className="text-amber-500" />
              Cash In Hand Box
            </h3>
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-600">Office Drawer</span>
              <span className="text-2xl font-black text-slate-800">৳{cashBalance.toLocaleString()}</span>
            </div>
          </div>

          {/* Active Loans */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Scale size={14} className="text-rose-500" />
              Outstanding Loans
            </h3>
            <div className="max-h-[100px] overflow-y-auto divide-y divide-slate-50">
              {loans.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">No active loans recorded.</p>
              ) : (
                loans.map(loan => (
                  <div key={loan._id} className="py-1.5 flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600">{loan.lenderName}</span>
                    <span className="font-bold text-slate-800">৳{loan.currentBalance.toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Actions forms */}
      {!isReadOnly && (
        <div className="glass-card border border-white/20 rounded-3xl p-6 shadow-sm">
        <div className="flex border-b border-slate-100 pb-3 mb-6">
          <button
            onClick={() => setActiveAction('transfer')}
            className={`pb-2 px-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${activeAction === 'transfer' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <ArrowLeftRight size={16} />
            Cash-Bank Transfer
          </button>
          <button
            onClick={() => setActiveAction('loan')}
            className={`pb-2 px-4 text-sm font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${activeAction === 'loan' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            <Scale size={16} />
            Debts & Loans Ledger
          </button>
        </div>

        {activeAction === 'transfer' ? (
          <form onSubmit={handleTransfer} className="space-y-4 max-w-xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Transfer Action</label>
                <select
                  value={transferType}
                  onChange={e => setTransferType(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
                >
                  <option value="deposit">Deposit Cash into Bank</option>
                  <option value="withdraw">Withdraw Cash from Bank</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={transferDate}
                  onChange={e => setTransferDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Bank Account</label>
                <select
                  required
                  value={transferBank}
                  onChange={e => setTransferBank(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
                >
                  <option value="">-- Choose Account --</option>
                  {banks.map(bank => (
                    <option key={bank._id} value={bank._id}>
                      {bank.bankName} - {bank.accountName} (৳{bank.currentBalance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Amount (৳)</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="0.00"
                  value={transferAmount}
                  onChange={e => setTransferAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Remarks / Transaction Details</label>
              <textarea
                rows="2"
                placeholder="e.g. Deposit excess cash to Gulshan Branch Vault"
                value={transferDesc}
                onChange={e => setTransferDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50 resize-none"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-100 flex items-center gap-2"
            >
              <ArrowLeftRight size={15} />
              Execute Transfer
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoanAction} className="space-y-4 max-w-xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Loan Transaction</label>
                <select
                  value={loanType}
                  onChange={e => setLoanType(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
                >
                  <option value="received">Record New Loan Received</option>
                  <option value="repayment">Record Loan Repayment</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={loanDate}
                  onChange={e => setLoanDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
                />
              </div>
            </div>

            {loanType === 'received' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Lender Name</label>
                <input
                  type="text"
                  required
                  placeholder="Person or Organization name"
                  value={loanLenderName}
                  onChange={e => setLoanLenderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Loan</label>
                <select
                  required
                  value={loanSelectedId}
                  onChange={e => setLoanSelectedId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
                >
                  <option value="">-- Choose Loan --</option>
                  {loans.map(loan => (
                    <option key={loan._id} value={loan._id}>
                      {loan.lenderName} (Original: ৳{loan.amount.toLocaleString()} - Due: ৳{loan.currentBalance.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Source / Dest. Channel</label>
                <select
                  value={loanPaymentMethod}
                  onChange={e => setLoanPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
                >
                  <option value="Cash">Cash In Hand Box</option>
                  <option value="Bank">Bank Account</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Amount (৳)</label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="0.00"
                  value={loanAmount}
                  onChange={e => setLoanAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50"
                />
              </div>
            </div>

            {loanPaymentMethod === 'Bank' && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Bank Account</label>
                <select
                  required
                  value={loanBankId}
                  onChange={e => setLoanBankId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-white cursor-pointer"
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
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Details / Description</label>
              <textarea
                rows="2"
                placeholder="Loan documentation reference or repayment check number"
                value={loanDesc}
                onChange={e => setLoanDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary transition-all bg-slate-50/50 resize-none"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-100 flex items-center gap-2"
            >
              <Plus size={15} />
              Save Record
            </button>
          </form>
        )}
        </div>
      )}
    </div>
  )
}
