import { ROUTES } from './routePaths'
import type { UserRole } from '@/types/enums'

export function getRoleDefaultRoute(role: string): string {
  const map: Record<string, string> = {
    admin: ROUTES.ADMIN.DASHBOARD,
    doctor: ROUTES.DOCTOR.DASHBOARD,
    patient: ROUTES.PATIENT.DASHBOARD,
  }
  return map[role] || ROUTES.AUTH.LOGIN
}

export function getRoleRoutes(role: string): string[] {
  const shared = [ROUTES.DASHBOARD.PROFILE, ROUTES.DASHBOARD.SETTINGS]
  const byRole: Record<string, string[]> = {
    admin: [
      ROUTES.ADMIN.DASHBOARD,
      ROUTES.ADMIN.PATIENTS,
      ROUTES.ADMIN.PATIENTS_CREATE,
      ROUTES.ADMIN.DOCTORS,
      ROUTES.ADMIN.DOCTORS_CREATE,
      ROUTES.ADMIN.SPECIALTIES,
      ROUTES.ADMIN.SPECIALTIES_CREATE(''),
      ROUTES.ADMIN.APPOINTMENTS,
      ...shared,
    ],
    doctor: [ROUTES.DOCTOR.DASHBOARD, ROUTES.DOCTOR.AVAILABILITY, ROUTES.DOCTOR.APPOINTMENTS, ...shared],
    patient: [ROUTES.PATIENT.DASHBOARD, ROUTES.PATIENT.DOCTORS, ROUTES.PATIENT.MY_APPOINTMENTS, ...shared],
  }
  return byRole[role] || []
}

export function canRoleAccessRoute(role: string, path: string): boolean {
  const routes = getRoleRoutes(role)
  if (routes.includes(path)) return true
  if (path.startsWith('/dashboard/specialties/') && (path.endsWith('/edit') || path.includes('/edit'))) return role === 'admin'
  if (path.startsWith('/dashboard/patients/')) return role === 'admin'
  if (path.startsWith('/dashboard/doctors/') && path.endsWith('/book')) return role === 'patient'
  if (path.startsWith('/dashboard/doctors/')) return role === 'admin'
  return false
}

export function redirectByRole(role: UserRole): string {
  return getRoleDefaultRoute(role)
}
