import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { Doctor } from '@/types'

export interface DoctorsListResponse {
  doctors: Doctor[]
  total: number
  totalPages: number
}

export async function getDoctors(params?: { page?: number; limit?: number; specialtyId?: string; search?: string }) {
  const sp = new URLSearchParams()
  if (params?.page) sp.set('page', String(params.page))
  if (params?.limit) sp.set('limit', String(params.limit))
  if (params?.specialtyId) sp.set('specialtyId', params.specialtyId)
  if (params?.search) sp.set('search', params.search)
  const q = sp.toString()
  return httpClient.get<DoctorsListResponse>(`${ENDPOINTS.DOCTORS}${q ? `?${q}` : ''}`)
}

export async function getDoctor(id: string) {
  return httpClient.get<Doctor>(`${ENDPOINTS.DOCTORS}/${id}`)
}

export async function updateDoctorProfile(body: { name?: string; phone?: string; bio?: string; contact?: string; specialtyId?: string }) {
  return httpClient.patch<Doctor>(ENDPOINTS.DOCTOR_PROFILE, body)
}
