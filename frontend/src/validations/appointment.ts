import { z } from 'zod'

export const appointmentSchema = z.object({
  doctorId: z.string().min(1, 'اختر الطبيب'),
  date: z.string().min(1, 'التاريخ مطلوب'),
  notes: z.string().optional(),
})

export type AppointmentFormData = z.infer<typeof appointmentSchema>
