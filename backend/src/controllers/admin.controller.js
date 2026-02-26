import { User } from '../models/User.js'
import { Doctor } from '../models/Doctor.js'
import { Patient } from '../models/Patient.js'
import { Appointment } from '../models/Appointment.js'
import { Specialty } from '../models/Specialty.js'
import { success, error } from '../utils/response.js'

export async function getDashboardStats(req, res) {
  const [totalUsers, totalDoctors, totalPatients, totalSpecialties, totalAppointments, statusCounts, last7Days, recentAppointments] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'doctor' }),
    User.countDocuments({ role: 'patient' }),
    Specialty.countDocuments(),
    Appointment.countDocuments(),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.aggregate([
      { $match: { date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Appointment.find()
      .populate({ path: 'doctor', populate: { path: 'user' } })
      .populate({ path: 'patient', populate: { path: 'user' } })
      .sort({ date: -1 })
      .limit(10)
      .lean(),
  ])
  const appointmentsByStatus = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 }
  statusCounts.forEach((s) => { appointmentsByStatus[s._id] = s.count })
  const last7DaysChart = last7Days.map((d) => ({ date: d._id, count: d.count, مواعيد: d.count }))
  return success(res, {
    totalUsers,
    totalDoctors,
    totalPatients,
    totalSpecialties,
    totalAppointments,
    appointmentsByStatus,
    last7DaysChart,
    recentAppointments,
  })
}

export async function getAllUsers(req, res) {
  const { page = 1, limit = 10, role, search, isBlocked } = req.query
  const filter = {}
  if (role) filter.role = role
  if (isBlocked !== undefined) filter.isBlocked = isBlocked === 'true'
  if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }]
  const skip = (Number(page) - 1) * Number(limit)
  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    User.countDocuments(filter),
  ])
  return success(res, { users, total, totalPages: Math.ceil(total / Number(limit)) })
}

export async function getUserById(req, res) {
  const { id } = req.params
  const user = await User.findById(id).select('-password').lean()
  if (!user) return error(res, 'المستخدم غير موجود', 404)
  if (user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: id }).populate('specialty').lean()
    user.doctorProfile = doctor
  }
  if (user.role === 'patient') {
    const patient = await Patient.findOne({ user: id }).lean()
    user.patientProfile = patient
  }
  return success(res, user)
}

export async function approveOrBlockUser(req, res) {
  const { id } = req.params
  const { isApproved, isBlocked } = req.body
  const user = await User.findByIdAndUpdate(id, { $set: { isApproved, isBlocked } }, { new: true }).select('-password')
  if (!user) return error(res, 'المستخدم غير موجود', 404)
  return success(res, user)
}

export async function bulkApproveOrBlock(req, res) {
  const { ids = [], isApproved, isBlocked } = req.body
  if (!Array.isArray(ids) || ids.length === 0) return error(res, 'لم يتم تحديد مستخدمين', 400)
  const update = {}
  if (typeof isApproved === 'boolean') update.isApproved = isApproved
  if (typeof isBlocked === 'boolean') update.isBlocked = isBlocked
  if (Object.keys(update).length === 0) return error(res, 'يجب تحديد isApproved أو isBlocked', 400)
  await User.updateMany({ _id: { $in: ids } }, { $set: update })
  return success(res, { count: ids.length }, `تم تحديث ${ids.length} مستخدم`)
}

export async function bulkDeleteUsers(req, res) {
  const { ids = [] } = req.body
  if (!Array.isArray(ids) || ids.length === 0) return error(res, 'لم يتم تحديد مستخدمين', 400)
  const users = await User.find({ _id: { $in: ids } }).select('role')
  const userIds = users.map((u) => u._id)
  await Doctor.deleteMany({ user: { $in: userIds } })
  await Patient.deleteMany({ user: { $in: userIds } })
  const result = await User.deleteMany({ _id: { $in: ids } })
  return success(res, { count: result.deletedCount }, `تم حذف ${result.deletedCount} مستخدم`)
}

