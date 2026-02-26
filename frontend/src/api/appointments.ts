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
  return httpClient.post<any>(ENDPOINTS.APPOINTMENTS.CANCEL(id), undefined, { raw: true })
}

export async function rescheduleAppointment(id: string, body: { date: string }) {
  return httpClient.post<Appointment>(ENDPOINTS.APPOINTMENTS.RESCHEDULE(id), body)
}

export async function getDoctorStats() {
  return httpClient.get<{
    total: number
    today: number
    pending: number
    confirmed: number
    completed: number
    cancelled: number
  }>(ENDPOINTS.APPOINTMENTS.STATS)
}
export async function getPatientStats() {
  return httpClient.get<{
    total: number
    pending: number
    confirmed: number
    completed: number
    cancelled: number
    cancellation_request: number
  }>(ENDPOINTS.APPOINTMENTS.PATIENT_STATS)
}
