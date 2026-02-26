import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { getSpecialties, updateSpecialty } from '@/api/specialties'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import type { Specialty } from '@/types'

const schema = z.object({ name: z.string().min(1, 'الاسم مطلوب') })
type FormData = z.infer<typeof schema>

export function EditSpecialtyPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [specialty, setSpecialty] = useState<Specialty | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getSpecialties()
      .then((list) => {
        const s = Array.isArray(list) ? list.find((x) => x._id === id) ?? null : null
        setSpecialty(s ?? null)
        if (s) reset({ name: s.name })
      })
      .catch(() => toast.error('التخصص غير موجود'))
      .finally(() => setLoading(false))
  }, [id, reset])

  const onSubmit = async (data: FormData) => {
    if (!id) return
    try {
      await updateSpecialty(id, { name: data.name })
      toast.success('تم تحديث التخصص')
      navigate(ROUTES.ADMIN.SPECIALTIES)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التحديث')
    }
  }

  if (loading) return <Loading />

  return (
    <div className="space-y-6">
      <PageHeader title="تعديل تخصص" description={specialty ? `تعديل: ${specialty.name}` : 'تعديل التخصص'} />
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
