import { Availability } from '../models/Availability.js'
import { Doctor } from '../models/Doctor.js'
import { Appointment } from '../models/Appointment.js'
import { success, error } from '../utils/response.js'

export async function getMine(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id })
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const list = await Availability.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean()
  return success(res, list)
}

export async function setAvailability(req, res) {
  const { dayOfWeek, timeSlots, doctorId } = req.body
  let targetDoctorId

  if (req.user.role === 'admin' && doctorId) {
    targetDoctorId = doctorId
  } else {
    const doctor = await Doctor.findOne({ user: req.user._id })
    if (!doctor) return error(res, 'الطبيب غير موجود', 404)
    targetDoctorId = doctor._id
  }

  const doc = await Availability.findOneAndUpdate(
    { doctor: targetDoctorId, dayOfWeek },
    { $set: { timeSlots } },
    { new: true, upsert: true }
  )
  return success(res, doc)
}

export async function getByDoctorId(req, res) {
  const list = await Availability.find({ doctor: req.params.doctorId }).sort({ dayOfWeek: 1 }).lean()
  return success(res, list)
}

export async function getFreeSlots(req, res) {
  const { doctorId } = req.params
  const { date } = req.query // ISO string YYYY-MM-DD
  if (!date) return error(res, 'التاريخ مطلوب (YYYY-MM-DD)', 400)
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return error(res, 'التاريخ غير صحيح', 400)
  const dayOfWeek = d.getDay()
  const availability = await Availability.findOne({ doctor: doctorId, dayOfWeek }).lean()
  if (!availability) return success(res, [], 'لا يوجد مواعيد متاحة في هذا اليوم')
  const startOfDay = new Date(d)
  startOfDay.setHours(0, 0, 0, 0)
  const endOfDay = new Date(d)
  endOfDay.setHours(23, 59, 59, 999)
  const appointments = await Appointment.find({ doctor: doctorId, date: { $gte: startOfDay, $lte: endOfDay }, status: { $ne: 'cancelled' } }).select('date').lean()
  const bookedTimes = appointments.map((a) => {
    const time = new Date(a.date)
    return `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`
  })
  const slots = availability.timeSlots.map((slot) => ({ ...slot, isBooked: bookedTimes.includes(slot.start) }))
  return success(res, slots)
}
