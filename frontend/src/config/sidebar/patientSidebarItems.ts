import { LayoutDashboard, Stethoscope, Calendar, UserCircle, Settings, LogOut } from 'lucide-react'
import { ROUTES } from '@/routes/routePaths'

export const patientSidebarItems = {
  main: [
    { id: 'dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', href: ROUTES.PATIENT.DASHBOARD },
    { id: 'doctors', icon: Stethoscope, label: 'الأطباء', href: ROUTES.PATIENT.DOCTORS },
    { id: 'appointments', icon: Calendar, label: 'مواعيدي', href: ROUTES.PATIENT.MY_APPOINTMENTS },
  ],
  secondary: [
    { id: 'profile', icon: UserCircle, label: 'الملف الشخصي', href: ROUTES.DASHBOARD.PROFILE },
    { id: 'settings', icon: Settings, label: 'الإعدادات', href: ROUTES.DASHBOARD.SETTINGS },
    { id: 'logout', icon: LogOut, label: 'تسجيل الخروج', href: '#', danger: true },
  ],
}
