import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { CheckCircle, XCircle, Trash2, MoreVertical } from 'lucide-react'
import type { AppointmentListItem } from '@/api/users'

const statusLabels: Record<string, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}

interface UseAppointmentColumnsProps {
  onConfirm: (id: string) => void
  onCancel: (id: string) => void
  onDelete: (id: string) => void
}

export function useAppointmentColumns({ onConfirm, onCancel, onDelete }: UseAppointmentColumnsProps): ColumnDef<AppointmentListItem>[] {
  return [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label="تحديد الكل"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label="تحديد"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'date',
      header: 'التاريخ والوقت',
      cell: ({ row }) => new Date(row.original.date).toLocaleString('ar-SA'),
    },
    {
      id: 'doctor',
      header: 'الطبيب',
      cell: ({ row }) => row.original.doctor?.user?.name ?? '—',
    },
    {
      id: 'patient',
      header: 'المريض',
      cell: ({ row }) => row.original.patient?.user?.name ?? '—',
    },
    {
      accessorKey: 'status',
      header: 'الحالة',
      cell: ({ row }) => {
        const s = row.original.status
        const variant = s === 'confirmed' ? 'default' : s === 'cancelled' ? 'destructive' : 'secondary'
        return <Badge variant={variant}>{statusLabels[s] ?? s}</Badge>
      },
    },
    {
      id: 'actions',
      header: 'الإجراءات',
      cell: ({ row }) => {
        const a = row.original
        const status = a.status
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {status === 'pending' && (
                <DropdownMenuItem onClick={() => onConfirm(a._id)} className="cursor-pointer text-green-600">
                  <CheckCircle className="h-4 w-4 ml-2" />
                  <span>تأكيد الموعد</span>
                </DropdownMenuItem>
              )}
              {status !== 'cancelled' && (
                <DropdownMenuItem onClick={() => onCancel(a._id)} className="cursor-pointer text-orange-600">
                  <XCircle className="h-4 w-4 ml-2" />
                  <span>إلغاء الموعد</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => onDelete(a._id)} className="cursor-pointer text-destructive">
                <Trash2 className="h-4 w-4 ml-2" />
                <span>حذف</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
