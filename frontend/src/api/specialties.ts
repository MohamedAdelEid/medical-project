import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { Specialty } from '@/types'

export async function getSpecialties() {
  return httpClient.get<Specialty[]>(ENDPOINTS.SPECIALTIES)
}

export async function createSpecialty(body: { name: string }) {
  return httpClient.post<Specialty>(ENDPOINTS.SPECIALTIES, body)
}

export async function updateSpecialty(id: string, body: { name: string }) {
  return httpClient.patch<Specialty>(`${ENDPOINTS.SPECIALTIES}/${id}`, body)
}

export async function deleteSpecialty(id: string) {
  return httpClient.delete<void>(`${ENDPOINTS.SPECIALTIES}/${id}`)
}
