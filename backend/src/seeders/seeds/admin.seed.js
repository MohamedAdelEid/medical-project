import { User } from '../../models/User.js'

const ADMIN_EMAIL = 'admin@medical.com'
const ADMIN_PASSWORD = 'Admin@123'
const ADMIN_NAME = 'مدير النظام'

export async function seedAdmin() {
  const exists = await User.findOne({ email: ADMIN_EMAIL })
  if (exists) {
    if (!exists.isVerified) {
      exists.isVerified = true
      await exists.save()
    }
    console.log('Admin already exists:', ADMIN_EMAIL)
    return exists
  }
  const admin = await User.create({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    name: ADMIN_NAME,
    role: 'admin',
    isApproved: true,
    isBlocked: false,
    isVerified: true,
  })
  console.log('Admin created:', admin.email)
  return admin
}
