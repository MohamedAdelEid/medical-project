import { LayoutDashboard, Users, Stethoscope, Calendar, UserCircle, Settings, LogOut } from 'lucide-react'
import { ROUTES } from '@/routes/routePaths'

export const adminSidebarItems = {
  main: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', href: ROUTES.ADMIN.DASHBOARD },
    { id: 'patients', icon: Users, label: 'المرضى', href: ROUTES.ADMIN.PATIENTS },
    { id: 'doctors', icon: Stethoscope, label: 'الأطباء', href: ROUTES.ADMIN.DOCTORS },
    { id: 'specialties', icon: Stethoscope, label: 'التخصصات', href: ROUTES.ADMIN.SPECIALTIES },
    { id: 'appointments', icon: Calendar, label: 'المواعيد', href: ROUTES.ADMIN.APPOINTMENTS },
  ],
  secondary: [
    { id: 'profile', icon: UserCircle, label: 'الملف الشخصي', href: ROUTES.DASHBOARD.PROFILE },
    { id: 'settings', icon: Settings, label: 'الإعدادات', href: ROUTES.DASHBOARD.SETTINGS },
    { id: 'logout', icon: LogOut, label: 'تسجيل الخروج', href: '#', danger: true },
  ],
}
