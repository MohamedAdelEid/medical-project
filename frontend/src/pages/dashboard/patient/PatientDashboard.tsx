import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/routes/routePaths'
import { Button } from '@/components/ui/button'

export function PatientDashboard() {
  const navigate = useNavigate()
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">لوحة المريض</h1>
      <Card>
        <CardHeader>
          <CardTitle>مرحباً</CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => navigate(ROUTES.PATIENT.DOCTORS)}>عرض الأطباء وحجز موعد</Button>
        </CardContent>
      </Card>
    </div>
  )
}
