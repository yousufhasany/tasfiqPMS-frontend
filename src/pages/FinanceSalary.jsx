import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Search, 
  Users, 
  DollarSign, 
  Lock, 
  X, 
  Check, 
  Calendar,
  Wallet,
  Landmark
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function FinanceSalary() {
  const { user } = useAuth()
  const [employees, setEmployees] = useState([])
  const [payments, setPayments] = useState([])
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  // Tabs: 'payments' | 'employees'
  const [activeTab, setActiveTab] = useState('payments')
  const [search, setSearch] = useState('')

  // Modals
  const [isEmpModalOpen, setIsEmpModalOpen] = useState(false)
  const [isPayModalOpen, setIsPayModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null) // { type: 'employee'|'payment', id }

  // Employee Form Fields
  const [empName, setEmpName] = useState('')
  const [empDesignation, setEmpDesignation] = useState('')
  const [empSalary, setEmpSalary] = useState('')

  // Payment Form Fields
  const [payEmployee, setPayEmployee] = useState('')
  const [payAmount, setPayAmount] = useState('')
  const [payDate, setPayDate] = useState(new Date().toISOString().split('T')[0])
  const [payMethod, setPayMethod] = useState('Cash')
  const [payBank, setPayBank] = useState('')
  const [payNotes, setPayNotes] = useState('')

  const fetchData = async () => {
    try {
      setLoading(true)
      const [empRes, payRes, bankRes] = await Promise.all([
        api.get('/finance/employees'),
        api.get('/finance/salaries'),
        api.get('/bank-accounts')
      ])
      setEmployees(empRes.data)
      setPayments(payRes.data)
      setBanks(bankRes.data)
      setError(null)
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to fetch salary data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const resetEmpForm = () => {
    setEmpName('')
    setEmpDesignation('')
    setEmpSalary('')
    setEditingItem(null)
  }

  const resetPayForm = () => {
    setPayEmployee('')
    setPayAmount('')
    setPayDate(new Date().toISOString().split('T')[0])
    setPayMethod('Cash')
    setPayBank('')
    setPayNotes('')
    setEditingItem(null)
  }

  const handleOpenEditEmp = (emp) => {
    setEditingItem({ type: 'employee', id: emp._id })
    setEmpName(emp.name)
    setEmpDesignation(emp.designation)
    setEmpSalary(emp.monthlySalary)
    setIsEmpModalOpen(true)
  }

  const handleOpenEditPay = (pay) => {
    setEditingItem({ type: 'payment', id: pay._id })
    setPayEmployee(pay.employee?._id || '')
    setPayAmount(pay.amount)
    setPayDate(new Date(pay.paymentDate).toISOString().split('T')[0])
    setPayMethod(pay.paymentMethod)
    setPayBank(pay.bankAccount?._id || '')
    setPayNotes(pay.notes || '')
    setIsPayModalOpen(true)
  }

  const handleSaveEmployee = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        name: empName,
        designation: empDesignation,
        monthlySalary: Number(empSalary)
      }

      if (editingItem && editingItem.type === 'employee') {
        await api.put(`/finance/employees/${editingItem.id}`, payload)
        setSuccess('Employee details updated successfully')
      } else {
        await api.post('/finance/employees', payload)
        setSuccess('New employee registered successfully')
      }
      setIsEmpModalOpen(false)
      resetEmpForm()
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to save employee profile')
    }
  }

  const handleSavePayment = async (e) => {
    e.preventDefault()
    if (!payEmployee) {
      setError('Please select an employee')
      return
    }
    if ((payMethod === 'Bank' || payMethod === 'Mobile Banking') && !payBank) {
      setError('Please select a bank account for processing')
      return
    }

    try {
      const payload = {
        employee: payEmployee,
        amount: Number(payAmount),
        paymentDate: payDate,
        paymentMethod: payMethod,
        bankAccount: payBank || null,
        notes: payNotes
      }

      if (editingItem && editingItem.type === 'payment') {
        await api.put(`/finance/salaries/${editingItem.id}`, payload)
        setSuccess('Salary payment details updated')
      } else {
        await api.post('/finance/salaries', payload)
        setSuccess('Salary payment recorded successfully')
      }
      setIsPayModalOpen(false)
      resetPayForm()
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to process salary payment')
    }
  }

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee profile?')) return
    try {
      await api.delete(`/finance/employees/${id}`)
      setSuccess('Employee deleted successfully')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete employee')
    }
  }

  const handleDeletePayment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this salary payment log?')) return
    try {
      await api.delete(`/finance/salaries/${id}`)
      setSuccess('Salary payment entry removed')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to delete payment entry')
    }
  }

  // Filter lists
  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.designation.toLowerCase().includes(search.toLowerCase())
  )

  const filteredPayments = payments.filter(pay => 
    (pay.employee?.name && pay.employee.name.toLowerCase().includes(search.toLowerCase())) ||
    pay.paymentMethod.toLowerCase().includes(search.toLowerCase()) ||
    (pay.notes && pay.notes.toLowerCase().includes(search.toLowerCase()))
  )

  const handleEmployeeSelectChange = (e) => {
    const empId = e.target.value
    setPayEmployee(empId)
    const selectedEmp = employees.find(emp => emp._id === empId)
    if (selectedEmp) {
      setPayAmount(selectedEmp.monthlySalary)
    } else {
      setPayAmount('')
    }
  }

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
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800">Employee Salary Management</h1>
          <p className="text-slate-500 mt-1">Manage office staff contracts and record salaries monthly payments.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button
            onClick={() => { resetEmpForm(); setIsEmpModalOpen(true); }}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-white text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95"
          >
            <Users size={16} className="text-primary" />
            <span>Add Employee</span>
          </button>
          <button
            onClick={() => { resetPayForm(); setIsPayModalOpen(true); }}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md shadow-indigo-100"
          >
            <DollarSign size={16} />
            <span>Pay Salary</span>
          </button>
        </div>
      </div>

      {/* Tabs and search bar */}
      <div className="glass-card border border-white/20 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div className="flex bg-slate-100 rounded-xl p-1 border border-slate-200/50 self-start">
            <button
              onClick={() => setActiveTab('payments')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'payments' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Salary Payments Log
            </button>
            <button
              onClick={() => setActiveTab('employees')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${activeTab === 'employees' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Employees Directory
            </button>
          </div>

          <div className="relative flex-1 md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder={activeTab === 'payments' ? "Search by employee name, notes..." : "Search employee name, designation..."}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm border border-slate-200 bg-slate-50/50 outline-none focus:bg-white focus:border-primary transition-all"
            />
          </div>
        </div>

        {/* Tab content */}
        <div className="overflow-x-auto">
          {activeTab === 'payments' ? (
            loading ? (
              <p className="text-center text-slate-400 py-8 text-sm">Loading payment history...</p>
            ) : filteredPayments.length === 0 ? (
              <p className="text-center text-slate-400 py-8 text-sm">No payroll payment logs recorded yet.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pl-3">Payment Date</th>
                    <th className="pb-3">Employee Name</th>
                    <th className="pb-3">Designation</th>
                    <th className="pb-3">Payment Method</th>
                    <th className="pb-3">Source / Remarks</th>
                    <th className="pb-3 text-right">Amount Paid</th>
                    <th className="pb-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {filteredPayments.map(pay => (
                    <tr key={pay._id} className="hover:bg-slate-50/45 transition-colors">
                      <td className="py-3.5 pl-3 text-slate-500 font-medium">
                        {new Date(pay.paymentDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="py-3.5 font-bold text-slate-800">{pay.employee?.name || 'Deleted Employee'}</td>
                      <td className="py-3.5 text-slate-500">{pay.employee?.designation || '-'}</td>
                      <td className="py-3.5 text-slate-600">
                        <span className="flex items-center gap-1.5">
                          {pay.paymentMethod === 'Cash' ? <Wallet size={14} className="text-sky-500" /> : <Landmark size={14} className="text-purple-500" />}
                          {pay.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-500 max-w-[200px] truncate">
                        {pay.paymentMethod !== 'Cash' && pay.bankAccount 
                          ? `${pay.bankAccount.bankName} (${pay.bankAccount.accountName})` 
                          : pay.notes || '-'}
                      </td>
                      <td className="py-3.5 text-right font-extrabold text-slate-800">৳{pay.amount.toLocaleString()}</td>
                      <td className="py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          {canModify(pay) ? (
                            <>
                              <button
                                onClick={() => handleOpenEditPay(pay)}
                                className="p-1.5 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition-all"
                                title="Edit Pay Entry"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeletePayment(pay._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                title="Delete Pay Entry"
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
            )
          ) : (
            loading ? (
              <p className="text-center text-slate-400 py-8 text-sm">Loading employees list...</p>
            ) : filteredEmployees.length === 0 ? (
              <p className="text-center text-slate-400 py-8 text-sm">No employees registered on database.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pl-3">Employee Name</th>
                    <th className="pb-3">Designation</th>
                    <th className="pb-3 text-right">Standard Monthly Salary</th>
                    <th className="pb-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-sm">
                  {filteredEmployees.map(emp => (
                    <tr key={emp._id} className="hover:bg-slate-50/45 transition-colors">
                      <td className="py-3.5 pl-3 font-bold text-slate-800">{emp.name}</td>
                      <td className="py-3.5 text-slate-500 font-medium">{emp.designation}</td>
                      <td className="py-3.5 text-right font-extrabold text-slate-800">৳{emp.monthlySalary.toLocaleString()}</td>
                      <td className="py-3.5">
                        <div className="flex items-center justify-center gap-1">
                          {canModify(emp) ? (
                            <>
                              <button
                                onClick={() => handleOpenEditEmp(emp)}
                                className="p-1.5 text-slate-400 hover:text-primary hover:bg-indigo-50 rounded-lg transition-all"
                                title="Edit Details"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteEmployee(emp._id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                title="Delete Profile"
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
            )
          )}
        </div>
      </div>

      {/* ADD/EDIT EMPLOYEE MODAL */}
      {isEmpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Edit Employee Info' : 'Register New Employee'}
              </h2>
              <button onClick={() => { setIsEmpModalOpen(false); resetEmpForm(); }} className="p-1.5 hover:bg-slate-50 rounded-lg"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSaveEmployee} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Employee Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full name of staff"
                  value={empName}
                  onChange={e => setEmpName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Designation</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Finance Intern, Senior Accountant"
                  value={empDesignation}
                  onChange={e => setEmpDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Monthly Salary (৳)</label>
                <input
                  type="number"
                  required
                  min="100"
                  placeholder="Standard monthly scale amount"
                  value={empSalary}
                  onChange={e => setEmpSalary(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsEmpModalOpen(false); resetEmpForm(); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  {editingItem ? 'Save Changes' : 'Register Employee'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* PAY SALARY MODAL */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">
                {editingItem ? 'Edit Salary Payment' : 'Record Salary Payment'}
              </h2>
              <button onClick={() => { setIsPayModalOpen(false); resetPayForm(); }} className="p-1.5 hover:bg-slate-50 rounded-lg"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSavePayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Employee</label>
                <select
                  required
                  disabled={!!editingItem}
                  value={payEmployee}
                  onChange={handleEmployeeSelectChange}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-white cursor-pointer disabled:bg-slate-50 disabled:cursor-not-allowed"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.name} ({emp.designation})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Payment Date</label>
                  <input
                    type="date"
                    required
                    value={payDate}
                    onChange={e => setPayDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Payment Method</label>
                  <select
                    value={payMethod}
                    onChange={e => setPayMethod(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-white cursor-pointer"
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
                    placeholder="0.00"
                    value={payAmount}
                    onChange={e => setPayAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                  />
                </div>
              </div>

              {(payMethod === 'Bank' || payMethod === 'Mobile Banking') && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Debit Bank Account</label>
                  <select
                    required
                    value={payBank}
                    onChange={e => setPayBank(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-white cursor-pointer"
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
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Notes / Remarks</label>
                <textarea
                  rows="3"
                  placeholder="e.g. July Salary payment"
                  value={payNotes}
                  onChange={e => setPayNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-600 transition-all bg-slate-50/50 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsPayModalOpen(false); resetPayForm(); }}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  {editingItem ? 'Save Updates' : 'Process Payment'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
