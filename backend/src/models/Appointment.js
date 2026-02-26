import mongoose from 'mongoose'

const statusEnum = ['pending', 'confirmed', 'completed', 'cancelled', 'cancellation_request']

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    date: { type: Date, required: true },
    status: { type: String, required: true, enum: statusEnum, default: 'pending' },
    notes: { type: String, trim: true },
    doctorNotes: { type: String, trim: true },
  },
  { timestamps: true }
)

appointmentSchema.index(
  { doctor: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed', 'completed', 'cancellation_request'] }
    }
  }
)

export const Appointment = mongoose.model('Appointment', appointmentSchema)
