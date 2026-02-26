import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from './routePaths'
import { Loading } from '@/components/dashboard/Loading'
import { useAuth } from '@/hooks/useAuth'

const AdminDashboard = lazy(() => import('@/pages/dashboard/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })))
const PatientsListPage = lazy(() => import('@/pages/dashboard/admin/PatientsListPage').then((m) => ({ default: m.PatientsListPage })))
const AddPatientPage = lazy(() => import('@/pages/dashboard/admin/AddPatientPage').then((m) => ({ default: m.AddPatientPage })))
const EditPatientPage = lazy(() => import('@/pages/dashboard/admin/EditPatientPage').then((m) => ({ default: m.EditPatientPage })))
const DoctorsListPage = lazy(() => import('@/pages/dashboard/admin/DoctorsListPage').then((m) => ({ default: m.DoctorsListPage })))
const AddDoctorPage = lazy(() => import('@/pages/dashboard/admin/AddDoctorPage').then((m) => ({ default: m.AddDoctorPage })))
const EditDoctorPage = lazy(() => import('@/pages/dashboard/admin/EditDoctorPage').then((m) => ({ default: m.EditDoctorPage })))
const SpecialtiesListPage = lazy(() => import('@/pages/dashboard/admin/SpecialtiesListPage').then((m) => ({ default: m.SpecialtiesListPage })))
const CreateSpecialtyPage = lazy(() => import('@/pages/dashboard/admin/CreateSpecialtyPage').then((m) => ({ default: m.CreateSpecialtyPage })))
const EditSpecialtyPage = lazy(() => import('@/pages/dashboard/admin/EditSpecialtyPage').then((m) => ({ default: m.EditSpecialtyPage })))
const AppointmentsListPage = lazy(() => import('@/pages/dashboard/admin/AppointmentsListPage').then((m) => ({ default: m.AppointmentsListPage })))
const DoctorDashboard = lazy(() => import('@/pages/dashboard/doctor/DoctorDashboard').then((m) => ({ default: m.DoctorDashboard })))
const AvailabilityPage = lazy(() => import('@/pages/dashboard/doctor/AvailabilityPage').then((m) => ({ default: m.AvailabilityPage })))
const DoctorAppointmentsPage = lazy(() => import('@/pages/dashboard/doctor/DoctorAppointmentsPage').then((m) => ({ default: m.DoctorAppointmentsPage })))
const PatientDashboard = lazy(() => import('@/pages/dashboard/patient/PatientDashboard').then((m) => ({ default: m.PatientDashboard })))
const PatientDoctorsPage = lazy(() => import('@/pages/dashboard/patient/PatientDoctorsPage').then((m) => ({ default: m.PatientDoctorsPage })))
const BookAppointmentPage = lazy(() => import('@/pages/dashboard/patient/BookAppointmentPage').then((m) => ({ default: m.BookAppointmentPage })))
const PatientAppointmentsPage = lazy(() => import('@/pages/dashboard/patient/PatientAppointmentsPage').then((m) => ({ default: m.PatientAppointmentsPage })))
const ProfilePage = lazy(() => import('@/pages/dashboard/shared/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const SettingsPage = lazy(() => import('@/pages/dashboard/shared/SettingsPage').then((m) => ({ default: m.SettingsPage })))

const rel = (path: string) => path.replace(ROUTES.DASHBOARD.ROOT, '') || '/'

export function DashboardRoutes() {
  const { user } = useAuth()
  const role = user?.role ?? 'patient'

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {role === 'admin' && (
          <>
            <Route path={rel(ROUTES.ADMIN.DASHBOARD)} element={<AdminDashboard />} />
            <Route path={rel(ROUTES.ADMIN.PATIENTS)} element={<PatientsListPage />} />
            <Route path={rel(ROUTES.ADMIN.PATIENTS_CREATE)} element={<AddPatientPage />} />
            <Route path={rel(ROUTES.ADMIN.PATIENTS_EDIT(':id'))} element={<EditPatientPage />} />
            <Route path={rel(ROUTES.ADMIN.DOCTORS)} element={<DoctorsListPage />} />
            <Route path={rel(ROUTES.ADMIN.DOCTORS_CREATE)} element={<AddDoctorPage />} />
            <Route path={rel(ROUTES.ADMIN.DOCTORS_EDIT(':id'))} element={<EditDoctorPage />} />
            <Route path={rel(ROUTES.ADMIN.SPECIALTIES)} element={<SpecialtiesListPage />} />
            <Route path={rel(ROUTES.ADMIN.SPECIALTIES_CREATE)} element={<CreateSpecialtyPage />} />
            <Route path={rel(ROUTES.ADMIN.SPECIALTIES_EDIT(':id'))} element={<EditSpecialtyPage />} />
            <Route path={rel(ROUTES.ADMIN.APPOINTMENTS)} element={<AppointmentsListPage />} />
          </>
        )}
        {role === 'doctor' && (
          <>
            <Route path={rel(ROUTES.DOCTOR.DASHBOARD)} element={<DoctorDashboard />} />
            <Route path={rel(ROUTES.DOCTOR.AVAILABILITY)} element={<AvailabilityPage />} />
            <Route path={rel(ROUTES.DOCTOR.APPOINTMENTS)} element={<DoctorAppointmentsPage />} />
          </>
        )}
        {role === 'patient' && (
          <>
            <Route path={rel(ROUTES.PATIENT.DASHBOARD)} element={<PatientDashboard />} />
            <Route path={rel(ROUTES.PATIENT.DOCTORS)} element={<PatientDoctorsPage />} />
            <Route path={rel(ROUTES.PATIENT.BOOK(':doctorId'))} element={<BookAppointmentPage />} />
            <Route path={rel(ROUTES.PATIENT.MY_APPOINTMENTS)} element={<PatientAppointmentsPage />} />
          </>
        )}
        <Route path={rel(ROUTES.DASHBOARD.PROFILE)} element={<ProfilePage />} />
        <Route path={rel(ROUTES.DASHBOARD.SETTINGS)} element={<SettingsPage />} />
        <Route path="" element={<Navigate to={getDefaultPath(role)} replace />} />
        <Route path="*" element={<Navigate to={getDefaultPath(role)} replace />} />
      </Routes>
    </Suspense>
  )
}

function getDefaultPath(role: string): string {
  if (role === 'admin') return rel(ROUTES.ADMIN.DASHBOARD)
  if (role === 'doctor') return rel(ROUTES.DOCTOR.DASHBOARD)
  return rel(ROUTES.PATIENT.DASHBOARD)
}
