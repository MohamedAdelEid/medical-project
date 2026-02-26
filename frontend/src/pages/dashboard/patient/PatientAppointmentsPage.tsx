import { useState, useCallback, useEffect } from 'react'
import { getMyAppointments, cancelAppointment } from '@/api/appointments'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/utils/toast'
import type { Appointment } from '@/types'
import { Calendar, User, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const STATUS_LABELS: Record<string, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغي',
  cancellation_request: 'طلب إلغاء معلق',
}

export function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMyAppointments()
      setAppointments(res.appointments ?? [])
    } catch {
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchList() }, [fetchList])

  const handleCancel = async (id: string, isConfirmed: boolean) => {
    const msg = isConfirmed
      ? 'هذا الموعد مؤكد بالفعل من قبل الطبيب. هل تريد إرسال طلب إلغاء للطبيب للموافقة عليه؟'
      : 'هل أنت متأكد من رغبتك في إلغاء هذا الموعد؟'

    if (!window.confirm(msg)) return
    try {
      setActionLoadingId(id)
      const res: any = await cancelAppointment(id)
      toast.success(res.message || 'تمت العملية بنجاح')
      await fetchList()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل إلغاء الموعد')
    } finally {
      setActionLoadingId(null)
    }
  }

  const filteredAppointments = appointments.filter(a =>
    statusFilter === 'all' || a.status === statusFilter
  )

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-500" />
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />
      default: return <AlertCircle className="w-4 h-4 text-primary" />
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="مواعيدي" description="تتبع مواعيدك القادمة والسابقة مع الأطباء" />

      <div className="flex justify-end">
        <div className="w-full md:w-64">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder="تصفية حسب الحالة" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل المواعيد</SelectItem>
              <SelectItem value="pending">قيد الانتظار</SelectItem>
              <SelectItem value="confirmed">مؤكدة</SelectItem>
              <SelectItem value="completed">مكتملة</SelectItem>
              <SelectItem value="cancelled">ملغاة</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? <Loading /> : filteredAppointments.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed rounded-lg text-muted-foreground bg-muted/20">
          لا يوجد مواعيد مسجلة حالياً بهذا الفلتر.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredAppointments.map((a) => (
            <div key={a._id} className="p-5 border rounded-xl bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(a.status)}
                    <span className="font-bold text-lg">د. {a.doctor?.user?.name}</span>
                    <Badge variant="outline" className="mr-2">
                      {STATUS_LABELS[a.status]}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {new Date(a.date).toLocaleDateString('ar-SA', { dateStyle: 'full' })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {new Date(a.date).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      {a.doctor?.specialty?.name}
                    </div>
                  </div>

                  {a.doctorNotes && (
                    <div className="mt-2 text-sm bg-primary/5 p-3 rounded-lg border border-primary/10">
                      <p className="font-semibold text-primary mb-1">ملاحظات الطبيب:</p>
                      <p className="italic">{a.doctorNotes}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  {['pending', 'confirmed', 'cancellation_request'].includes(a.status) ? (
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={actionLoadingId === a._id || a.status === 'cancellation_request'}
                      onClick={() => handleCancel(a._id, a.status === 'confirmed')}
                    >
                      {actionLoadingId === a._id
                        ? 'جاري الإرسال...'
                        : a.status === 'cancellation_request'
                          ? 'بانتظار الموافقة'
                          : a.status === 'confirmed'
                            ? 'طلب إلغاء الموعد'
                            : 'إلغاء الموعد'
                      }
                    </Button>
                  ) : null}
                  <Button variant="outline" size="sm" onClick={() => window.print()} className="hidden md:flex">
                    طباعة
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
