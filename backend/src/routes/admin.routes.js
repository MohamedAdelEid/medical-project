import { Router } from 'express'
import {
  getAllUsers,
  getUserById,
  approveOrBlockUser,
  bulkApproveOrBlock,
  bulkDeleteUsers,
  createUserByAdmin,
  updateUserByAdmin,
  getAllAppointments,
  bulkUpdateAppointments,
  bulkDeleteAppointments,
  updateAppointmentStatus,
  getDashboardStats,
} from '../controllers/admin.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { requireRole } from '../middlewares/role.middleware.js'

const router = Router()

router.use(authMiddleware, requireRole('admin'))

router.get('/dashboard-stats', getDashboardStats)
router.get('/users', getAllUsers)
router.post('/users', createUserByAdmin)
router.patch('/users/bulk', bulkApproveOrBlock)
router.delete('/users/bulk', bulkDeleteUsers)
router.get('/users/:id', getUserById)
router.patch('/users/:id', approveOrBlockUser)
router.put('/users/:id', updateUserByAdmin)
router.get('/appointments', getAllAppointments)
router.patch('/appointments/bulk', bulkUpdateAppointments)
router.delete('/appointments/bulk', bulkDeleteAppointments)
router.patch('/appointments/:id', updateAppointmentStatus)

export default router
