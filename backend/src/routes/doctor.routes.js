import { Router } from 'express'
import { list, getOne, updateProfile } from '../controllers/doctor.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { requireRole } from '../middlewares/role.middleware.js'

const router = Router()

router.get('/', list)
router.get('/:id', getOne)
router.patch('/profile', authMiddleware, requireRole('doctor'), updateProfile)

export default router
