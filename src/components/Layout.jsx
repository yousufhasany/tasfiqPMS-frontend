import React from 'react'
import Navbar from './Navbar'
import { motion } from 'framer-motion'

export default function Layout({ children }){
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 relative overflow-x-hidden">
      <div className="hidden md:block absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-br from-indigo-300/20 to-violet-300/20 dark:from-indigo-950/30 dark:to-violet-950/20 blur-[120px] -z-10 animate-pulse-slow" />
      <div className="hidden md:block absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-cyan-300/20 to-blue-300/20 dark:from-cyan-950/20 dark:to-blue-950/30 blur-[120px] -z-10 animate-pulse-slow-reverse" />

      <Navbar />
      <motion.main 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto p-4 sm:p-6"
      >
        {children}
      </motion.main>
    </div>
  )
}
