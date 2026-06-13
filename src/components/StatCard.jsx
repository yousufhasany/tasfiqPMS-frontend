import React from 'react'
import { motion } from 'framer-motion'

export default function StatCard({ title, value, icon, color = 'bg-white' }){
  // Map old color classes to modern premium gradients
  let gradient = 'from-slate-500 to-slate-600'
  if (color.includes('green')) gradient = 'from-emerald-500 to-teal-500'
  else if (color.includes('blue')) gradient = 'from-cyan-500 to-blue-500'
  else if (color.includes('indigo')) gradient = 'from-indigo-500 to-violet-500'
  else if (color.includes('purple')) gradient = 'from-fuchsia-500 to-purple-500'
  else if (color.includes('white')) gradient = 'from-indigo-500 to-violet-500'

  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 18 }}
      className="glass-card p-5 rounded-2xl border border-white/20 shadow-sm relative overflow-hidden flex items-center justify-between"
    >
      <div className="flex-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">{title}</div>
        <div className="text-2xl font-extrabold text-slate-800 tracking-tight">{value}</div>
      </div>
      
      {icon && (
        <div className={`p-3.5 bg-gradient-to-tr ${gradient} rounded-xl text-white shadow-md shadow-indigo-100/30 flex items-center justify-center`}>
          {icon}
        </div>
      )}
    </motion.div>
  )
}
