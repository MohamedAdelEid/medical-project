import { LayoutDashboard, Calendar, UserCircle, Settings, LogOut } from 'lucide-react'
import { ROUTES } from '@/routes/routePaths'

export const doctorSidebarItems = {
  main: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', href: ROUTES.DOCTOR.DASHBOARD },
    { id: 'availability', icon: Calendar, label: 'الجدول', href: ROUTES.DOCTOR.AVAILABILITY },
    { id: 'appointments', icon: Calendar, label: 'مواعيدي', href: ROUTES.DOCTOR.APPOINTMENTS },
  ],
  secondary: [
    { id: 'profile', icon: UserCircle, label: 'الملف الشخصي', href: ROUTES.DASHBOARD.PROFILE },
    { id: 'settings', icon: Settings, label: 'الإعدادات', href: ROUTES.DASHBOARD.SETTINGS },
    { id: 'logout', icon: LogOut, label: 'تسجيل الخروج', href: '#', danger: true },
  ],
}
