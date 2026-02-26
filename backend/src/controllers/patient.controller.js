import { User } from '../models/User.js'
import { success, error } from '../utils/response.js'

export async function updateProfile(req, res) {
  const { name, phone } = req.body
  const user = await User.findByIdAndUpdate(req.user._id, { $set: { name, phone } }, { new: true }).select('-password')
  if (!user) return error(res, 'المستخدم غير موجود', 404)
  return success(res, user)
}
