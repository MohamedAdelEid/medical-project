import { Appointment } from '../models/Appointment.js'
import { Doctor } from '../models/Doctor.js'
import { Patient } from '../models/Patient.js'
import { User } from '../models/User.js'
import { success, error } from '../utils/response.js'
import { sendAppointmentConfirmation } from '../utils/email.js'

export async function create(req, res) {
  const { doctorId, date, notes } = req.body
  const doctor = await Doctor.findById(doctorId).populate('user')
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const patient = await Patient.findOne({ user: req.user._id })
  if (!patient) return error(res, 'المريض غير موجود', 404)
  const start = new Date(date)
  start.setSeconds(0, 0)
  const existing = await Appointment.findOne({ doctor: doctorId, date: start, status: { $nin: ['cancelled'] } })
  if (existing) return error(res, 'هذا الموعد محجوز مسبقاً', 400)
  const appointment = await Appointment.create({
    patient: patient._id,
    doctor: doctorId,
    date: start,
    notes,
    status: 'pending',
  })
  const populated = await Appointment.findById(appointment._id).populate('doctor').populate('patient').populate({ path: 'doctor', populate: 'user' }).populate({ path: 'patient', populate: 'user' })
  const patientUser = await User.findById(req.user._id)
  if (patientUser?.email) await sendAppointmentConfirmation(patientUser.email, patientUser.name, doctor.user?.name, start)
  return success(res, populated, 'تم الحجز', 201)
}

export async function getMyAppointments(req, res) {
  const isDoctor = req.user.role === 'doctor'
  const doctor = await Doctor.findOne({ user: req.user._id })
  const patient = await Patient.findOne({ user: req.user._id })
  const filter = isDoctor ? { doctor: doctor?._id } : { patient: patient?._id }
  const list = await Appointment.find(filter).populate('doctor').populate('patient').populate({ path: 'doctor', populate: 'user' }).populate({ path: 'patient', populate: 'user' }).sort({ date: 1 }).lean()
  return success(res, { appointments: list })
}

export async function updateStatus(req, res) {
  const { id } = req.params
  const { status, notes } = req.body
  const appointment = await Appointment.findById(id).populate('doctor').populate('patient')
  if (!appointment) return error(res, 'الموعد غير موجود', 404)
  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id })
    if (appointment.doctor._id.toString() !== doctor?._id?.toString()) return error(res, 'غير مسموح', 403)
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ user: req.user._id })
    if (appointment.patient._id.toString() !== patient?._id?.toString()) return error(res, 'غير مسموح', 403)
  }
  if (status) appointment.status = status
  if (notes !== undefined) appointment.notes = notes
  await appointment.save()
  const populated = await Appointment.findById(id).populate('doctor').populate('patient').populate({ path: 'doctor', populate: 'user' }).populate({ path: 'patient', populate: 'user' })
  return success(res, populated)
}

export async function cancel(req, res) {
  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) return error(res, 'الموعد غير موجود', 404)
  const patient = await Patient.findOne({ user: req.user._id })
  if (appointment.patient.toString() !== patient?._id?.toString()) return error(res, 'غير مسموح', 403)
  appointment.status = 'cancelled'
  await appointment.save()
  return success(res, appointment)
}
