import { connectDB } from '../config/db.js'
import { seedAdmin } from './seeds/admin.seed.js'
import { seedSpecialties } from './seeds/specialties.seed.js'
import { seedSampleData } from './seeds/sample.seed.js'
import mongoose from 'mongoose'

async function run() {
  await connectDB()
  await seedAdmin()
  await seedSpecialties()
  await seedSampleData()
  await mongoose.connection.close()
  console.log('Seed finished')
  process.exit(0)
}

run().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
