import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stethoscope, UserCircle, Calendar, CalendarDays, TrendingUp, XCircle } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Loading } from '@/components/dashboard/Loading'
import { getDashboardStats, type DashboardStats, type RecentAppointment } from '@/api/users'
import { ROUTES } from '@/routes/routePaths'

const STATUS_LABELS: Record<string, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#eab308',
  confirmed: '#0d9488',
  completed: '#22c55e',
  cancelled: '#ef4444',
}

export function AdminDashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading className="min-h-[400px]" />
  if (!stats) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
        فشل تحميل الإحصائيات. تأكد من تسجيل الدخول كأدمن.
      </div>
    )
  }

  const statusChartData = [
    { name: STATUS_LABELS.pending, value: stats.appointmentsByStatus.pending, color: STATUS_COLORS.pending },
    { name: STATUS_LABELS.confirmed, value: stats.appointmentsByStatus.confirmed, color: STATUS_COLORS.confirmed },
    { name: STATUS_LABELS.completed, value: stats.appointmentsByStatus.completed, color: STATUS_COLORS.completed },
    { name: STATUS_LABELS.cancelled, value: stats.appointmentsByStatus.cancelled, color: STATUS_COLORS.cancelled },
  ].filter((d) => d.value > 0)

  const statCards = [
    { title: 'الأطباء', value: stats.totalDoctors, icon: Stethoscope, href: ROUTES.ADMIN.DOCTORS },
    { title: 'المرضى', value: stats.totalPatients, icon: UserCircle },
    { title: 'التخصصات', value: stats.totalSpecialties, icon: TrendingUp, href: ROUTES.ADMIN.SPECIALTIES },
    { title: 'إجمالي المواعيد', value: stats.totalAppointments, icon: Calendar },
    { title: 'المواعيد الملغاة', value: stats.appointmentsByStatus.cancelled, icon: XCircle, color: 'text-red-500' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">لوحة تحكم الإدارة</h1>
        <p className="text-muted-foreground mt-1">نظرة عامة على إحصائيات المنصة</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon
          return (
            <Card
              key={item.title}
              className="overflow-hidden border-border bg-card transition-shadow hover:shadow-md cursor-pointer"
              onClick={() => item.href && navigate(item.href)}
            >
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{item.title}</p>
                    <p className="text-2xl font-bold mt-1">{item.value.toLocaleString('ar-EG')}</p>
                  </div>
                  <div className="rounded-xl bg-primary/10 p-3">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              <CardTitle>المواعيد خلال آخر 7 أيام</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="bg-card">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={
                  stats.last7DaysChart.length
                    ? stats.last7DaysChart.map((d) => ({ ...d, مواعيد: Number(d.count ?? d.مواعيد ?? 0) }))
                    : [{ date: 'لا بيانات', مواعيد: 0 }]
                }
                margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" vertical={true} horizontal={true} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={{ stroke: '#475569' }}
                  tickLine={{ stroke: '#475569' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  axisLine={{ stroke: '#475569' }}
                  tickLine={{ stroke: '#475569' }}
                  allowDecimals={false}
                  width={28}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #475569',
                    background: '#1e293b',
                    color: '#f1f5f9',
                  }}
                  itemStyle={{ color: '#f1f5f9' }}
                  labelStyle={{ color: '#94a3b8' }}
                  formatter={(value: number) => [value, 'مواعيد']}
                  labelFormatter={(label) => `التاريخ: ${label}`}
                  cursor={{ fill: 'rgba(15, 23, 42, 0.4)' }}
                />
                <Bar
                  dataKey="مواعيد"
                  fill="#0d9488"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                  isAnimationActive={true}
                  activeBar={{ fill: '#14b8a6', stroke: '#0d9488', strokeWidth: 1 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <CardTitle>المواعيد حسب الحالة</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    labelLine={false}
                    label={false}
                  >
                    {statusChartData.map((_, i) => (
                      <Cell key={i} fill={statusChartData[i].color} stroke="hsl(var(--card))" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(var(--border))',
                      background: 'hsl(var(--card))',
                      color: 'hsl(var(--card-foreground))',
                    }}
                    formatter={(value: number, name: string) => [`${value} موعد`, name]}
                  />
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    wrapperStyle={{ paddingTop: 12, color: 'hsl(var(--foreground))', fontSize: 13 }}
                    iconType="square"
                    iconSize={12}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[280px] items-center justify-center text-muted-foreground">لا توجد مواعيد</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border overflow-hidden">
        <CardHeader>
          <CardTitle>آخر المواعيد</CardTitle>
          <p className="text-sm text-muted-foreground">أحدث 10 مواعيد مسجلة</p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-right font-semibold">التاريخ والوقت</TableHead>
                  <TableHead className="text-right font-semibold">الطبيب</TableHead>
                  <TableHead className="text-right font-semibold">المريض</TableHead>
                  <TableHead className="text-right font-semibold">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.recentAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      لا توجد مواعيد
                    </TableCell>
                  </TableRow>
                ) : (
                  stats.recentAppointments.map((apt: RecentAppointment) => (
                    <TableRow key={apt._id} className="border-border">
                      <TableCell className="font-medium">
                        {new Date(apt.date).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}
                      </TableCell>
                      <TableCell>{apt.doctor?.user?.name ?? '-'}</TableCell>
                      <TableCell>{apt.patient?.user?.name ?? '-'}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            apt.status === 'completed'
                              ? 'default'
                              : apt.status === 'cancelled'
                                ? 'destructive'
                                : 'secondary'
                          }
                        >
                          {STATUS_LABELS[apt.status] ?? apt.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {stats.recentAppointments.length > 0 && (
            <div className="border-t border-border p-3 text-left">
              <button
                type="button"
                onClick={() => navigate(ROUTES.ADMIN.APPOINTMENTS)}
                className="text-sm font-medium text-primary hover:underline"
              >
                عرض كل المواعيد ←
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
