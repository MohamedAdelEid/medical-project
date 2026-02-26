import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useAuth } from '@/hooks/useAuth'
import { adminSidebarItems } from '@/config/sidebar/adminSidebarItems'
import { doctorSidebarItems } from '@/config/sidebar/doctorSidebarItems'
import { patientSidebarItems } from '@/config/sidebar/patientSidebarItems'
import { cn } from '@/utils/cn'

const sidebarByRole = {
  admin: adminSidebarItems,
  doctor: doctorSidebarItems,
  patient: patientSidebarItems,
} as const

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth()
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false)
  const role = user?.role ?? 'patient'
  const items = sidebarByRole[role] ?? patientSidebarItems

  return (
    <div className="min-h-screen bg-background flex" dir="rtl">
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>
      <div className={cn('fixed right-0 top-0 z-40', isMobileMenuOpen ? 'block' : 'hidden md:block')}>
        <Sidebar items={items} isCollapsed={isSidebarCollapsed} onToggle={() => setSidebarCollapsed((c) => !c)} onClose={() => setMobileMenuOpen(false)} />
      </div>
      <motion.div
        initial={false}
        animate={{ marginRight: isSidebarCollapsed ? 80 : 280 }}
        transition={{ duration: 0.3 }}
        className="flex-1 flex flex-col min-w-0 hidden md:flex"
      >
        <Header onMobileMenuToggle={() => setMobileMenuOpen((o) => !o)} />
        {user && !user.isApproved && user.role !== 'admin' && (
          <div className="bg-yellow-500/10 border-b border-yellow-500/30 p-3 text-center text-yellow-600 font-medium text-sm">
            حسابك قيد المراجعة حالياً. بعض الميزات قد لا تكون مفعلة حتى تتم الموافقة عليه من قبل الإدارة.
          </div>
        )}
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </motion.div>
      <div className="flex-1 flex flex-col min-w-0 md:hidden">
        <Header onMobileMenuToggle={() => setMobileMenuOpen((o) => !o)} />
        <main className="flex-1 p-4 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
