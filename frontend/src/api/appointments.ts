import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { Appointment } from '@/types'

export async function createAppointment(body: { doctorId: string; date: string; notes?: string }) {
  return httpClient.post<Appointment>(ENDPOINTS.APPOINTMENTS.BASE, body)
}

export async function getMyAppointments() {
  return httpClient.get<{ appointments: Appointment[] }>(ENDPOINTS.APPOINTMENTS.MY)
}

export async function updateAppointmentStatus(id: string, body: { status?: string; notes?: string }) {
  return httpClient.patch<Appointment>(`${ENDPOINTS.APPOINTMENTS.BASE}/${id}`, body)
}

export async function cancelAppointment(id: string) {
  return httpClient.post<Appointment>(ENDPOINTS.APPOINTMENTS.CANCEL(id))
}
