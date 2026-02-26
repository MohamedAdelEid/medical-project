import { useState, useCallback, useEffect } from 'react'
import { getMyAvailability, setMyAvailability } from '@/api/availability'
import { PageHeader } from '@/components/dashboard/PageHeader'
import { Loading } from '@/components/dashboard/Loading'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from '@/utils/toast'
import { Plus, Trash2, Save } from 'lucide-react'
import type { Availability } from '@/types'

const DAYS = [
  { label: 'الأحد', value: 0 },
  { label: 'الإثنين', value: 1 },
  { label: 'الثلاثاء', value: 2 },
  { label: 'الأربعاء', value: 3 },
  { label: 'الخميس', value: 4 },
  { label: 'الجمعة', value: 5 },
  { label: 'السبت', value: 6 },
]

export function AvailabilityPage() {
  const [list, setList] = useState<Availability[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState<number | null>(null)
  const [activeDay, setActiveDay] = useState('0')

  const fetchList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getMyAvailability()
      setList(Array.isArray(data) ? data : [])
    } catch {
      setList([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchList() }, [fetchList])

  const currentAvailability = list.find(a => a.dayOfWeek === parseInt(activeDay))
  const [editingSlots, setEditingSlots] = useState<{ start: string; end: string }[]>([])

  useEffect(() => {
    if (currentAvailability) {
      setEditingSlots(currentAvailability.timeSlots || [])
    } else {
      setEditingSlots([])
    }
  }, [activeDay, currentAvailability])

  const handleAddSlot = () => {
    setEditingSlots([...editingSlots, { start: '09:00', end: '09:30' }])
  }

  const handleRemoveSlot = (index: number) => {
    setEditingSlots(editingSlots.filter((_, i) => i !== index))
  }

  const handleUpdateSlot = (index: number, field: 'start' | 'end', value: string) => {
    const newSlots = [...editingSlots]
    newSlots[index] = { ...newSlots[index], [field]: value }
    setEditingSlots(newSlots)
  }

  const handleSave = async () => {
    const dayNum = parseInt(activeDay)
    setSaving(dayNum)
    try {
      await setMyAvailability({ dayOfWeek: dayNum, timeSlots: editingSlots })
      toast.success('تم حفظ التعديلات بنجاح')
      fetchList()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'فشل الحفظ')
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="جدول التوفر" description="قم بتحديد أيام وساعات العمل الخاصة بك ليتمكن المرضى من حجز المواعيد" />

      {loading ? <Loading /> : (
        <Tabs value={activeDay} onValueChange={setActiveDay} className="space-y-4">
          <TabsList className="grid grid-cols-4 md:grid-cols-7 h-auto">
            {DAYS.map(day => (
              <TabsTrigger key={day.value} value={day.value.toString()} className="py-2">
                {day.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium">ساعات العمل ليوم {DAYS.find(d => d.value.toString() === activeDay)?.label}</h3>
                <Button onClick={handleAddSlot} variant="outline" size="sm" className="gap-1">
                  <Plus className="w-4 h-4" /> إضافة فترة
                </Button>
              </div>

              {editingSlots.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                  لم يتم تحديد ساعات عمل لهذا اليوم.
                </div>
              ) : (
                <div className="space-y-4">
                  {editingSlots.map((slot, index) => (
                    <div key={index} className="flex items-end gap-4 p-4 bg-muted/30 rounded-lg">
                      <div className="grid gap-2 flex-1">
                        <Label>من</Label>
                        <Input
                          type="time"
                          value={slot.start}
                          onChange={(e) => handleUpdateSlot(index, 'start', e.target.value)}
                        />
                      </div>
                      <div className="grid gap-2 flex-1">
                        <Label>إلى</Label>
                        <Input
                          type="time"
                          value={slot.end}
                          onChange={(e) => handleUpdateSlot(index, 'end', e.target.value)}
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleRemoveSlot(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-8 flex justify-end">
                <Button
                  onClick={handleSave}
                  disabled={saving !== null}
                  className="gap-2 min-w-[120px]"
                >
                  {saving !== null ? 'جاري الحفظ...' : (
                    <>
                      <Save className="w-4 h-4" /> حفظ التغييرات
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </Tabs>
      )}
    </div>
  )
}
