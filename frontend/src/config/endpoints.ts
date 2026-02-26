const API = '/api'

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${API}/auth/login`,
    REGISTER: `${API}/auth/register`,
    ME: `${API}/auth/me`,
    CHANGE_PASSWORD: `${API}/auth/change-password`,
    VERIFY_OTP: `${API}/auth/verify-otp`,
  },
  ADMIN: {
    USERS: `${API}/admin/users`,
    USER_BY_ID: (id: string) => `${API}/admin/users/${id}`,
    USERS_BULK: `${API}/admin/users/bulk`,
    APPOINTMENTS: `${API}/admin/appointments`,
    APPOINTMENTS_BULK: `${API}/admin/appointments/bulk`,
    APPOINTMENT_BY_ID: (id: string) => `${API}/admin/appointments/${id}`,
  },
  DOCTORS: `${API}/doctors`,
  DOCTOR_PROFILE: `${API}/doctors/profile`,
  PATIENT_PROFILE: `${API}/patient/profile`,
  APPOINTMENTS: {
    BASE: `${API}/appointments`,
    MY: `${API}/appointments/my`,
    CANCEL: (id: string) => `${API}/appointments/${id}/cancel`,
    RESCHEDULE: (id: string) => `${API}/appointments/${id}/reschedule`,
    STATS: `${API}/appointments/stats`,
    PATIENT_STATS: `${API}/appointments/patient-stats`,
  },
  SPECIALTIES: `${API}/specialties`,
  AVAILABILITY: {
    MY: `${API}/availability/my`,
    BY_DOCTOR: (id: string) => `${API}/availability/doctor/${id}`,
    SLOTS: (doctorId: string, date: string) => `${API}/availability/slots/${doctorId}?date=${date}`,
  },
}
