import { Router } from 'express'
import { register, login, me, changePassword, verifyOtp } from '../controllers/auth.controller.js'
import { registerValidation, loginValidation, changePasswordValidation } from '../validations/auth.validation.js'
import { handleValidation } from '../validations/common.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

router.post('/register', registerValidation, handleValidation, register)
router.post('/login', loginValidation, handleValidation, login)
router.post('/verify-otp', verifyOtp)
router.get('/me', authMiddleware, me)
router.post('/change-password', authMiddleware, changePasswordValidation, handleValidation, changePassword)

export default router
