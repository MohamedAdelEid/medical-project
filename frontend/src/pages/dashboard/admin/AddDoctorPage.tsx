import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { createUserByAdmin } from '@/api/users'
import { getSpecialties } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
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
  email: z.string().email('بريد غير صالح'),
  password: z.string().min(6, 'كلمة المرور 6 أحرف على الأقل'),
  phone: z.string().optional(),
  specialtyId: z.string().min(1, 'التخصص مطلوب'),
})

type FormData = z.infer<typeof schema>

export function AddDoctorPage() {
  const navigate = useNavigate()
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', phone: '', specialtyId: '' },
  })

  useEffect(() => {
    getSpecialties().then(setSpecialties).catch(() => {})
  }, [])

  const onSubmit = async (data: FormData) => {
    try {
      await createUserByAdmin({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        role: 'doctor',
        specialtyId: data.specialtyId,
      })
      toast.success('تم إضافة الطبيب بنجاح')
      navigate(ROUTES.ADMIN.DOCTORS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الإضافة')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="إضافة طبيب" description="إدخال بيانات الطبيب الجديد" />
      <Card className="max-w-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>الاسم</Label>
              <Input {...register('name')} className={errors.name ? 'border-destructive' : ''} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>البريد الإلكتروني</Label>
              <Input type="email" {...register('email')} className={errors.email ? 'border-destructive' : ''} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>كلمة المرور</Label>
              <Input type="password" {...register('password')} className={errors.password ? 'border-destructive' : ''} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>الهاتف (اختياري)</Label>
              <Input {...register('phone')} />
            </div>
            <div className="space-y-2">
              <Label>التخصص</Label>
              <Select onValueChange={(v) => setValue('specialtyId', v)}>
                <SelectTrigger className={errors.specialtyId ? 'border-destructive' : ''}>
                  <SelectValue placeholder="اختر التخصص" />
                </SelectTrigger>
                <SelectContent>
                  {specialties.map((s) => (
                    <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.specialtyId && <p className="text-sm text-destructive">{errors.specialtyId.message}</p>}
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