export async function createUserByAdmin(req, res) {
  const { email, password, name, phone, role, specialtyId } = req.body
  if (!email || !password || !name || !role) return error(res, 'البريد وكلمة المرور والاسم والدور مطلوبة', 400)
  if (!['doctor', 'patient'].includes(role)) return error(res, 'الدور يجب أن يكون doctor أو patient', 400)
  const existing = await User.findOne({ email: email.toLowerCase().trim() })
  if (existing) return error(res, 'البريد مستخدم مسبقاً', 400)
  const user = await User.create({
    email: email.toLowerCase().trim(),
    password,
    name: name.trim(),
    phone: (phone || '').trim(),
    role,
    isApproved: true,
    isBlocked: false,
  })
  if (role === 'doctor') {
    const specId = specialtyId || (await Specialty.findOne())?._id
    if (!specId) return error(res, 'يجب اختيار تخصص للطبيب', 400)
    await Doctor.create({ user: user._id, specialty: specId })
  }
  if (role === 'patient') await Patient.create({ user: user._id })
  const u = await User.findById(user._id).select('-password').lean()
  u.role = user.role
  return success(res, u, 'تم الإضافة', 201)
}

export async function updateUserByAdmin(req, res) {
  const { id } = req.params
  const { name, phone } = req.body
  const user = await User.findById(id)
  if (!user) return error(res, 'المستخدم غير موجود', 404)
  if (name !== undefined) user.name = name.trim()
  if (phone !== undefined) user.phone = phone.trim()
  await user.save()
  if (user.role === 'doctor') {
    const doc = await Doctor.findOne({ user: user._id })
    if (doc && (req.body.specialtyId || req.body.bio !== undefined || req.body.contact !== undefined)) {
      if (req.body.specialtyId) doc.specialty = req.body.specialtyId
      if (req.body.bio !== undefined) doc.bio = req.body.bio
      if (req.body.contact !== undefined) doc.contact = req.body.contact
      await doc.save()
    }
  }
  const u = await User.findById(id).select('-password').lean()
  return success(res, u)
}

export async function getAllAppointments(req, res) {
  const { page = 1, limit = 10, status, search } = req.query
  const filter = {}
  if (status) filter.status = status
  if (search) {
    const doctors = await Doctor.find().populate('user').lean()
    const patients = await Patient.find().populate('user').lean()
    const doctorIds = doctors.filter((d) => d.user?.name?.toLowerCase().includes(String(search).toLowerCase())).map((d) => d._id)
    const patientIds = patients.filter((p) => p.user?.name?.toLowerCase().includes(String(search).toLowerCase())).map((p) => p._id)
    if (doctorIds.length || patientIds.length) {
      filter.$or = [{ doctor: { $in: doctorIds } }, { patient: { $in: patientIds } }]
    } else {
      filter._id = { $in: [] }
    }
  }
  const skip = (Number(page) - 1) * Number(limit)
  const [appointments, total] = await Promise.all([
    Appointment.find(filter).populate('doctor').populate('patient').populate({ path: 'doctor', populate: { path: 'user' } }).populate({ path: 'patient', populate: { path: 'user' } }).sort({ date: 1 }).skip(skip).limit(Number(limit)).lean(),
    Appointment.countDocuments(filter),
  ])
  return success(res, { appointments, total, totalPages: Math.ceil(total / Number(limit)) })
}

export async function bulkUpdateAppointments(req, res) {
  const { ids = [], status } = req.body
  if (!Array.isArray(ids) || ids.length === 0) return error(res, 'لم يتم تحديد مواعيد', 400)
  if (!status || !['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) return error(res, 'حالة غير صالحة', 400)
  const result = await Appointment.updateMany({ _id: { $in: ids } }, { $set: { status } })
  return success(res, { count: result.modifiedCount }, `تم تحديث ${result.modifiedCount} موعد`)
}

export async function bulkDeleteAppointments(req, res) {
  const { ids = [] } = req.body
  if (!Array.isArray(ids) || ids.length === 0) return error(res, 'لم يتم تحديد مواعيد', 400)
  const result = await Appointment.deleteMany({ _id: { $in: ids } })
  return success(res, { count: result.deletedCount }, `تم حذف ${result.deletedCount} موعد`)
}

export async function updateAppointmentStatus(req, res) {
  const { id } = req.params
  const { status } = req.body
  if (!status || !['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) return error(res, 'حالة غير صالحة', 400)
  const appointment = await Appointment.findByIdAndUpdate(id, { $set: { status } }, { new: true })
    .populate('doctor').populate('patient')
    .populate({ path: 'doctor', populate: { path: 'user' } })
    .populate({ path: 'patient', populate: { path: 'user' } })
    .lean()
  if (!appointment) return error(res, 'الموعد غير موجود', 404)
  return success(res, appointment)
}
