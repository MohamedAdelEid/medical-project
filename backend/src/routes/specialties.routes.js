import { Router } from 'express'
import { getAll, create, update, remove } from '../controllers/specialties.controller.js'
import { authMiddleware } from '../middlewares/auth.middleware.js'
import { requireRole } from '../middlewares/role.middleware.js'
import { body, param } from 'express-validator'
import { handleValidation } from '../validations/common.js'

const router = Router()

router.get('/', getAll)

router.use(authMiddleware, requireRole('admin'))

router.post('/', body('name').trim().notEmpty().withMessage('الاسم مطلوب'), handleValidation, create)
router.patch('/:id', param('id').isMongoId(), body('name').optional().trim().notEmpty(), handleValidation, update)
router.delete('/:id', param('id').isMongoId(), handleValidation, remove)

export default router
