import { Router } from 'express'
import authRoutes from './auth.routes.js'
import adminRoutes from './admin.routes.js'
import doctorRoutes from './doctor.routes.js'
import patientRoutes from './patient.routes.js'
import appointmentsRoutes from './appointments.routes.js'
import specialtiesRoutes from './specialties.routes.js'
import availabilityRoutes from './availability.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/admin', adminRoutes)
router.use('/doctors', doctorRoutes)
router.use('/patient', patientRoutes)
router.use('/appointments', appointmentsRoutes)
router.use('/specialties', specialtiesRoutes)
router.use('/availability', availabilityRoutes)

export default router
