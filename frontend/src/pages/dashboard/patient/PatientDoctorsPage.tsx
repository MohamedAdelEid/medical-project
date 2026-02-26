import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDoctors } from '@/api/doctors'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Loading } from '@/components/dashboard/Loading'
import { ROUTES } from '@/routes/routePaths'
import type { Doctor } from '@/types'

export function PatientDoctorsPage() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(false)

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getDoctors({})
      setDoctors(res.doctors ?? [])
    } catch {
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchDoctors() }, [fetchDoctors])

  return (
    <div className="space-y-6">
      <PageHeader title="الأطباء" description="اختر طبيباً لحجز موعد" />
      {loading ? <Loading /> : (
        <ul className="space-y-2">
          {doctors.map((d) => (
            <li key={d._id} className="flex items-center justify-between p-3 border rounded-lg">
              <span>{d.user?.name} - {d.specialty?.name}</span>
              <Button size="sm" onClick={() => navigate(ROUTES.PATIENT.BOOK(d._id))}>حجز</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
