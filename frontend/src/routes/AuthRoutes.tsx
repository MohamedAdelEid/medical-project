import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestGuard } from './routeGuards'
import { ROUTES } from './routePaths'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'

export function AuthRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.AUTH.LOGIN} element={<GuestGuard><LoginPage /></GuestGuard>} />
      <Route path={ROUTES.AUTH.REGISTER} element={<GuestGuard><RegisterPage /></GuestGuard>} />
      <Route path="*" element={<Navigate to={ROUTES.AUTH.LOGIN} replace />} />
    </Routes>
  )
}
