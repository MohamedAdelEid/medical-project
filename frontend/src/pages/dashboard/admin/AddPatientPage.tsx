import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createUserByAdmin } from '@/api/users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'

const schema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  email: z.string().email('بريد غير صالح'),
  password: z.string().min(6, 'كلمة المرور 6 أحرف على الأقل'),
  phone: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function AddPatientPage() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', phone: '' },
  })

  const onSubmit = async (data: FormData) => {
    try {
      await createUserByAdmin({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        role: 'patient',
      })
      toast.success('تم إضافة المريض بنجاح')
      navigate(ROUTES.ADMIN.PATIENTS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الإضافة')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="إضافة مريض" description="إدخال بيانات المريض الجديد" />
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
            <div className="flex gap-2">
              <Button type="submit">حفظ</Button>
              <Button type="button" variant="outline" onClick={() => navigate(ROUTES.ADMIN.PATIENTS)}>إلغاء</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
