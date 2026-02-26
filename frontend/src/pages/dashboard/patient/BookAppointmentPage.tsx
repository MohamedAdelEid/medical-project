import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useEffect, useMemo } from 'react'
import { getDoctor } from '@/api/doctors'
import { getFreeSlots, getAvailabilityByDoctor } from '@/api/availability'
import { createAppointment } from '@/api/appointments'
import { appointmentSchema, type AppointmentFormData } from '@/validations/appointment'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import { Badge } from '@/components/ui/badge'
import { CalendarDays, Clock, Info, CheckCircle2 } from 'lucide-react'
import type { Doctor, Availability } from '@/types'

const DAYS_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

export function BookAppointmentPage() {
  const { doctorId } = useParams<{ doctorId: string }>()
  const navigate = useNavigate()
  const [doctor, setDoctor] = useState<Doctor | null>(null)
  const [weeklyAvailability, setWeeklyAvailability] = useState<Availability[]>([])
  const [selectedDate, setSelectedDate] = useState('')
  const [slots, setSlots] = useState<{ start: string; end: string; isBooked: boolean }[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { doctorId: doctorId ?? '', date: '', notes: '' },
  })

  const formDate = watch('date')

  useEffect(() => {
    if (!doctorId) return
    setValue('doctorId', doctorId)
    Promise.all([
      getDoctor(doctorId),
      getAvailabilityByDoctor(doctorId)
    ]).then(([doc, avail]) => {
      setDoctor(doc)
      setWeeklyAvailability(avail)
    }).catch(() => toast.error('فشل تحميل بيانات الطبيب'))
  }, [doctorId, setValue])

  useEffect(() => {
    if (!doctorId || !selectedDate) {
      setSlots([])
      return
    }
    setLoadingSlots(true)
    setSelectedSlot(null)
    setValue('date', '')
    getFreeSlots(doctorId, selectedDate)
      .then((res) => setSlots(res))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false))
  }, [doctorId, selectedDate, setValue])

  const availableDayNums = useMemo(() => weeklyAvailability.map(a => a.dayOfWeek), [weeklyAvailability])

  const isDateDisabled = (dateStr: string) => {
    if (!dateStr) return false
    const d = new Date(dateStr)
    return !availableDayNums.includes(d.getDay())
  }

  const handleSlotSelect = (startTime: string) => {
    setSelectedSlot(startTime)
    const fullDate = `${selectedDate}T${startTime}:00`
    setValue('date', fullDate)
  }

  const onSubmit = async (data: AppointmentFormData) => {
    try {
      await createAppointment({ doctorId: data.doctorId, date: data.date, notes: data.notes })
      toast.success('تم حجز الموعد بنجاح! ستصلك رسالة تأكيد قريباً.')
      navigate(ROUTES.PATIENT.MY_APPOINTMENTS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الحجز')
    }
  }

  const availableDaysSorted = [...weeklyAvailability].sort((a, b) => a.dayOfWeek - b.dayOfWeek)

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className="flex-1 space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">حجز موعد جديد</h1>
          <p className="text-muted-foreground text-lg">
            {doctor ? `أنت الآن بصدد حجز موعد مع د. ${doctor.user?.name} (${doctor.specialty?.name})` : 'جاري التحميل...'}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-primary" />
                أيام العمل
              </CardTitle>
              <CardDescription>جدول الاستقبال الأسبوعي</CardDescription>
            </CardHeader>
            <CardContent>
              {availableDaysSorted.length > 0 ? (
                <div className="space-y-3">
                  {availableDaysSorted.map(day => (
                    <div key={day.dayOfWeek} className="flex justify-between items-center text-sm p-2 rounded-lg bg-muted/50">
                      <span className="font-semibold">{DAYS_NAMES[day.dayOfWeek]}</span>
                      <span className="text-primary">{day.timeSlots?.[0]?.start} - {day.timeSlots?.[day.timeSlots.length - 1]?.end}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">لم يتم تحديد مواعيد عمل بعد.</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex gap-3">
                <Info className="w-5 h-5 text-primary shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  يرجى التأكد من اختيار يوم متاح كما هو موضح في جدول الطبيب لتجنب رفض الطلب.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">تحديد الموعد</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-4">
                  <Label className="text-base">1. اختر التاريخ</Label>
                  <div className="relative group">
                    <Input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      className={`h-12 text-lg px-4 ${isDateDisabled(selectedDate) ? 'border-destructive ring-destructive/20' : ''}`}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    {selectedDate && isDateDisabled(selectedDate) && (
                      <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                        <Info className="w-3 h-3" /> الطبيب غير متاح في هذا اليوم من الأسبوع.
                      </p>
                    )}
                  </div>
                </div>

                {selectedDate && !isDateDisabled(selectedDate) && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Label className="text-base flex items-center gap-2">
                      2. اختر الفترة الزمنية
                      {loadingSlots && <Clock className="w-4 h-4 animate-spin text-muted-foreground" />}
                    </Label>

                    {loadingSlots ? (
                      <div className="grid grid-cols-3 gap-2">
                        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-10 bg-muted animate-pulse rounded-md" />)}
                      </div>
                    ) : slots.length === 0 ? (
                      <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                        عذراً، لا توجد فترات متاحة متبقية في هذا اليوم.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                        {slots.map((slot) => (
                          <Button
                            key={slot.start}
                            type="button"
                            variant={selectedSlot === slot.start ? 'default' : 'outline'}
                            disabled={slot.isBooked}
                            className={`h-12 relative flex-col gap-0.5 ${selectedSlot === slot.start ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                            onClick={() => handleSlotSelect(slot.start)}
                          >
                            <span className="text-base font-bold">{slot.start}</span>
                            <span className="text-[10px] opacity-70">إلى {slot.end}</span>
                            {slot.isBooked && (
                              <Badge className="absolute -top-2 -right-1 h-4 px-1 text-[8px] bg-muted-foreground border-none">محجوز</Badge>
                            )}
                          </Button>
                        ))}
                      </div>
                    )}
                    {errors.date && <p className="text-sm text-destructive">{errors.date.message}</p>}
                  </div>
                )}

                <div className="space-y-4">
                  <Label className="text-base">3. ملاحظات إضافية (اختياري)</Label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    placeholder="مثال: أعاني من صداع مستمر منذ يومين..."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={!formDate || isSubmitting}
                  className="w-full h-14 text-lg font-bold gap-2"
                >
                  {isSubmitting ? 'جاري تأكيد حجزك...' : (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> تأكيد حجز الموعد
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
