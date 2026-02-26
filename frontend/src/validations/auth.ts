import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'البريد الإلكتروني مطلوب').email('البريد غير صحيح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

export const registerSchema = z.object({
  email: z.string().min(1, 'البريد مطلوب').email('البريد غير صحيح'),
  password: z.string().min(6, 'كلمة المرور 6 أحرف على الأقل'),
  name: z.string().min(2, 'الاسم مطلوب'),
  phone: z.string().optional(),
  role: z.enum(['doctor', 'patient']),
  specialtyId: z.string().optional(),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
