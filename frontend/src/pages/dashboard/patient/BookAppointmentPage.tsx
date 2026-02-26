import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useEffect } from 'react'
import { getDoctor } from '@/api/doctors'
import { getAvailabilityByDoctor } from '@/api/availability'
import { createAppointment } from '@/api/appointments'
import { appointmentSchema, type AppointmentFormData } from '@/validations/appointment'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import type { Doctor } from '@/types'

export function BookAppointmentPage() {
  const { doctorId } = useParams<{ doctorId: string }>()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const { register, handleSubmit, formState: { errors }, setValue } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { doctorId: doctorId ?? '', date: '', notes: '' },
  })

  useEffect(() => {
    if (doctorId) {
      setValue('doctorId', doctorId)
      getDoctor(doctorId).then(setDoctor).catch(() => {})
    }
  }, [doctorId, setValue])

  const onSubmit = async (data: AppointmentFormData) => {
    try {
      await createAppointment({ doctorId: data.doctorId, date: data.date, notes: data.notes })
      toast.success('تم الحجز')
      navigate(ROUTES.PATIENT.MY_APPOINTMENTS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الحجز')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">حجز موعد {doctor && `مع د. ${doctor.user?.name}`}</h1>
      <Card>
        <CardHeader><CardTitle>بيانات الموعد</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register('doctorId')} />
            <div className="space-y-2">
              <Label>التاريخ والوقت</Label>
              <Input type="datetime-local" {...register('date')} className={errors.date ? 'border-destructive' : ''} />
              {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>ملاحظات (اختياري)</Label>
              <Input {...register('notes')} />
            </div>
            <Button type="submit">تأكيد الحجز</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
