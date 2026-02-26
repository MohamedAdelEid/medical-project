import mongoose from 'mongoose'

const timeSlotSchema = new mongoose.Schema({
  start: { type: String, required: true },
  end: { type: String, required: true },
}, { _id: false })

const availabilitySchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    timeSlots: [timeSlotSchema],
  },
  { timestamps: true }
)

availabilitySchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true })

export const Availability = mongoose.model('Availability', availabilitySchema)
