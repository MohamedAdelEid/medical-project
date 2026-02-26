import jwt from 'jsonwebtoken'
import { jwtConfig } from '../config/jwt.js'
import { User } from '../models/User.js'
import { error } from '../utils/response.js'

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
  if (!token) {
    return error(res, 'غير مصرح', 401)
  }
  try {
    const decoded = jwt.verify(token, jwtConfig.secret)
    const user = await User.findById(decoded.id).select('-password')
    if (!user) return error(res, 'المستخدم غير موجود', 401)
    if (user.isBlocked) return error(res, 'الحساب محظور', 403)
    req.user = user
    next()
  } catch (e) {
    return error(res, 'رمز غير صالح أو منتهي', 401)
  }
}
