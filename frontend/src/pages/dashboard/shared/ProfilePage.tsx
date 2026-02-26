import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { User as UserIcon, Mail, Phone, Shield, Calendar, Settings } from 'lucide-react'
import { ROUTES } from '@/routes/routePaths'
import type { User } from '@/types'

const roleLabels: Record<string, string> = {
  admin: 'أدمن',
  doctor: 'طبيب',
  patient: 'مريض',
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string | null }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-border last:border-0">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium truncate">{value ?? '—'}</p>
      </div>
    </div>
  )
}

export function ProfilePage() {
  const navigate = useNavigate()
  const { user } = useAuth() as { user: User | null }

  if (!user) return null

  const initials = user.name?.slice(0, 2)?.toUpperCase() ?? 'U'
  const roleLabel = roleLabels[user.role] ?? user.role

  return (
    <div className="space-y-6">
      <PageHeader
        title="الملف الشخصي"
        description="عرض بيانات حسابك"
        actionLabel="الإعدادات"
        onAction={() => navigate(ROUTES.DASHBOARD.SETTINGS)}
        actionIcon={<Settings className="h-4 w-4 ml-2" />}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              المعلومات الأساسية
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-4 border-b border-border">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.image} />
                <AvatarFallback className="text-2xl bg-primary/10 text-primary">{initials}</AvatarFallback>
              </Avatar>
              <div className="text-center sm:text-right flex-1">
                <h2 className="text-xl font-semibold">{user.name}</h2>
                <Badge variant="secondary" className="mt-2">{roleLabel}</Badge>
              </div>
            </div>
            <InfoRow icon={Mail} label="البريد الإلكتروني" value={user.email} />
            <InfoRow icon={Phone} label="رقم الهاتف" value={user.phone} />
            <InfoRow icon={Shield} label="نوع الحساب" value={roleLabel} />
            {user.createdAt && (
              <InfoRow
                icon={Calendar}
                label="تاريخ الانضمام"
                value={new Date(user.createdAt).toLocaleDateString('ar-SA', { dateStyle: 'medium' })}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">نظرة سريعة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground text-sm">
              يمكنك تحديث بياناتك الشخصية وتغيير كلمة المرور من صفحة الإعدادات.
            </p>
            <Link to={ROUTES.DASHBOARD.SETTINGS}>
              <Button variant="outline" className="w-full sm:w-auto">
                <Settings className="h-4 w-4 ml-2" />
                الذهاب إلى الإعدادات
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
