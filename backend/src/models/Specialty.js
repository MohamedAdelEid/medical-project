import mongoose from 'mongoose'

const specialtySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true }
)

export const Specialty = mongoose.model('Specialty', specialtySchema)
