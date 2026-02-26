import { Doctor } from '../models/Doctor.js'
import { User } from '../models/User.js'
import { Specialty } from '../models/Specialty.js'
import { success, error } from '../utils/response.js'

export async function list(req, res) {
  const { page = 1, limit = 10, specialtyId, search } = req.query
  const filter = {}
  if (specialtyId) filter.specialty = specialtyId
  if (search) {
    const users = await User.find({ name: new RegExp(search, 'i'), role: 'doctor' }).select('_id').lean()
    filter.user = { $in: users.map((u) => u._id) }
  }
  const skip = (Number(page) - 1) * Number(limit)
  const [docs, total] = await Promise.all([
    Doctor.find(filter).populate('user').populate('specialty').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    Doctor.countDocuments(filter),
  ])
  return success(res, { doctors: docs, total, totalPages: Math.ceil(total / Number(limit)) })
}

export async function getOne(req, res) {
  const doc = await Doctor.findById(req.params.id).populate('user').populate('specialty')
  if (!doc) return error(res, 'الطبيب غير موجود', 404)
  return success(res, doc)
}

export async function updateProfile(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id })
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const { bio, contact, specialtyId } = req.body
  if (specialtyId) doctor.specialty = specialtyId
  if (bio !== undefined) doctor.bio = bio
  if (contact !== undefined) doctor.contact = contact
  await doctor.save()
  const userUpdate = {}
  if (req.body.name !== undefined) userUpdate.name = req.body.name
  if (req.body.phone !== undefined) userUpdate.phone = req.body.phone
  if (Object.keys(userUpdate).length) await User.findByIdAndUpdate(req.user._id, { $set: userUpdate })
  const updated = await Doctor.findById(doctor._id).populate('user').populate('specialty')
  return success(res, updated)
}
