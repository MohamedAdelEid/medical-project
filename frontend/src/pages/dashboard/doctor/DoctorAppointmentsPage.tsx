import { useState, useCallback, useEffect } from 'react'
import { getMyAppointments, updateAppointmentStatus } from '@/api/appointments'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/utils/toast'
import type { Appointment } from '@/types'

export function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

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

  const handleStatusUpdate = async (id: string, status: string) => {
    const notes = window.prompt(status === 'cancelled' ? 'سبب الرفض (اختياري):' : 'ملاحظات إضافية (اختياري):')
    if (notes === null) return

    setActionLoading(id)
    try {
      await updateAppointmentStatus(id, { status, notes })
      toast.success('تم تحديث الحالة بنجاح')
      fetchList()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التحديث')
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed': return <Badge className="bg-green-500">مؤكد</Badge>
      case 'cancelled': return <Badge variant="destructive">ملغي</Badge>
      case 'completed': return <Badge variant="secondary">مكتمل</Badge>
      case 'cancellation_request': return <Badge className="bg-orange-500 animate-pulse">طلب إلغاء</Badge>
      default: return <Badge variant="outline">قيد الانتظار</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="مواعيدي" description="إدارة مواعيد المرضى والموافقة عليها" />
      {loading ? <Loading /> : appointments.length === 0 ? (
        <div className="p-8 text-center border rounded-lg text-muted-foreground">لا يوجد مواعيد حالياً.</div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المريض</TableHead>
                <TableHead>التاريخ والوقت</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>ملاحظات المريض</TableHead>
                <TableHead>ملاحظاتي</TableHead>
                <TableHead className="text-left">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.map((a) => (
                <TableRow key={a._id} className={a.status === 'cancellation_request' ? 'bg-orange-500/5' : ''}>
                  <TableCell className="font-medium">{a.patient?.user?.name}</TableCell>
                  <TableCell>{new Date(a.date).toLocaleString('ar-EG')}</TableCell>
                  <TableCell>{getStatusBadge(a.status)}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={a.notes}>{a.notes || '-'}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={a.doctorNotes}>{a.doctorNotes || '-'}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      {a.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(a._id, 'confirmed')}
                            disabled={!!actionLoading}
                          >
                            تأكيد
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive border-destructive hover:bg-destructive/10"
                            onClick={() => handleStatusUpdate(a._id, 'cancelled')}
                            disabled={!!actionLoading}
                          >
                            رفض
                          </Button>
                        </>
                      )}
                      {a.status === 'confirmed' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleStatusUpdate(a._id, 'completed')}
                          disabled={!!actionLoading}
                        >
                          إكمال
                        </Button>
                      )}
                      {a.status === 'cancellation_request' && (
                        <>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStatusUpdate(a._id, 'cancelled')}
                            disabled={!!actionLoading}
                          >
                            قبول الإلغاء
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusUpdate(a._id, 'confirmed')}
                            disabled={!!actionLoading}
                          >
                            رفض الطلب
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
