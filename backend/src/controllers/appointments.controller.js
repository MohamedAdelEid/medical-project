import { Appointment } from '../models/Appointment.js'
import { Doctor } from '../models/Doctor.js'
import { Patient } from '../models/Patient.js'
import { User } from '../models/User.js'
import { Availability } from '../models/Availability.js'
import { success, error } from '../utils/response.js'
import { sendAppointmentConfirmation } from '../utils/email.js'

export async function create(req, res) {
  const { doctorId, date, notes } = req.body
  const doctor = await Doctor.findById(doctorId).populate('user')
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)
  const patient = await Patient.findOne({ user: req.user._id })
  if (!patient) return error(res, 'المريض غير موجود', 404)
  const start = new Date(date)
  if (Number.isNaN(start.getTime())) return error(res, 'التاريخ غير صحيح', 400)
  if (start < new Date()) return error(res, 'لا يمكن حجز موعد في وقتٍ مضى', 400)

  const dayOfWeek = start.getDay()
  const timeStr = start.toTimeString().slice(0, 5)
  const availability = await Availability.findOne({ doctor: doctorId, dayOfWeek }).lean()
  if (!availability || !Array.isArray(availability.timeSlots) || availability.timeSlots.length === 0) {
    return error(res, 'الطبيب غير متاح في هذا اليوم', 400)
  }
  const isWithinAvailability = availability.timeSlots.some((slot) => {
    return slot.start === timeStr
  })
  if (!isWithinAvailability) {
    return error(res, 'يجب اختيار موعد من الفترات المتاحة للطبيب', 400)
  }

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
  if (notes !== undefined) {
    if (req.user.role === 'doctor') {
      appointment.doctorNotes = notes
    } else {
      appointment.notes = notes
    }
  }
  await appointment.save()
  const populated = await Appointment.findById(id).populate('doctor').populate('patient').populate({ path: 'doctor', populate: 'user' }).populate({ path: 'patient', populate: 'user' })
  if (status === 'confirmed') {
    const patientUser = await User.findById(populated.patient?.user?._id || populated.patient?.user)
    const doctorUser = populated.doctor?.user
    if (patientUser?.email) {
      await sendAppointmentConfirmation(patientUser.email, patientUser.name, doctorUser?.name, appointment.date)
    }
  }
  return success(res, populated)
}

export async function cancel(req, res) {
  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) return error(res, 'الموعد غير موجود', 404)

  const isPatient = req.user.role === 'patient'
  const isDoctor = req.user.role === 'doctor'
  const isAdmin = req.user.role === 'admin'

  if (isPatient) {
    const patient = await Patient.findOne({ user: req.user._id })
    if (appointment.patient.toString() !== patient?._id?.toString()) {
      return error(res, 'غير مسموح لك بإلغاء هذا الموعد', 403)
    }

    if (appointment.status === 'confirmed') {
      appointment.status = 'cancellation_request'
      await appointment.save()
      return success(res, appointment, 'تم إرسال طلب إلغاء الموعد. بانتظار موافقة الطبيب نظراً لأن الموعد مؤكد بالفعل.')
    }

    appointment.status = 'cancelled'
    await appointment.save()
    return success(res, appointment, 'تم إلغاء الموعد بنجاح')
  }

  if (isDoctor || isAdmin) {
    if (isDoctor) {
      const doctor = await Doctor.findOne({ user: req.user._id })
      if (appointment.doctor.toString() !== doctor?._id?.toString()) {
        return error(res, 'غير مسموح لك بإلغاء مواعيد الأطباء الآخرين', 403)
      }
    }
    appointment.status = 'cancelled'
    await appointment.save()
    return success(res, appointment, 'تم إلغاء الموعد بنجاح')
  }

  return error(res, 'غير مسموح', 403)
}

