import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/routes/routePaths'
import { Button } from '@/components/ui/button'
import { getPatientStats } from '@/api/appointments'
import { Loading } from '@/components/dashboard/Loading'
import { Calendar, CheckCircle, Clock, XCircle } from 'lucide-react'

export function PatientDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPatientStats()
      .then(setStats)
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  const statCards = [
    { title: 'إجمالي الحجوزات', value: stats?.total ?? 0, icon: Calendar, color: 'text-primary' },
    { title: 'مواعيد مؤكدة', value: (stats?.confirmed || 0) + (stats?.pending || 0), icon: Clock, color: 'text-blue-500' },
    { title: 'مواعيد مكتملة', value: stats?.completed ?? 0, icon: CheckCircle, color: 'text-green-500' },
    { title: 'مواعيد ملغاة', value: stats?.cancelled ?? 0, icon: XCircle, color: 'text-red-500' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">لوحة التحكم الخاصة بك</h1>
        <p className="text-muted-foreground mt-1">تتبع مواعيدك الطبية وحالتها بكل سهولة</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>إجراءات سريعة</CardTitle>
            <CardDescription>ماذا تود أن تفعل اليوم؟</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button onClick={() => navigate(ROUTES.PATIENT.DOCTORS)} className="w-full h-12 text-lg">
              حجز موعد جديد
            </Button>
            <Button variant="outline" onClick={() => navigate(ROUTES.PATIENT.MY_APPOINTMENTS)} className="w-full h-12 text-lg">
              عرض قائمة مواعيدي
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>نصائح صحية</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            <ul className="list-disc list-inside space-y-3">
              <li>تأكد من الحضور قبل الموعد بـ 10 دقائق على الأقل.</li>
              <li>يرجى إحضار كافة الفحوصات والتقارير الطبية السابقة.</li>
              <li>في حال رغبتك في الإلغاء، يرجى القيام بذلك قبل الموعد بـ 24 ساعة.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
