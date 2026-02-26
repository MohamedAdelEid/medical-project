import { httpClient } from './client'
import { ENDPOINTS } from '@/config/endpoints'
import type { ApiResponse } from '@/types'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  name: string
  phone?: string
  role: 'doctor' | 'patient'
  specialtyId?: string
}

export async function login(payload: LoginPayload) {
  const res = await httpClient.post<ApiResponse<{ user: unknown; token: string }>>(
    ENDPOINTS.AUTH.LOGIN,
    payload,
    { raw: true } as { raw?: boolean }
  ) as ApiResponse<{ user: unknown; token: string }>
  if (!res.success) throw new Error(res.message || 'فشل تسجيل الدخول')
  return res
}

export async function register(payload: RegisterPayload) {
  const res = await httpClient.post<ApiResponse<{ user: unknown; token: string }>>(
    ENDPOINTS.AUTH.REGISTER,
    payload,
    { raw: true } as { raw?: boolean }
  ) as ApiResponse<{ user: unknown; token: string }>
  if (!res.success) throw new Error(res.message || 'فشل التسجيل')
  return res
}

export async function getMe() {
  const res = await httpClient.get<ApiResponse<{ user: unknown }>>(ENDPOINTS.AUTH.ME, { raw: true } as { raw?: boolean }) as ApiResponse<{ user: unknown }>
  if (!res.success) throw new Error(res.message)
  return res
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const res = await httpClient.post<unknown>(ENDPOINTS.AUTH.CHANGE_PASSWORD, { currentPassword, newPassword }, { raw: true } as { raw?: boolean }) as ApiResponse<unknown>
  if (!res.success) throw new Error(res.message)
  return res
}

export async function verifyOtp(email: string, otp: string) {
  const res = await httpClient.post<ApiResponse<{ user: unknown; token: string }>>(
    ENDPOINTS.AUTH.VERIFY_OTP,
    { email, otp },
    { raw: true } as { raw?: boolean }
  ) as ApiResponse<{ user: unknown; token: string }>
  if (!res.success) throw new Error(res.message || 'رمز التحقق غير صحيح')
  return res
}
