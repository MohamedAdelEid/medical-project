import { z } from 'zod'

export const timeSlotSchema = z.object({
  start: z.string().min(1, 'وقت البداية مطلوب'),
  end: z.string().min(1, 'وقت النهاية مطلوب'),
})

export const availabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  timeSlots: z.array(timeSlotSchema),
})

export type AvailabilityFormData = z.infer<typeof availabilitySchema>
