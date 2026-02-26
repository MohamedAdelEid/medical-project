import { error } from '../utils/response.js'

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return error(res, 'غير مصرح', 401)
    if (!roles.includes(req.user.role)) return error(res, 'غير مسموح', 403)
    next()
  }
}
