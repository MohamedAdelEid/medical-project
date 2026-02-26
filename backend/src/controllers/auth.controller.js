import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { Doctor } from '../models/Doctor.js'
import { Patient } from '../models/Patient.js'
import { Specialty } from '../models/Specialty.js'
import { jwtConfig } from '../config/jwt.js'
import { success, error } from '../utils/response.js'
import { sendOtpEmail } from '../utils/email.js'

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function register(req, res) {
  const { email, password, name, phone, role } = req.body
  const existing = await User.findOne({ email })
  if (existing) return error(res, 'البريد مستخدم مسبقاً', 400)
  const otp = generateOtp()
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000)
  const user = await User.create({ email, password, name, phone, role, isApproved: role === 'patient', isVerified: false, otp, otpExpires })
  if (role === 'doctor') {
    const specId = req.body.specialtyId || (await Specialty.findOne())?._id
    if (!specId) return error(res, 'يجب اختيار تخصص أو إنشاء تخصص أولاً', 400)
    await Doctor.create({ user: user._id, specialty: specId })
  }
  if (role === 'patient') await Patient.create({ user: user._id })
  await sendOtpEmail(email, otp)
  return success(res, { email }, 'تم التسجيل. يرجى التحقق من بريدك الإلكتروني وإدخال رمز التحقق.', 201)
}

export async function verifyOtp(req, res) {
  const { email, otp } = req.body
  const user = await User.findOne({ email }).select('+otp +otpExpires')
  if (!user) return error(res, 'المستخدم غير موجود', 404)
  if (user.isVerified) return error(res, 'البريد الإلكتروني محقق مسبقاً', 400)
  if (!user.otp || !user.otpExpires) return error(res, 'رمز التحقق غير موجود، يرجى التسجيل مجدداً', 400)
  if (user.otp !== otp) return error(res, 'رمز التحقق غير صحيح أو منتهي الصلاحية', 400)
  if (user.otpExpires < new Date()) return error(res, 'رمز التحقق غير صحيح أو منتهي الصلاحية', 400)
  user.isVerified = true
  user.otp = undefined
  user.otpExpires = undefined
  await user.save()
  const token = jwt.sign({ id: user._id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn })
  const u = await User.findById(user._id).select('-password').lean()
  u.role = user.role
  return success(res, { user: u, token }, 'تم التحقق بنجاح')
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+password')
  if (!user || !(await user.comparePassword(req.body.password))) return error(res, 'البريد أو كلمة المرور غير صحيحة', 401)
  if (user.isBlocked) return error(res, 'الحساب محظور', 403)
  if (!user.isVerified) return error(res, 'يرجى التحقق من بريدك الإلكتروني أولاً', 403)
  if (user.role === 'doctor' && !user.isApproved) return error(res, 'في انتظار موافقة الإدارة', 403)
  const token = jwt.sign({ id: user._id }, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn })
  const u = await User.findById(user._id).select('-password').lean()
  u.role = user.role
  return success(res, { user: u, token })
}

export async function me(req, res) {
  const user = req.user.toObject ? req.user.toObject() : req.user
  delete user.password
  return success(res, { user })
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body
  const u = await User.findById(req.user._id).select('+password')
  if (!u) return error(res, 'المستخدم غير موجود', 404)
  const valid = await u.comparePassword(currentPassword)
  if (!valid) return error(res, 'كلمة المرور الحالية غير صحيحة', 400)
  u.password = newPassword
  await u.save()
  return success(res, null, 'تم تغيير كلمة المرور')
}