export async function reschedule(req, res) {
  const { id } = req.params
  const { date } = req.body

  const appointment = await Appointment.findById(id).populate('doctor').populate('patient')
  if (!appointment) return error(res, 'الموعد غير موجود', 404)

  const patient = await Patient.findOne({ user: req.user._id })
  if (!patient || appointment.patient._id.toString() !== patient._id.toString()) {
    return error(res, 'غير مسموح', 403)
  }

  const start = new Date(date)
  if (Number.isNaN(start.getTime())) return error(res, 'التاريخ غير صحيح', 400)
  if (start < new Date()) return error(res, 'لا يمكن إعادة جدولة الموعد إلى وقتٍ مضى', 400)

  const dayOfWeek = start.getDay()
  const timeStr = start.toTimeString().slice(0, 5)
  const availability = await Availability.findOne({ doctor: appointment.doctor._id, dayOfWeek }).lean()
  if (!availability || !Array.isArray(availability.timeSlots) || availability.timeSlots.length === 0) {
    return error(res, 'الطبيب غير متاح في هذا اليوم', 400)
  }
  const isWithinAvailability = availability.timeSlots.some((slot) => {
    if (!slot?.start || !slot?.end) return false
    return slot.start <= timeStr && timeStr < slot.end
  })
  if (!isWithinAvailability) {
    return error(res, 'الطبيب غير متاح في هذا الوقت، اختر وقتاً آخر من جدول التوفر', 400)
  }

  start.setSeconds(0, 0)
  const conflict = await Appointment.findOne({
    _id: { $ne: appointment._id },
    doctor: appointment.doctor._id,
    date: start,
    status: { $nin: ['cancelled'] },
  })
  if (conflict) return error(res, 'هذا الموعد محجوز مسبقاً', 400)

  appointment.date = start
  appointment.status = 'pending'
  await appointment.save()

  const populated = await Appointment.findById(appointment._id)
    .populate('doctor')
    .populate('patient')
    .populate({ path: 'doctor', populate: 'user' })
    .populate({ path: 'patient', populate: 'user' })

  const patientUser = await User.findById(req.user._id)
  if (patientUser?.email) await sendAppointmentConfirmation(patientUser.email, patientUser.name, appointment.doctor?.user?.name, start)

  return success(res, populated, 'تم تحديث موعدك', 200)
}

export async function getDoctorStats(req, res) {
  const doctor = await Doctor.findOne({ user: req.user._id })
  if (!doctor) return error(res, 'الطبيب غير موجود', 404)

  const now = new Date()
  const [total, statusCounts, todayCount, last7Days, upcoming] = await Promise.all([
    Appointment.countDocuments({ doctor: doctor._id }),
    Appointment.aggregate([
      { $match: { doctor: doctor._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Appointment.countDocuments({
      doctor: doctor._id,
      date: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lte: new Date(new Date().setHours(23, 59, 59, 999))
      }
    }),
    Appointment.aggregate([
      {
        $match: {
          doctor: doctor._id,
          date: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Appointment.find({
      doctor: doctor._id,
      date: { $gte: now },
      status: { $in: ['pending', 'confirmed'] }
    }).populate({ path: 'patient', populate: 'user' }).sort({ date: 1 }).limit(3).lean()
  ])

  const stats = { pending: 0, confirmed: 0, completed: 0, cancelled: 0, cancellation_request: 0 }
  statusCounts.forEach(s => { stats[s._id] = s.count })
  const chartData = last7Days.map(d => ({ date: d._id, count: d.count }))

  return success(res, {
    total,
    today: todayCount,
    chartData,
    upcoming,
    ...stats
  })
}
export async function getPatientStats(req, res) {
  const patient = await Patient.findOne({ user: req.user._id })
  if (!patient) return error(res, 'المريض غير موجود', 404)

  const [total, statusCounts] = await Promise.all([
    Appointment.countDocuments({ patient: patient._id }),
    Appointment.aggregate([
      { $match: { patient: patient._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
  ])

  const stats = { pending: 0, confirmed: 0, completed: 0, cancelled: 0, cancellation_request: 0 }
  statusCounts.forEach(s => { stats[s._id] = s.count })

  return success(res, {
    total,
    ...stats
  })
}
