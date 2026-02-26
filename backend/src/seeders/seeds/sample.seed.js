import { User } from '../../models/User.js'
import { Doctor } from '../../models/Doctor.js'
import { Patient } from '../../models/Patient.js'
import { Specialty } from '../../models/Specialty.js'
import { Appointment } from '../../models/Appointment.js'
import { Availability } from '../../models/Availability.js'

export async function seedSampleData() {
  const specialties = await Specialty.find().lean()
  if (specialties.length === 0) {
    console.log('Skip sample data: no specialties. Run specialties seed first.')
    return
  }

  const doctorUsers = await User.find({ role: 'doctor' }).lean()
  const patientUsers = await User.find({ role: 'patient' }).lean()

  if (doctorUsers.length >= 2 && patientUsers.length >= 2) {
    console.log('Sample doctors/patients already exist')
    return
  }

  const specId = specialties[0]._id

  if (doctorUsers.length === 0) {
    const d1 = await User.create({
      email: 'doctor1@medical.com',
      password: 'Doctor@123',
      name: 'د. أحمد حسن',
      phone: '01011111111',
      role: 'doctor',
      isApproved: true,
    })
    const d2 = await User.create({
      email: 'doctor2@medical.com',
      password: 'Doctor@123',
      name: 'د. منى علي',
      phone: '01022222222',
      role: 'doctor',
      isApproved: true,
    })
    await Doctor.create({ user: d1._id, specialty: specId, bio: 'طبيب عام', contact: '01011111111' })
    await Doctor.create({ user: d2._id, specialty: specialties[1]?._id ?? specId, bio: 'طبيبة باطنية', contact: '01022222222' })
    console.log('Sample doctors created')
  }

  if (patientUsers.length === 0) {
    const u1 = await User.create({
      email: 'patient1@medical.com',
      password: 'Patient@123',
      name: 'محمد المريض',
      phone: '01033333333',
      role: 'patient',
      isApproved: true,
    })
    await Patient.create({ user: u1._id })
    const u2 = await User.create({
      email: 'patient2@medical.com',
      password: 'Patient@123',
      name: 'فاطمة المريضة',
      phone: '01044444444',
      role: 'patient',
      isApproved: true,
    })
    await Patient.create({ user: u2._id })
    console.log('Sample patients created')
  }

  const doctors = await Doctor.find().lean()
  const patients = await Patient.find().lean()
  if (doctors.length > 0 && patients.length > 0) {
    const appCount = await Appointment.countDocuments()
    if (appCount === 0) {
      const baseDate = new Date()
      baseDate.setDate(baseDate.getDate() + 1)
      baseDate.setHours(10, 0, 0, 0)
      await Appointment.create({
        patient: patients[0]._id,
        doctor: doctors[0]._id,
        date: baseDate,
        status: 'pending',
      })
      console.log('Sample appointment created')
    }
    for (const doc of doctors) {
      const hasAv = await Availability.findOne({ doctor: doc._id })
      if (!hasAv) {
        await Availability.create({
          doctor: doc._id,
          dayOfWeek: 0,
          timeSlots: [{ start: '09:00', end: '13:00' }, { start: '16:00', end: '20:00' }],
        })
      }
    }
    const avCount = await Availability.countDocuments()
    if (avCount > 0) console.log('Sample availability created')
  }
}
