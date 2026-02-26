import { body, param } from 'express-validator'

export const createAppointmentValidation = [
  body('doctorId').isMongoId().withMessage('معرف الطبيب غير صحيح'),
  body('date').isISO8601().withMessage('التاريخ غير صحيح'),
  body('notes').optional().trim(),
]

export const updateAppointmentValidation = [
  param('id').isMongoId().withMessage('معرف الموعد غير صحيح'),
  body('status').optional().isIn(['pending', 'confirmed', 'completed', 'cancelled']).withMessage('حالة غير صحيحة'),
  body('notes').optional().trim(),
]

export const rescheduleAppointmentValidation = [
  param('id').isMongoId().withMessage('معرف الموعد غير صحيح'),
  body('date').isISO8601().withMessage('التاريخ غير صحيح'),
]
