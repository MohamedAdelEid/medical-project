import { body } from 'express-validator'

export const setAvailabilityValidation = [
  body('dayOfWeek').isInt({ min: 0, max: 6 }).withMessage('يوم الأسبوع 0-6'),
  body('timeSlots').isArray().withMessage('timeSlots يجب أن يكون مصفوفة'),
  body('timeSlots.*.start').notEmpty().withMessage('وقت البداية مطلوب'),
  body('timeSlots.*.end').notEmpty().withMessage('وقت النهاية مطلوب'),
]
