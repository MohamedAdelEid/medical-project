import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { getDoctorStats } from '@/api/appointments'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, CheckCircle, Clock, AlertCircle, BarChart3, Info } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useNavigate } from 'react-router-dom'

export function DoctorDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDoctorStats()
      .then(setStats)
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  const cards = [
    { title: 'إجمالي المواعيد', value: stats?.total ?? 0, icon: Calendar, color: 'text-primary' },
    { title: 'موعد اليوم', value: stats?.today ?? 0, icon: Clock, color: 'text-blue-500' },
    { title: 'مؤكدة', value: stats?.confirmed ?? 0, icon: CheckCircle, color: 'text-green-500' },
    { title: 'طلبات إلغاء', value: stats?.cancellation_request ?? 0, icon: AlertCircle, color: 'text-orange-500' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">مرحباً بك دكتور</h1>
        <p className="text-muted-foreground mt-1">نظرة سريعة على مواعيدك ونشاطك اليومي</p>
      </div>

      {stats?.cancellation_request > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex items-center gap-3 text-orange-600 animate-pulse">
          <AlertCircle className="w-5 h-5" />
          <p className="font-medium">لديك {stats.cancellation_request} طلب إلغاء موعد بانتظار مراجعتك.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              تحليل المواعيد (7 أيام)
            </CardTitle>
            <CardDescription>عدد المواعيد المحجوزة يومياً</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] pt-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.chartData || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={11} tickFormatter={(val) => val.split('-').slice(1).join('/')} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="المواعيد" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>أقرب المواعيد القادمة</CardTitle>
              <CardDescription>المواعيد الثلاثة القادمة الخاصة بك</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/doctor/appointments')}>عرض الكل</Button>
          </CardHeader>
          <CardContent>
            {stats?.upcoming?.length > 0 ? (
              <div className="space-y-4">
                {stats.upcoming.map((a: any) => (
                  <div key={a._id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="space-y-1">
                      <p className="font-bold text-sm">{a.patient?.user?.name || 'مريض غير معروف'}</p>
                      <div className="flex gap-3 text-xs text-muted-foreground font-medium">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(a.date).toLocaleDateString('ar-EG')}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(a.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <Badge variant={a.status === 'confirmed' ? 'default' : 'outline'}>
                      {a.status === 'confirmed' ? 'مؤكد' : 'معلق'}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex flex-col items-center justify-center text-muted-foreground">
                <Calendar className="w-8 h-8 mb-2 opacity-20" />
                <p>لا توجد مواعيد قادمة قريباً.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-muted/10 border-dashed">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="w-4 h-4 text-primary" />
            توجيهات مهنية
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <ul className="grid md:grid-cols-2 gap-4 list-disc list-inside">
            <li>إدارة فترات الإلغاء بدقة يقلل من وقت الانتظار الضائع.</li>
            <li>يرجى مراجعة طلبات الإلغاء في أسرع وقت لإتاحة الفترات لمرضى آخرين.</li>
            <li>يمكنك إضافة ملاحظات طبية تظهر للمريض في تقريره النهائي.</li>
            <li>تأكد من تحديث ملفك الشخصي وصورتك لزيادة ثقة المريض.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
