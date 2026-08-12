import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Building2, Briefcase, ArrowRight, Coins } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ModulesHome() {
  const { user, switchModule } = useAuth()
  const navigate = useNavigate()

  const handleSelect = (moduleName, path) => {
    switchModule(moduleName)
    navigate(path)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 80, damping: 15 } }
  }

  const role = (user?.role || '').toLowerCase()

  return (
    <div className="min-h-[80vh] flex flex-col justify-center items-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-2xl mb-12 space-y-3"
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-800">
          Select Management Module
        </h1>
        <p className="text-slate-500 text-sm sm:text-base">
          Choose a workspace to manage real-estate holdings, project operations, or office financials.
        </p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid md:grid-cols-3 gap-6 w-full max-w-6xl"
      >
        {/* Card 1: Property Management */}
        {role !== 'admin2' && (
          <motion.div
            variants={itemVariants}
            whileHover={{ y: -6, scale: 1.02 }}
            onClick={() => handleSelect('property', '/dashboard')}
            className="glass-card cursor-pointer border border-white/20 p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all relative overflow-hidden group flex flex-col justify-between min-h-[300px]"
          >
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 to-violet-500" />
            
            <div>
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform shadow-inner">
                <Building2 size={28} />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-primary transition-colors">
                Property Management
              </h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                Track real-estate inventories, lease details, tenant registrations, rent schedules, and payment collections.
              </p>
            </div>

            <div className="flex items-center gap-2 text-primary font-semibold text-sm mt-8 pt-4 border-t border-slate-100">
              <span>Enter Module</span>
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" />
            </div>
          </motion.div>
        )}

        {/* Card 2: Office Management */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6, scale: 1.02 }}
          onClick={() => handleSelect('office', '/office-dashboard')}
          className="glass-card cursor-pointer border border-white/20 p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all relative overflow-hidden group flex flex-col justify-between min-h-[300px]"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
          
          <div>
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 transition-transform shadow-inner">
              <Briefcase size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-emerald-600 transition-colors">
              Office Management
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Supervise office development projects, assign managers, track progress logs, review transaction request claims, and approve balances.
            </p>
          </div>

          <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm mt-8 pt-4 border-t border-slate-100">
            <span>Enter Module</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" />
          </div>
        </motion.div>

        {/* Card 3: Finance Management */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -6, scale: 1.02 }}
          onClick={() => handleSelect('finance', '/finance-dashboard')}
          className="glass-card cursor-pointer border border-white/20 p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all relative overflow-hidden group flex flex-col justify-between min-h-[300px]"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          
          <div>
            <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center text-violet-600 mb-6 group-hover:scale-110 transition-transform shadow-inner">
              <Coins size={28} />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-3 group-hover:text-violet-600 transition-colors">
              Finance Management
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Track office daily incomes, categorize expenses, handle salary accounts, process bank/cash transfers, and generate detailed reports.
            </p>
          </div>

          <div className="flex items-center gap-2 text-violet-600 font-semibold text-sm mt-8 pt-4 border-t border-slate-100">
            <span>Enter Module</span>
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
