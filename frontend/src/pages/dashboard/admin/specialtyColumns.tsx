import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Edit, Trash2, MoreVertical } from 'lucide-react'
import type { Specialty } from '@/types'

interface UseSpecialtyColumnsProps {
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function useSpecialtyColumns({ onEdit, onDelete }: UseSpecialtyColumnsProps): ColumnDef<Specialty>[] {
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
    { accessorKey: 'name', header: 'اسم التخصص', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    {
      id: 'actions',
      header: 'الإجراءات',
      cell: ({ row }) => {
        const s = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onEdit(s._id)} className="cursor-pointer">
                <Edit className="h-4 w-4 ml-2" />
                <span>تعديل</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(s._id)} className="cursor-pointer text-destructive focus:text-destructive">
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
