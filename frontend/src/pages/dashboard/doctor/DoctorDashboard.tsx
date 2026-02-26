import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function DoctorDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">لوحة الطبيب</h1>
      <Card>
        <CardHeader><CardTitle>مرحباً</CardTitle></CardHeader>
        <CardContent>إدارة الجدول والمواعيد من القائمة</CardContent>
      </Card>
    </div>
  )
}
