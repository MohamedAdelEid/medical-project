import { Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AuthRoutes } from './routes/AuthRoutes'
import { DashboardRoutes } from './routes/DashboardRoutes'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { AuthGuard } from './routes/routeGuards'
import { Loading } from './components/dashboard/Loading'
import { ROUTES } from './routes/routePaths'

function App() {
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Suspense fallback={<Loading className="min-h-screen" />}>
        <Routes>
          <Route
            path={ROUTES.DASHBOARD.ROOT + '/*'}
            element={
              <AuthGuard>
                <DashboardLayout>
                  <DashboardRoutes />
                </DashboardLayout>
              </AuthGuard>
            }
          />
          <Route path="/*" element={<AuthRoutes />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App
