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
import { Edit, Trash2, Ban, Unlock, CheckCircle, MoreVertical } from 'lucide-react'
import type { User } from '@/types'

interface UseAdminUserColumnsProps {
  onEdit: (userId: string) => void
  onDelete: (userId: string) => void
  onBlock: (userId: string) => void
  onUnblock: (userId: string) => void
  onApprove?: (userId: string) => void
  showApproval?: boolean
}

export function useAdminUserColumns({
  onEdit,
  onDelete,
  onBlock,
  onUnblock,
  onApprove,
  showApproval = false,
}: UseAdminUserColumnsProps): ColumnDef<User>[] {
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
    { accessorKey: 'name', header: 'الاسم' },
    { accessorKey: 'email', header: 'البريد' },
    { accessorKey: 'phone', header: 'الهاتف', cell: ({ row }) => row.original.phone || '—' },
    {
      accessorKey: 'isApproved',
      header: 'الموافقة',
      cell: ({ row }) =>
        showApproval
          ? row.original.isApproved
            ? <Badge variant="secondary">موافق</Badge>
            : <Badge variant="outline">في الانتظار</Badge>
          : '—',
    },
    {
      accessorKey: 'isBlocked',
      header: 'الحالة',
      cell: ({ row }) =>
        row.original.isBlocked ? (
          <Badge variant="destructive">محظور</Badge>
        ) : (
          <Badge variant="secondary">نشط</Badge>
        ),
    },
    {
      id: 'actions',
      header: 'الإجراءات',
      cell: ({ row }) => {
        const user = row.original
        const id = user._id
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onEdit(id)} className="cursor-pointer">
                <Edit className="h-4 w-4 ml-2" />
                <span>تعديل</span>
              </DropdownMenuItem>
              {showApproval && onApprove && !user.isApproved && (
                <DropdownMenuItem onClick={() => onApprove(id)} className="cursor-pointer text-green-600">
                  <CheckCircle className="h-4 w-4 ml-2" />
                  <span>موافقة</span>
                </DropdownMenuItem>
              )}
              {user.isBlocked ? (
                <DropdownMenuItem onClick={() => onUnblock(id)} className="cursor-pointer text-green-600">
                  <Unlock className="h-4 w-4 ml-2" />
                  <span>فك الحظر</span>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => onBlock(id)} className="cursor-pointer text-orange-600">
                  <Ban className="h-4 w-4 ml-2" />
                  <span>حظر</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => onDelete(id)}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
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
