import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '@/hooks/useAuth'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { User, Lock } from 'lucide-react'
import { toast } from '@/utils/toast'
import * as authApi from '@/api/auth'
import { updatePatientProfile } from '@/api/profile'
import { updateDoctorProfile } from '@/api/doctors'
import type { User as UserType } from '@/types'

const personalSchema = z.object({
  name: z.string().min(1, 'الاسم مطلوب'),
  phone: z.string().optional(),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة'),
  newPassword: z.string().min(6, 'كلمة المرور الجديدة 6 أحرف على الأقل'),
  confirmPassword: z.string().min(1, 'تأكيد كلمة المرور مطلوب'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتين',
  path: ['confirmPassword'],
})

type PersonalFormData = z.infer<typeof personalSchema>
type PasswordFormData = z.infer<typeof passwordSchema>

export function SettingsPage() {
  const { user, refreshUser } = useAuth() as { user: UserType | null; refreshUser: () => Promise<void> }
  const role = user?.role
  const canEditPersonal = role === 'patient' || role === 'doctor'

  const personalForm = useForm<PersonalFormData>({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  })

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  useEffect(() => {
    personalForm.reset({ name: user?.name ?? '', phone: user?.phone ?? '' })
  }, [user?.name, user?.phone])

  const onPersonalSubmit = async (data: PersonalFormData) => {
    if (!canEditPersonal) return
    try {
      if (role === 'patient') {
        await updatePatientProfile({ name: data.name, phone: data.phone })
      } else       if (role === 'doctor') {
        await updateDoctorProfile({ name: data.name, phone: data.phone })
      }
      await refreshUser()
      personalForm.reset(data)
      toast.success('تم تحديث البيانات الشخصية')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل التحديث')
    }
  }

  const onPasswordSubmit = async (data: PasswordFormData) => {
    try {
      await authApi.changePassword(data.currentPassword, data.newPassword)
      passwordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('تم تغيير كلمة المرور بنجاح')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل تغيير كلمة المرور')
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="الإعدادات"
        description="إدارة بياناتك الشخصية وإعدادات الأمان"
      />

      <div className="grid gap-6 max-w-2xl">
        {/* البيانات الشخصية */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              البيانات الشخصية
            </CardTitle>
            <CardDescription>
              {canEditPersonal
                ? 'تحديث الاسم ورقم الهاتف. البريد الإلكتروني لا يمكن تغييره من هنا.'
                : 'بيانات الأدمن يتم إدارتها من لوحة التحكم.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {canEditPersonal ? (
              <form onSubmit={personalForm.handleSubmit(onPersonalSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>الاسم</Label>
                  <Input
                    {...personalForm.register('name')}
                    className={personalForm.formState.errors.name ? 'border-destructive' : ''}
                    dir="rtl"
                  />
                  {personalForm.formState.errors.name && (
                    <p className="text-sm text-destructive">{personalForm.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>رقم الهاتف (اختياري)</Label>
                  <Input {...personalForm.register('phone')} dir="ltr" />
                </div>
                <Button type="submit" disabled={personalForm.formState.isSubmitting}>
                  {personalForm.formState.isSubmitting ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                </Button>
              </form>
            ) : (
              <div className="text-sm text-muted-foreground">
                <p>الاسم: {user.name}</p>
                <p>البريد: {user.email}</p>
                {user.phone && <p>الهاتف: {user.phone}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        {/* الخصوصية والأمان */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              الخصوصية والأمان
            </CardTitle>
            <CardDescription>
              تغيير كلمة المرور. ننصح باستخدام كلمة مرور قوية ولا تشاركها مع أحد.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>كلمة المرور الحالية</Label>
                <Input
                  type="password"
                  {...passwordForm.register('currentPassword')}
                  className={passwordForm.formState.errors.currentPassword ? 'border-destructive' : ''}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                {passwordForm.formState.errors.currentPassword && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.currentPassword.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>كلمة المرور الجديدة</Label>
                <Input
                  type="password"
                  {...passwordForm.register('newPassword')}
                  className={passwordForm.formState.errors.newPassword ? 'border-destructive' : ''}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                {passwordForm.formState.errors.newPassword && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>تأكيد كلمة المرور الجديدة</Label>
                <Input
                  type="password"
                  {...passwordForm.register('confirmPassword')}
                  className={passwordForm.formState.errors.confirmPassword ? 'border-destructive' : ''}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="text-sm text-destructive">{passwordForm.formState.errors.confirmPassword.message}</p>
                )}
              </div>
              <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                {passwordForm.formState.isSubmitting ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
