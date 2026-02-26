import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { getAdminUserById, updateUserByAdmin } from '@/api/users'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'

const schema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  phone: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function EditPatientPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '' },
  })

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getAdminUserById(id)
      .then((user) => {
        reset({ name: user.name, phone: user.phone ?? '' })
      })
      .catch(() => toast.error('المستخدم غير موجود'))
      .finally(() => setLoading(false))
  }, [id, reset])

  const onSubmit = async (data: FormData) => {
    if (!id) return
    try {
      await updateUserByAdmin(id, { name: data.name, phone: data.phone })
      toast.success('تم تحديث بيانات المريض')
      navigate(ROUTES.ADMIN.PATIENTS)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التحديث')
    }
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      <PageHeader title="تعديل مريض" description="تعديل بيانات المريض" />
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
            <div className="flex gap-2">
              <Button type="submit">حفظ</Button>
              <Button type="button" variant="outline" onClick={() => navigate(ROUTES.ADMIN.PATIENTS)}>
                إلغاء
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
