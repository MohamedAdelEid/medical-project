import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import { loginSchema, type LoginFormData } from '@/validations/auth'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      const user = await login(data.email, data.password)
      toast.success('تم تسجيل الدخول')
      const role = user?.role
      if (role === 'admin') navigate(ROUTES.ADMIN.DASHBOARD)
      else if (role === 'doctor') navigate(ROUTES.DOCTOR.DASHBOARD)
      else navigate(ROUTES.PATIENT.DASHBOARD)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل تسجيل الدخول')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
          <CardDescription>ادخل بياناتك للوصول للحساب</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" type="email" placeholder="example@email.com" {...register('email')} className={errors.email ? 'border-destructive' : ''} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input id="password" type="password" {...register('password')} className={errors.password ? 'border-destructive' : ''} />
              {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full">دخول</Button>
            <p className="text-center text-sm text-muted-foreground">
              ليس لديك حساب؟ <Link to={ROUTES.AUTH.REGISTER} className="text-primary hover:underline">التسجيل</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
