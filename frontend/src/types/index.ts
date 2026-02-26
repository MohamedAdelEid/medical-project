import type { UserRole } from './enums'

export interface User {
  _id: string
  email: string
  name: string
  phone?: string
  role: UserRole
  isBlocked?: boolean
  isApproved?: boolean
  image?: string
  createdAt?: string
}

export interface Specialty {
  _id: string
  name: string
}

export interface Doctor {
  _id: string
  user: User
  specialty: Specialty
  bio?: string
  contact?: string
}

export interface Patient {
  _id: string
  user: User
}

export interface Appointment {
  _id: string
  patient: Patient
  doctor: Doctor
  date: string
  status: string
  notes?: string
  doctorNotes?: string
  createdAt?: string
}

export interface AvailabilitySlot {
  start: string
  end: string
}

export interface Availability {
  _id: string
  doctor: string
  dayOfWeek: number
  timeSlots: AvailabilitySlot[]
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  errors?: Record<string, string>
}
