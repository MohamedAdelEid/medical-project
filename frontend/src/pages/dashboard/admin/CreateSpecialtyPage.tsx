import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { createSpecialty } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'

const schema = z.object({ name: z.string().min(1, 'الاسم مطلوب') })
type FormData = z.infer<typeof schema>

export function CreateSpecialtyPage() {
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })

  const onSubmit = async (data: FormData) => {
    try {
      await createSpecialty({ name: data.name })
      toast.success('تم إضافة التخصص بنجاح')
      navigate(ROUTES.ADMIN.SPECIALTIES)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الإضافة')
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="إضافة تخصص" description="إدخال اسم التخصص الجديد" />
      <Card className="max-w-md">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>اسم التخصص</Label>
              <Input {...register('name')} className={errors.name ? 'border-destructive' : ''} dir="rtl" />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>
            <div className="flex gap-2">
              <Button type="submit">حفظ</Button>
              <Button type="button" variant="outline" onClick={() => navigate(ROUTES.ADMIN.SPECIALTIES)}>إلغاء</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
