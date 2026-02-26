import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { User } from '@/types'

export interface UsersListResponse {
  users: User[]
  total: number
  totalPages: number
}

export async function getAdminUsers(params?: { page?: number; limit?: number; role?: string; search?: string; isBlocked?: string }) {
  const sp = new URLSearchParams()
  if (params?.page) sp.set('page', String(params.page))
  if (params?.limit) sp.set('limit', String(params.limit))
  if (params?.role) sp.set('role', params.role)
  if (params?.search) sp.set('search', params.search)
  if (params?.isBlocked !== undefined) sp.set('isBlocked', params.isBlocked)
  const q = sp.toString()
  return httpClient.get<UsersListResponse>(`${ENDPOINTS.ADMIN.USERS}${q ? `?${q}` : ''}`)
}

export async function getAdminUserById(id: string) {
  return httpClient.get<User & { doctorProfile?: { specialty: { _id: string; name: string }; bio?: string; contact?: string }; patientProfile?: unknown }>(ENDPOINTS.ADMIN.USER_BY_ID(id))
}

export async function approveOrBlockUser(id: string, body: { isApproved?: boolean; isBlocked?: boolean }) {
  return httpClient.patch<User>(ENDPOINTS.ADMIN.USER_BY_ID(id), body)
}

export async function bulkApproveOrBlock(body: { ids: string[]; isApproved?: boolean; isBlocked?: boolean }) {
  return httpClient.patch<{ count: number }>(ENDPOINTS.ADMIN.USERS_BULK, body)
}

export async function bulkDeleteUsers(ids: string[]) {
  return httpClient.delete<{ count: number }>(ENDPOINTS.ADMIN.USERS_BULK, { data: { ids } })
}

export interface CreateUserByAdminPayload {
  email: string
  password: string
  name: string
  phone?: string
  role: 'doctor' | 'patient'
  specialtyId?: string
}

export async function createUserByAdmin(payload: CreateUserByAdminPayload) {
  return httpClient.post<User>(ENDPOINTS.ADMIN.USERS, payload)
}

export async function updateUserByAdmin(id: string, payload: { name?: string; phone?: string; specialtyId?: string; bio?: string; contact?: string }) {
  return httpClient.put<User>(ENDPOINTS.ADMIN.USER_BY_ID(id), payload)
}

export async function getAdminAppointments(params?: { page?: number; limit?: number; status?: string; search?: string }) {
  const sp = new URLSearchParams()
  if (params?.page) sp.set('page', String(params.page))
  if (params?.limit) sp.set('limit', String(params.limit))
  if (params?.status) sp.set('status', params.status)
  if (params?.search) sp.set('search', params.search)
  const q = sp.toString()
  return httpClient.get<{ appointments: AppointmentListItem[]; total: number; totalPages: number }>(`${ENDPOINTS.ADMIN.APPOINTMENTS}${q ? `?${q}` : ''}`)
}

export interface AppointmentListItem {
  _id: string
  date: string
  status: string
  notes?: string
  doctor?: { _id: string; user?: { name?: string }; specialty?: { name?: string } }
  patient?: { _id: string; user?: { name?: string } }
}

export async function bulkUpdateAppointments(ids: string[], status: string) {
  return httpClient.patch<{ count: number }>(ENDPOINTS.ADMIN.APPOINTMENTS_BULK, { ids, status })
}

export async function bulkDeleteAppointments(ids: string[]) {
  return httpClient.delete<{ count: number }>(ENDPOINTS.ADMIN.APPOINTMENTS_BULK, { data: { ids } })
}

export async function updateAppointmentStatus(id: string, status: string) {
  return httpClient.patch<AppointmentListItem>(ENDPOINTS.ADMIN.APPOINTMENT_BY_ID(id), { status })
}

export interface DashboardStats {
  totalUsers: number
  totalDoctors: number
  totalPatients: number
  totalSpecialties: number
  totalAppointments: number
  appointmentsByStatus: { pending: number; confirmed: number; completed: number; cancelled: number }
  last7DaysChart: { date: string; count: number; مواعيد: number }[]
  recentAppointments: RecentAppointment[]
}

export interface RecentAppointment {
  _id: string
  date: string
  status: string
  doctor?: { user?: { name?: string } }
  patient?: { user?: { name?: string } }
}

export async function getDashboardStats() {
  return httpClient.get<DashboardStats>(`${ENDPOINTS.ADMIN.USERS.replace('/users', '')}/dashboard-stats`)
}
