import { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDoctors } from '@/api/doctors'
import { getSpecialties } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loading } from '@/components/dashboard/Loading'
import { ROUTES } from '@/routes/routePaths'
import type { Doctor, Specialty } from '@/types'
import { Search } from 'lucide-react'

export function PatientDoctorsPage() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [specialtyId, setSpecialtyId] = useState('all')

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getDoctors({
        search: search || undefined,
        specialtyId: specialtyId === 'all' ? undefined : specialtyId
      })
      setDoctors(res.doctors ?? [])
    } catch {
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }, [search, specialtyId])

  useEffect(() => {
    getSpecialties().then(setSpecialties).catch(() => { })
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => fetchDoctors(), 500)
    return () => clearTimeout(timer)
  }, [fetchDoctors])

  return (
    <div className="space-y-6">
      <PageHeader title="الأطباء" description="ابحث عن الطبيب المناسب واحجز موعدك بسهولة" />

      <div className="flex flex-col md:flex-row gap-4 bg-muted/30 p-4 rounded-lg border">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="ابحث باسم الطبيب..."
            className="pr-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full md:w-64">
          <Select value={specialtyId} onValueChange={setSpecialtyId}>
            <SelectTrigger>
              <SelectValue placeholder="اختر التخصص" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل التخصصات</SelectItem>
              {specialties.map(spec => (
                <SelectItem key={spec._id} value={spec._id}>{spec.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? <Loading /> : doctors.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed rounded-lg text-muted-foreground">
          لا يوجد أطباء يطابقون بحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctors.map((d) => (
            <div key={d._id} className="flex flex-col p-5 border rounded-xl bg-card shadow-sm hover:shadow-md transition-shadow">
              <div className="flex-1 space-y-2">
                <h3 className="font-bold text-lg">د. {d.user?.name}</h3>
                <p className="text-sm text-primary font-medium">{d.specialty?.name}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{d.bio || 'لا يوجد نبذة تعريفية.'}</p>
              </div>
              <Button
                className="mt-6 w-full"
                onClick={() => navigate(ROUTES.PATIENT.BOOK(d._id))}
              >
                حجز موعد
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
