import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { User } from '@/types'

export async function updatePatientProfile(body: { name?: string; phone?: string }) {
  const u = await httpClient.patch<User>(ENDPOINTS.PATIENT_PROFILE, body)
  return u
}
