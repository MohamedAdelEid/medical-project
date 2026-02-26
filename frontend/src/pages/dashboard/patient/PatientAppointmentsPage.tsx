import { useState, useCallback, useEffect } from 'react'
import { getMyAppointments } from '@/api/appointments'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import type { Appointment } from '@/types'

export function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(false)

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

  return (
    <div className="space-y-6">
      <PageHeader title="مواعيدي" description="قائمة مواعيدك" />
      {loading ? <Loading /> : (
        <ul className="space-y-2">
          {appointments.map((a) => (
            <li key={a._id} className="p-3 border rounded-lg">
              <span>{new Date(a.date).toLocaleString('ar')}</span>
              <span className="mr-2 text-muted-foreground">- د. {a.doctor?.user?.name} - {a.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
