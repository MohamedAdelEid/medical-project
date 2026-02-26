import { Specialty } from '../../models/Specialty.js'

const DEFAULT_SPECIALTIES = [
  'طب عام',
  'طب باطني',
  'أمراض قلب',
  'أمراض جلدية',
  'عظام',
  'أطفال',
  'نساء وتوليد',
  'أنف وأذن وحنجرة',
  'عيون',
  'أسنان',
]

export async function seedSpecialties() {
  const existing = await Specialty.find().lean()
  const existingNames = new Set(existing.map((s) => s.name))
  const toCreate = DEFAULT_SPECIALTIES.filter((name) => !existingNames.has(name))
  if (toCreate.length === 0) {
    console.log('Specialties already seeded')
    return existing
  }
  const created = await Specialty.insertMany(toCreate.map((name) => ({ name })))
  console.log('Specialties created:', created.length)
  return [...existing, ...created]
}
