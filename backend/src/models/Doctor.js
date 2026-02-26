import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: { type: mongoose.Schema.Types.ObjectId, ref: 'Specialty', required: true },
    bio: { type: String, trim: true },
    contact: { type: String, trim: true },
  },
  { timestamps: true }
)

export const Doctor = mongoose.model('Doctor', doctorSchema)
