import { body } from 'express-validator'

export const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('البريد الإلكتروني غير صحيح'),
  body('password').isLength({ min: 6 }).withMessage('كلمة المرور 6 أحرف على الأقل'),
  body('name').trim().isLength({ min: 2 }).withMessage('الاسم مطلوب'),
  body('phone').optional().trim(),
  body('role').isIn(['doctor', 'patient']).withMessage('الدور غير صحيح'),
  body('specialtyId').optional().isMongoId().withMessage('معرف التخصص غير صحيح'),
]

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('البريد الإلكتروني مطلوب'),
  body('password').notEmpty().withMessage('كلمة المرور مطلوبة'),
]

export const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('كلمة المرور الحالية مطلوبة'),
  body('newPassword').isLength({ min: 6 }).withMessage('كلمة المرور الجديدة 6 أحرف على الأقل'),
]
