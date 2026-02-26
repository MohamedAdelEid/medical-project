import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { Availability } from '@/types'

export async function getMyAvailability() {
  return httpClient.get<Availability[]>(ENDPOINTS.AVAILABILITY.MY)
}

export async function getAvailabilityByDoctor(doctorId: string) {
  return httpClient.get<Availability[]>(ENDPOINTS.AVAILABILITY.BY_DOCTOR(doctorId))
}

export async function setMyAvailability(body: { dayOfWeek: number; timeSlots: { start: string; end: string }[] }) {
  return httpClient.post<Availability>(ENDPOINTS.AVAILABILITY.MY, body)
}

export async function getFreeSlots(doctorId: string, date: string) {
  return httpClient.get<{ start: string; end: string; isBooked: boolean }[]>(ENDPOINTS.AVAILABILITY.SLOTS(doctorId, date))
}
