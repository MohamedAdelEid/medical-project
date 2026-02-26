import { Router } from 'express'
import { create, getMyAppointments, updateStatus, cancel } from '../controllers/appointments.controller.js'
import { createAppointmentValidation, updateAppointmentValidation } from '../validations/appointment.validation.js'
import { handleValidation } from '../validations/common.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(authMiddleware)

router.post('/', createAppointmentValidation, handleValidation, create)
router.get('/my', getMyAppointments)
router.patch('/:id', updateAppointmentValidation, handleValidation, updateStatus)
router.post('/:id/cancel', cancel)

export default router
