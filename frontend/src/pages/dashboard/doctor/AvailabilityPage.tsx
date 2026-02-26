import { useState, useCallback, useEffect } from 'react'
import { getMyAvailability, setMyAvailability } from '@/api/availability'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import type { Availability } from '@/types'

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

export function AvailabilityPage() {
  const [list, setList] = useState<Availability[]>([])
  const [loading, setLoading] = useState(false)

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getMyAvailability()
      setList(Array.isArray(data) ? data : [])
    } catch {
      setList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchList() }, [fetchList])

  return (
    <div className="space-y-6">
      <PageHeader title="جدول التوفر" description="أيام وساعات الاستقبال" />
      {loading ? <Loading /> : (
        <ul className="space-y-2">
          {list.map((a) => (
            <li key={a._id} className="p-3 border rounded-lg">
              <span className="font-medium">{DAYS[a.dayOfWeek]}</span>
              <span className="text-muted-foreground mr-2">: {a.timeSlots?.map((t) => `${t.start}-${t.end}`).join(', ')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
