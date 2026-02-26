import { Router } from 'express'
import { getMine, setAvailability, getByDoctorId } from '../controllers/availability.controller.js'
import { setAvailabilityValidation } from '../validations/availability.validation.js'
import { handleValidation } from '../validations/common.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { requireRole } from '../middlewares/role.middleware.js'

const router = Router()

router.get('/doctor/:doctorId', getByDoctorId)

router.get('/my', authMiddleware, requireRole('doctor'), getMine)
router.post('/my', authMiddleware, requireRole('doctor'), setAvailabilityValidation, handleValidation, setAvailability)

export default router
