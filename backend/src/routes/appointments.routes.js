import { Router } from 'express'
import { create, getMyAppointments, updateStatus, cancel, reschedule, getDoctorStats, getPatientStats } from '../controllers/appointments.controller.js'
import { createAppointmentValidation, updateAppointmentValidation, rescheduleAppointmentValidation } from '../validations/appointment.validation.js'
import { handleValidation } from '../validations/common.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'

const router = Router()

router.use(authMiddleware)

router.post('/', createAppointmentValidation, handleValidation, create)
router.get('/my', getMyAppointments)
router.get('/stats', getDoctorStats)
router.get('/patient-stats', getPatientStats)
router.patch('/:id', updateAppointmentValidation, handleValidation, updateStatus)
router.post('/:id/cancel', cancel)
router.post('/:id/reschedule', rescheduleAppointmentValidation, handleValidation, reschedule)

export default router
