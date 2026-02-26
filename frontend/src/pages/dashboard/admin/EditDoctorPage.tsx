import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { getAdminUserById, updateUserByAdmin } from '@/api/users'
import { getSpecialties } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import type { Specialty } from '@/types'

const schema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  phone: z.string().optional(),
  specialtyId: z.string().optional(),
  bio: z.string().optional(),
  contact: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function EditDoctorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', specialtyId: '', bio: '', contact: '' },
  })

  useEffect(() => {
    getSpecialties().then(setSpecialties).catch(() => {})
  }, [])

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getAdminUserById(id)
      .then((user) => {
        const doc = user.doctorProfile
        reset({
          name: user.name,
          phone: user.phone ?? '',
          specialtyId: doc?.specialty?._id ?? '',
          bio: doc?.bio ?? '',
          contact: doc?.contact ?? '',
        })
      })
      .catch(() => toast.error('المستخدم غير موجود'))
      .finally(() => setLoading(false))
  }, [id, reset])

  const onSubmit = async (data: FormData) => {
    if (!id) return
    try {
      await updateUserByAdmin(id, {
        name: data.name,
        phone: data.phone,
        specialtyId: data.specialtyId || undefined,
        bio: data.bio,
        contact: data.contact,
      })
      toast.success('تم تحديث بيانات الطبيب')
      navigate(ROUTES.ADMIN.DOCTORS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التحديث')
    }
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      <PageHeader title="تعديل طبيب" description="تعديل بيانات الطبيب" />
      <Card className="max-w-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>الاسم</Label>
              <Input {...register('name')} className={errors.name ? 'border-destructive' : ''} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>الهاتف (اختياري)</Label>
              <Input {...register('phone')} />
            </div>
            <div className="space-y-2">
              <Label>التخصص</Label>
              <Select value={watch('specialtyId')} onValueChange={(v) => setValue('specialtyId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر التخصص" />
                </SelectTrigger>
                <SelectContent>
                  {specialties.map((s) => (
                    <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>نبذة (اختياري)</Label>
              <Input {...register('bio')} />
            </div>
            <div className="space-y-2">
              <Label>معلومات تواصل إضافية (اختياري)</Label>
              <Input {...register('contact')} />
            </div>
            <div className="flex gap-2">
              <Button type="submit">حفظ</Button>
              <Button type="button" variant="outline" onClick={() => navigate(ROUTES.ADMIN.DOCTORS)}>
                إلغاء
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
