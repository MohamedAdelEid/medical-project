import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from './routePaths'
import { redirectByRole } from './roleBasedRoutes'
import { Loading } from '@/components/dashboard/Loading'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const location = useLocation()

  if (isLoading) return <Loading className="min-h-screen" />

  if (!isAuthenticated) return <Navigate to={ROUTES.AUTH.LOGIN} state={{ from: location }} replace />

  return <>{children}</>
}

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) return <Loading className="min-h-screen" />

  if (isAuthenticated && user) return <Navigate to={redirectByRole(user.role)} replace />

  return <>{children}</>
}
