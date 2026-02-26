import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import { registerSchema, type RegisterFormData } from '@/validations/auth'
import { useAuth } from '@/hooks/useAuth'
import { getSpecialties } from '@/api/specialties'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import type { Specialty } from '@/types'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerUser } = useAuth()
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', name: '', phone: '', role: 'patient' },
  })
  const role = watch('role')

  useEffect(() => {
    getSpecialties().then(setSpecialties).catch(() => { })
  }, [])

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser({
        ...data,
        specialtyId: data.role === 'doctor' && data.specialtyId ? data.specialtyId : undefined,
      })
      toast.success('تم التسجيل. يرجى التحقق من بريدك الإلكتروني.')
      navigate(ROUTES.AUTH.VERIFY_OTP, { state: { email: data.email } })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التسجيل')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>إنشاء حساب</CardTitle>
          <CardDescription>أدخل بياناتك للتسجيل</CardDescription>
        </CardHeader>
        <CardContent>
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
              <Label>الدور</Label>
              <Select value={role} onValueChange={(v) => setValue('role', v as 'doctor' | 'patient')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="patient">مريض</SelectItem>
                  <SelectItem value="doctor">طبيب</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {role === 'doctor' && (
              <div className="space-y-2">
                <Label>التخصص</Label>
                <Select onValueChange={(v) => setValue('specialtyId', v)}>
                  <SelectTrigger><SelectValue placeholder="اختر التخصص" /></SelectTrigger>
                  <SelectContent>
                    {specialties.map((s) => (
                      <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <Button type="submit" className="w-full">تسجيل</Button>
            <p className="text-center text-sm text-muted-foreground">
              لديك حساب؟ <Link to={ROUTES.AUTH.LOGIN} className="text-primary hover:underline">تسجيل الدخول</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
