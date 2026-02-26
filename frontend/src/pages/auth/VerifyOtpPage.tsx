import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import * as authApi from '@/api/auth'
import { storage } from '@/lib/storage'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/utils/toast'
import { ROUTES } from '@/routes/routePaths'
import type { User } from '@/types'

export function VerifyOtpPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { refreshUser } = useAuth()
    const email = (location.state as { email?: string })?.email || ''
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            setErrorMsg('يرجى إدخال رمز تحقق مؤلف من 6 أرقام')
            return
        }
        setErrorMsg('')
        setLoading(true)
        try {
            const res = await authApi.verifyOtp(email, otp)
            const d = res.data as { user: User; token: string }
            if (d?.token) storage.setToken(d.token)
            if (d?.user) storage.setUser(d.user)
            await refreshUser()
            toast.success('تم التحقق بنجاح')
            const role = d?.user?.role
            if (role === 'admin') navigate(ROUTES.ADMIN.DASHBOARD)
            else if (role === 'doctor') navigate(ROUTES.DOCTOR.DASHBOARD)
            else navigate(ROUTES.PATIENT.DASHBOARD)
        } catch (e) {
            setErrorMsg(e instanceof Error ? e.message : 'رمز التحقق غير صحيح أو منتهي الصلاحية')
            toast.error(e instanceof Error ? e.message : 'رمز التحقق غير صحيح أو منتهي الصلاحية')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>التحقق من البريد الإلكتروني</CardTitle>
                    <CardDescription>
                        {email
                            ? `تم إرسال رمز التحقق إلى ${email}`
                            : 'أدخل رمز التحقق المرسل إلى بريدك الإلكتروني'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="otp">رمز التحقق</Label>
                            <Input
                                id="otp"
                                type="text"
                                inputMode="numeric"
                                placeholder="أدخل الرمز المكون من 6 أرقام"
                                maxLength={6}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                className={errorMsg ? 'border-destructive text-center text-lg tracking-widest' : 'text-center text-lg tracking-widest'}
                            />
                            {errorMsg && <p className="text-sm text-destructive">{errorMsg}</p>}
                        </div>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'جاري التحقق...' : 'تحقق'}
                        </Button>
                        <p className="text-center text-sm text-muted-foreground">
                            لديك حساب؟ <Link to={ROUTES.AUTH.LOGIN} className="text-primary hover:underline">تسجيل الدخول</Link>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
