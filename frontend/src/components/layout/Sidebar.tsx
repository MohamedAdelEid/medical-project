import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'
import { useAuth } from '@/hooks/useAuth'

type SidebarItem = { id: string; icon: React.ComponentType<{ className?: string }>; label: string; href: string; danger?: boolean }
type SidebarItems = { main: SidebarItem[]; secondary: SidebarItem[] }

interface SidebarProps {
  items: SidebarItems
  isCollapsed: boolean
  onToggle: () => void
  onClose?: () => void
}

export function Sidebar({ items, isCollapsed, onToggle, onClose }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const handleClick = (item: SidebarItem) => {
    if (item.id === 'logout') { logout(); return }
    if (item.href && item.href !== '#') navigate(item.href)
    onClose?.()
  }

  const isActive = (href: string) => location.pathname === href || (href !== '/dashboard' && location.pathname.startsWith(href))

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3 }}
      className={cn('fixed right-0 top-0 z-40 h-screen bg-sidebar border-l border-border flex flex-col')}
    >
      <div className="p-4 border-b border-border flex items-center justify-between h-14">
        <span className={cn('font-semibold', isCollapsed && 'hidden')}>المشروع الطبي</span>
        <button type="button" onClick={() => { onToggle(); onClose?.(); }} className="p-2 rounded hover:bg-accent">
          {isCollapsed ? '»' : '«'}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 pt-4">
        {items.main.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item)}
              className={cn(
                'w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive(item.href) ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                isCollapsed && 'justify-center'
              )}
            >
              <Icon className="size-5 shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          )
        })}
        <div className="my-4 border-t border-border" />
        {items.secondary.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item)}
              className={cn(
                'w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                item.danger ? 'text-destructive hover:bg-destructive/10' : 'hover:bg-accent',
                isCollapsed && 'justify-center'
              )}
            >
              <Icon className="size-5 shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>
    </motion.aside>
  )
}
