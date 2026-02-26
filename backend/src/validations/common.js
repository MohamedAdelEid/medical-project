import { validationResult } from 'express-validator'

export function handleValidation(req, res, next) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const mapped = {}
    errors.array().forEach((e) => {
      if (e.path) mapped[e.path] = e.msg
    })
    return res.status(400).json({ success: false, message: 'Validation failed', errors: mapped })
  }
  next()
}
