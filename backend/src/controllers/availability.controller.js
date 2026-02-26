import { Availability } from '../models/Availability.js'
import { Doctor } from '../models/Doctor.js'
import { success, error } from '../utils/response.js'

export async function getMine(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id })
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const list = await Availability.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean()
  return success(res, list)
}

export async function setAvailability(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id })
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const { dayOfWeek, timeSlots } = req.body
  const doc = await Availability.findOneAndUpdate(
    { doctor: doctor._id, dayOfWeek },
    { $set: { timeSlots } },
    { new: true, upsert: true }
  )
  return success(res, doc)
}

export async function getByDoctorId(req, res) {
  const list = await Availability.find({ doctor: req.params.doctorId }).sort({ dayOfWeek: 1 }).lean()
  return success(res, list)
}
